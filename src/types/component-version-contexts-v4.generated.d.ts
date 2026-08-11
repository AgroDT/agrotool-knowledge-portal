// Generated from schemas/v4/component_version_contexts.schema.json. Do not edit manually.

export type EvidenceIds = string[];
export type SourceIds = string[];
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
