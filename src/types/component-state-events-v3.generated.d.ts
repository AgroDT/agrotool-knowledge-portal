// Generated from schemas/v3/component_state_events.schema.json. Do not edit manually.

export type SystemLine =
  "scientific_model" | "software" | "data" | "validation";
export type EvidenceIds = string[];
export type SourceIds = string[];
export type PublicComponentStateEventsV3 = (RecordMetadata & {
  component_state_event_id: string;
  component_id: string;
  line: SystemLine;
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
