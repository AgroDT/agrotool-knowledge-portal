import { copyFile, readFile, writeFile } from "node:fs/promises";
import { basename, dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import {
  filesRecursively,
  mediaType,
  renderCsv,
  renderStaticPng,
  renderStaticSvg,
} from "./build-synthetic-release.mjs";
import { buildSyntheticV3Release } from "./build-v3-synthetic-release.mjs";
import { definitionsForManifest } from "./lib/release-validation.mjs";
import { sha256, stableJson } from "./lib/stable-json.mjs";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const schemaRoot = join(repositoryRoot, "schemas");
export const syntheticV4ReleaseId = "0.0.0-synthetic-v4+20260812";
export const syntheticV4ReleaseDirectory = join(
  repositoryRoot,
  "tests",
  "fixtures",
  "public-release",
  syntheticV4ReleaseId,
);

const snapshotDate = "2026-08-12";
const hierarchyVersion = "1.0.0";
const lines = ["scientific_model", "software", "data", "validation"];
const schemaBaseUrl =
  "https://agrodt.github.io/agrotool-knowledge-portal/schemas";

function localized(text) {
  return {
    ru: { text, status: "source" },
    en: { text, status: "approved" },
    es: { text, status: "approved" },
    "zh-Hans": { text, status: "approved" },
  };
}

function contextsFor(components) {
  return components
    .filter((component) => component.lifecycle_status === "active")
    .flatMap((component) =>
      lines.map((line) => ({
        record_version: "4.0.0",
        public_status: "active",
        provenance_class: "project_authored",
        license_class: "project_cc_by_4_0",
        last_verified_at: snapshotDate,
        component_version_context_id:
          `CVC${component.component_id.replace(/^CMP/u, "")}_${line}`.toUpperCase(),
        component_id: component.component_id,
        line,
        target_version: "1.0.0",
        version_scheme: "semver",
        labels: localized(
          `Synthetic ${component.component_id} ${line} context 1.0.0`,
        ),
        is_default: true,
        evidence_hierarchy_version: hierarchyVersion,
        evidence_summary_ids: [component.evidence_summary_ids[0]],
        source_ids: [component.source_ids[0]],
        limitations: localized(
          "Synthetic contract fixture only; not an AgroTool production fact.",
        ),
      })),
    )
    .sort((left, right) =>
      left.component_version_context_id.localeCompare(
        right.component_version_context_id,
        "en",
      ),
    );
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

export async function buildSyntheticV4Release(
  outputDirectory = syntheticV4ReleaseDirectory,
  options = {},
) {
  const output = resolve(outputDirectory);
  const releaseId = options.releaseId ?? syntheticV4ReleaseId;
  await buildSyntheticV3Release(output);

  const components = JSON.parse(
    await readFile(join(output, "json", "components.json"), "utf8"),
  );
  const contexts = contextsFor(components);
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
    "# Synthetic v4 release changelog\n\n- Adds fixture-only component version contexts for end-to-end intake rehearsal.\n- Contains no private data and no AgroTool production facts.\n",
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
      renderStaticSvg(graph, releaseId),
      "utf8",
    );
    await writeFile(
      join(output, "static", `${name}.png`),
      renderStaticPng(graph, releaseId),
    );
  }

  const baseManifest = JSON.parse(
    await readFile(join(output, "release.json"), "utf8"),
  );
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
    snapshot_date: snapshotDate,
    schema_versions: schemaVersions,
    algorithm_versions: {
      ...baseManifest.algorithm_versions,
      component_state_resolution: "component-state-resolver-v2.0.0",
    },
    counts,
    filters: {
      ...baseManifest.filters,
      fixture_kind: "synthetic_v4_context_intake",
    },
    license_summary: licenseSummary,
    artifacts,
    warnings: [
      "Synthetic v4 fixture; not a scientific or production release.",
      "All component version contexts exist only to test the public intake contract.",
    ],
  };
  await writeFile(join(output, "release.json"), stableJson(release), "utf8");

  const checksumFiles = (await filesRecursively(output)).filter(
    (path) => !path.endsWith(`${sep}checksums.sha256`),
  );
  const checksumLines = [];
  for (const path of checksumFiles) {
    checksumLines.push(
      `${sha256(await readFile(path))}  ${relative(output, path).split(sep).join("/")}`,
    );
  }
  await writeFile(
    join(output, "checksums.sha256"),
    `${checksumLines.join("\n")}\n`,
    "utf8",
  );
  return output;
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const target = process.argv[2]
    ? resolve(process.argv[2])
    : syntheticV4ReleaseDirectory;
  await buildSyntheticV4Release(target);
  console.log(`SYNTHETIC_V4_RELEASE_OK ${target}`);
}
