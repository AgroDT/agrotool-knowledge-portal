import { access, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";

import { syntheticV4ReleaseId } from "./build-v4-synthetic-release.mjs";

const distRoot = resolve("tests", ".tmp", "v4-portal", "dist");
const requiredPages = [
  "portal-build.json",
  "component-state-resolutions.json",
  "schemas/v4/component_version_contexts.schema.json",
  "schemas/v4/public-data.schema.json",
  "ru/index.html",
  "ru/status/index.html",
  "ru/components/index.html",
  "ru/components/CMPWATER/index.html",
  "ru/evidence/questions/component-state/index.html",
];

for (const page of requiredPages) {
  await access(join(distRoot, page));
}

const portalBuild = JSON.parse(
  await readFile(join(distRoot, "portal-build.json"), "utf8"),
);
if (
  portalBuild.data_release_id !== syntheticV4ReleaseId ||
  portalBuild.channel !== "beta" ||
  portalBuild.acceptance_status !== "not_accepted"
) {
  throw new Error("v4 portal fixture has the wrong UI/data identity");
}
if (
  portalBuild.known_limitations.some((limitation) =>
    limitation.includes("v3 data release"),
  )
) {
  throw new Error("v4 portal fixture retains the obsolete v3 context warning");
}

const artifact = JSON.parse(
  await readFile(join(distRoot, "component-state-resolutions.json"), "utf8"),
);
if (
  artifact.data_release_id !== syntheticV4ReleaseId ||
  artifact.resolutions.length !== 20
) {
  throw new Error("v4 component-state artifact identity or count mismatch");
}
if (
  artifact.resolutions.some(
    (resolution) =>
      !resolution.context_id ||
      resolution.reason === "version_context_unavailable",
  )
) {
  throw new Error("v4 component-state artifact did not consume all contexts");
}

const byId = new Map(
  artifact.resolutions.map((resolution) => [
    resolution.component_state_resolution_id,
    resolution,
  ]),
);
for (const [id, status, reason] of [
  ["CSRWATER_SCIENTIFIC_MODEL", "last_known", "resolved"],
  ["CSRWATER_SOFTWARE", "last_known", "resolved"],
  ["CSRWATER_DATA", "unknown", "no_applicable_evidence"],
  ["CSRWATER_VALIDATION", "conflict", "resolved"],
]) {
  const resolution = byId.get(id);
  if (resolution?.status !== status || resolution.reason !== reason) {
    throw new Error(`${id}: expected ${status}/${reason}`);
  }
}

const component = await readFile(
  join(distRoot, "ru", "components", "CMPWATER", "index.html"),
  "utf8",
);
for (const required of [
  "1.0.0 · semver",
  "no_applicable_evidence",
  "Есть противоречащие применимые свидетельства",
  "CVCWATER_VALIDATION",
]) {
  if (!component.includes(required)) {
    throw new Error(`v4 component page is missing ${required}`);
  }
}

console.log(
  "V4_PORTAL_BUILD_OK contexts=20 last_known=2 conflict=1 no_applicable=17",
);
