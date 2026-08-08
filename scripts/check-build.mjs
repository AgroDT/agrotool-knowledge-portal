import { access, readFile } from "node:fs/promises";

import { readCurrentRelease } from "./lib/current-release.mjs";

const locales = ["ru", "en", "es", "zh-Hans"];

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
for (const expected of [
  pointer.release_id,
  formatCount(manifest.counts.works),
  formatCount(manifest.counts.sources),
]) {
  if (!releasePage.includes(expected)) {
    throw new Error(`Release-derived home page value is missing: ${expected}`);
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
