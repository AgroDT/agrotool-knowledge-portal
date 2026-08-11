// Generated from schemas/ui/owner-acceptance.schema.json. Do not edit manually.

export interface AgroToolPortalD48D49OwnerAcceptance {
  schema_version: "1.0.0";
  decision: "accepted";
  owner: string;
  accepted_at: string;
  ui_version: string;
  data_release_id: string;
  reviewed_commit: string;
  deployed_url: string;
  report_path: string;
  owner_evidence_url: string;
  external_usability_validation_claimed: false;
  /**
   * @minItems 1
   */
  acknowledged_limitations: [string, ...string[]];
  /**
   * @minItems 5
   * @maxItems 5
   */
  flows: [Flow, Flow, Flow, Flow, Flow];
}
/**
 * This interface was referenced by `AgroToolPortalD48D49OwnerAcceptance`'s JSON-Schema
 * via the `definition` "flow".
 */
export interface Flow {
  flow_id:
    | "development-history"
    | "component-state"
    | "methods-publications"
    | "people-groups"
    | "open-work";
  decision: "pass";
  desktop_1440x900: Desktop;
  mobile_390x844: Mobile;
  no_javascript: NoJavaScript;
  /**
   * @maxItems 0
   */
  critical_blocks: [];
  notes: string;
}
/**
 * This interface was referenced by `AgroToolPortalD48D49OwnerAcceptance`'s JSON-Schema
 * via the `definition` "desktop".
 */
export interface Desktop {
  understood_claims: true;
  task_completed: true;
  evidence_source_reached: true;
  url_locale_preserved: true;
}
/**
 * This interface was referenced by `AgroToolPortalD48D49OwnerAcceptance`'s JSON-Schema
 * via the `definition` "mobile".
 */
export interface Mobile {
  understood_claims: true;
  task_completed: true;
  evidence_source_reached: true;
  url_locale_preserved: true;
  no_horizontal_overflow: true;
  primary_task_first_viewport: true;
}
/**
 * This interface was referenced by `AgroToolPortalD48D49OwnerAcceptance`'s JSON-Schema
 * via the `definition` "noJavaScript".
 */
export interface NoJavaScript {
  content_available: true;
  navigation_available: true;
  evidence_source_reached: true;
}
