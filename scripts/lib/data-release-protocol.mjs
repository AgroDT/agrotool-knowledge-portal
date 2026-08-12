import { execFileSync } from "node:child_process";
import { readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { filesRecursively } from "../build-synthetic-release.mjs";
import { readCurrentRelease } from "./current-release.mjs";
import { validateRelease } from "./release-validation.mjs";
import { sha256, stableJson } from "./stable-json.mjs";

const defaultRepositoryRoot = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
);
const releaseIdPattern =
  /^[0-9]+\.[0-9]+\.[0-9]+(?:-[0-9A-Za-z.-]+)?\+[0-9]{8}$/u;
const commitPattern = /^[0-9a-f]{40}$/u;

function git(repositoryRoot, args, options = {}) {
  return execFileSync("git", ["-C", repositoryRoot, ...args], {
    encoding: options.encoding ?? "utf8",
    stdio: options.stdio ?? ["ignore", "pipe", "pipe"],
  });
}

function normalizePath(path) {
  return path.split(sep).join("/");
}

function assertReleaseId(releaseId) {
  if (!releaseIdPattern.test(releaseId)) {
    throw new Error(`invalid release ID: ${releaseId}`);
  }
}

function releasePaths(repositoryRoot, releaseId) {
  assertReleaseId(releaseId);
  const dataRoot = resolve(repositoryRoot, "public", "data");
  const releaseRoot = resolve(dataRoot, "releases", releaseId);
  if (!releaseRoot.startsWith(`${dataRoot}${sep}`)) {
    throw new Error("release directory escapes public/data");
  }
  return {
    dataRoot,
    releaseRoot,
    releaseRelative: normalizePath(relative(repositoryRoot, releaseRoot)),
    manifestPath: join(releaseRoot, "release.json"),
    checksumsPath: join(releaseRoot, "checksums.sha256"),
    currentPath: join(dataRoot, "current.json"),
    currentRelative: "public/data/current.json",
  };
}

function assertV4Manifest(manifest, releaseId) {
  if (manifest.release_id !== releaseId) {
    throw new Error(
      `release manifest ID mismatch: ${manifest.release_id} != ${releaseId}`,
    );
  }
  if (
    manifest.schema_versions?.public_data !== "4.0.0" ||
    manifest.schema_versions?.component_version_contexts !== "4.0.0"
  ) {
    throw new Error("release is not a public-data v4 candidate");
  }
  if ((manifest.counts?.component_version_contexts ?? 0) < 1) {
    throw new Error("v4 candidate has no component version contexts");
  }
  for (const requiredPath of [
    "json/component_version_contexts.json",
    "csv/component_version_contexts.csv",
    "schemas/component_version_contexts.schema.json",
    "schemas/public-data.schema.json",
  ]) {
    if (!manifest.artifacts?.some(({ path }) => path === requiredPath)) {
      throw new Error(`v4 candidate does not declare ${requiredPath}`);
    }
  }
}

async function loadValidatedCandidate(repositoryRoot, releaseId) {
  const paths = releasePaths(repositoryRoot, releaseId);
  const result = await validateRelease(paths.releaseRoot);
  if (!result.valid) {
    throw new Error(
      `release validation failed:\n${result.errors.map((error) => `- ${error}`).join("\n")}`,
    );
  }
  const manifestBytes = await readFile(paths.manifestPath);
  const manifest = JSON.parse(manifestBytes.toString("utf8"));
  assertV4Manifest(manifest, releaseId);
  return { manifest, manifestBytes, paths, result };
}

async function payloadTree(releaseRoot) {
  const entries = [];
  for (const path of (await filesRecursively(releaseRoot)).sort()) {
    const name = normalizePath(relative(releaseRoot, path));
    if (name === "release.json" || name === "checksums.sha256") continue;
    entries.push([name, sha256(await readFile(path))]);
  }
  return entries;
}

export async function writeReleaseChecksums(releaseRoot) {
  const lines = [];
  for (const path of (await filesRecursively(releaseRoot)).sort()) {
    if (path === join(releaseRoot, "checksums.sha256")) continue;
    lines.push(
      `${sha256(await readFile(path))}  ${normalizePath(relative(releaseRoot, path))}`,
    );
  }
  await writeFile(
    join(releaseRoot, "checksums.sha256"),
    `${lines.join("\n")}\n`,
    "utf8",
  );
}

