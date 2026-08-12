import { resolve } from "node:path";

import { finalizeStableDataRelease } from "./lib/data-release-protocol.mjs";

const releaseId = process.argv[2] ?? "";
const publicCommit = process.argv[3] ?? "";
const result = await finalizeStableDataRelease(releaseId, publicCommit, {
  repositoryRoot: resolve("."),
});
console.log(
  `DATA_RELEASE_STABLE_FINALIZED release=${result.releaseId} public_commit=${result.publicCommit} manifest_sha256=${result.manifestSha256}`,
);
