import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { describe, expect, it } from "vitest";

import { getPortalBuild } from "../src/lib/portal-build";

const schema = JSON.parse(
  readFileSync(resolve("schemas/ui/portal-build.schema.json"), "utf8"),
);

function validator() {
  const ajv = new Ajv2020({ allErrors: true, strict: true });
  addFormats(ajv);
  return ajv.compile(schema);
}

describe("portal UI build identity", () => {
  it("publishes a valid beta identity independently from the data release", () => {
    const validate = validator();
    const build = getPortalBuild("3.0.0+20260808");

    expect(validate(build), JSON.stringify(validate.errors)).toBe(true);
    expect(build).toMatchObject({
      ui_version: "3.1.0-beta.1",
      channel: "beta",
      acceptance_status: "not_accepted",
      data_release_id: "3.0.0+20260808",
      accepted_candidate_commit: null,
      acceptance_report_path: null,
    });
    const sourceRef = process.env.GITHUB_SHA ?? "HEAD";
    const expectedCommit = execFileSync(
      "git",
      ["rev-parse", `${sourceRef}^{commit}`],
      { encoding: "utf8" },
    ).trim();
    expect(build.source_commit).toBe(expectedCommit);
    expect(Number.isNaN(Date.parse(build.source_timestamp))).toBe(false);
  });

  it("accepts stable metadata only with an exact accepted candidate and report", () => {
    const validate = validator();
    const stable = {
      ...getPortalBuild("3.0.0+20260808"),
      ui_version: "3.1.0",
      channel: "stable",
      acceptance_status: "accepted",
      accepted_candidate_commit: "a".repeat(40),
      acceptance_report_path: "docs/PORTAL_OWNER_ACCEPTANCE_20260811.md",
    };
    expect(validate(stable), JSON.stringify(validate.errors)).toBe(true);

    const invalidBeta = {
      ...getPortalBuild("3.0.0+20260808"),
      acceptance_report_path: "docs/PREMATURE.md",
    };
    expect(validate(invalidBeta)).toBe(false);
  });

  it("rejects a stable UI without accepted owner evidence", () => {
    const validate = validator();
    const invalid = {
      ...getPortalBuild("3.0.0+20260808"),
      channel: "stable",
    };

    expect(validate(invalid)).toBe(false);
    expect(validate.errors?.map((error) => error.instancePath)).toContain(
      "/acceptance_status",
    );
  });

  it("drops the v3-only context limitation for a v4 data release", () => {
    const build = getPortalBuild("4.0.0+20260812");
    expect(build.known_limitations).not.toContainEqual(
      expect.stringContaining("v3 data release"),
    );
    expect(build.known_limitations).toContain(
      "Owner acceptance for the five D-30 flows is not recorded.",
    );
  });
});
