import { readFile, rm } from "node:fs/promises";
import { dirname, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import {
  buildPublicDerivedRelease,
  derivedReleaseDirectory,
} from "./build-public-derived-release.mjs";
import { filesRecursively } from "./build-synthetic-release.mjs";
import { sha256, stableJson } from "./lib/stable-json.mjs";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const temporaryRoot = resolve(repositoryRoot, ".cache", "public-derived-check");
const first = resolve(temporaryRoot, "first");
const second = resolve(temporaryRoot, "second");

async function tree(root, ignored = new Set()) {
  const entries = [];
  for (const path of await filesRecursively(root)) {
    const name = relative(root, path).split(sep).join("/");
    if (!ignored.has(name)) {
      entries.push([name, sha256(await readFile(path))]);
    }
  }
  return entries;
}

await rm(temporaryRoot, { recursive: true, force: true });
await buildPublicDerivedRelease(first);
await buildPublicDerivedRelease(second);

const firstTree = await tree(first);
const secondTree = await tree(second);
if (stableJson(firstTree) !== stableJson(secondTree)) {
  throw new Error("public-only derived release is not byte-stable");
}

const ignoredMetadata = new Set(["release.json", "checksums.sha256"]);
const expectedPayload = await tree(first, ignoredMetadata);
const committedPayload = await tree(derivedReleaseDirectory, ignoredMetadata);
if (stableJson(expectedPayload) !== stableJson(committedPayload)) {
  throw new Error(
    "committed derived payload differs from deterministic rebuild",
  );
}

const expectedManifest = JSON.parse(
  await readFile(resolve(first, "release.json"), "utf8"),
);
const committedManifest = JSON.parse(
  await readFile(resolve(derivedReleaseDirectory, "release.json"), "utf8"),
);
committedManifest.public_commit = null;
if (stableJson(expectedManifest) !== stableJson(committedManifest)) {
  throw new Error("committed derived manifest differs beyond public_commit");
}

console.log(
  `PUBLIC_DERIVED_RELEASE_CURRENT files=${firstTree.length} payload_files=${expectedPayload.length}`,
);
