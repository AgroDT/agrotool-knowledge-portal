import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { compileFromFile } from "json-schema-to-typescript";
import { format } from "prettier";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const schemaPath = resolve(
  repositoryRoot,
  "schemas",
  "v1",
  "public-data.schema.json",
);
const outputPath = resolve(
  repositoryRoot,
  "src",
  "types",
  "public-data.generated.d.ts",
);

const compiled = await compileFromFile(schemaPath, {
  bannerComment:
    "// Generated from schemas/v1/public-data.schema.json. Do not edit manually.\n",
  cwd: dirname(schemaPath),
  style: { singleQuote: false, semi: true, tabWidth: 2, trailingComma: "all" },
  unreachableDefinitions: true,
});
const generated = await format(compiled, {
  parser: "typescript",
  singleQuote: false,
  semi: true,
  tabWidth: 2,
  trailingComma: "all",
});

if (process.argv.includes("--check")) {
  let current = "";
  try {
    current = await readFile(outputPath, "utf8");
  } catch {
    // The explicit mismatch below gives the stable CI error.
  }
  if (current !== generated) {
    console.error(
      "Generated public data types are stale. Run npm run generate:types.",
    );
    process.exit(1);
  }
  console.log("PUBLIC_TYPES_CURRENT");
} else {
  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, generated, "utf8");
  console.log(`PUBLIC_TYPES_GENERATED ${outputPath}`);
}