export async function selectPreviewDataRelease(releaseId, options = {}) {
  if (!releaseId.includes("-")) {
    throw new Error("preview selection requires a prerelease ID");
  }
  const repositoryRoot = resolve(
    options.repositoryRoot ?? defaultRepositoryRoot,
  );
  const { manifest, manifestBytes, paths } = await loadValidatedCandidate(
    repositoryRoot,
    releaseId,
  );
  if (manifest.public_commit !== null) {
    throw new Error("preview candidate public_commit must be null");
  }
  let originalCurrent = null;
  try {
    originalCurrent = await readFile(paths.currentPath);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  try {
    await writeFile(
      paths.currentPath,
      stableJson({
        release_id: releaseId,
        release_manifest_sha256: sha256(manifestBytes),
        release_path: `releases/${releaseId}`,
        channel: "preview",
      }),
      "utf8",
    );
    await readCurrentRelease(repositoryRoot);
  } catch (error) {
    if (originalCurrent === null) {
      await rm(paths.currentPath, { force: true });
    } else {
      await writeFile(paths.currentPath, originalCurrent);
    }
    throw error;
  }
  return { releaseId, manifestSha256: sha256(manifestBytes) };
}

export async function finalizeStableDataRelease(
  releaseId,
  publicCommit,
  options = {},
) {
  if (releaseId.includes("-")) {
    throw new Error("stable finalization rejects prerelease IDs");
  }
  if (!commitPattern.test(publicCommit)) {
    throw new Error("public commit must be a 40-character lowercase SHA-1");
  }
  const repositoryRoot = resolve(
    options.repositoryRoot ?? defaultRepositoryRoot,
  );
  const { manifest, paths } = await loadValidatedCandidate(
    repositoryRoot,
    releaseId,
  );
  if (manifest.public_commit !== null) {
    throw new Error("stable candidate is already finalized");
  }

  const head = git(repositoryRoot, ["rev-parse", "HEAD"]).trim();
  if (head !== publicCommit) {
    throw new Error(`payload commit ${publicCommit} is not HEAD ${head}`);
  }
  const scopedStatus = git(repositoryRoot, [
    "status",
    "--porcelain=v1",
    "--",
    paths.releaseRelative,
    paths.currentRelative,
  ]).trim();
  if (scopedStatus) {
    throw new Error(
      `candidate release or current pointer is dirty before finalization:\n${scopedStatus}`,
    );
  }

  const tracked = new Set(
    git(repositoryRoot, ["ls-files", "--", paths.releaseRelative])
      .split(/\r?\n/u)
      .filter(Boolean),
  );
  for (const path of await filesRecursively(paths.releaseRoot)) {
    const name = normalizePath(relative(repositoryRoot, path));
    if (!tracked.has(name)) {
      throw new Error(
        `candidate file is not tracked in payload commit: ${name}`,
      );
    }
  }
  const committedManifest = JSON.parse(
    git(
      repositoryRoot,
      ["show", `${publicCommit}:${paths.releaseRelative}/release.json`],
      { encoding: "utf8" },
    ),
  );
  assertV4Manifest(committedManifest, releaseId);
  if (committedManifest.public_commit !== null) {
    throw new Error("payload commit must record public_commit as null");
  }

  const payloadBefore = stableJson(await payloadTree(paths.releaseRoot));
  const originalManifest = await readFile(paths.manifestPath);
  const originalChecksums = await readFile(paths.checksumsPath);
  const originalCurrent = await readFile(paths.currentPath);
  try {
    manifest.public_commit = publicCommit;
    await writeFile(paths.manifestPath, stableJson(manifest), "utf8");
    await writeReleaseChecksums(paths.releaseRoot);
    const manifestBytes = await readFile(paths.manifestPath);
    await writeFile(
      paths.currentPath,
      stableJson({
        release_id: releaseId,
        release_manifest_sha256: sha256(manifestBytes),
        release_path: `releases/${releaseId}`,
        channel: "stable",
      }),
      "utf8",
    );

    const finalized = await validateRelease(paths.releaseRoot);
    if (!finalized.valid) {
      throw new Error(
        `finalized release validation failed:\n${finalized.errors.map((error) => `- ${error}`).join("\n")}`,
      );
    }
    await readCurrentRelease(repositoryRoot);
    if (stableJson(await payloadTree(paths.releaseRoot)) !== payloadBefore) {
      throw new Error("immutable release payload changed during finalization");
    }

    const actualDiff = git(repositoryRoot, [
      "diff",
      "--name-only",
      "--",
      paths.releaseRelative,
      paths.currentRelative,
    ])
      .split(/\r?\n/u)
      .filter(Boolean)
      .sort();
    const expectedDiff = [
      paths.currentRelative,
      `${paths.releaseRelative}/checksums.sha256`,
      `${paths.releaseRelative}/release.json`,
    ].sort();
    if (stableJson(actualDiff) !== stableJson(expectedDiff)) {
      throw new Error(
        `finalization changed unexpected paths: ${actualDiff.join(", ")}`,
      );
    }
    return {
      releaseId,
      publicCommit,
      manifestSha256: sha256(manifestBytes),
      changedPaths: actualDiff,
    };
  } catch (error) {
    await Promise.all([
      writeFile(paths.manifestPath, originalManifest),
      writeFile(paths.checksumsPath, originalChecksums),
      writeFile(paths.currentPath, originalCurrent),
    ]);
    throw error;
  }
}
