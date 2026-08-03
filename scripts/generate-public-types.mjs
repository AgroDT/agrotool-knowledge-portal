import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { compileFromFile } from "json-schema-to-typescript";
import { format } from "prettier";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const typeTargets = [
  {
    schema: "public-data.schema.json",
    output: "public-data.generated.d.ts",
  },
  { schema: "graphs.schema.json", output: "graphs.generated.d.ts" },
];

const outputs = await Promise.all(
  typeTargets.map(async ({ schema, output }) => {
    const schemaPath = resolve(repositoryRoot, "schemas", "v1", schema);
    const outputPath = resolve(repositoryRoot, "src", "types", output);
    const compiled = await compileFromFile(schemaPath, {
      bannerComment: `// Generated from schemas/v1/${schema}. Do not edit manually.\n`,
      cwd: dirname(schemaPath),
      style: {
        singleQuote: false,
        semi: true,
        tabWidth: 2,
        trailingComma: "all",
      },
      unreachableDefinitions: true,
    });
    const generated = await format(compiled, {
      parser: "typescript",
      singleQuote: false,
      semi: true,
      tabWidth: 2,
      trailingComma: "all",
    });
    return { generated, outputPath };
  }),
);

if (process.argv.includes("--check")) {
  let stale = false;
  for (const { generated, outputPath } of outputs) {
    let current = "";
    try {
      current = await readFile(outputPath, "utf8");
    } catch {
      // The explicit mismatch below gives the stable CI error.
    }
    if (current !== generated) {
      console.error(`Generated type is stale: ${outputPath}`);
      stale = true;
    }
  }
  if (stale) {
    console.error("Run npm run generate:types.");
    process.exit(1);
  }
  console.log("PUBLIC_TYPES_CURRENT");
} else {
  for (const { generated, outputPath } of outputs) {
    await mkdir(dirname(outputPath), { recursive: true });
    await writeFile(outputPath, generated, "utf8");
    console.log(`PUBLIC_TYPES_GENERATED ${outputPath}`);
  }
}
