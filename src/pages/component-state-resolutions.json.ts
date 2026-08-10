import { buildComponentStateArtifact } from "../lib/component-state-artifact";
import { IS_V3_RELEASE } from "../lib/release-data";

export function GET() {
  if (!IS_V3_RELEASE) {
    return new Response(
      `${JSON.stringify({ error: "component state resolution is not available before data v3" })}\n`,
      {
        status: 404,
        headers: { "Content-Type": "application/json; charset=utf-8" },
      },
    );
  }
  return new Response(
    `${JSON.stringify(buildComponentStateArtifact(), null, 2)}\n`,
    {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=300",
      },
    },
  );
}
