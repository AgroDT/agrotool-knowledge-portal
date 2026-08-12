import { execFileSync } from "node:child_process";
import { copyFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import {
  buildSyntheticV4Release,
  syntheticV4ReleaseId,
} from "./build-v4-synthetic-release.mjs";
import { filesRecursively } from "./build-synthetic-release.mjs";
import {
  finalizeStableDataRelease,
  selectPreviewDataRelease,
  writeReleaseChecksums,
} from "./lib/data-release-protocol.mjs";
import { readCurrentRelease } from "./lib/current-release.mjs";
import { validateRelease } from "./lib/release-validation.mjs";
import { sha256, stableJson } from "./lib/stable-json.mjs";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const temporaryRoot = join(
  repositoryRoot,
  "tests",
  ".tmp",
  "v4-data-release-protocol",
);
const stableReleaseId = "4.0.0+20260812";

function git(args, options = {}) {
  return execFileSync("git", ["-C", temporaryRoot, ...args], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, ...(options.env ?? {}) },
  }).trim();
}

async function expectFailure(label, action, pattern) {
  try {
    await action();
  } catch (error) {
    if (!pattern.test(error.message)) {
      throw new Error(`${label}: unexpected error: ${error.message}`);
    }
    return;
  }
  throw new Error(`${label}: operation unexpectedly succeeded`);
}

async function immutablePayloadTree(releaseRoot) {
  const entries = [];
  for (const path of (await filesRecursively(releaseRoot)).sort()) {
    const name = relative(releaseRoot, path).split(sep).join("/");
    if (name === "release.json" || name === "checksums.sha256") continue;
    entries.push([name, sha256(await readFile(path))]);
  }
  return stableJson(entries);
}

await rm(temporaryRoot, { recursive: true, force: true });
await mkdir(join(temporaryRoot, "schemas", "v1"), { recursive: true });
await copyFile(
  join(repositoryRoot, "schemas", "v1", "current.schema.json"),
  join(temporaryRoot, "schemas", "v1", "current.schema.json"),
);

const previewRoot = join(
  temporaryRoot,
  "public",
  "data",
  "releases",
  syntheticV4ReleaseId,
);
const stableRoot = join(
  temporaryRoot,
  "public",
  "data",
  "releases",
  stableReleaseId,
);
await buildSyntheticV4Release(previewRoot);
await buildSyntheticV4Release(stableRoot, { releaseId: stableReleaseId });

await expectFailure(
  "stable-as-preview",
  () =>
    selectPreviewDataRelease(stableReleaseId, {
      repositoryRoot: temporaryRoot,
    }),
  /prerelease ID/u,
);
await selectPreviewDataRelease(syntheticV4ReleaseId, {
  repositoryRoot: temporaryRoot,
});
const preview = await readCurrentRelease(temporaryRoot);
if (
  preview.pointer.channel !== "preview" ||
  preview.pointer.release_id !== syntheticV4ReleaseId
) {
  throw new Error("preview pointer did not select the v4 prerelease");
}

git(["init"]);
git(["config", "user.name", "AgroTool Release Rehearsal"]);
git(["config", "user.email", "release-rehearsal"]);
git(["add", "."]);
const fixedGitEnvironment = {
  GIT_AUTHOR_DATE: "2026-08-12T00:00:00Z",
  GIT_COMMITTER_DATE: "2026-08-12T00:00:00Z",
};
git(["commit", "-m", "test: add synthetic v4 payload commit"], {
  env: fixedGitEnvironment,
});
const payloadCommit = git(["rev-parse", "HEAD"]);
const payloadBefore = await immutablePayloadTree(stableRoot);

await expectFailure(
  "prerelease-finalization",
  () =>
    finalizeStableDataRelease(syntheticV4ReleaseId, payloadCommit, {
      repositoryRoot: temporaryRoot,
    }),
  /rejects prerelease/u,
);
await expectFailure(
  "wrong-payload-commit",
  () =>
    finalizeStableDataRelease(stableReleaseId, "0".repeat(40), {
      repositoryRoot: temporaryRoot,
    }),
  /is not HEAD/u,
);

