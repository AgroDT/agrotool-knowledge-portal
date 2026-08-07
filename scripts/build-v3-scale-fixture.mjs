import { mkdir, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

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
