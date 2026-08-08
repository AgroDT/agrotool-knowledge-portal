// Generated from schemas/v3/component_views.schema.json. Do not edit manually.

export type ComponentIds = string[];
export type EvidenceIds = string[];
export type SourceIds = string[];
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
  component_ids: ComponentIds;
  root_component_ids: ComponentIds & [unknown, ...unknown[]];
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
