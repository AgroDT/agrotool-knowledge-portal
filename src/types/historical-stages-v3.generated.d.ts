// Generated from schemas/v3/historical_stages.schema.json. Do not edit manually.

export type ComponentIds = string[];
export type StageIds = string[];
export type EvidenceIds = string[];
export type SourceIds = string[];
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
