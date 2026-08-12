import { readFile, readdir, rm, stat } from "node:fs/promises";
import { join, relative, resolve, sep } from "node:path";

import {
  buildSyntheticV4Release,
  syntheticV4ReleaseDirectory,
  syntheticV4ReleaseId,
} from "./build-v4-synthetic-release.mjs";
import { validateRelease } from "./lib/release-validation.mjs";
import { sha256 } from "./lib/stable-json.mjs";

const temporaryDirectories = [
  resolve(".cache", "synthetic-v4-release-check-a"),
  resolve(".cache", "synthetic-v4-release-check-b"),
];

async function tree(root) {
  const result = new Map();
  async function visit(directory) {
    for (const name of (await readdir(directory)).sort()) {
      const path = join(directory, name);
      if ((await stat(path)).isDirectory()) await visit(path);
      else {
        result.set(
          relative(root, path).split(sep).join("/"),
          sha256(await readFile(path)),
        );
      }
    }
  }
  await visit(root);
  return result;
}

function differences(left, right) {
  const paths = new Set([...left.keys(), ...right.keys()]);
  return [...paths].filter((path) => left.get(path) !== right.get(path));
}

try {
  await Promise.all(
    temporaryDirectories.map((path) => buildSyntheticV4Release(path)),
  );
  const [committed, left, right] = await Promise.all([
    tree(syntheticV4ReleaseDirectory),
    tree(temporaryDirectories[0]),
    tree(temporaryDirectories[1]),
  ]);
  const nondeterministic = differences(left, right);
  if (nondeterministic.length > 0) {
    throw new Error(
      `Synthetic v4 double build differs: ${nondeterministic.join(", ")}`,
    );
  }
  const stale = differences(committed, left);
  if (stale.length > 0) {
    throw new Error(`Synthetic v4 fixture is stale: ${stale.join(", ")}`);
  }

  const result = await validateRelease(syntheticV4ReleaseDirectory);
  if (!result.valid) {
    throw new Error(
      `Synthetic v4 release is invalid: ${result.errors.join("; ")}`,
    );
  }
  const manifest = JSON.parse(
    await readFile(join(syntheticV4ReleaseDirectory, "release.json"), "utf8"),
  );
  if (
    manifest.release_id !== syntheticV4ReleaseId ||
    manifest.schema_versions.public_data !== "4.0.0" ||
    manifest.schema_versions.component_version_contexts !== "4.0.0" ||
    manifest.counts.component_version_contexts !== 20
  ) {
    throw new Error("Synthetic v4 manifest identity or context count mismatch");
  }
  console.log(
    `SYNTHETIC_V4_RELEASE_CURRENT release=${syntheticV4ReleaseId} contexts=20`,
  );
} finally {
  await Promise.all(
    temporaryDirectories.map((path) =>
      rm(path, { recursive: true, force: true }),
    ),
  );
}
