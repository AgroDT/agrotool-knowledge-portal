import { access, readFile } from "node:fs/promises";

import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

import { readCurrentRelease } from "./lib/current-release.mjs";

const locales = ["ru", "en", "es", "zh-Hans"];

const portalBuild = JSON.parse(
  await readFile(new URL("../dist/portal-build.json", import.meta.url), "utf8"),
);
const portalBuildSchema = JSON.parse(
  await readFile(
    new URL("../schemas/ui/portal-build.schema.json", import.meta.url),
    "utf8",
  ),
);
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
if (!ajv.validate(portalBuildSchema, portalBuild)) {
  throw new Error(`Invalid portal-build.json: ${ajv.errorsText(ajv.errors)}`);
}
if (
  portalBuild.data_release_id !==
  (await readCurrentRelease()).pointer.release_id
) {
  throw new Error("portal-build.json data release differs from current.json");
}
if (
  portalBuild.channel !== "beta" ||
  portalBuild.acceptance_status !== "not_accepted"
) {
  throw new Error(
    "The remediated UI must remain beta until owner acceptance is recorded",
  );
}

for (const locale of locales) {
  for (const page of [
    "index.html",
    "status/index.html",
    "catalog/index.html",
    "catalog/works/index.html",
    "catalog/persons/index.html",
    "methodology/index.html",
    "limitations/index.html",
    "downloads/index.html",
    "data-dictionary/index.html",
    "provenance/index.html",
    "corrections/index.html",
    "search/index.html",
    "routes/index.html",
    "graphs/index.html",
  ]) {
    await access(new URL(`../dist/${locale}/${page}`, import.meta.url));
  }
}

const releasePage = await readFile(
  new URL("../dist/ru/index.html", import.meta.url),
  "utf8",
);
const { manifest, pointer } = await readCurrentRelease();
const formatCount = new Intl.NumberFormat("ru-RU").format;
const isV3Release = /^3\./u.test(pointer.release_id);
const releaseExpectations = isV3Release
  ? [
      pointer.release_id,
      manifest.snapshot_date,
      manifest.schema_versions.public_data,
    ]
  : [
      pointer.release_id,
      formatCount(manifest.counts.works),
      formatCount(manifest.counts.sources),
    ];
for (const expected of releaseExpectations) {
  if (!releasePage.includes(expected)) {
    throw new Error(`Release-derived home page value is missing: ${expected}`);
  }
}

if (isV3Release) {
  for (const locale of locales) {
    for (const page of [
      "components/index.html",
      "development/index.html",
      "evidence/index.html",
      "community/index.html",
      "open-work/index.html",
    ]) {
      await access(new URL(`../dist/${locale}/${page}`, import.meta.url));
    }
  }
  for (const expected of ["PUBLIC", "Публичный выпуск v3"]) {
    if (!releasePage.includes(expected)) {
      throw new Error(`Stable v3 home marker is missing: ${expected}`);
    }
  }
  if (/PREVIEW|Кандидат публичного выпуска/u.test(releasePage)) {
    throw new Error("Stable v3 home contains preview disclosure");
  }
}

await access(
  new URL(
    "../dist/ru/graphs/GP_PP_AB_VERIFIED_ALL/index.html",
    import.meta.url,
  ),
);
for (const path of [
  "schemas/v1/common.schema.json",
  "schemas/v1/graphs.schema.json",
  "schemas/v2/graphs.schema.json",
  "schemas/v2/historical_stages.schema.json",
  "schemas/v3/components.schema.json",
  "schemas/v3/component_views.schema.json",
  "schemas/v3/component_state_events.schema.json",
  "schemas/v3/public-data.schema.json",
  "schemas/ui/portal-build.schema.json",
]) {
  await access(new URL(`../dist/${path}`, import.meta.url));
}

const root = await readFile(
  new URL("../dist/index.html", import.meta.url),
  "utf8",
);
for (const locale of locales) {
  if (!root.includes(`/agrotool-knowledge-portal/${locale}/`)) {
    throw new Error(`Root language entry is missing ${locale}`);
  }
}

console.log("BUILD_CONTRACT_OK");
