// Generated from schemas/v4/public-data.schema.json. Do not edit manually.

export type SourceIds = string[];
export type PublicWorks = (RecordMetadata & {
  work_id: string;
  title_original: string;
  title_translated_ru?: string | null;
  publication_year: number | null;
  work_type: string;
  languages: string[];
  person_ids: string[];
  venue?: string | null;
  volume?: string | null;
  issue?: string | null;
  pages?: string | null;
  doi?: string | null;
  isbn?: string | null;
  urls: string[];
  relation_layer: "A_CORE" | "B_COMPONENT" | "C_ECOSYSTEM" | "D_CONTEXT";
  relation_types: string[];
  relation_confidence: "1_indirect" | "2_strong" | "3_explicit";
  topic_ids: string[];
  crops?: string[];
  locations?: string[];
  screening_status: "included" | "needs_expert_review";
  relevance_status: "included" | "undetermined";
  body_status:
    | "local_fulltext_verified"
    | "remote_fulltext_verified"
    | "partial_or_abstract"
    | "metadata_or_citation_only";
  doi_status: "confirmed" | "not_confirmed" | "search_boundary";
  access_status: "accessible" | "metadata_only" | "search_boundary";
  verification_status: "body_verified" | "metadata_verified" | "needs_review";
  source_ids: SourceIds;
  [k: string]: unknown;
})[];
export type PublicPersons = (RecordMetadata & {
  person_id: string;
  display_name: string;
  aliases: string[];
  identity_status: "verified" | "provisional";
  roles: string[];
  orcid?: string | null;
  openalex_id?: string | null;
  work_ids: string[];
  group_ids: string[];
  topic_ids: string[];
  organization_ids: string[];
  source_ids: SourceIds;
  warning?: string;
  [k: string]: unknown;
})[];
export type PublicSources = (RecordMetadata & {
  source_id: string;
  title: string;
  url: string;
  source_type: string;
  source_class:
    | "author_repository"
    | "bibliographic_registry"
    | "conference_archive"
    | "institutional"
    | "library_catalog"
    | "other"
    | "publisher"
    | "secondary"
    | "web_archive";
  authority_level: "primary" | "authoritative_metadata" | "secondary";
  accessed_at: string;
  [k: string]: unknown;
})[];
export type PublicOrganizations = (RecordMetadata & {
  organization_id: string;
  names: LocalizedText;
  aliases: string[];
  organization_type: string;
  country?: string | null;
  location?: string | null;
  predecessor_ids?: string[];
  successor_ids?: string[];
  status: "verified" | "provisional";
  period?: Period;
  source_ids: SourceIds;
  [k: string]: unknown;
})[];
export type PublicTopics = (RecordMetadata & {
  topic_id: string;
  parent_topic_id: string | null;
  labels: LocalizedText;
  aliases: string[];
  definition: LocalizedText;
  component_ids: string[];
  taxonomy_version: string;
  status: "curated" | "provisional";
  source_ids: SourceIds;
  [k: string]: unknown;
})[];
export type PublicGroups = (RecordMetadata & {
  group_id: string;
  group_type:
    | "academic_school"
    | "thematic_school"
    | "component_development_group"
    | "project_group"
    | "parallel_direction"
    | "continuing_direction"
    | "algorithmic_collaboration_community";
  status:
    | "algorithmic_candidate"
    | "evidence_supported"
    | "curated"
    | "historical_name_confirmed";
  predecessor_ids: string[];
  successor_ids: string[];
  /**
   * @minItems 1
   */
  version_ids: [string, ...string[]];
  source_ids: SourceIds;
  [k: string]: unknown;
})[];
export type EvidenceIds = string[];
export type PublicGroupVersions = (RecordMetadata & {
  group_version_id: string;
  group_id: string;
  period: Period;
  labels: LocalizedText;
  working_hypothesis: boolean;
  name_validation: "passed" | "failed" | "not_applicable";
  dominant_topic_ids: string[];
  component_ids: string[];
  membership_ids: string[];
  evidence_summary_ids: EvidenceIds;
  algorithm_run_ids: string[];
  limitations: LocalizedText;
  change_explanation: LocalizedText;
  source_ids: SourceIds;
  [k: string]: unknown;
})[];
export type ComponentIds = string[];
export type StageIds = string[];
export type PublicHistoricalStagesV3 = (RecordMetadata & {
  historical_stage_id: string;
  period: {
    from: number;
    to: number;
  };
  labels: LocalizedText;
  descriptions: LocalizedText;
  working_hypothesis: boolean;
  validation_status:
    | "working_hypothesis"
    | "evidence_supported"
    | "curated"
    | "historical_name_confirmed";
  event_type:
    | "scientific_model_change"
    | "software_release_change"
    | "data_change"
    | "validation_change"
    | "multi_line_change";
  /**
   * @minItems 1
   */
  affected_lines: [
    "scientific_model" | "software" | "data" | "validation",
    ...("scientific_model" | "software" | "data" | "validation")[],
  ];
  component_ids: ComponentIds;
  version_applicability:
    | {
        kind: "exact";
        version: string;
      }
    | {
        kind: "range";
        from: string;
        to: string;
      };
  evidence_class: string;
  evidence_hierarchy_version: string;
  group_ids: string[];
  group_version_ids: string[];
  person_ids: string[];
  work_ids: string[];
  topic_ids: string[];
  predecessor_stage_ids: StageIds;
  successor_stage_ids: StageIds;
  conflict_state_event_ids: string[];
  evidence_summary_ids: EvidenceIds & [unknown, ...unknown[]];
  derivation_method: string;
  derivation_version: string;
  limitations: LocalizedText;
  source_ids: SourceIds & [unknown, ...unknown[]];
  [k: string]: unknown;
})[];
export type PublicMemberships = (RecordMetadata & {
  membership_id: string;
  person_id: string;
  group_version_id: string;
  membership_status: "confirmed" | "probable" | "algorithmic";
  period: Period;
  roles: string[];
  supporting_layer_ids: string[];
  evidence_summary_ids: EvidenceIds;
  algorithmic_score: number | null;
  algorithm_version: string | null;
  limitations: LocalizedText;
  source_ids: SourceIds;
  [k: string]: unknown;
})[];
export type PublicPersonRelations = (RecordMetadata & {
  relation_id: string;
  source_person_id: string;
  target_person_id: string;
  relation_type:
    | "coauthored_with"
    | "supervised_by"
    | "academic_descendant_of"
    | "worked_on_component"
    | "same_project_as"
    | "affiliated_with"
    | "continued_work_of"
    | "related_by_topic";
  directed: boolean;
  period: Period;
  work_ids: string[];
  topic_ids: string[];
  organization_ids: string[];
  evidence_summary_ids: EvidenceIds;
  confidence: "low" | "medium" | "high";
  status: "algorithmic" | "probable" | "confirmed";
  derivation_method: string;
  derivation_version: string;
  joint_work_count?: number;
  fractional_weight?: number;
  layer_distribution?: {
    A_CORE?: number;
    B_COMPONENT?: number;
    C_ECOSYSTEM?: number;
    D_CONTEXT?: number;
  };
  source_ids: SourceIds;
  [k: string]: unknown;
})[];
export type PublicEvidenceSummaries = (RecordMetadata & {
  evidence_summary_id: string;
  claim_type: string;
  subject_id: string;
  object_id: string | null;
  summary: LocalizedText;
  source_id: string;
  public_url: string;
  locator: string;
  confidence: "low" | "medium" | "high";
  checked_at: string;
  short_quote?: string | null;
  quote_license_class:
    "none" | "short_quote_permitted" | "public_domain" | "project_authored";
  redaction_note: string | null;
  [k: string]: unknown;
})[];
export type PublicRoutes = (RecordMetadata & {
  route_id: string;
  route_version: string;
  labels: LocalizedText;
  descriptions: LocalizedText;
  /**
   * @minItems 1
   */
  steps: [
    {
      step_id: string;
      order: number;
      entity_ids: string[];
      explanation: LocalizedText;
      evidence_summary_ids: EvidenceIds;
    },
    ...{
      step_id: string;
      order: number;
      entity_ids: string[];
      explanation: LocalizedText;
      evidence_summary_ids: EvidenceIds;
    }[],
  ];
  source_ids: SourceIds;
  [k: string]: unknown;
})[];
export type PublicMetrics = (RecordMetadata & {
  metric_id: string;
  entity_id: string;
  metric_type:
    | "publication_count"
    | "joint_work_count"
    | "fractional_weighted_degree"
    | "component_count"
    | "betweenness"
    | "supporting_layer_count";
  value: number;
  graph_projection_id: string;
  definition: LocalizedText;
  filters: {
    [k: string]: unknown;
  };
  source_ids: SourceIds;
  [k: string]: unknown;
})[];
export type PublicComponentsV3 = (RecordMetadata & {
  [k: string]: unknown;
})[];
export type ComponentIds1 = string[];
export type PublicComponentViewsV3 = (RecordMetadata & {
  component_view_id: string;
  view_version: string;
  labels: LocalizedText;
  descriptions: LocalizedText;
  purpose:
    | "overview"
    | "scientific"
    | "software"
    | "data"
    | "validation"
    | "comparative";
  audience: "new_reader" | "researcher" | "developer" | "expert";
  component_ids: ComponentIds1;
  root_component_ids: ComponentIds1 & [unknown, ...unknown[]];
  edges: {
    parent_component_id: string;
    child_component_id: string;
  }[];
  evidence_summary_ids: EvidenceIds;
  source_ids: SourceIds & [unknown, ...unknown[]];
  derivation_method: string;
  derivation_version: string;
  limitations: LocalizedText;
  [k: string]: unknown;
})[];
export type PublicComponentMappingsV3 = (RecordMetadata & {
  component_mapping_id: string;
  component_id: string;
  line: "scientific_model" | "software" | "data" | "validation";
  target_kind:
    | "software_module"
    | "software_artifact"
    | "topic"
    | "dataset"
    | "validation_record"
    | "external_record";
  target_id: string;
  version_applicability:
    | {
        kind: "exact";
        version: string;
      }
    | {
        kind: "range";
        from: string;
        to: string;
      };
  mapping_status: "source_asserted" | "candidate" | "deprecated";
  confidence: "low" | "medium" | "high" | null;
  evidence_summary_ids: EvidenceIds & [unknown, ...unknown[]];
  source_ids: SourceIds & [unknown, ...unknown[]];
  derivation_method: string;
  derivation_version: string;
  [k: string]: unknown;
})[];
export type PublicComponentStateEventsV3 = (RecordMetadata & {
  component_state_event_id: string;
  component_id: string;
  line: "scientific_model" | "software" | "data" | "validation";
  state_kind: string;
  state_value:
    | "described"
    | "announced"
    | "available"
    | "tested"
    | "quality_checked"
    | "reported"
    | "supported"
    | "mixed"
    | "not_supported"
    | "contested"
    | "deprecated"
    | "superseded"
    | "withdrawn";
  event_date: string;
  observed_at: string;
  date_precision: "day" | "month" | "year";
  version_applicability:
    | {
        kind: "exact";
        version: string;
      }
    | {
        kind: "range";
        from: string;
        to: string;
      };
  evidence_class: string;
  evidence_hierarchy_version: string;
  assertion_status: "source_asserted" | "computation_result" | "candidate";
  conflict_event_ids: string[];
  evidence_summary_ids: EvidenceIds & [unknown, ...unknown[]];
  source_ids: SourceIds & [unknown, ...unknown[]];
  derivation_method: string;
  derivation_version: string;
  limitations: LocalizedText;
  [k: string]: unknown;
})[];
export type PublicComponentVersionContextsV4 = (RecordMetadata & {
  component_version_context_id: string;
  component_id: string;
  line: "scientific_model" | "software" | "data" | "validation";
  target_version: string;
  version_scheme: "semver" | "opaque";
  labels: LocalizedText;
  is_default: boolean;
  evidence_hierarchy_version: string;
  evidence_summary_ids: EvidenceIds & [unknown, ...unknown[]];
  source_ids: SourceIds & [unknown, ...unknown[]];
  limitations: LocalizedText;
  [k: string]: unknown;
})[];
export type PublicPersonRoleAssertionsV3 = (RecordMetadata & {
  person_role_assertion_id: string;
  person_id: string;
  role_type:
    | "bibliographic_authorship"
    | "scientific_model_contribution"
    | "software_development"
    | "data_preparation"
    | "validation"
    | "support";
  component_ids: string[];
  work_ids: string[];
  period: Period;
  version_applicability:
    | {
        kind: "exact";
        version: string;
      }
    | {
        kind: "range";
        from: string;
        to: string;
      };
  assertion_status: "source_asserted";
  evidence_summary_ids: EvidenceIds & [unknown, ...unknown[]];
  source_ids: SourceIds & [unknown, ...unknown[]];
  limitations: LocalizedText;
  [k: string]: unknown;
})[];
export type PublicGapCandidatesV3 = (RecordMetadata & {
  [k: string]: unknown;
})[];
export type PublicIssueSnapshotsV3 = (RecordMetadata & {
  issue_snapshot_id: string;
  repository: string;
  repository_url: string;
  issue_number: number;
  title: string;
  state: "open" | "closed";
  labels: string[];
  url: string;
  captured_at: string;
  source_api_identity: string;
  snapshot_sha256: string;
  component_ids: string[];
  gap_candidate_ids: string[];
  source_ids: SourceIds & [unknown, ...unknown[]];
  [k: string]: unknown;
})[];
/**
 * @minItems 1
 * @maxItems 1
 */
