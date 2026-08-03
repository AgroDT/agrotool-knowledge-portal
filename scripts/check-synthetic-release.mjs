import { readFile, readdir, rm, stat } from "node:fs/promises";
import { join, relative, resolve, sep } from "node:path";

import {
  buildSyntheticRelease,
  syntheticReleaseDirectory,
} from "./build-synthetic-release.mjs";
import { sha256 } from "./lib/stable-json.mjs";

const temporaryDirectory = resolve(".cache", "synthetic-release-check");

async function tree(root) {
  const result = new Map();
  async function visit(directory) {
    for (const name of (await readdir(directory)).sort()) {
      const path = join(directory, name);
      if ((await stat(path)).isDirectory()) await visit(path);
      else
        result.set(
          relative(root, path).split(sep).join("/"),
          sha256(await readFile(path)),
        );
    }
  }
  await visit(root);
  return result;
}

try {
  await buildSyntheticRelease(temporaryDirectory);
  const expected = await tree(syntheticReleaseDirectory);
  const actual = await tree(temporaryDirectory);
  const paths = new Set([...expected.keys(), ...actual.keys()]);
  const differences = [...paths].filter(
    (path) => expected.get(path) !== actual.get(path),
  );
  if (differences.length > 0) {
    console.error(`Synthetic fixture is stale: ${differences.join(", ")}`);
    process.exitCode = 1;
  } else {
    console.log("SYNTHETIC_RELEASE_CURRENT");
  }
} finally {
  await rm(temporaryDirectory, { recursive: true, force: true });
}
