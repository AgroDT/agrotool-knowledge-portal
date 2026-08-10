import { describe, expect, it } from "vitest";

import { communityRunSummary } from "../src/lib/community-run-summary";
import { getTable } from "../src/lib/release-data";

describe("public community-run parameter ledger", () => {
  it("resolves every allowlisted run without reconstructing parameters", () => {
    const [version] = getTable("group_versions");
    const summary = communityRunSummary(version.algorithm_run_ids);

    expect(summary).not.toBeNull();
    expect(summary?.matchedRunCount).toBe(version.algorithm_run_ids.length);
    expect(summary?.requestedRunCount).toBe(version.algorithm_run_ids.length);
    expect(summary?.algorithms).toEqual(["leiden", "louvain"]);
    expect(summary?.implementations).toEqual(["igraph", "networkx"]);
    expect(summary?.layers).toEqual(["A_CORE", "B_COMPONENT"]);
    expect(summary?.seeds.length).toBeGreaterThan(0);
    expect(summary?.resolutions.length).toBeGreaterThan(0);
    expect(summary?.inputSha256).toMatch(/^[a-f0-9]{64}$/u);
  });

  it("returns null when a run is absent instead of guessing", () => {
    expect(communityRunSummary(["CR_NOT_PUBLISHED"])).toBeNull();
  });
});
