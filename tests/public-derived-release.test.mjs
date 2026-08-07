import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import { describe, expect, test } from "vitest";

import {
  buildContextGraph,
  transformGraph,
} from "../scripts/build-public-derived-release.mjs";

const releaseRoot = resolve(
  "public",
  "data",
  "releases",
  "1.0.0+20260803",
  "json",
);

async function table(name) {
  return JSON.parse(
    await readFile(resolve(releaseRoot, `${name}.json`), "utf8"),
  );
}

describe("public-only derived graph release", () => {
  test("projects every approved supervision and same-project relation verbatim", async () => {
    const names = [
      "persons",
      "groups",
      "group_versions",
      "memberships",
      "person_relations",
    ];
    const bundle = Object.fromEntries(
      await Promise.all(names.map(async (name) => [name, await table(name)])),
    );
    const graph = buildContextGraph(bundle, "0".repeat(64));
    const approved = bundle.person_relations.filter((relation) =>
      ["supervised_by", "same_project_as"].includes(relation.relation_type),
    );
    const projected = graph.edges.filter((edge) =>
      ["supervised_by", "same_project_as"].includes(edge.relation_type),
    );

    expect(projected).toHaveLength(36);
    expect(
      projected.filter((edge) => edge.relation_type === "supervised_by"),
    ).toHaveLength(18);
    expect(
      projected.filter((edge) => edge.relation_type === "same_project_as"),
    ).toHaveLength(18);
    for (const relation of approved) {
      const edge = projected.find(
        (candidate) => candidate.id === relation.relation_id,
      );
      expect(edge).toMatchObject({
        source: relation.source_person_id,
        target: relation.target_person_id,
        relation_type: relation.relation_type,
        directed: relation.directed,
        period: relation.period,
        work_ids: relation.work_ids,
        evidence_summary_ids: relation.evidence_summary_ids,
        source_ids: relation.source_ids,
        confidence: relation.confidence,
        status: relation.status,
        derivation_method: relation.derivation_method,
        derivation_version: relation.derivation_version,
      });
    }
  });

  test("adds group/version context without inventing historical stages", async () => {
    const names = [
      "persons",
      "groups",
      "group_versions",
      "memberships",
      "person_relations",
    ];
    const bundle = Object.fromEntries(
      await Promise.all(names.map(async (name) => [name, await table(name)])),
    );
    const graph = buildContextGraph(bundle, "0".repeat(64));

    expect(
      graph.nodes.filter((node) => node.entity_type === "group"),
    ).toHaveLength(20);
    expect(
      graph.nodes.filter((node) => node.entity_type === "group_version"),
    ).toHaveLength(20);
    expect(
      graph.edges.filter(
        (edge) => edge.relation_type === "member_of_group_version",
      ),
    ).toHaveLength(262);
    expect(
      graph.edges.filter((edge) => edge.relation_type === "version_of_group"),
    ).toHaveLength(20);
    expect(graph.named_stage_ids).toEqual([]);
    expect(
      bundle.group_versions.every(
        (version) => version.evidence_summary_ids.length === 0,
      ),
    ).toBe(true);
  });

  test("upgrades existing projections to v2 edge semantics", async () => {
    const graph = JSON.parse(
      await readFile(
        resolve(releaseRoot, "graphs", "gp_pw_ab_verified_all.json"),
        "utf8",
      ),
    );
    const relations = await table("person_relations");
    const works = await table("works");
    const transformed = transformGraph(
      graph,
      new Map(relations.map((relation) => [relation.relation_id, relation])),
      new Map(works.map((work) => [work.work_id, work])),
      "0".repeat(64),
    );

    expect(transformed.named_stage_ids).toEqual([]);
    expect(
      transformed.nodes.every((node) =>
        Array.isArray(node.historical_stage_ids),
      ),
    ).toBe(true);
    expect(
      transformed.edges
        .filter((edge) => edge.relation_type === "authored")
        .every(
          (edge) =>
            edge.directed &&
            edge.status === "confirmed" &&
            edge.derivation_method === "bibliographic_authorship_projection",
        ),
    ).toBe(true);
  });
});
