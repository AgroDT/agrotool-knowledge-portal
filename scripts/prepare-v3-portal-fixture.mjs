import { createHash } from "node:crypto";
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const releaseId = "0.0.0-synthetic-v3+20260807";
const fixtureRoot = resolve("tests", "fixtures", "public-release", releaseId);
const portalRoot = resolve("tests", ".tmp", "v3-portal");
const publicRoot = join(portalRoot, "public");
const releaseTarget = join(publicRoot, "data", "releases", releaseId);

await rm(portalRoot, { recursive: true, force: true });
await mkdir(join(publicRoot, "data", "releases"), { recursive: true });
await cp(fixtureRoot, releaseTarget, { recursive: true });

const releaseBytes = await readFile(join(fixtureRoot, "release.json"));
const releaseManifestSha256 = createHash("sha256")
  .update(releaseBytes)
  .digest("hex");
await writeFile(
  join(publicRoot, "data", "current.json"),
  `${JSON.stringify({
    channel: "preview",
    release_id: releaseId,
    release_manifest_sha256: releaseManifestSha256,
    release_path: `releases/${releaseId}`,
  })}\n`,
  "utf8",
);

await mkdir(join(publicRoot, "search"), { recursive: true });
for (const locale of ["ru", "en", "es", "zh-Hans"]) {
  await writeFile(
    join(publicRoot, "search", `${locale}.json`),
    `${JSON.stringify({ entries: [], fields: [], locale }, null, 2)}\n`,
    "utf8",
  );
}

console.log(`V3_PORTAL_FIXTURE_READY ${publicRoot}`);
