import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { describe, expect, it } from "vitest";

import {
  acceptanceRecordPath,
  ownerAcceptanceFlowIds,
  validateAcceptanceActivationPaths,
  validateOwnerAcceptanceRecord,
  validateStableUiDataContext,
} from "../scripts/lib/ui-acceptance.mjs";

const reviewedCommit = "a".repeat(40);
const reportPath = "docs/PORTAL_V3_1_OWNER_ACCEPTANCE_20260811.md";
const dataReleaseId = "4.0.0+20260811";
const knownLimitations = [
  "Broad-audience usability has not been independently validated.",
];

function flow(flowId) {
  return {
    flow_id: flowId,
    decision: "pass",
    desktop_1440x900: {
      understood_claims: true,
      task_completed: true,
      evidence_source_reached: true,
      url_locale_preserved: true,
    },
    mobile_390x844: {
      understood_claims: true,
      task_completed: true,
      evidence_source_reached: true,
      url_locale_preserved: true,
      no_horizontal_overflow: true,
      primary_task_first_viewport: true,
    },
    no_javascript: {
      content_available: true,
      navigation_available: true,
      evidence_source_reached: true,
    },
    critical_blocks: [],
    notes: "Owner-reviewed contract fixture.",
  };
}

function record() {
  return {
    schema_version: "1.0.0",
    decision: "accepted",
    owner: "Portal owner",
    accepted_at: "2026-08-11T16:00:00+03:00",
    ui_version: "3.1.0",
    data_release_id: dataReleaseId,
    reviewed_commit: reviewedCommit,
    deployed_url: "https://agrodt.github.io/agrotool-knowledge-portal/",
    report_path: reportPath,
    owner_evidence_url:
      "https://github.com/AgroDT/agrotool-knowledge-portal/pull/99#issuecomment-123",
    external_usability_validation_claimed: false,
    acknowledged_limitations: knownLimitations,
    flows: ownerAcceptanceFlowIds.map(flow),
  };
}

const portalBuild = {
  ui_version: "3.1.0",
  data_release_id: dataReleaseId,
  accepted_candidate_commit: reviewedCommit,
  acceptance_report_path: reportPath,
  known_limitations: knownLimitations,
};

describe("D-48/D-49 owner acceptance", () => {
  it("validates a complete dated record and its exact portal identity", () => {
    const ajv = new Ajv2020({ allErrors: true, strict: true });
    addFormats(ajv);
    const validate = ajv.compile(
      JSON.parse(
        readFileSync(
          resolve("schemas/ui/owner-acceptance.schema.json"),
          "utf8",
        ),
      ),
    );
    const accepted = record();
    expect(validate(accepted), ajv.errorsText(validate.errors)).toBe(true);
    expect(
      validateOwnerAcceptanceRecord({ record: accepted, portalBuild }),
    ).toBe(`UI_OWNER_ACCEPTANCE_OK ${reviewedCommit}`);
    expect(acceptanceRecordPath(reportPath)).toBe(
      "docs/PORTAL_V3_1_OWNER_ACCEPTANCE_20260811.json",
    );
  });

  it("rejects missing flows, identity drift and unacknowledged limitations", () => {
    const invalid = record();
    invalid.flows = invalid.flows.slice(0, 4);
    invalid.reviewed_commit = "b".repeat(40);
    invalid.acknowledged_limitations = [];
    expect(() =>
      validateOwnerAcceptanceRecord({ record: invalid, portalBuild }),
    ).toThrow("each D-30 flow exactly once");
    expect(() =>
      validateOwnerAcceptanceRecord({ record: invalid, portalBuild }),
    ).toThrow("reviewed commit differs");
    expect(() =>
      validateOwnerAcceptanceRecord({ record: invalid, portalBuild }),
    ).toThrow("omits known limitation");
  });

  it("allows only metadata changes between reviewed beta and stable activation", () => {
    expect(
      validateAcceptanceActivationPaths({
        paths: [
          reportPath,
          acceptanceRecordPath(reportPath),
          "docs/REPRODUCIBILITY_REPORT_20260811.md",
          "package.json",
          "package-lock.json",
          "src/lib/portal-build.ts",
        ],
        reportPath,
      }),
    ).toBe("UI_ACCEPTANCE_ACTIVATION_OK 6 files");

    expect(() =>
      validateAcceptanceActivationPaths({
        paths: [
          reportPath,
          acceptanceRecordPath(reportPath),
          "src/lib/portal-build.ts",
          "src/pages/index.astro",
        ],
        reportPath,
      }),
    ).toThrow("changes reviewed product files");
    expect(() =>
      validateAcceptanceActivationPaths({
        paths: [reportPath, "src/lib/portal-build.ts"],
        reportPath,
      }),
    ).toThrow("omits required file");
  });

  it("allows beta on v3 but rejects stable UI without a complete v4 context release", () => {
    const v3Manifest = {
      release_id: "3.0.0+20260808",
      schema_versions: { public_data: "3.0.0" },
      counts: { components: 5 },
      artifacts: [],
    };
    expect(
      validateStableUiDataContext({
        portalBuild: { channel: "beta" },
        manifest: v3Manifest,
      }),
    ).toBe("UI_STABLE_DATA_CONTEXT_PENDING beta");
    expect(() =>
      validateStableUiDataContext({
        portalBuild: { channel: "stable" },
        manifest: v3Manifest,
      }),
    ).toThrow("requires a validated production v4 context release");
  });

  it("accepts stable UI only with the complete v4 context inventory", () => {
    const v4Manifest = {
      release_id: dataReleaseId,
      schema_versions: {
        public_data: "4.0.0",
        component_version_contexts: "4.0.0",
      },
      counts: { component_version_contexts: 20 },
      artifacts: [
        "json/component_version_contexts.json",
        "csv/component_version_contexts.csv",
        "schemas/component_version_contexts.schema.json",
        "schemas/public-data.schema.json",
      ].map((path) => ({ path })),
    };
    expect(
      validateStableUiDataContext({
        portalBuild: { channel: "stable" },
        manifest: v4Manifest,
      }),
    ).toBe(`UI_STABLE_DATA_CONTEXT_OK ${dataReleaseId}`);

    for (const field of ["public_data", "component_version_contexts"]) {
      const invalid = structuredClone(v4Manifest);
      delete invalid.schema_versions[field];
      expect(() =>
        validateStableUiDataContext({
          portalBuild: { channel: "stable" },
          manifest: invalid,
        }),
      ).toThrow(`${field} schema is not 4.0.0`);
    }

    const empty = structuredClone(v4Manifest);
    empty.counts.component_version_contexts = 0;
    expect(() =>
      validateStableUiDataContext({
        portalBuild: { channel: "stable" },
        manifest: empty,
      }),
    ).toThrow("component_version_contexts count is not positive");

    const incomplete = structuredClone(v4Manifest);
    incomplete.artifacts.pop();
    expect(() =>
      validateStableUiDataContext({
        portalBuild: { channel: "stable" },
        manifest: incomplete,
      }),
    ).toThrow("release manifest omits schemas/public-data.schema.json");
  });
});
