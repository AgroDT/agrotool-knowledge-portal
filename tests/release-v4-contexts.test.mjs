import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { describe, expect, it } from "vitest";

import { syntheticV3Data } from "../scripts/build-v3-synthetic-release.mjs";
import {
  definitionsForManifest,
  publicDataVersionForDefinitions,
  validateV4Rules,
} from "../scripts/lib/release-validation.mjs";

const lines = ["scientific_model", "software", "data", "validation"];

function schemaFiles(root) {
  return readdirSync(root)
    .flatMap((name) => {
      const path = join(root, name);
      return statSync(path).isDirectory() ? schemaFiles(path) : [path];
    })
    .filter((path) => path.endsWith(".json"))
    .sort();
}

function localized(text) {
  return {
    ru: { text, status: "source" },
    en: { text, status: "approved" },
  };
}

function contextsFor(bundle) {
  return bundle.components.flatMap((component) =>
    lines.map((line) => ({
      record_version: "4.0.0",
      public_status: "active",
      provenance_class: "project_authored",
      license_class: "project_cc_by_4_0",
      last_verified_at: "2026-08-11",
      component_version_context_id:
        `CVC${component.component_id.replace(/^CMP/u, "")}_${line}`.toUpperCase(),
      component_id: component.component_id,
      line,
      target_version: "1.0.0",
      version_scheme: "semver",
      labels: localized(`${component.component_id} ${line} 1.0.0`),
      is_default: true,
      evidence_hierarchy_version: "1.0.0",
      evidence_summary_ids: [component.evidence_summary_ids[0]],
      source_ids: [component.source_ids[0]],
      limitations: localized("Synthetic contract fixture only."),
    })),
  );
}

function v4Bundle() {
  const { bundle } = syntheticV3Data();
  return {
    ...bundle,
    component_version_contexts: contextsFor(bundle),
  };
}

describe("v4 component-version-context release intake", () => {
  it("selects the v4 table inventory and validates the complete bundle schema", () => {
    const definitions = definitionsForManifest({
      schema_versions: { public_data: "4.0.0" },
    });
    expect(definitions.component_version_contexts).toEqual({
      schema: "component_version_contexts.schema.json",
      id: "component_version_context_id",
      version: "4.0.0",
    });
    expect(publicDataVersionForDefinitions(definitions)).toBe("4.0.0");

    const ajv = new Ajv2020({
      allErrors: true,
      strict: true,
      allowUnionTypes: true,
    });
    addFormats(ajv);
    for (const path of schemaFiles(resolve("schemas"))) {
      ajv.addSchema(JSON.parse(readFileSync(path, "utf8")));
    }
    const validate = ajv.getSchema(
      "https://agrodt.github.io/agrotool-knowledge-portal/schemas/v4/public-data.schema.json",
    );
    const bundle = v4Bundle();
    expect(validate(bundle), ajv.errorsText(validate.errors)).toBe(true);
    const errors = [];
    validateV4Rules(bundle, errors);
    expect(errors).toEqual([]);
  });

  it("fails closed on duplicate defaults and broken provenance references", () => {
    const bundle = v4Bundle();
    const first = bundle.component_version_contexts[0];
    bundle.component_version_contexts.push({
      ...first,
      component_version_context_id: `${first.component_version_context_id}_ALT`,
      evidence_hierarchy_version: "9.9.9",
      evidence_summary_ids: ["EMISSING"],
      source_ids: ["SMISSING"],
    });
    const errors = [];
    validateV4Rules(bundle, errors);
    expect(errors).toContain(
      `${first.component_id}/${first.line}: expected exactly one active default version context, found 2`,
    );
    expect(errors).toContain(
      `${first.component_version_context_id}_ALT: evidence hierarchy version differs from portal_config`,
    );
    expect(
      errors.some((error) => error.includes("dangling reference EMISSING")),
    ).toBe(true);
    expect(
      errors.some((error) => error.includes("dangling reference SMISSING")),
    ).toBe(true);
  });
});
