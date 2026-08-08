import { access, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const distRoot = resolve(
  "tests",
  ".tmp",
  "v3-allowlist-preview-portal",
  "dist",
);
const locales = ["ru", "en", "es", "zh-Hans"];
const componentIds = [
  "CMPCALIBRATION",
  "CMPSOILWATER",
  "CMPBIOMASS",
  "CMPFORECASTING",
  "CMPEXPERIMENTAL",
];

for (const locale of locales) {
  for (const page of [
    "index.html",
    "components/index.html",
    "development/index.html",
    "evidence/index.html",
    "community/index.html",
    "open-work/index.html",
  ]) {
    await access(join(distRoot, locale, page));
  }
  for (const componentId of componentIds) {
    await access(
      join(distRoot, locale, "components", componentId, "index.html"),
    );
  }
}

const home = await readFile(join(distRoot, "ru", "index.html"), "utf8");
for (const required of ["3.0.0-rc.1+20260808", "CVOVERVIEW", "CMPSOILWATER"]) {
  if (!home.includes(required))
    throw new Error(`preview home misses ${required}`);
}

const component = await readFile(
  join(distRoot, "ru", "components", "CMPSOILWATER", "index.html"),
  "utf8",
);
for (const required of [
  "scientific_model",
  "software",
  "data",
  "validation",
  "described",
  "announced",
  "reported",
]) {
  if (!component.includes(required)) {
    throw new Error(`preview component profile misses ${required}`);
  }
}

const development = await readFile(
  join(distRoot, "ru", "development", "index.html"),
  "utf8",
);
if (!development.includes("Доказательное событие")) {
  throw new Error("preview development page misses real evidence events");
}

const openWork = await readFile(
  join(distRoot, "ru", "open-work", "index.html"),
  "utf8",
);
const gaps = JSON.parse(
  await readFile(
    resolve(
      "public",
      "data",
      "releases",
      "3.0.0-rc.1+20260808",
      "json",
      "gap_candidates.json",
    ),
    "utf8",
  ),
);
for (const gap of gaps) {
  if (!openWork.includes(gap.gap_candidate_id)) {
    throw new Error(
      `preview open-work page misses bounded gap ${gap.gap_candidate_id}`,
    );
  }
}

for (const path of await (async () => {
  const { readdir } = await import("node:fs/promises");
  return readdir(join(distRoot, "ru", "graphs"));
})()) {
  if (path !== "index.html") {
    await access(join(distRoot, "ru", "graphs", path, "index.html"));
    break;
  }
}

for (const page of [home, component, development, openWork]) {
  if (/synthetic fixture|SYN ·|STEST|WTEST|PTEST/u.test(page)) {
    throw new Error("preview page contains contract-fixture markers");
  }
}

console.log("V3_ALLOWLIST_PREVIEW_PORTAL_OK");
