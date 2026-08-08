import { readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import {
  buildV3AllowlistPreview,
  writeChecksums,
} from "./build-v3-allowlist-preview.mjs";
import { sha256, stableJson } from "./lib/stable-json.mjs";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const v3StableReleaseId = "3.0.0+20260808";
export const v3StableReleaseDirectory = join(
  repositoryRoot,
  "public",
  "data",
  "releases",
  v3StableReleaseId,
);

export async function buildV3StableRelease(
  outputDirectory = v3StableReleaseDirectory,
) {
  return buildV3AllowlistPreview(outputDirectory, {
    releaseId: v3StableReleaseId,
  });
}

export async function finalizeV3StableRelease(publicCommit) {
  if (!/^[0-9a-f]{40}$/u.test(publicCommit)) {
    throw new Error("public commit must be a 40-character lowercase SHA-1");
  }
  const manifestPath = join(v3StableReleaseDirectory, "release.json");
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  if (manifest.release_id !== v3StableReleaseId) {
    throw new Error("stable v3 manifest release ID mismatch");
  }
  if (
    manifest.public_commit !== null &&
    manifest.public_commit !== publicCommit
  ) {
    throw new Error(
      "stable v3 manifest is already finalized to another commit",
    );
  }
  manifest.public_commit = publicCommit;
  await writeFile(manifestPath, stableJson(manifest), "utf8");
  await writeChecksums(v3StableReleaseDirectory);
  const manifestBytes = await readFile(manifestPath);
  await writeFile(
    join(repositoryRoot, "public", "data", "current.json"),
    stableJson({
      release_id: v3StableReleaseId,
      release_manifest_sha256: sha256(manifestBytes),
      release_path: `releases/${v3StableReleaseId}`,
      channel: "stable",
    }),
    "utf8",
  );
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const finalizeIndex = process.argv.indexOf("--finalize");
  if (finalizeIndex >= 0) {
    await finalizeV3StableRelease(process.argv[finalizeIndex + 1] ?? "");
    console.log(`V3_STABLE_RELEASE_FINALIZED ${v3StableReleaseId}`);
  } else {
    const output = process.argv[2] ? resolve(process.argv[2]) : undefined;
    await buildV3StableRelease(output);
    console.log(`V3_STABLE_RELEASE_OK ${v3StableReleaseId}`);
  }
}
