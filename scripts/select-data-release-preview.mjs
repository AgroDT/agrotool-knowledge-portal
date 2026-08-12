import { resolve } from "node:path";

import { selectPreviewDataRelease } from "./lib/data-release-protocol.mjs";

const releaseId = process.argv[2] ?? "";
const result = await selectPreviewDataRelease(releaseId, {
  repositoryRoot: resolve("."),
});
console.log(
  `DATA_RELEASE_PREVIEW_SELECTED release=${result.releaseId} manifest_sha256=${result.manifestSha256}`,
);
