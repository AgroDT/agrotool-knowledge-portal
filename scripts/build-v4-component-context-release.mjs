import { cp, copyFile, readFile, rm, writeFile } from "node:fs/promises";
import { basename, dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import {
  filesRecursively,
  mediaType,
  renderCsv,
  renderStaticPng,
  renderStaticSvg,
} from "./build-synthetic-release.mjs";
import { writeReleaseChecksums } from "./lib/data-release-protocol.mjs";
import { definitionsForManifest } from "./lib/release-validation.mjs";
import { sha256, stableJson } from "./lib/stable-json.mjs";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const releaseRoot = join(repositoryRoot, "public", "data", "releases");
const schemaRoot = join(repositoryRoot, "schemas");
const temporaryRoot = join(
  repositoryRoot,
  "tests",
  ".tmp",
  "v4-component-context-release",
);
const inputPath = join(
  repositoryRoot,
  "release-inputs",
  "portal-v4-component-context-allowlist-20260812.json",
);
const schemaBaseUrl =
  "https://agrodt.github.io/agrotool-knowledge-portal/schemas";
const lines = ["scientific_model", "software", "data", "validation"];
const semverPattern =
  /^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/u;
const releaseIdPattern =
  /^[0-9]+\.[0-9]+\.[0-9]+(?:-[0-9A-Za-z.-]+)?\+[0-9]{8}$/u;

export const v4ComponentContextPreviewId = "4.0.0-rc.1+20260812";
export const v4ComponentContextPreviewDirectory = join(
  releaseRoot,
  v4ComponentContextPreviewId,
);

const lineLabels = {
  scientific_model: { ru: "научная модель", en: "scientific model" },
  software: { ru: "программная реализация", en: "software" },
  data: { ru: "данные", en: "data" },
  validation: { ru: "валидация", en: "validation" },
};

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function assertExactKeys(value, expected, location) {
  const actual = Object.keys(value).sort();
  const required = [...expected].sort();
  assert(
    stableJson(actual) === stableJson(required),
    `${location}: unexpected or missing fields (${actual.join(", ")})`,
  );
}

function assertSafeOutput(output, releaseId) {
  const normalized = resolve(output);
  const inReleaseRoot = normalized.startsWith(`${resolve(releaseRoot)}${sep}`);
  const inTemporaryRoot = normalized.startsWith(
    `${resolve(temporaryRoot)}${sep}`,
  );
  assert(
    inReleaseRoot || inTemporaryRoot,
    `unsafe v4 release output: ${normalized}`,
  );
  if (inReleaseRoot) {
    assert(
      basename(normalized) === releaseId,
      "production release directory must match release ID",
    );
  }
}

function artifactSchemaId(path, definitions, graphVersion) {
  if (/^json\/graphs\/[a-z0-9_]+\.json$/u.test(path)) {
    return `${schemaBaseUrl}/v${graphVersion.split(".")[0]}/graphs.schema.json`;
  }
  const table = path.match(/^json\/([a-z0-9_]+)\.json$/u)?.[1];
  const definition = table ? definitions[table] : undefined;
  return definition
    ? `${schemaBaseUrl}/v${definition.version.split(".")[0]}/${definition.schema}`
    : null;
}

function validateInputShape(input) {
  assertExactKeys(
    input,
    [
      "schema_version",
      "release_id",
      "snapshot_date",
      "base_public_release_id",
      "base_release_manifest_sha256",
      "selection_algorithm",
      "decision_status",
      "decision_date",
      "decision_authority",
      "decision_scope",
      "evidence_hierarchy_version",
      "limitations_ru",
      "limitations_en",
      "contexts",
    ],
    "allowlist input",
  );
  assert(input.schema_version === "1.0.0", "unsupported allowlist schema");
  assert(releaseIdPattern.test(input.release_id), "invalid input release ID");
  assert(
    /^\d{4}-\d{2}-\d{2}$/u.test(input.snapshot_date),
    "invalid snapshot date",
  );
  assert(
    input.decision_status === "owner_confirmed" &&
      input.decision_authority === "project_owner" &&
      input.decision_scope === "latest_publicly_documented_contexts",
    "allowlist decision is not owner-confirmed for the required scope",
  );
  assert(input.contexts.length > 0, "allowlist contexts are empty");
  for (const [index, context] of input.contexts.entries()) {
    assertExactKeys(
      context,
      [
        "component_version_context_id",
        "component_id",
        "line",
        "target_version",
        "version_scheme",
        "component_state_event_id",
        "is_default",
      ],
      `allowlist contexts[${index}]`,
    );
    assert(
      lines.includes(context.line),
      `${context.component_id}: invalid line`,
    );
    assert(
      context.is_default === true,
      `${context.component_id}: non-default row`,
    );
    assert(
      ["semver", "opaque"].includes(context.version_scheme),
      `${context.component_id}/${context.line}: invalid version scheme`,
    );
    if (context.version_scheme === "semver") {
      assert(
        semverPattern.test(context.target_version),
        `${context.component_id}/${context.line}: invalid SemVer`,
      );
    }
  }
}

async function loadAndValidateSelection(inputBytes) {
  const input = JSON.parse(inputBytes.toString("utf8"));
  validateInputShape(input);
  const baseRoot = join(releaseRoot, input.base_public_release_id);
  const baseManifestBytes = await readFile(join(baseRoot, "release.json"));
  assert(
    sha256(baseManifestBytes) === input.base_release_manifest_sha256,
    "base release manifest hash differs from the confirmed input",
  );
  const baseManifest = JSON.parse(baseManifestBytes.toString("utf8"));
  assert(
    baseManifest.release_id === input.base_public_release_id,
    "base release ID mismatch",
  );
  assert(
    /^[0-9a-f]{40}$/u.test(baseManifest.public_commit ?? ""),
    "base release is not finalized",
  );

  const [components, events, evidence, sources, portalConfig] =
    await Promise.all(
      [
        "components",
        "component_state_events",
        "evidence_summaries",
        "sources",
        "portal_config",
      ].map(async (name) =>
        JSON.parse(
          await readFile(join(baseRoot, "json", `${name}.json`), "utf8"),
        ),
      ),
    );
  const activeComponents = components.filter(
    ({ lifecycle_status, public_status }) =>
      lifecycle_status === "active" && public_status === "active",
  );
  const componentById = new Map(
    activeComponents.map((component) => [component.component_id, component]),
  );
  const eventById = new Map(
    events.map((event) => [event.component_state_event_id, event]),
  );
  const evidenceIds = new Set(
    evidence.map(({ evidence_summary_id }) => evidence_summary_id),
  );
  const sourceIds = new Set(sources.map(({ source_id }) => source_id));
  assert(portalConfig.length === 1, "expected exactly one portal config");
  assert(
    portalConfig[0].evidence_hierarchy_version ===
      input.evidence_hierarchy_version,
    "allowlist evidence hierarchy differs from portal config",
  );

  const expectedPairs = new Set(
    activeComponents.flatMap(({ component_id }) =>
      lines.map((line) => `${component_id}|${line}`),
    ),
  );
  const seenPairs = new Set();
  const seenIds = new Set();
  const contexts = input.contexts.map((selection) => {
    const pair = `${selection.component_id}|${selection.line}`;
    assert(expectedPairs.has(pair), `${pair}: pair is not active`);
    assert(!seenPairs.has(pair), `${pair}: duplicate default context`);
    seenPairs.add(pair);
    assert(
      !seenIds.has(selection.component_version_context_id),
      `${selection.component_version_context_id}: duplicate stable ID`,
    );
    seenIds.add(selection.component_version_context_id);

    const component = componentById.get(selection.component_id);
    const event = eventById.get(selection.component_state_event_id);
    assert(event, `${pair}: selected state event is missing`);
    assert(
      event.component_id === selection.component_id &&
        event.line === selection.line,
      `${pair}: selected event belongs to another component or line`,
    );
    assert(
      event.public_status === "active" &&
        event.version_applicability?.kind === "exact" &&
        event.version_applicability?.version === selection.target_version,
      `${pair}: selected version differs from the public state event`,
    );
    assert(
      event.evidence_hierarchy_version === input.evidence_hierarchy_version,
      `${pair}: event evidence hierarchy mismatch`,
    );
    assert(
      event.evidence_summary_ids.length > 0 &&
        event.evidence_summary_ids.every((id) => evidenceIds.has(id)),
      `${pair}: missing linked public evidence`,
    );
    assert(
      event.source_ids.length > 0 &&
        event.source_ids.every((id) => sourceIds.has(id)),
      `${pair}: missing linked public source`,
    );

    return {
      record_version: "4.0.0",
      public_status: "active",
      provenance_class: "project_authored",
      license_class: "project_cc_by_4_0",
      last_verified_at: input.decision_date,
      component_version_context_id: selection.component_version_context_id,
      component_id: selection.component_id,
      line: selection.line,
      target_version: selection.target_version,
      version_scheme: selection.version_scheme,
      labels: {
        ru: {
          text: `${component.labels.ru.text}: ${lineLabels[selection.line].ru} — ${selection.target_version}`,
          status: "source",
        },
        en: {
          text: `${component.labels.en.text}: ${lineLabels[selection.line].en} — ${selection.target_version}`,
          status: "machine_draft",
        },
      },
      is_default: true,
      evidence_hierarchy_version: input.evidence_hierarchy_version,
      evidence_summary_ids: [...event.evidence_summary_ids].sort(),
      source_ids: [...event.source_ids].sort(),
      limitations: {
        ru: { text: input.limitations_ru, status: "source" },
        en: { text: input.limitations_en, status: "machine_draft" },
      },
    };
  });
  assert(
    seenPairs.size === expectedPairs.size &&
      [...expectedPairs].every((pair) => seenPairs.has(pair)),
    "allowlist does not cover every active component-line pair",
  );
  return {
    input,
    baseRoot,
    baseManifest,
    contexts: contexts.sort((left, right) =>
      left.component_version_context_id.localeCompare(
        right.component_version_context_id,
        "en",
      ),
    ),
  };
}

export async function buildV4ComponentContextRelease(
  outputDirectory = v4ComponentContextPreviewDirectory,
  options = {},
) {
  const inputBytes = await readFile(inputPath);
  const { input, baseRoot, baseManifest, contexts } =
    await loadAndValidateSelection(inputBytes);
  const releaseId = options.releaseId ?? input.release_id;
  assert(releaseIdPattern.test(releaseId), "invalid output release ID");
  const output = resolve(outputDirectory);
  assertSafeOutput(output, releaseId);
  assert(
    resolve(baseRoot) !== output,
    "refusing to overwrite the base release",
  );

  await rm(output, { recursive: true, force: true });
  await cp(baseRoot, output, { recursive: true });
  await writeFile(
    join(output, "json", "component_version_contexts.json"),
    stableJson(contexts),
    "utf8",
  );
  await writeFile(
    join(output, "csv", "component_version_contexts.csv"),
    renderCsv(contexts, "component_version_context_id"),
    "utf8",
  );
  for (const name of [
    "component_version_contexts.schema.json",
    "public-data.schema.json",
  ]) {
    await copyFile(join(schemaRoot, "v4", name), join(output, "schemas", name));
  }
  await writeFile(
    join(output, "CHANGELOG.md"),
    `# Public data release ${releaseId}\n\n- Adds 20 owner-confirmed latest publicly documented component version contexts for five active components and four independent lines.\n- Reuses the exact public evidence/source links of the selected v3 state events.\n- Does not claim current implementation or availability, implementation quality, scientific validity, or field suitability.\n- Carries all other scientific tables from ${input.base_public_release_id} without modification.\n`,
    "utf8",
  );

  const graphFiles = (await filesRecursively(join(output, "json", "graphs")))
    .filter((path) => path.endsWith(".json"))
    .sort();
  for (const path of graphFiles) {
    const graph = JSON.parse(await readFile(path, "utf8"));
    const name = basename(path, ".json");
    await writeFile(
      join(output, "static", `${name}.svg`),
      renderStaticSvg(graph, releaseId, { synthetic: false }),
      "utf8",
    );
    await writeFile(
      join(output, "static", `${name}.png`),
      renderStaticPng(graph, releaseId),
    );
  }

  const schemaVersions = {
    ...baseManifest.schema_versions,
    component_version_contexts: "4.0.0",
    public_data: "4.0.0",
  };
  const definitions = definitionsForManifest({
    schema_versions: schemaVersions,
  });
  const bundle = {};
  for (const name of Object.keys(definitions).sort()) {
    bundle[name] = JSON.parse(
      await readFile(join(output, "json", `${name}.json`), "utf8"),
    );
  }
  const counts = Object.fromEntries(
    Object.entries(bundle).map(([name, rows]) => [name, rows.length]),
  );
  counts.graph_projections = graphFiles.length;
  const licenseSummary = {};
  for (const row of Object.values(bundle).flat()) {
    licenseSummary[row.license_class] =
      (licenseSummary[row.license_class] ?? 0) + 1;
  }

  const artifactFiles = (await filesRecursively(output)).filter(
    (path) =>
      !path.endsWith(`${sep}release.json`) &&
      !path.endsWith(`${sep}checksums.sha256`),
  );
  const artifacts = [];
  for (const path of artifactFiles) {
    const bytes = await readFile(path);
    const artifactPath = relative(output, path).split(sep).join("/");
    artifacts.push({
      path: artifactPath,
      media_type: mediaType(path),
      bytes: bytes.byteLength,
      sha256: sha256(bytes),
      schema_id: artifactSchemaId(
        artifactPath,
        definitions,
        schemaVersions.graphs,
      ),
    });
  }

  const release = {
    ...baseManifest,
    release_id: releaseId,
    snapshot_date: input.snapshot_date,
    public_commit: null,
    schema_versions: schemaVersions,
    algorithm_versions: {
      ...baseManifest.algorithm_versions,
      component_version_context_selection: input.selection_algorithm,
      component_state_resolution: "component-state-resolver-v2.0.0",
      v4_component_context_builder: "1.0.0",
    },
    counts,
    filters: {
      ...baseManifest.filters,
      base_public_release_id: input.base_public_release_id,
      base_public_release_manifest_sha256: input.base_release_manifest_sha256,
      component_version_context_allowlist_input_sha256: sha256(inputBytes),
      component_version_context_decision_status: input.decision_status,
      component_version_context_decision_date: input.decision_date,
      component_version_context_decision_authority: input.decision_authority,
      component_version_context_scope: input.decision_scope,
    },
    translation_completeness: {
      ...baseManifest.translation_completeness,
      es: 0,
      "zh-Hans": 0,
    },
    license_summary: licenseSummary,
    artifacts,
    warnings: [
      releaseId.includes("-")
        ? "Preview v4 release; it is not a stable data activation."
        : "Stable v4 payload built from the frozen owner-confirmed context allowlist through the two-commit release protocol.",
      "The project owner confirmed these 20 records only as the latest publicly documented component-line contexts on 2026-08-12.",
      "A context does not establish current implementation or software/data availability, implementation quality, scientific validity, or field suitability.",
      "The selected evidence remains bibliographic publication evidence; it does not independently validate the model or implementation.",
      "The five components remain project-authored corpus views, not a universal AgroTool ontology.",
      "Spanish and Chinese context translations are not approved and use visible Russian fallback behavior.",
      "Owner D-48/D-49 interface acceptance remains pending until this data candidate is deployed as an exact beta build.",
    ],
  };
  await writeFile(join(output, "release.json"), stableJson(release), "utf8");
  await writeReleaseChecksums(output);
  return output;
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const target = process.argv[2] ? resolve(process.argv[2]) : undefined;
  await buildV4ComponentContextRelease(target);
  console.log(
    `V4_COMPONENT_CONTEXT_RELEASE_OK ${target ?? v4ComponentContextPreviewDirectory}`,
  );
}
