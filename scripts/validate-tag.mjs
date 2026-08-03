import { readCurrentRelease } from "./lib/current-release.mjs";

const refType = process.env.GITHUB_REF_TYPE;
const refName = process.env.GITHUB_REF_NAME;
if (refType !== "tag") {
  console.log("RELEASE_TAG_NOT_APPLICABLE");
  process.exit(0);
}

const { manifest, pointer } = await readCurrentRelease();
if (pointer.channel !== "stable") {
  throw new Error("Release tags require a stable current pointer");
}
const match = pointer.release_id.match(
  /^([0-9]+\.[0-9]+\.[0-9]+)\+([0-9]{8})$/,
);
if (!match) throw new Error("Stable release ID has an invalid tag mapping");
const expectedTag = `v${match[1]}-${match[2]}`;
if (refName !== expectedTag) {
  throw new Error(`Tag mismatch: ${refName} != ${expectedTag}`);
}
if (manifest.release_id !== pointer.release_id) {
  throw new Error("Tag manifest and current pointer differ");
}
console.log(`RELEASE_TAG_OK ${refName}`);
