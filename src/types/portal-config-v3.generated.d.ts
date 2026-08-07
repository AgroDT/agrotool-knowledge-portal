// Generated from schemas/v3/portal_config.schema.json. Do not edit manually.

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
export type SourceIds = string[];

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
