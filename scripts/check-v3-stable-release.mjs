import { readFile, rm } from "node:fs/promises";
import { dirname, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import {
  buildV3StableRelease,
  v3StableReleaseDirectory,
  v3StableReleaseId,
} from "./build-v3-stable-release.mjs";
import { filesRecursively } from "./build-synthetic-release.mjs";
import { sha256, stableJson } from "./lib/stable-json.mjs";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const temporaryRoot = resolve(
  repositoryRoot,
  "tests",
  ".tmp",
  "v3-allowlist-preview",
  "stable-release",
);
const first = resolve(temporaryRoot, "first");
const second = resolve(temporaryRoot, "second");

async function tree(root, ignored = new Set()) {
  const entries = [];
  for (const path of await filesRecursively(root)) {
    const name = relative(root, path).split(sep).join("/");
    if (!ignored.has(name)) entries.push([name, sha256(await readFile(path))]);
  }
  return entries;
}

await rm(temporaryRoot, { recursive: true, force: true });
await buildV3StableRelease(first);
await buildV3StableRelease(second);

const firstTree = await tree(first);
const secondTree = await tree(second);
if (stableJson(firstTree) !== stableJson(secondTree)) {
  throw new Error("stable v3 release is not byte-stable");
}

const ignoredMetadata = new Set(["release.json", "checksums.sha256"]);
const expectedPayload = await tree(first, ignoredMetadata);
const committedPayload = await tree(v3StableReleaseDirectory, ignoredMetadata);
if (stableJson(expectedPayload) !== stableJson(committedPayload)) {
  throw new Error(
    "committed stable v3 payload differs from deterministic build",
  );
}

const expectedManifest = JSON.parse(
  await readFile(resolve(first, "release.json"), "utf8"),
);
const committedManifest = JSON.parse(
  await readFile(resolve(v3StableReleaseDirectory, "release.json"), "utf8"),
);
if (
  committedManifest.public_commit !== null &&
  !/^[0-9a-f]{40}$/u.test(committedManifest.public_commit)
) {
  throw new Error("committed stable v3 public_commit is invalid");
}
committedManifest.public_commit = null;
if (stableJson(expectedManifest) !== stableJson(committedManifest)) {
  throw new Error("committed stable v3 manifest differs beyond public_commit");
}

console.log(
  `V3_STABLE_RELEASE_CURRENT files=${firstTree.length} payload_files=${expectedPayload.length} release=${v3StableReleaseId}`,
);
