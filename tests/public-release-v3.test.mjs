import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { syntheticV3ReleaseDirectory } from "../scripts/build-v3-synthetic-release.mjs";
import { validateRelease } from "../scripts/lib/release-validation.mjs";
import { stableJson } from "../scripts/lib/stable-json.mjs";

const workingRoot = resolve(".cache", "release-v3-validation-tests");

async function copyFixture(name) {
  const target = join(workingRoot, name);
  await rm(target, { recursive: true, force: true });
  await cp(syntheticV3ReleaseDirectory, target, { recursive: true });
  return target;
}

async function mutateJson(root, relativePath, mutation) {
  const path = join(root, relativePath);
  const value = JSON.parse(await readFile(path, "utf8"));
  mutation(value);
  await writeFile(path, stableJson(value), "utf8");
}

beforeAll(async () => {
  await mkdir(workingRoot, { recursive: true });
});

afterAll(async () => {
  await rm(workingRoot, { recursive: true, force: true });
});

describe("public release contract v3", () => {
  it("accepts the committed synthetic map-and-evidence fixture", async () => {
    const result = await validateRelease(syntheticV3ReleaseDirectory);
    expect(result.errors).toEqual([]);
    expect(result.valid).toBe(true);
    expect(result.counts).toMatchObject({
      components: 5,
      component_views: 2,
      component_state_events: 4,
      person_role_assertions: 2,
      gap_candidates: 2,
      issue_snapshots: 1,
      portal_config: 1,
    });
  });

  it("keeps the overview choice in one portal config and exposes alternatives", async () => {
    const [views, config, events] = await Promise.all([
      readFile(
        join(syntheticV3ReleaseDirectory, "json", "component_views.json"),
        "utf8",
      ).then(JSON.parse),
      readFile(
        join(syntheticV3ReleaseDirectory, "json", "portal_config.json"),
        "utf8",
      ).then(JSON.parse),
      readFile(
        join(
          syntheticV3ReleaseDirectory,
          "json",
          "component_state_events.json",
        ),
        "utf8",
      ).then(JSON.parse),
    ]);
    expect(config).toHaveLength(1);
    expect(config[0].default_component_view_id).toBe("CVOVERVIEW");
    expect(views.map((view) => view.component_view_id)).toEqual([
      "CVOVERVIEW",
      "CVSCIENTIFIC",
    ]);
    expect(
      events.filter((event) => event.component_id === "CMPWEATHER"),
    ).toEqual([]);
  });

  it.each([
    [
      "a dangling default view",
      "json/portal_config.json",
      (rows) => {
        rows[0].default_component_view_id = "CVMISSING";
      },
      "dangling reference CVMISSING",
    ],
    [
      "multiple portal configurations",
      "json/portal_config.json",
      (rows) => {
        rows.push({ ...rows[0], portal_config_id: "PCV3OTHER" });
      },
      "exactly one configuration is required",
    ],
    [
      "a manifest default that differs from portal config",
      "release.json",
      (manifest) => {
        manifest.filters.default_component_view_id = "CVSCIENTIFIC";
      },
      "manifest default component view mismatch",
    ],
    [
      "a dangling component mapping",
      "json/component_mappings.json",
      (rows) => {
        rows[0].component_id = "CMPMISSING";
      },
      "dangling reference CMPMISSING",
    ],
    [
      "a candidate mapping without confidence",
      "json/component_mappings.json",
      (rows) => {
        rows.find((row) => row.mapping_status === "candidate").confidence =
          null;
      },
      "candidate lacks confidence",
    ],
    [
      "a mapping target from another system line",
      "json/component_mappings.json",
      (rows) => {
        rows[0].line = "validation";
      },
      "target kind software_module is invalid for validation",
    ],
    [
      "a software evidence class in the scientific hierarchy",
      "json/component_state_events.json",
      (rows) => {
        rows[0].evidence_class = "signed_release_manifest";
      },
      "is not in the scientific_model hierarchy",
    ],
    [
      "a mismatched evidence hierarchy version",
      "json/component_state_events.json",
      (rows) => {
        rows[0].evidence_hierarchy_version = "9.0.0";
      },
      "evidence hierarchy version mismatch",
    ],
    [
      "a state value from another system line",
      "json/component_state_events.json",
      (rows) => {
        rows[0].state_value = "available";
      },
      "state available is invalid for scientific_model",
    ],
    [
      "a non-reciprocal conflict link",
      "json/component_state_events.json",
      (rows) => {
        rows.find(
          (row) => row.component_state_event_id === "CSEWATERVALB",
        ).conflict_event_ids = [];
      },
      "conflict link CSEWATERVALB is not reciprocal",
    ],
    [
      "state evidence bound to another subject",
      "json/component_state_events.json",
      (rows) => {
        rows[0].evidence_summary_ids = ["ETEST009"];
      },
      "evidence is not bound to its component and sources",
    ],
    [
      "a person role inferred without person-bound evidence",
      "json/person_role_assertions.json",
      (rows) => {
        rows[0].evidence_summary_ids = ["ETEST007"];
      },
      "role evidence is not bound to its person and sources",
    ],
    [
      "a non-allowlisted issue repository",
      "json/issue_snapshots.json",
      (rows) => {
        rows[0].repository = "Example/not-allowed";
        rows[0].repository_url = "https://github.com/Example/not-allowed";
        rows[0].url = "https://github.com/Example/not-allowed/issues/1";
      },
      "repository Example/not-allowed is not allowlisted",
    ],
    [
      "an issue URL that does not match its identity",
      "json/issue_snapshots.json",
      (rows) => {
        rows[0].url = `${rows[0].repository_url}/issues/2`;
      },
      "issue URL mismatch",
    ],
    [
      "an issue snapshot captured after the release",
      "json/issue_snapshots.json",
      (rows) => {
        rows[0].captured_at = "2026-08-08T00:00:00Z";
      },
      "captured_at is after snapshot",
    ],
    [
      "readiness metadata on an issue snapshot",
      "json/issue_snapshots.json",
      (rows) => {
        rows[0].newcomer_ready = true;
      },
      "must NOT have unevaluated properties",
    ],
    [
      "an archived gap without a reason",
      "json/gap_candidates.json",
      (rows) => {
        rows.find((row) => row.lifecycle_status === "rejected").archive_reason =
          null;
      },
      "must be string",
    ],
    [
      "a view with incorrect roots",
      "json/component_views.json",
      (rows) => {
        rows[0].root_component_ids = ["CMPWATER"];
      },
      "root_component_ids do not match hierarchy roots",
    ],
    [
      "a cyclic component view",
      "json/component_views.json",
      (rows) => {
        rows[0].edges.push({
          parent_component_id: "CMPWATER",
          child_component_id: "CMPAGRO",
        });
        rows[0].root_component_ids = [];
      },
      "component hierarchy has a cycle",
    ],
    [
      "a stage evidence class outside affected lines",
      "json/historical_stages.json",
      (rows) => {
        rows[0].evidence_class = "data_release_manifest";
      },
      "evidence class is not valid for an affected line",
    ],
    [
      "an unknown state encoded as a negative event",
      "json/component_state_events.json",
      (rows) => {
        rows[0].state_value = "unknown";
      },
      "must be equal to one of the allowed values",
    ],
    [
      "a machine event promoted to verified",
      "json/component_state_events.json",
      (rows) => {
        rows[0].assertion_status = "verified";
      },
      "must be equal to one of the allowed values",
    ],
    [
      "an incomplete v3 schema inventory",
      "release.json",
      (manifest) => {
        delete manifest.schema_versions.issue_snapshots;
      },
      "release.schema_versions.issue_snapshots: expected 3.0.0",
    ],
  ])("rejects %s", async (name, relativePath, mutation, expectedError) => {
    const target = await copyFixture(`negative-${name.replaceAll(" ", "-")}`);
    await mutateJson(target, relativePath, mutation);
    const result = await validateRelease(target);
    expect(result.valid).toBe(false);
    expect(result.errors.join("\n")).toContain(expectedError);
  });

  it("rejects a missing mandatory v3 table without throwing", async () => {
    const target = await copyFixture("negative-missing-v3-table");
    await rm(join(target, "json", "component_views.json"));
    const result = await validateRelease(target);
    expect(result.valid).toBe(false);
    expect(result.errors.join("\n")).toContain(
      "json/component_views.json: missing or invalid JSON",
    );
  });
});
