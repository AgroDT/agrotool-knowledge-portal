import { describe, expect, test } from "vitest";

import { buildGraphFacets, projectionDescriptor } from "../src/lib/graph-state";
import { selectProjection } from "../src/lib/graph-navigation";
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
      named_stage_ids: [],
    });
  });

  test("selects a named historical stage by stable ID before year fallback", () => {
    const all = projectionDescriptor(graph);
    const named = {
      ...all,
      graph_projection_id: "GPTEST_NAMED_STAGE",
      period: { from: 2005, to: 2010 },
      named_stage_ids: ["HSTEST001"],
    };
    expect(
      selectProjection([all, named], all, {
        stage: "HSTEST001",
        from: 1959,
        to: 2026,
      }).graph_projection_id,
    ).toBe("GPTEST_NAMED_STAGE");
  });
});
