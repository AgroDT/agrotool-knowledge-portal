import { createHash } from "node:crypto";
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const releaseId = "3.0.0-rc.1+20260808";
const releaseRoot = resolve("public", "data", "releases", releaseId);
const portalRoot = resolve("tests", ".tmp", "v3-allowlist-preview-portal");
const publicRoot = join(portalRoot, "public");
const releaseTarget = join(publicRoot, "data", "releases", releaseId);

await rm(portalRoot, { recursive: true, force: true });
await mkdir(join(publicRoot, "data", "releases"), { recursive: true });
await cp(releaseRoot, releaseTarget, { recursive: true });

const releaseBytes = await readFile(join(releaseRoot, "release.json"));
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

await cp(resolve("public", "search"), join(publicRoot, "search"), {
  recursive: true,
});

console.log(`V3_ALLOWLIST_PREVIEW_PORTAL_READY ${publicRoot}`);
