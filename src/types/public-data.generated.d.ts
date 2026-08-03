// Generated from schemas/v1/public-data.schema.json. Do not edit manually.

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

export interface PublicDataBundle {
  works: PublicWorks;
  persons: PublicPersons;
  sources: PublicSources;
  organizations: PublicOrganizations;
  topics: PublicTopics;
  groups: PublicGroups;
  group_versions: PublicGroupVersions;
  memberships: PublicMemberships;
  person_relations: PublicPersonRelations;
  evidence_summaries: PublicEvidenceSummaries;
  routes: PublicRoutes;
  metrics: PublicMetrics;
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