export type PublicPortalConfigV3 = [
  RecordMetadata & {
    portal_config_id: string;
    default_component_view_id: string;
    allowed_issue_repositories: string[];
    evidence_hierarchy_version: string;
    evidence_hierarchies: {
      scientific_model: EvidenceClasses;
      software: EvidenceClasses;
      data: EvidenceClasses;
      validation: EvidenceClasses;
    };
    source_ids: SourceIds & [unknown, ...unknown[]];
    [k: string]: unknown;
  },
];
/**
 * @minItems 1
 */
export type EvidenceClasses = [string, ...string[]];

export interface PublicDataBundleV4 {
  works: PublicWorks;
  persons: PublicPersons;
  sources: PublicSources;
  organizations: PublicOrganizations;
  topics: PublicTopics;
  groups: PublicGroups;
  group_versions: PublicGroupVersions;
  historical_stages: PublicHistoricalStagesV3;
  memberships: PublicMemberships;
  person_relations: PublicPersonRelations;
  evidence_summaries: PublicEvidenceSummaries;
  routes: PublicRoutes;
  metrics: PublicMetrics;
  components: PublicComponentsV3;
  component_views: PublicComponentViewsV3;
  component_mappings: PublicComponentMappingsV3;
  component_state_events: PublicComponentStateEventsV3;
  component_version_contexts: PublicComponentVersionContextsV4;
  person_role_assertions: PublicPersonRoleAssertionsV3;
  gap_candidates: PublicGapCandidatesV3;
  issue_snapshots: PublicIssueSnapshotsV3;
  portal_config: PublicPortalConfigV3;
}
export interface RecordMetadata {
  record_version: string;
  public_status: "active" | "deprecated" | "withdrawn";
  provenance_class: "canonical_corpus" | "derived" | "project_authored";
  license_class:
    | "project_cc_by_4_0"
    | "third_party_metadata_source_terms"
    | "public_domain"
    | "link_only";
  last_verified_at: string;
  valid_from?: string;
  valid_to?: string | null;
  [k: string]: unknown;
}
export interface LocalizedText {
  ru?: TranslationEntry;
  en?: TranslationEntry;
  es?: TranslationEntry;
  "zh-Hans"?: TranslationEntry;
}
export interface TranslationEntry {
  text: string;
  status: "source" | "machine_draft" | "reviewed" | "approved" | "fallback_ru";
}
export interface Period {
  from: number | null;
  to: number | null;
}
