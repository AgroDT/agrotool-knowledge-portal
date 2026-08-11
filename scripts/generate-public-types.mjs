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
  {
    version: "v3",
    schema: "public-data.schema.json",
    output: "public-data-v3.generated.d.ts",
  },
  {
    version: "v3",
    schema: "components.schema.json",
    output: "components-v3.generated.d.ts",
  },
  {
    version: "v3",
    schema: "component_views.schema.json",
    output: "component-views-v3.generated.d.ts",
  },
  {
    version: "v3",
    schema: "component_mappings.schema.json",
    output: "component-mappings-v3.generated.d.ts",
  },
  {
    version: "v3",
    schema: "component_state_events.schema.json",
    output: "component-state-events-v3.generated.d.ts",
  },
  {
    version: "v3",
    schema: "person_role_assertions.schema.json",
    output: "person-role-assertions-v3.generated.d.ts",
  },
  {
    version: "v3",
    schema: "gap_candidates.schema.json",
    output: "gap-candidates-v3.generated.d.ts",
  },
  {
    version: "v3",
    schema: "issue_snapshots.schema.json",
    output: "issue-snapshots-v3.generated.d.ts",
  },
  {
    version: "v3",
    schema: "historical_stages.schema.json",
    output: "historical-stages-v3.generated.d.ts",
  },
  {
    version: "v3",
    schema: "portal_config.schema.json",
    output: "portal-config-v3.generated.d.ts",
  },
  {
    version: "v4",
    schema: "public-data.schema.json",
    output: "public-data-v4.generated.d.ts",
  },
  {
    version: "v4",
    schema: "component_version_contexts.schema.json",
    output: "component-version-contexts-v4.generated.d.ts",
  },
  {
    version: "ui",
    schema: "owner-acceptance.schema.json",
    output: "owner-acceptance.generated.d.ts",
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
