// Generated from schemas/v3/person_role_assertions.schema.json. Do not edit manually.

export type EvidenceIds = string[];
export type SourceIds = string[];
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
export interface Period {
  from: number | null;
  to: number | null;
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
