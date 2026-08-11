import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import {
  validateDataReleaseTag,
  validateUiReleaseTag,
} from "../scripts/lib/tag-validation.mjs";

const acceptedUi = {
  ui_version: "3.1.0",
  channel: "stable",
  acceptance_status: "accepted",
  accepted_candidate_commit: "c".repeat(40),
  acceptance_report_path: "docs/PORTAL_V3_1_OWNER_ACCEPTANCE_20260810.md",
  source_commit: "a".repeat(40),
};

describe("release tag namespaces", () => {
  it("publishes both data and UI tag triggers in the Pages workflow", () => {
    const workflow = readFileSync(
      resolve(".github", "workflows", "pages.yml"),
      "utf8",
    );
    expect(workflow).toContain('- "v*"');
    expect(workflow).toContain('- "portal-ui-v*"');
  });

  it("accepts the immutable data tag mapping", () => {
    expect(
      validateDataReleaseTag({
        refName: "v3.0.0-20260808",
        pointer: {
          channel: "stable",
          release_id: "3.0.0+20260808",
        },
        manifest: { release_id: "3.0.0+20260808" },
      }),
    ).toBe("DATA_RELEASE_TAG_OK v3.0.0-20260808");
  });

  it("accepts an exact accepted UI tag and source commit", () => {
    expect(
      validateUiReleaseTag({
        refName: "portal-ui-v3.1.0",
        portalBuild: acceptedUi,
        sourceCommit: "A".repeat(40),
      }),
    ).toBe("UI_RELEASE_TAG_OK portal-ui-v3.1.0");
  });

  it.each([
    ["beta channel", { ...acceptedUi, channel: "beta" }, "channel=stable"],
    [
      "missing acceptance",
      { ...acceptedUi, acceptance_status: "not_accepted" },
      "acceptance_status=accepted",
    ],
    [
      "missing report",
      { ...acceptedUi, acceptance_report_path: null },
      "dated acceptance report",
    ],
    [
      "missing accepted candidate",
      { ...acceptedUi, accepted_candidate_commit: null },
      "accepted beta candidate",
    ],
    [
      "prerelease version",
      { ...acceptedUi, ui_version: "3.1.0-beta.1" },
      "stable SemVer",
    ],
  ])("rejects %s", (_label, portalBuild, message) => {
    expect(() =>
      validateUiReleaseTag({
        refName: `portal-ui-v${portalBuild.ui_version}`,
        portalBuild,
        sourceCommit: "a".repeat(40),
      }),
    ).toThrow(message);
  });

  it("rejects a tag or source commit mismatch", () => {
    expect(() =>
      validateUiReleaseTag({
        refName: "portal-ui-v3.2.0",
        portalBuild: acceptedUi,
        sourceCommit: "a".repeat(40),
      }),
    ).toThrow("UI tag mismatch");
    expect(() =>
      validateUiReleaseTag({
        refName: "portal-ui-v3.1.0",
        portalBuild: acceptedUi,
        sourceCommit: "b".repeat(40),
      }),
    ).toThrow("UI source commit mismatch");
  });
});
