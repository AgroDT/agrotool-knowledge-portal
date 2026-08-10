import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";

const schemaRoot = resolve("schemas");
const versions = ["v1", "v2", "v3", "v4", "ui"] as const;

export function getStaticPaths() {
  return versions.flatMap((version) =>
    readdirSync(resolve(schemaRoot, version))
      .filter((name) => name.endsWith(".json"))
      .sort()
      .map((filename) => ({
        params: {
          version,
          name: filename.slice(0, -".json".length),
        },
        props: {
          schema: readFileSync(resolve(schemaRoot, version, filename), "utf8"),
        },
      })),
  );
}

export function GET({ props }: { props: { schema: string } }) {
  return new Response(props.schema, {
    headers: {
      "Content-Type": "application/schema+json; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
