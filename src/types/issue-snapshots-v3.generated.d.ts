// Generated from schemas/v3/issue_snapshots.schema.json. Do not edit manually.

export type SourceIds = string[];
export type PublicIssueSnapshotsV3 = (RecordMetadata & {
  issue_snapshot_id: string;
  repository: string;
  repository_url: string;
  issue_number: number;
  title: string;
  state: "open" | "closed";
  labels: string[];
  url: string;
  captured_at: string;
  source_api_identity: string;
  snapshot_sha256: string;
  component_ids: string[];
  gap_candidate_ids: string[];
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
