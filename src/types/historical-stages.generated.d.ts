// Generated from schemas/v2/historical_stages.schema.json. Do not edit manually.

export type EvidenceIds = string[];
export type SourceIds = string[];
export type PublicHistoricalStages = (RecordMetadata & {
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
  group_ids: string[];
  group_version_ids: string[];
  person_ids: string[];
  work_ids: string[];
  topic_ids: string[];
  predecessor_stage_ids: string[];
  successor_stage_ids: string[];
  evidence_summary_ids: EvidenceIds & [unknown, ...unknown[]];
  derivation_method: string;
  derivation_version: string;
  limitations: LocalizedText;
  source_ids: SourceIds & [unknown, ...unknown[]];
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
