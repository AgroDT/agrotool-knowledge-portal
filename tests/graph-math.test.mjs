import { readFile } from "node:fs/promises";

import { describe, expect, it } from "vitest";

import {
  fractionalPairContribution,
  isLargeTeam,
  unorderedPairCount,
  uniqueAuthorCount,
} from "../scripts/lib/graph-math.mjs";

const stableReleaseDirectory = new URL(
  "../public/data/releases/1.0.0+20260803/",
  import.meta.url,
);

async function readStableJson(relativePath) {
  return JSON.parse(
    await readFile(new URL(relativePath, stableReleaseDirectory), "utf8"),
  );
}

describe("fractional coauthorship mathematics", () => {
  it("does not create a pair for n=1", () => {
    expect(unorderedPairCount(["P1"])).toBe(0);
    expect(fractionalPairContribution(["P1"])).toBe(0);
  });

  it("assigns the complete work contribution to the only pair for n=2", () => {
    expect(unorderedPairCount(["P1", "P2"])).toBe(1);
    expect(fractionalPairContribution(["P1", "P2"])).toBe(1);
  });

  it("deduplicates repeated author IDs before calculating n", () => {
    const authorIds = ["P1", "P2", "P2"];
    expect(uniqueAuthorCount(authorIds)).toBe(2);
    expect(unorderedPairCount(authorIds)).toBe(1);
    expect(fractionalPairContribution(authorIds)).toBe(1);
  });

  it.each([2, 3, 10, 25])(
    "keeps the summed fractional contribution equal to one for n=%i",
    (authorCount) => {
      const authorIds = Array.from(
        { length: authorCount },
        (_, index) => `P${index + 1}`,
      );
      const total =
        unorderedPairCount(authorIds) * fractionalPairContribution(authorIds);
      expect(total).toBeCloseTo(1, 12);
    },
  );

  it("reproduces the stable A+B large-team sensitivity boundary", async () => {
    const [manifest, works] = await Promise.all([
      readStableJson("release.json"),
      readStableJson("json/works.json"),
    ]);
    const threshold = manifest.filters.large_team_sensitivity_threshold;
    const largeTeamWorks = works.filter(
      (work) =>
        ["A_CORE", "B_COMPONENT"].includes(work.relation_layer) &&
        isLargeTeam(work.person_ids, threshold),
    );

    expect(threshold).toBe(10);
    expect(largeTeamWorks).toHaveLength(12);
    expect(
      largeTeamWorks.every(
        (work) => uniqueAuthorCount(work.person_ids) >= threshold,
      ),
    ).toBe(true);
  });
});