const stableManifestPath = join(stableRoot, "release.json");
const stableChecksumsPath = join(stableRoot, "checksums.sha256");
const stableChangelogPath = join(stableRoot, "CHANGELOG.md");
const [cleanStableManifest, cleanStableChecksums, cleanStableChangelog] =
  await Promise.all([
    readFile(stableManifestPath),
    readFile(stableChecksumsPath),
    readFile(stableChangelogPath),
  ]);
const dirtyStableChangelog = Buffer.concat([
  cleanStableChangelog,
  Buffer.from("\nSynthetic dirty-candidate probe.\n"),
]);
await writeFile(stableChangelogPath, dirtyStableChangelog);
const dirtyStableManifest = JSON.parse(cleanStableManifest.toString("utf8"));
const changelogArtifact = dirtyStableManifest.artifacts.find(
  ({ path }) => path === "CHANGELOG.md",
);
changelogArtifact.bytes = dirtyStableChangelog.byteLength;
changelogArtifact.sha256 = sha256(dirtyStableChangelog);
await writeFile(stableManifestPath, stableJson(dirtyStableManifest), "utf8");
await writeReleaseChecksums(stableRoot);
const dirtyCandidateValidation = await validateRelease(stableRoot);
if (!dirtyCandidateValidation.valid) {
  throw new Error("dirty-candidate probe must remain schema-valid");
}
await expectFailure(
  "dirty-candidate",
  () =>
    finalizeStableDataRelease(stableReleaseId, payloadCommit, {
      repositoryRoot: temporaryRoot,
    }),
  /dirty before finalization/u,
);
await Promise.all([
  writeFile(stableManifestPath, cleanStableManifest),
  writeFile(stableChecksumsPath, cleanStableChecksums),
  writeFile(stableChangelogPath, cleanStableChangelog),
]);

const currentPath = join(temporaryRoot, "public", "data", "current.json");
const cleanCurrent = await readFile(currentPath);
await writeFile(currentPath, Buffer.concat([cleanCurrent, Buffer.from("\n")]));
await expectFailure(
  "dirty-current-pointer",
  () =>
    finalizeStableDataRelease(stableReleaseId, payloadCommit, {
      repositoryRoot: temporaryRoot,
    }),
  /dirty before finalization/u,
);
await writeFile(currentPath, cleanCurrent);

const result = await finalizeStableDataRelease(stableReleaseId, payloadCommit, {
  repositoryRoot: temporaryRoot,
});
const validation = await validateRelease(stableRoot);
if (!validation.valid) {
  throw new Error(`stable rehearsal release is invalid: ${validation.errors}`);
}
const stable = await readCurrentRelease(temporaryRoot);
if (
  stable.pointer.channel !== "stable" ||
  stable.pointer.release_id !== stableReleaseId ||
  stable.manifest.public_commit !== payloadCommit
) {
  throw new Error("stable pointer or finalized public_commit is incorrect");
}
if ((await immutablePayloadTree(stableRoot)) !== payloadBefore) {
  throw new Error("stable finalization changed immutable payload bytes");
}
if (result.changedPaths.length !== 3) {
  throw new Error("stable finalization did not produce the A/B metadata diff");
}
await expectFailure(
  "double-finalization",
  () =>
    finalizeStableDataRelease(stableReleaseId, payloadCommit, {
      repositoryRoot: temporaryRoot,
    }),
  /already finalized/u,
);

console.log(
  `V4_DATA_RELEASE_PROTOCOL_OK release=${stableReleaseId} payload_commit=${payloadCommit} contexts=${validation.counts.component_version_contexts} metadata_paths=${result.changedPaths.length}`,
);
await rm(temporaryRoot, { recursive: true, force: true });
