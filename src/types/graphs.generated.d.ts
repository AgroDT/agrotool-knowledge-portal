// Generated from schemas/v1/graphs.schema.json. Do not edit manually.

export interface PublicGraphProjection {
  graph_projection_id: string;
  mode:
    | "person_person"
    | "person_work"
    | "person_component"
    | "person_organization";
  layers: ("A_CORE" | "B_COMPONENT" | "C_ECOSYSTEM" | "D_CONTEXT")[];
  identity_statuses: ("verified" | "provisional")[];
  period: Period;
  filters: {
    [k: string]: unknown;
  };
  community_analysis?: {
    analysis_version: string;
    seeds: number[];
    resolutions: number[];
    core_threshold: number;
    periphery_threshold: number;
    runs: {
      run_id: string;
      algorithm: "louvain" | "leiden";
      implementation: "networkx" | "igraph";
      package_version: string;
      seed: number;
      resolution: number;
      modularity: number;
      assignments: {
        person_id: string;
        community_id: string;
      }[];
      input_sha256: string;
    }[];
    coassignment: {
      source_person_id: string;
      target_person_id: string;
      coassignment_rate: number;
      run_count: number;
    }[];
  };
  nodes: {
    id: string;
    entity_type: "person" | "work" | "topic" | "organization";
    label: string;
    position: {
      x: number;
      y: number;
    };
    group_version_ids: string[];
    core_group_version_ids?: string[];
    peripheral_group_version_ids?: string[];
  }[];
  edges: {
    id: string;
    source: string;
    target: string;
    relation_type: string;
    directed: boolean;
    weight?: number;
    work_ids: string[];
  }[];
  algorithm_version: string;
  input_sha256: string;
}
export interface Period {
  from: number | null;
  to: number | null;
}
