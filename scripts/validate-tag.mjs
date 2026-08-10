import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import { readCurrentRelease } from "./lib/current-release.mjs";
import {
  validateDataReleaseTag,
  validateUiReleaseTag,
} from "./lib/tag-validation.mjs";

const refType = process.env.GITHUB_REF_TYPE;
const refName = process.env.GITHUB_REF_NAME;
if (refType !== "tag") {
  console.log("RELEASE_TAG_NOT_APPLICABLE");
  process.exit(0);
}

if (refName?.startsWith("portal-ui-v")) {
  const distRoot = resolve(process.env.PORTAL_DIST_ROOT ?? "dist");
  const portalBuild = JSON.parse(
    await readFile(resolve(distRoot, "portal-build.json"), "utf8"),
  );
  const sourceCommit = process.env.GITHUB_SHA
    ? execFileSync("git", ["rev-parse", `${process.env.GITHUB_SHA}^{commit}`], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      }).trim()
    : undefined;
  console.log(
    validateUiReleaseTag({
      refName,
      portalBuild,
      sourceCommit,
    }),
  );
  process.exit(0);
}

const { manifest, pointer } = await readCurrentRelease();
console.log(validateDataReleaseTag({ refName, pointer, manifest }));
