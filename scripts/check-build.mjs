import { access, readFile } from "node:fs/promises";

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
for (const expected of ["0.1.0-rc.4+20260803", "1 222", "1 290"]) {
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
