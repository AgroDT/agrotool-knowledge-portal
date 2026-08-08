import { mkdir, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

import { sha256, stableJson } from "./lib/stable-json.mjs";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const scaleFixtureDirectory = join(
  repositoryRoot,
  ".cache",
  "v3-scale-fixture",
);

export const scaleFixtureCounts = Object.freeze({
  works: 12_220,
  persons: 8_080,
  components: 5,
  clusters: 80,
});

const pad = (value, width) => String(value).padStart(width, "0");
const SEARCH_SHARD_COUNT = 32;

const gzipBytes = (content) => gzipSync(content, { level: 9 }).byteLength;
const shardNumber = (id) =>
  Number.parseInt(sha256(id).slice(0, 8), 16) % SEARCH_SHARD_COUNT;

async function writeDerivedArtifact(output, relativePath, value) {
  const content = stableJson(value);
  const path = join(output, relativePath);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, content, "utf8");
  return {
    path: relativePath.split("\\").join("/"),
    bytes: Buffer.byteLength(content),
    gzip_bytes: gzipBytes(content),
    sha256: sha256(content),
  };
}

export function syntheticScaleData() {
  const componentIds = [
    "CMPAGRO",
    "CMPCROP",
    "CMPSOIL",
    "CMPWATER",
    "CMPWEATHER",
  ];
  const persons = Array.from(
    { length: scaleFixtureCounts.persons },
    (_, index) => ({
      person_id: `PSCALE${pad(index + 1, 5)}`,
      display_name: `Synthetic Person ${pad(index + 1, 5)}`,
      identity_status: "verified",
      component_ids: [componentIds[index % componentIds.length]],
      cluster_id: `CLUSTER${pad(index % scaleFixtureCounts.clusters, 3)}`,
    }),
  );
  const works = Array.from({ length: scaleFixtureCounts.works }, (_, index) => {
    const first = index % persons.length;
    const second = (index * 37 + 17) % persons.length;
    const personIds = [persons[first].person_id, persons[second].person_id]
      .filter((value, position, values) => values.indexOf(value) === position)
      .sort();
    return {
      work_id: `WSCALE${pad(index + 1, 5)}`,
      title_original: `Synthetic scale work ${pad(index + 1, 5)}`,
      publication_year: 1980 + (index % 47),
      person_ids: personIds,
      component_ids: [componentIds[index % componentIds.length]],
      relation_layer: index % 3 === 0 ? "A_CORE" : "B_COMPONENT",
    };
  });
  const edges = works
    .filter((work) => work.person_ids.length === 2)
    .map((work) => ({
      edge_id: `ESCALE${work.work_id.slice(6)}`,
      source: work.person_ids[0],
      target: work.person_ids[1],
      work_id: work.work_id,
    }));
  const clusters = Array.from(
    { length: scaleFixtureCounts.clusters },
    (_, index) => {
      const clusterId = `CLUSTER${pad(index, 3)}`;
      const memberIds = persons
        .filter((person) => person.cluster_id === clusterId)
        .map((person) => person.person_id);
      return {
        cluster_id: clusterId,
        member_ids: memberIds,
        component_ids: [componentIds[index % componentIds.length]],
      };
    },
  );
  return { componentIds, persons, works, edges, clusters };
}

