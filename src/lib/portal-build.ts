import { execFileSync } from "node:child_process";

export const UI_VERSION = "3.1.0-beta.1" as const;
export const UI_CHANNEL = "beta" as const;
export const UI_ACCEPTANCE_STATUS = "not_accepted" as const;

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

  return {
    schema_version: "1.0.0" as const,
    ui_version: UI_VERSION,
    channel: UI_CHANNEL,
    acceptance_status: UI_ACCEPTANCE_STATUS,
    data_release_id: dataReleaseId,
    source_commit: sourceCommit,
    source_timestamp: sourceTimestamp,
    acceptance_report_path: null,
    known_limitations: [
      "Owner acceptance for the five D-30 flows is not recorded.",
      "The v3 data release has no explicit component version contexts; production component-line resolution therefore remains unknown.",
      "Broad-audience usability has not been independently validated.",
    ],
  };
}
