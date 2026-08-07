// Generated from schemas/v3/component_mappings.schema.json. Do not edit manually.

export type SystemLine =
  "scientific_model" | "software" | "data" | "validation";
export type VersionApplicability =
  | {
      kind: "exact";
      version: VersionId;
    }
  | {
      kind: "range";
      from: VersionId;
      to: VersionId;
    };
export type VersionId = string;
export type EvidenceIds = string[];
export type SourceIds = string[];
export type PublicComponentMappingsV3 = (RecordMetadata & {
  component_mapping_id: string;
  component_id: string;
  line: SystemLine;
  target_kind:
    | "software_module"
    | "software_artifact"
    | "topic"
    | "dataset"
    | "validation_record"
    | "external_record";
  target_id: string;
  version_applicability: VersionApplicability;
  mapping_status: "source_asserted" | "candidate" | "deprecated";
  confidence: "low" | "medium" | "high" | null;
  evidence_summary_ids: EvidenceIds & [unknown, ...unknown[]];
  source_ids: SourceIds & [unknown, ...unknown[]];
  derivation_method: string;
  derivation_version: string;
  [k: string]: unknown;
})[];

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
