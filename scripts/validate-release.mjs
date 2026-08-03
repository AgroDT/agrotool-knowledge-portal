import { resolve } from "node:path";

import { validateRelease } from "./lib/release-validation.mjs";

const target = process.argv[2];
if (!target) {
  console.error("Usage: node scripts/validate-release.mjs <release-directory>");
  process.exit(2);
}

const result = await validateRelease(resolve(target));
console.log(JSON.stringify(result, null, 2));
if (!result.valid) process.exit(1);
console.log("PUBLIC_RELEASE_VALIDATION_OK");
