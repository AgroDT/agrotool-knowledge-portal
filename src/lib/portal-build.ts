import { execFileSync } from "node:child_process";

export type UiChannel = "beta" | "stable";
export type UiAcceptanceStatus = "not_accepted" | "accepted";

export const UI_VERSION: string = "3.1.0-beta.1";
export const UI_CHANNEL: UiChannel = "beta";
export const UI_ACCEPTANCE_STATUS: UiAcceptanceStatus = "not_accepted";
export const UI_ACCEPTED_CANDIDATE_COMMIT: string | null = null;
export const UI_ACCEPTANCE_REPORT_PATH: string | null = null;
export const UI_KNOWN_LIMITATIONS = [
  "Owner acceptance for the five D-30 flows is not recorded.",
  "Broad-audience usability has not been independently validated.",
] as const;
const V3_CONTEXT_LIMITATION =
  "The v3 data release has no explicit component version contexts; production component-line resolution therefore remains unknown.";

function gitValue(args: string[]): string {
  return execFileSync("git", args, {
    cwd: process.cwd(),
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  }).trim();
}

export function getPortalBuild(dataReleaseId: string) {
  const sourceRef = process.env.GITHUB_SHA ?? "HEAD";
  const sourceCommit = gitValue(["rev-parse", `${sourceRef}^{commit}`]);
  const sourceTimestamp = gitValue([
    "show",
    "-s",
    "--format=%cI",
    sourceCommit,
  ]);

  const knownLimitations: string[] = [UI_KNOWN_LIMITATIONS[0]];
  if (/^3\./u.test(dataReleaseId)) {
    knownLimitations.push(V3_CONTEXT_LIMITATION);
  }
  knownLimitations.push(UI_KNOWN_LIMITATIONS[1]);

  return {
    schema_version: "1.0.0" as const,
    ui_version: UI_VERSION,
    channel: UI_CHANNEL,
    acceptance_status: UI_ACCEPTANCE_STATUS,
    data_release_id: dataReleaseId,
    source_commit: sourceCommit,
    source_timestamp: sourceTimestamp,
    accepted_candidate_commit: UI_ACCEPTED_CANDIDATE_COMMIT,
    acceptance_report_path: UI_ACCEPTANCE_REPORT_PATH,
    known_limitations: knownLimitations,
  };
}
