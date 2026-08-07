import { readFile, readdir, rm, stat } from "node:fs/promises";
import { join, relative, resolve, sep } from "node:path";

import {
  buildV3ScaleFixture,
  scaleFixtureCounts,
} from "./build-v3-scale-fixture.mjs";
import { sha256 } from "./lib/stable-json.mjs";

const first = resolve(".cache", "v3-scale-check-a");
const second = resolve(".cache", "v3-scale-check-b");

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

try {
  const left = await buildV3ScaleFixture(first);
  await buildV3ScaleFixture(second);
  if (
    left.manifest.counts.works !== scaleFixtureCounts.works ||
    left.manifest.counts.persons !== scaleFixtureCounts.persons ||
    left.manifest.counts.components !== scaleFixtureCounts.components ||
    left.manifest.counts.clusters !== scaleFixtureCounts.clusters
  ) {
    throw new Error("V3 scale fixture count mismatch");
  }
  const leftTree = await tree(first);
  const rightTree = await tree(second);
  const paths = new Set([...leftTree.keys(), ...rightTree.keys()]);
  const differences = [...paths].filter(
    (path) => leftTree.get(path) !== rightTree.get(path),
  );
  if (differences.length > 0) {
    throw new Error(`V3 scale fixture is not deterministic: ${differences}`);
  }
  console.log(
    `V3_SCALE_FIXTURE_CURRENT works=${left.manifest.counts.works} persons=${left.manifest.counts.persons} edges=${left.manifest.counts.edges}`,
  );
} finally {
  await Promise.all(
    [first, second].map((path) => rm(path, { recursive: true, force: true })),
  );
}
