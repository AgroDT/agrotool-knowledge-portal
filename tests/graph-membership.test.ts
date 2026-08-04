import { describe, expect, test } from "vitest";

import {
  membershipColor,
  membershipRingDataUri,
} from "../src/lib/graph-membership";

describe("graph membership outline", () => {
  test("does not decorate nodes with fewer than two memberships", () => {
    expect(membershipRingDataUri([])).toBe("");
    expect(
      membershipRingDataUri([{ groupVersionId: "GV0001", kind: "core" }]),
    ).toBe("");
  });

  test("builds deterministic solid and dashed SVG segments", () => {
    const memberships = [
      { groupVersionId: "GV0002", kind: "peripheral" as const },
      { groupVersionId: "GV0001", kind: "core" as const },
    ];
    const first = membershipRingDataUri(memberships);
    const second = membershipRingDataUri([...memberships].reverse());
    const svg = decodeURIComponent(first.replace("data:image/svg+xml,", ""));

    expect(first).toBe(second);
    expect(svg.match(/<path /gu)).toHaveLength(2);
    expect(svg.match(/stroke-dasharray=/gu)).toHaveLength(1);
    expect(svg).toContain(membershipColor("GV0001"));
    expect(svg).toContain(membershipColor("GV0002"));
  });

  test("deduplicates memberships and lets core status take precedence", () => {
    const uri = membershipRingDataUri([
      { groupVersionId: "GV0001", kind: "peripheral" },
      { groupVersionId: "GV0001", kind: "core" },
      { groupVersionId: "GV0002", kind: "peripheral" },
    ]);
    const svg = decodeURIComponent(uri.replace("data:image/svg+xml,", ""));

    expect(svg.match(/<path /gu)).toHaveLength(2);
    expect(svg.match(/stroke-dasharray=/gu)).toHaveLength(1);
  });
});
