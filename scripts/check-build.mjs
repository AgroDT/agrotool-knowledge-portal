import { access, readFile } from "node:fs/promises";

const locales = ["ru", "en", "es", "zh-Hans"];

for (const locale of locales) {
  for (const page of ["index.html", "status/index.html"]) {
    await access(new URL(`../dist/${locale}/${page}`, import.meta.url));
  }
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
