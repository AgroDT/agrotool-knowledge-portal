import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { describe, expect, it } from "vitest";

import {
  validateComponentVersionContexts,
  type PublicComponentVersionContext,
} from "../src/lib/component-version-contexts";

const readSchema = (path: string) =>
  JSON.parse(readFileSync(resolve(path), "utf8"));

function context(
  id: string,
  overrides: Partial<PublicComponentVersionContext> = {},
): PublicComponentVersionContext & Record<string, unknown> {
  return {
    component_version_context_id: id,
    component_id: "CMPWATER",
    line: "software",
    target_version: "1.0.0",
    version_scheme: "semver",
    labels: { ru: { text: "Версия 1.0.0", status: "source" } },
    is_default: true,
    evidence_hierarchy_version: "1.0.0",
    evidence_summary_ids: ["E0001"],
    source_ids: ["S0001"],
    limitations: { ru: { text: "Публикационные сведения", status: "source" } },
    record_version: "4.0.0",
    public_status: "active",
    provenance_class: "project_authored",
    license_class: "project_cc_by_4_0",
    last_verified_at: "2026-08-10",
    ...overrides,
  };
}

describe("component version context contract", () => {
  it("validates the machine schema", () => {
    const ajv = new Ajv2020({
      allErrors: true,
      strict: true,
      allowUnionTypes: true,
    });
    addFormats(ajv);
    for (const path of [
      "schemas/v1/common.schema.json",
      "schemas/v3/component_mappings.schema.json",
      "schemas/v3/component_state_events.schema.json",
    ]) {
      ajv.addSchema(readSchema(path));
    }
    const validate = ajv.compile(
      readSchema("schemas/v4/component_version_contexts.schema.json"),
    );

    expect(validate([context("CVCWATER_SOFTWARE_1_0_0")])).toBe(true);
    expect(
      validate([
        context("CVCWATER_SOFTWARE_DOCUMENTED", {
          target_version: "soil_water_component_2014",
          version_scheme: "opaque",
        }),
      ]),
    ).toBe(true);
    expect(
      validate([
        context("CVCWATER_SOFTWARE_BAD", { target_version: "not-semver" }),
      ]),
    ).toBe(false);
  });

  it("requires exactly one default for every declared component-line scope", () => {
    const result = validateComponentVersionContexts({
      contexts: [
        context("CVCWATER_SOFTWARE_A"),
        context("CVCWATER_SOFTWARE_B"),
      ],
      componentIds: ["CMPWATER"],
      lines: ["software", "validation"],
      evidenceHierarchyVersion: "1.0.0",
    });

    expect(result.valid).toBe(false);
    expect(result.errors).toContain(
      "CMPWATER/software: expected exactly one default version context, found 2",
    );
    expect(result.errors).toContain(
      "CMPWATER/validation: expected exactly one default version context, found 0",
    );
  });

  it("accepts one default per scope and rejects hierarchy drift", () => {
    const valid = validateComponentVersionContexts({
      contexts: [
        context("CVCWATER_SOFTWARE"),
        context("CVCWATER_VALIDATION", { line: "validation" }),
      ],
      componentIds: ["CMPWATER"],
      lines: ["software", "validation"],
      evidenceHierarchyVersion: "1.0.0",
    });
    expect(valid).toEqual({ valid: true, errors: [] });

    const invalid = validateComponentVersionContexts({
      contexts: [
        context("CVCWATER_SOFTWARE", {
          evidence_hierarchy_version: "2.0.0",
        }),
      ],
      componentIds: ["CMPWATER"],
      lines: ["software"],
      evidenceHierarchyVersion: "1.0.0",
    });
    expect(invalid.valid).toBe(false);
    expect(invalid.errors[0]).toContain("differs from portal_config");
  });

  it("allows historical contexts but rejects a non-active default", () => {
    const historical = context("CVCLEGACY_SOFTWARE", {
      component_id: "CMPLEGACY",
      public_status: "deprecated",
      is_default: false,
    });
    expect(
      validateComponentVersionContexts({
        contexts: [context("CVCWATER_SOFTWARE"), historical],
        componentIds: ["CMPWATER"],
        allowedComponentIds: ["CMPWATER", "CMPLEGACY"],
        lines: ["software"],
        evidenceHierarchyVersion: "1.0.0",
      }),
    ).toEqual({ valid: true, errors: [] });

    const invalid = validateComponentVersionContexts({
      contexts: [{ ...historical, is_default: true }],
      componentIds: [],
      allowedComponentIds: ["CMPLEGACY"],
      lines: ["software"],
      evidenceHierarchyVersion: "1.0.0",
    });
    expect(invalid.valid).toBe(false);
    expect(invalid.errors).toContain(
      "CVCLEGACY_SOFTWARE: a non-active context cannot be the default",
    );
  });
});
