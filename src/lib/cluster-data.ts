import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import type { LocalizedText } from "../types/public-data.generated";
import {
  IS_V3_ALLOWLIST_PREVIEW,
  IS_V3_FIXTURE,
  IS_V3_RELEASE,
  RELEASE_ID,
} from "./release-data";

export type ClusterManifestRow = {
  cluster_id: string;
  partition_key: string;
  group_version_id: string | null;
  labels: LocalizedText | null;
  limitations: LocalizedText | null;
  working_hypothesis: boolean;
  component_ids: string[];
  member_count: number;
  detail: {
    path: string;
    bytes: number;
    gzip_bytes: number;
    sha256: string;
  };
};

export type ClusterManifest = {
  graph_version: string;
  release_id: string;
  source_projection_id: string;
  source_algorithm_version: string;
  clustering: {
    mode: string;
    seed: number | null;
    browser_clustering: false;
    overlapping_memberships: true;
    primary_group_inference: false;
  };
  initial_state: {
    mode: "cluster_first";
    expanded_clusters: string[];
    focus_depth: number;
  };
  clusters: ClusterManifestRow[];
};

export type ClusterChunk = {
  chunk_version: string;
  release_id: string;
  source_projection_id: string;
  cluster_id: string;
  partition_key: string;
  membership_semantics: "overlapping_no_primary";
  member_ids: string[];
  nodes: Array<{
    id: string;
    entity_type: string;
    label: string;
    group_version_ids: string[];
  }>;
  edges: Array<{
    id: string;
    source: string;
    target: string;
    relation_type: string;
    directed: boolean;
  }>;
  summary: {
    member_count: number;
    context_node_count: number;
    edge_count: number;
  };
};

export const HAS_CLUSTER_ARTIFACTS =
  IS_V3_RELEASE && !IS_V3_FIXTURE && !IS_V3_ALLOWLIST_PREVIEW;

const root = resolve("public", "graph", RELEASE_ID);

export const clusterManifest: ClusterManifest | null = HAS_CLUSTER_ARTIFACTS
  ? (JSON.parse(
      readFileSync(resolve(root, "manifest.json"), "utf8"),
    ) as ClusterManifest)
  : null;

export function getClusterChunk(clusterId: string): ClusterChunk {
  if (!clusterManifest) throw new Error("Cluster artifacts are unavailable");
  const row = clusterManifest.clusters.find(
    (candidate) => candidate.cluster_id === clusterId,
  );
  if (!row) throw new Error(`Unknown cluster ${clusterId}`);
  return JSON.parse(
    readFileSync(resolve(root, row.detail.path), "utf8"),
  ) as ClusterChunk;
}
