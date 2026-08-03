import { expect, it } from "vitest";
import { sep } from "node:path";

import { readCurrentRelease } from "../scripts/lib/current-release.mjs";

it("resolves the checked current pointer to its hashed immutable release", async () => {
  const { manifest, pointer, releaseRoot } = await readCurrentRelease();
  expect(manifest.release_id).toBe(pointer.release_id);
  expect(releaseRoot.endsWith(pointer.release_path.replaceAll("/", sep))).toBe(
    true,
  );
});