export async function buildV3ScaleFixture(
  outputDirectory = scaleFixtureDirectory,
) {
  const output = resolve(outputDirectory);
  await rm(output, { recursive: true, force: true });
  await mkdir(output, { recursive: true });
  const { componentIds, persons, works, edges, clusters } =
    syntheticScaleData();
  const files = {
    "components.json": stableJson(
      componentIds.map((component_id) => ({ component_id })),
    ),
    "persons.json": stableJson(persons),
    "works.json": stableJson(works),
    "edges.json": stableJson(edges),
    "clusters.json": stableJson(clusters),
  };
  for (const [name, content] of Object.entries(files)) {
    await writeFile(join(output, name), content, "utf8");
  }

  const searchRecords = [
    ...persons.map((person) => ({
      entity_id: person.person_id,
      entity_type: "person",
      locale: "en",
      fields: {
        canonical: person.display_name,
        aliases: [],
        component_ids: person.component_ids,
        identity_status: person.identity_status,
      },
    })),
    ...works.map((work) => ({
      entity_id: work.work_id,
      entity_type: "work",
      locale: "en",
      fields: {
        canonical: work.title_original,
        aliases: [],
        component_ids: work.component_ids,
        layer: work.relation_layer,
        year: work.publication_year,
      },
    })),
  ].sort((left, right) => left.entity_id.localeCompare(right.entity_id, "en"));
  const searchShards = Array.from({ length: SEARCH_SHARD_COUNT }, () => []);
  for (const record of searchRecords) {
    searchShards[shardNumber(record.entity_id)].push(record);
  }
  const searchFiles = [];
  for (const [index, records] of searchShards.entries()) {
    searchFiles.push(
      await writeDerivedArtifact(
        output,
        join("search", `query-${pad(index, 2)}.json`),
        {
          index_version: "v3-search-1.0.0",
          shard_id: `query-${pad(index, 2)}`,
          records,
        },
      ),
    );
  }
  const searchManifest = await writeDerivedArtifact(
    output,
    join("search", "manifest.json"),
    {
      index_version: "v3-search-1.0.0",
      normalization: "Unicode NFKC plus locale lowercase",
      zh_hans_tokenization: "deterministic overlapping bigrams",
      field_weights: {
        aliases: 4,
        canonical: 8,
        component_ids: 3,
        entity_id: 10,
      },
      records: searchRecords.length,
      shards: searchFiles,
    },
  );

  const graphFiles = [];
  for (const cluster of clusters) {
    const memberSet = new Set(cluster.member_ids);
    const clusterEdges = edges.filter(
      (edge) => memberSet.has(edge.source) || memberSet.has(edge.target),
    );
    const relatedIds = new Set(
      clusterEdges.flatMap((edge) => [edge.source, edge.target]),
    );
    const nodes = persons.filter((person) => relatedIds.has(person.person_id));
    graphFiles.push(
      await writeDerivedArtifact(
        output,
        join("graph", "clusters", `${cluster.cluster_id}.json`),
        {
          chunk_version: "v3-graph-1.0.0",
          cluster_id: cluster.cluster_id,
          focus_depth: 1,
          nodes,
          edges: clusterEdges,
          summary: {
            member_count: cluster.member_ids.length,
            context_node_count: nodes.length - cluster.member_ids.length,
            edge_count: clusterEdges.length,
          },
        },
      ),
    );
  }
  const graphManifest = await writeDerivedArtifact(
    output,
    join("graph", "manifest.json"),
    {
      graph_version: "v3-graph-1.0.0",
      clustering: {
        mode: "offline_fixture_partition",
        seed: 20260807,
        browser_clustering: false,
      },
      initial_state: {
        mode: "cluster_first",
        layers: ["A_CORE", "B_COMPONENT"],
        identity_statuses: ["verified"],
        expanded_clusters: [],
        focus_depth: 1,
      },
      clusters: clusters.map((cluster, index) => ({
        cluster_id: cluster.cluster_id,
        component_ids: cluster.component_ids,
        member_count: cluster.member_ids.length,
        detail: graphFiles[index],
      })),
    },
  );
  const manifest = {
    fixture_kind: "synthetic_v3_scale",
    generator_version: "1.0.0",
    seed: 20260807,
    counts: {
      works: works.length,
      persons: persons.length,
      components: componentIds.length,
      edges: edges.length,
      clusters: clusters.length,
    },
    derived: {
      graph_manifest: graphManifest,
      search_manifest: searchManifest,
    },
    files: Object.fromEntries(
      Object.entries(files)
        .sort(([left], [right]) => left.localeCompare(right, "en"))
        .map(([name, content]) => [
          name,
          { bytes: Buffer.byteLength(content), sha256: sha256(content) },
        ]),
    ),
  };
  await writeFile(join(output, "manifest.json"), stableJson(manifest), "utf8");
  return { manifest, output };
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const target = process.argv[2]
    ? resolve(process.argv[2])
    : scaleFixtureDirectory;
  const { manifest } = await buildV3ScaleFixture(target);
  console.log(
    `V3_SCALE_FIXTURE_OK works=${manifest.counts.works} persons=${manifest.counts.persons} edges=${manifest.counts.edges}`,
  );
}
