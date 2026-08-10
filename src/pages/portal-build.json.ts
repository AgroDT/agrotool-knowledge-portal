import { manifest } from "../lib/release-data";
import { getPortalBuild } from "../lib/portal-build";

export function GET() {
  return new Response(
    `${JSON.stringify(getPortalBuild(manifest.release_id), null, 2)}\n`,
    {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=300",
      },
    },
  );
}
