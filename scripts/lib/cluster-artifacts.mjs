import { gzipSync } from "node:zlib";

import { sha256, stableClone, stableJson } from "./stable-json.mjs";

function artifact(path, value, compact = false) {
  const content = compact
    ? `${JSON.stringify(stableClone(value))}\n`
    : stableJson(value);
  return {
    path: path.split("\\").join("/"),
    bytes: Buffer.byteLength(content),
    gzip_bytes: gzipSync(content, { level: 9 }).byteLength,
    sha256: sha256(content),
    content,
  };
}

export function stableClusterId(releaseId, projectionId, partitionKey) {
  return `CL${sha256(`${releaseId}\0${projectionId}\0${partitionKey}`)
    .slice(0, 16)
    .toUpperCase()}`;
}

export function buildClusterArtifactSet({
  releaseId,
  projectionId,
  sourceAlgorithmVersion,
  nodes,
  edges,
  partitions,
  partitionAlgorithm,
  seed = null,
}) {
  const nodesById = new Map(nodes.map((node) => [node.id, node]));
  const chunks = [];
  const clusterRows = [];

  for (const partition of [...partitions].sort((left, right) =>
    left.cluster_id.localeCompare(right.cluster_id, "en"),
  )) {
    const memberIds = [...new Set(partition.member_ids)].sort((left, right) =>
      left.localeCompare(right, "en"),
    );
    const memberSet = new Set(memberIds);
    const clusterEdges = edges
      .filter(
        (edge) => memberSet.has(edge.source) || memberSet.has(edge.target),
      )
      .sort((left, right) =>
        String(left.id ?? left.edge_id).localeCompare(
          String(right.id ?? right.edge_id),
          "en",
        ),
      );
    const relatedIds = new Set([
      ...memberIds,
      ...clusterEdges.flatMap((edge) => [edge.source, edge.target]),
    ]);
    const clusterNodes = [...relatedIds]
      .map((id) => nodesById.get(id))
      .filter(Boolean)
      .sort((left, right) => left.id.localeCompare(right.id, "en"));
    const chunk = artifact(
      `clusters/${partition.cluster_id}.json`,
      {
        chunk_version: "portal-cluster-chunk-1.0.0",
        release_id: releaseId,
        source_projection_id: projectionId,
        cluster_id: partition.cluster_id,
        partition_key: partition.partition_key,
        membership_semantics: "overlapping_no_primary",
        member_ids: memberIds,
        nodes: clusterNodes,
        edges: clusterEdges,
        summary: {
          member_count: memberIds.length,
          context_node_count: clusterNodes.length - memberIds.length,
          edge_count: clusterEdges.length,
        },
      },
      true,
    );
    chunks.push(chunk);
    clusterRows.push({
      cluster_id: partition.cluster_id,
      partition_key: partition.partition_key,
      group_version_id: partition.group_version_id ?? null,
      labels: partition.labels ?? null,
      limitations: partition.limitations ?? null,
      working_hypothesis: partition.working_hypothesis ?? true,
      component_ids: [...new Set(partition.component_ids ?? [])].sort(),
      member_count: memberIds.length,
      detail: {
        path: chunk.path,
        bytes: chunk.bytes,
        gzip_bytes: chunk.gzip_bytes,
        sha256: chunk.sha256,
      },
    });
  }

  const manifest = artifact("manifest.json", {
    graph_version: "portal-cluster-manifest-1.0.0",
    release_id: releaseId,
    source_projection_id: projectionId,
    source_algorithm_version: sourceAlgorithmVersion,
    clustering: {
      mode: partitionAlgorithm,
      seed,
      browser_clustering: false,
      overlapping_memberships: true,
      primary_group_inference: false,
    },
    initial_state: {
      mode: "cluster_first",
      expanded_clusters: [],
      focus_depth: 1,
    },
    clusters: clusterRows,
  });

  return { manifest, chunks };
}
