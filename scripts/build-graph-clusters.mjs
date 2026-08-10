import {
  mkdir,
  readFile,
  readdir,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";

import {
  buildClusterArtifactSet,
  stableClusterId,
} from "./lib/cluster-artifacts.mjs";
import { readCurrentRelease } from "./lib/current-release.mjs";
import { sha256 } from "./lib/stable-json.mjs";

const repositoryRoot = resolve(".");
const { manifest, releaseRoot } = await readCurrentRelease(repositoryRoot);
const releaseId = manifest.release_id;
const projectionId = "GP_PP_AB_VERIFIED_ALL";
const outputRoot = resolve("public", "graph", releaseId);
const checkRoot = resolve(".cache", "graph-cluster-check", releaseId);
const checkOnly = process.argv.includes("--check");

async function readJson(path) {
  return JSON.parse(await readFile(path, "utf8"));
}

async function writeArtifacts(root, artifacts) {
  for (const item of artifacts) {
    const target = join(root, item.path);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, item.content, "utf8");
  }
}

async function tree(root) {
  const values = new Map();
  async function visit(directory) {
    for (const name of (await readdir(directory)).sort()) {
      const path = join(directory, name);
      if ((await stat(path)).isDirectory()) await visit(path);
      else {
        values.set(
          relative(root, path).split(sep).join("/"),
          sha256(await readFile(path)),
        );
      }
    }
  }
  await visit(root);
  return values;
}

const graph = await readJson(
  join(releaseRoot, "json", "graphs", `${projectionId.toLowerCase()}.json`),
);
const groupVersions = await readJson(
  join(releaseRoot, "json", "group_versions.json"),
);
const groupVersionsById = new Map(
  groupVersions.map((row) => [row.group_version_id, row]),
);
const groupVersionIds = [
  ...new Set(graph.nodes.flatMap((node) => node.group_version_ids)),
].sort((left, right) => left.localeCompare(right, "en"));
const partitions = groupVersionIds.map((groupVersionId) => {
  const version = groupVersionsById.get(groupVersionId);
  return {
    cluster_id: stableClusterId(releaseId, projectionId, groupVersionId),
    partition_key: groupVersionId,
    group_version_id: groupVersionId,
    labels: version?.labels ?? null,
    limitations: version?.limitations ?? null,
    working_hypothesis: version?.working_hypothesis ?? true,
    component_ids: version?.component_ids ?? [],
    member_ids: graph.nodes
      .filter((node) => node.group_version_ids.includes(groupVersionId))
      .map((node) => node.id),
  };
});
const ungroupedIds = graph.nodes
  .filter((node) => node.group_version_ids.length === 0)
  .map((node) => node.id);
if (ungroupedIds.length > 0) {
  partitions.push({
    cluster_id: stableClusterId(releaseId, projectionId, "UNGROUPED"),
    partition_key: "UNGROUPED",
    group_version_id: null,
    labels: null,
    limitations: null,
    working_hypothesis: true,
    component_ids: [],
    member_ids: ungroupedIds,
  });
}

const generated = buildClusterArtifactSet({
  releaseId,
  projectionId,
  sourceAlgorithmVersion: graph.algorithm_version,
  nodes: graph.nodes,
  edges: graph.edges,
  partitions,
  partitionAlgorithm: "published_overlapping_group_versions",
});

const artifacts = [generated.manifest, ...generated.chunks];
if (checkOnly) {
  await rm(checkRoot, { recursive: true, force: true });
  await writeArtifacts(checkRoot, artifacts);
  const [expected, current] = await Promise.all([
    tree(checkRoot),
    tree(outputRoot),
  ]);
  const paths = new Set([...expected.keys(), ...current.keys()]);
  const differences = [...paths].filter(
    (path) => expected.get(path) !== current.get(path),
  );
  await rm(checkRoot, { recursive: true, force: true });
  if (differences.length > 0) {
    throw new Error(`Graph cluster artifact drift: ${differences.join(", ")}`);
  }
  console.log(
    `GRAPH_CLUSTERS_CURRENT release=${releaseId} clusters=${generated.chunks.length}`,
  );
} else {
  await rm(outputRoot, { recursive: true, force: true });
  await writeArtifacts(outputRoot, artifacts);
  console.log(
    `GRAPH_CLUSTERS_BUILT release=${releaseId} clusters=${generated.chunks.length}`,
  );
}
