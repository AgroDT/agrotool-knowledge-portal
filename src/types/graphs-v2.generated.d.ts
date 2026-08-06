// Generated from schemas/v2/graphs.schema.json. Do not edit manually.

export type Layers = ("A_CORE" | "B_COMPONENT" | "C_ECOSYSTEM" | "D_CONTEXT")[];
export type IdentityStatuses = ("verified" | "provisional")[];
export type EvidenceIds = string[];
export type SourceIds = string[];

export interface PublicGraphProjectionV2 {
  graph_projection_id: string;
  mode:
    | "person_person"
    | "person_work"
    | "person_component"
    | "person_organization";
  layers: Layers;
  identity_statuses: IdentityStatuses;
  period: Period;
  named_stage_ids: string[];
  filters: {
    include_peripheral?: boolean;
    group_version_ids?: string[];
    topic_ids?: string[];
    organization_ids?: string[];
    relation_types?: string[];
    work_ids?: string[];
  };
  community_analysis?: CommunityAnalysis;
  nodes: {
    id: string;
    entity_type:
      | "person"
      | "work"
      | "topic"
      | "organization"
      | "group"
      | "group_version"
      | "historical_stage";
    label: string;
    position: {
      x: number;
      y: number;
    };
    group_version_ids: string[];
    core_group_version_ids?: string[];
    peripheral_group_version_ids?: string[];
    historical_stage_ids: string[];
  }[];
  edges: {
    id: string;
    source: string;
    target: string;
    relation_type:
      | "coauthored_with"
      | "authored"
      | "supervised_by"
      | "academic_descendant_of"
      | "worked_on_component"
      | "same_project_as"
      | "affiliated_with"
      | "continued_work_of"
      | "related_by_topic"
      | "member_of_group_version"
      | "version_of_group"
      | "active_during_stage";
    directed: boolean;
    weight?: number;
    period: Period;
    work_ids: string[];
    evidence_summary_ids: EvidenceIds;
    source_ids: SourceIds;
    confidence: "low" | "medium" | "high";
    status: "algorithmic" | "probable" | "confirmed";
    derivation_method: string;
    derivation_version: string;
  }[];
  algorithm_version: string;
  input_sha256: string;
}
export interface Period {
  from: number | null;
  to: number | null;
}
export interface CommunityAnalysis {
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
}
