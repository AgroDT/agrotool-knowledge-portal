// Generated from schemas/v3/gap_candidates.schema.json. Do not edit manually.

export type PublicGapCandidatesV3 = (RecordMetadata & {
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
