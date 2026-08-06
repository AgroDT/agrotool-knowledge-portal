import { readCurrentRelease } from "./lib/current-release.mjs";
import { validateRelease } from "./lib/release-validation.mjs";

const { manifest, pointer, releaseRoot } = await readCurrentRelease();
const result = await validateRelease(releaseRoot);
if (!result.valid) {
  console.error(JSON.stringify(result, null, 2));
  process.exitCode = 1;
  throw new Error("Current immutable release failed validation");
}
console.log(
  JSON.stringify(
    {
      channel: pointer.channel,
      counts: result.counts,
      graph_projections: result.graph_projections,
      public_commit: manifest.public_commit,
      release_id: pointer.release_id,
    },
    null,
    2,
  ),
);
console.log("CURRENT_RELEASE_POINTER_OK");
console.log("CURRENT_RELEASE_VALIDATION_OK");
