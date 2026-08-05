import { createHash } from "node:crypto";
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const releaseId = "0.0.0-synthetic+20260803";
const fixtureRoot = resolve("tests", "fixtures", "public-release", releaseId);
const portalRoot = resolve("tests", ".tmp", "v2-portal");
const publicRoot = join(portalRoot, "public");
const releaseTarget = join(publicRoot, "data", "releases", releaseId);
const searchRoot = join(publicRoot, "search");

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

const [stage] = JSON.parse(
  await readFile(join(fixtureRoot, "json", "historical_stages.json"), "utf8"),
);
await mkdir(searchRoot, { recursive: true });
for (const locale of ["ru", "en", "es", "zh-Hans"]) {
  const localized = stage.labels[locale] ?? stage.labels.ru;
  const index = {
    entries: [
      {
        id: stage.historical_stage_id,
        label: localized.text,
        provisional: stage.working_hypothesis,
        secondary: `${stage.period.from}–${stage.period.to} · ${stage.validation_status}`,
        terms: [
          stage.historical_stage_id,
          localized.text,
          stage.validation_status,
          ...stage.group_ids,
          ...stage.group_version_ids,
          ...stage.topic_ids,
        ],
        type: "historical_stages",
      },
    ],
    fields: ["id", "type", "label", "secondary", "terms", "provisional"],
    locale,
  };
  await writeFile(
    join(searchRoot, `${locale}.json`),
    `${JSON.stringify(index, null, 2)}\n`,
    "utf8",
  );
}

console.log(`V2_PORTAL_FIXTURE_READY ${publicRoot}`);
