import { readFile, rm } from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import {
  buildV4ComponentContextRelease,
  v4ComponentContextPreviewDirectory,
  v4ComponentContextPreviewId,
} from "./build-v4-component-context-release.mjs";
import { filesRecursively } from "./build-synthetic-release.mjs";
import { validateRelease } from "./lib/release-validation.mjs";
import { sha256, stableJson } from "./lib/stable-json.mjs";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const temporaryRoot = join(
  repositoryRoot,
  "tests",
  ".tmp",
  "v4-component-context-release",
  "determinism",
);
const baseReleaseDirectory = join(
  repositoryRoot,
  "public",
  "data",
  "releases",
  "3.0.0+20260808",
);
const inputPath = join(
  repositoryRoot,
  "release-inputs",
  "portal-v4-component-context-allowlist-20260812.json",
);

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function readJson(path) {
  return JSON.parse(await readFile(path, "utf8"));
}

async function hashTree(root) {
  const result = new Map();
  for (const path of await filesRecursively(root)) {
    result.set(
      relative(root, path).split(sep).join("/"),
      sha256(await readFile(path)),
    );
  }
  return result;
}

function compareTrees(left, right, label) {
  const paths = [...new Set([...left.keys(), ...right.keys()])].sort();
  const differences = paths.filter(
    (path) => left.get(path) !== right.get(path),
  );
  assert(
    differences.length === 0,
    `${label} differs for ${differences.length} files: ${differences
      .slice(0, 20)
      .join(", ")}`,
  );
}

async function assertBaseScienceUnchanged(candidate) {
  const baseManifest = await readJson(
    join(baseReleaseDirectory, "release.json"),
  );
  for (const artifact of baseManifest.artifacts) {
    const isScientificTable =
      /^json\/(?:graphs\/)?[a-z0-9_]+\.json$/u.test(artifact.path) ||
      /^csv\/[a-z0-9_]+\.csv$/u.test(artifact.path) ||
      /^graphml\/[a-z0-9_]+\.graphml$/u.test(artifact.path);
    if (!isScientificTable) continue;
    const baseBytes = await readFile(join(baseReleaseDirectory, artifact.path));
    const candidateBytes = await readFile(join(candidate, artifact.path));
    assert(
      sha256(baseBytes) === sha256(candidateBytes),
      `${artifact.path}: v3 scientific payload changed`,
    );
  }
}

async function assertAllowlistSemantics(candidate) {
  const [inputBytes, input, manifest, contexts, events] = await Promise.all([
    readFile(inputPath),
    readJson(inputPath),
    readJson(join(candidate, "release.json")),
    readJson(join(candidate, "json", "component_version_contexts.json")),
    readJson(join(candidate, "json", "component_state_events.json")),
  ]);
  assert(
    manifest.release_id === v4ComponentContextPreviewId,
    "release ID drift",
  );
  assert(manifest.public_commit === null, "preview public_commit must be null");
  assert(
    manifest.filters.component_version_context_allowlist_input_sha256 ===
      sha256(inputBytes),
    "allowlist input hash mismatch",
  );
  assert(
    manifest.filters.component_version_context_decision_status ===
      "owner_confirmed" &&
      manifest.filters.component_version_context_decision_authority ===
        "project_owner" &&
      manifest.filters.component_version_context_scope ===
        "latest_publicly_documented_contexts",
    "owner confirmation metadata drift",
  );
  assert(contexts.length === 20, "expected exactly 20 public contexts");
  assert(
    !stableJson({ manifest, contexts }).toLowerCase().includes("synthetic"),
    "production candidate contains synthetic wording",
  );

  const eventById = new Map(
    events.map((event) => [event.component_state_event_id, event]),
  );
  const contextById = new Map(
    contexts.map((context) => [context.component_version_context_id, context]),
  );
  for (const selection of input.contexts) {
    const context = contextById.get(selection.component_version_context_id);
    const event = eventById.get(selection.component_state_event_id);
    assert(
      context && event,
      `${selection.component_version_context_id}: missing row`,
    );
    assert(
      context.component_id === selection.component_id &&
        context.line === selection.line &&
        context.target_version === selection.target_version &&
        context.version_scheme === selection.version_scheme &&
        context.is_default === true,
      `${selection.component_version_context_id}: allowlist selection drift`,
    );
    assert(
      stableJson(context.evidence_summary_ids) ===
        stableJson([...event.evidence_summary_ids].sort()) &&
        stableJson(context.source_ids) ===
          stableJson([...event.source_ids].sort()),
      `${selection.component_version_context_id}: evidence/source binding drift`,
    );
    for (const locale of ["ru", "en"]) {
      const limitation = context.limitations[locale].text.toLowerCase();
      assert(
        limitation.includes(
          locale === "ru"
            ? "не доказывает текущую реализацию"
            : "does not establish current implementation",
        ),
        `${selection.component_version_context_id}: limitation is not explicit`,
      );
    }
  }
}

await rm(temporaryRoot, { recursive: true, force: true });
const first = join(temporaryRoot, "first");
const second = join(temporaryRoot, "second");

try {
  await buildV4ComponentContextRelease(first);
  await buildV4ComponentContextRelease(second);
  const [firstTree, secondTree, committedTree] = await Promise.all([
    hashTree(first),
    hashTree(second),
    hashTree(v4ComponentContextPreviewDirectory),
  ]);
  compareTrees(firstTree, secondTree, "double build");
  compareTrees(firstTree, committedTree, "committed preview");

  for (const candidate of [first, second, v4ComponentContextPreviewDirectory]) {
    const result = await validateRelease(candidate);
    assert(
      result.valid,
      `${relative(repositoryRoot, candidate)} is invalid: ${result.errors.join("; ")}`,
    );
  }
  await assertBaseScienceUnchanged(first);
  await assertAllowlistSemantics(first);
  console.log(
    `V4_COMPONENT_CONTEXT_RELEASE_CURRENT files=${firstTree.size} contexts=20 release=${v4ComponentContextPreviewId}`,
  );
} finally {
  await rm(temporaryRoot, { recursive: true, force: true });
}
