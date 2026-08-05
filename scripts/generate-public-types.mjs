import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { compileFromFile } from "json-schema-to-typescript";
import { format } from "prettier";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const typeTargets = [
  {
    version: "v1",
    schema: "public-data.schema.json",
    output: "public-data.generated.d.ts",
  },
  {
    version: "v1",
    schema: "graphs.schema.json",
    output: "graphs.generated.d.ts",
  },
  {
    version: "v2",
    schema: "graphs.schema.json",
    output: "graphs-v2.generated.d.ts",
  },
  {
    version: "v2",
    schema: "historical_stages.schema.json",
    output: "historical-stages.generated.d.ts",
  },
];

const outputs = await Promise.all(
  typeTargets.map(async ({ version, schema, output }) => {
    const schemaPath = resolve(repositoryRoot, "schemas", version, schema);
    const outputPath = resolve(repositoryRoot, "src", "types", output);
    const compiled = await compileFromFile(schemaPath, {
      bannerComment: `// Generated from schemas/${version}/${schema}. Do not edit manually.\n`,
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
