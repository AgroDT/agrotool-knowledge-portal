import { readFile, rm } from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import {
  buildV3AllowlistPreview,
  v3AllowlistPreviewDirectory,
} from "./build-v3-allowlist-preview.mjs";
import { filesRecursively } from "./build-synthetic-release.mjs";
import { sha256 } from "./lib/stable-json.mjs";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const temporaryRoot = join(
  repositoryRoot,
  "tests",
  ".tmp",
  "v3-allowlist-preview",
);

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
  if (differences.length) {
    throw new Error(
      `${label} differs for ${differences.length} files:\n${differences
        .slice(0, 20)
        .join("\n")}`,
    );
  }
}

await rm(temporaryRoot, { recursive: true, force: true });
const first = join(temporaryRoot, "first");
const second = join(temporaryRoot, "second");
await buildV3AllowlistPreview(first);
await buildV3AllowlistPreview(second);

const firstTree = await hashTree(first);
const secondTree = await hashTree(second);
const committedTree = await hashTree(v3AllowlistPreviewDirectory);
compareTrees(firstTree, secondTree, "double build");
compareTrees(firstTree, committedTree, "committed preview");

console.log(
  `V3_ALLOWLIST_PREVIEW_CURRENT files=${firstTree.size} release=3.0.0-rc.1+20260808`,
);
