import { describe, expect, test } from "vitest";

import { buildGraphFacets, projectionDescriptor } from "../src/lib/graph-state";
import { getGraph, getTable } from "../src/lib/release-data";

describe("graph URL-state support", () => {
  const graph = getGraph("GP_PP_AB_VERIFIED_ALL");
  const facets = buildGraphFacets(graph, {
    works: getTable("works"),
    persons: getTable("persons"),
    groups: getTable("groups"),
    group_versions: getTable("group_versions"),
    memberships: getTable("memberships"),
    person_relations: getTable("person_relations"),
  });

  test("derives allowlisted node facets without changing the projection", () => {
    expect(facets.nodes.P000001.works).toContain("W000001");
    expect(facets.nodes.P000001.topics).toContain("T_SYSTEM_ARCHITECTURE");
    expect(facets.nodes.P000001.groups.length).toBeGreaterThan(1);
    expect(facets.nodes.P000001.years).toContain(2002);
    expect(graph.nodes).toHaveLength(164);
    expect(graph.edges).toHaveLength(783);
  });

  test("exposes evidence and immutable projection identity for URL matching", () => {
    expect(
      Object.values(facets.edgeEvidence).some((levels) =>
        levels.includes("high"),
      ),
    ).toBe(true);
    expect(projectionDescriptor(graph)).toEqual({
      graph_projection_id: "GP_PP_AB_VERIFIED_ALL",
      mode: "person_person",
      layers: ["A_CORE", "B_COMPONENT"],
      identity_statuses: ["verified"],
      period: { from: 1959, to: 2026 },
    });
  });
});
