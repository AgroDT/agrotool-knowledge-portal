import {
  cp,
  mkdir,
  readFile,
  readdir,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import { join, relative, resolve, sep } from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  buildSyntheticRelease,
  syntheticReleaseDirectory,
} from "../scripts/build-synthetic-release.mjs";
import { validateRelease } from "../scripts/lib/release-validation.mjs";
import { sha256, stableJson } from "../scripts/lib/stable-json.mjs";

const workingRoot = resolve(".cache", "release-validation-tests");

async function copyFixture(name) {
  const target = join(workingRoot, name);
  await rm(target, { recursive: true, force: true });
  await cp(syntheticReleaseDirectory, target, { recursive: true });
  return target;
}

async function mutateJson(root, relativePath, mutation) {
  const path = join(root, relativePath);
  const value = JSON.parse(await readFile(path, "utf8"));
  mutation(value);
  await writeFile(path, stableJson(value), "utf8");
}

async function mutateText(root, relativePath, mutation) {
  const path = join(root, relativePath);
  const value = await readFile(path, "utf8");
  await writeFile(path, mutation(value), "utf8");
}

async function hashTree(root) {
  const result = new Map();
  async function visit(directory) {
    for (const name of (await readdir(directory)).sort()) {
      const path = join(directory, name);
      if ((await stat(path)).isDirectory()) await visit(path);
      else
        result.set(
          relative(root, path).split(sep).join("/"),
          sha256(await readFile(path)),
        );
    }
  }
  await visit(root);
  return result;
}

beforeAll(async () => {
  await mkdir(workingRoot, { recursive: true });
});

afterAll(async () => {
  await rm(workingRoot, { recursive: true, force: true });
});

describe("public release contract", () => {
  it("accepts the committed safe synthetic release", async () => {
    const result = await validateRelease(syntheticReleaseDirectory);
    expect(result.errors).toEqual([]);
    expect(result.valid).toBe(true);
  });

  it("publishes historical stages as evidence-backed graph entities in v2", async () => {
    const [manifest, stages, graph] = await Promise.all([
      readFile(join(syntheticReleaseDirectory, "release.json"), "utf8").then(
        JSON.parse,
      ),
      readFile(
        join(syntheticReleaseDirectory, "json", "historical_stages.json"),
        "utf8",
      ).then(JSON.parse),
      readFile(
        join(syntheticReleaseDirectory, "json", "graphs", "gptest001.json"),
        "utf8",
      ).then(JSON.parse),
    ]);
    expect(manifest.schema_versions).toMatchObject({
      graphs: "2.0.0",
      historical_stages: "2.0.0",
      public_data: "2.0.0",
    });
    expect(stages[0]).toMatchObject({
      historical_stage_id: "HSTEST001",
      working_hypothesis: true,
      validation_status: "working_hypothesis",
    });
    expect(stages[0].evidence_summary_ids.length).toBeGreaterThan(0);
    expect(graph.named_stage_ids).toEqual(["HSTEST001"]);
    expect(graph.nodes.map((node) => node.entity_type)).toEqual(
      expect.arrayContaining(["group", "group_version", "historical_stage"]),
    );
  });

  it("preserves directed and project relation metadata across v2 graph artifacts", async () => {
    const [graph, graphMl, svg, png] = await Promise.all([
      readFile(
        join(syntheticReleaseDirectory, "json", "graphs", "gptest001.json"),
        "utf8",
      ).then(JSON.parse),
      readFile(
        join(syntheticReleaseDirectory, "graphml", "gptest001.graphml"),
        "utf8",
      ),
      readFile(
        join(syntheticReleaseDirectory, "static", "gptest001.svg"),
        "utf8",
      ),
      readFile(join(syntheticReleaseDirectory, "static", "gptest001.png")),
    ]);
    expect(graph.edges).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: "RTEST002",
          source: "PTEST002",
          target: "PTEST001",
          relation_type: "supervised_by",
          directed: true,
          evidence_summary_ids: ["ETEST001"],
          source_ids: ["STEST001"],
          confidence: "high",
          status: "confirmed",
          derivation_method: "explicit_public_evidence",
          derivation_version: "1.0.0",
        }),
        expect.objectContaining({
          id: "RTEST003",
          relation_type: "same_project_as",
          directed: false,
          evidence_summary_ids: ["ETEST004"],
          source_ids: ["STEST002"],
        }),
      ]),
    );
    expect(graphMl).toContain(
      '<edge id="RTEST002" source="PTEST002" target="PTEST001" directed="true">',
    );
    expect(graphMl).toContain('<data key="relation_type">supervised_by</data>');
    expect(svg).toMatch(
      /data-edge-id="RTEST002"[^>]*data-directed="true"[^>]*marker-end="url\(#directed-arrow\)"/u,
    );
    expect(svg).toContain('data-relation-type="same_project_as"');
    expect(
      png.includes(
        Buffer.from("DirectedEdgeIds\0EGTEST001,EGTEST002,EGTEST003,RTEST002"),
      ),
    ).toBe(true);
  });

  it("builds byte-identical releases from identical input", async () => {
    const first = join(workingRoot, "deterministic-a");
    const second = join(workingRoot, "deterministic-b");
    await buildSyntheticRelease(first);
    await buildSyntheticRelease(second);
    expect(await hashTree(first)).toEqual(await hashTree(second));
  });

  it.each([
    [
      "email",
      "json/persons.json",
      (rows) => {
        rows[0].email = "private@example.org";
      },
      "forbidden key",
    ],
    [
      "unresolved identity",
      "json/persons.json",
      (rows) => {
        rows[0].identity_status = "unresolved";
      },
      "identity_status",
    ],
    [
      "local path",
      "json/persons.json",
      (rows) => {
        rows[0].aliases.push("C:\\private\\note.txt");
      },
      "local path is forbidden",
    ],
    [
      "secret-like key",
      "json/sources.json",
      (rows) => {
        rows[0].access_token = "synthetic-secret";
      },
      "forbidden key",
    ],
    [
      "raw body",
      "json/works.json",
      (rows) => {
        rows[0].raw_text = "Synthetic private body that must never be public.";
      },
      "forbidden key",
    ],
    [
      "local non-HTTPS URL",
      "json/sources.json",
      (rows) => {
        rows[0].url = "http://localhost/private";
      },
      "only HTTPS public URLs are allowed",
    ],
    [
      "unknown public field",
      "json/topics.json",
      (rows) => {
        rows[0].unreviewed_field = "must fail closed";
      },
      "unevaluated properties",
    ],
    [
      "non-redistributable record",
      "json/works.json",
      (rows) => {
        rows[0].license_class = "not_redistributable";
      },
      "not_redistributable payload is forbidden",
    ],
    [
      "overlong quote",
      "json/evidence_summaries.json",
      (rows) => {
        rows[0].short_quote = Array.from(
          { length: 26 },
          (_, index) => `word${index}`,
        ).join(" ");
        rows[0].quote_license_class = "short_quote_permitted";
      },
      "short_quote exceeds 25 words",
    ],
    [
      "dangling identity",
      "json/works.json",
      (rows) => {
        rows[0].person_ids.push("PTEST999");
      },
      "dangling reference PTEST999",
    ],
    [
      "duplicate author in work",
      "json/works.json",
      (rows) => {
        rows[0].person_ids.push(rows[0].person_ids[0]);
      },
      "must NOT have duplicate items",
    ],
    [
      "coauthorship joint work count drift",
      "json/person_relations.json",
      (rows) => {
        rows[0].joint_work_count = 1;
      },
      "joint_work_count does not match work_ids",
    ],
    [
      "coauthorship fractional weight drift",
      "json/person_relations.json",
      (rows) => {
        rows[0].fractional_weight = 1;
      },
      "fractional_weight does not match work author counts",
    ],
    [
      "coauthorship work missing relation person",
      "json/works.json",
      (rows) => {
        rows[1].person_ids = ["PTEST001"];
      },
      "referenced work WTEST002 does not contain both persons",
    ],
    [
      "primary group",
      "json/memberships.json",
      (rows) => {
        rows[0].primary_group = true;
      },
      "unevaluated properties",
    ],
    [
      "directed relation without evidence",
      "json/person_relations.json",
      (rows) => {
        rows[1].evidence_summary_ids = [];
      },
      "directed relation lacks evidence",
    ],
    [
      "directed relation with unrelated evidence",
      "json/person_relations.json",
      (rows) => {
        rows[1].evidence_summary_ids = ["ETEST002"];
      },
      "directed relation lacks evidence bound to its person pair and sources",
    ],
    [
      "directed relation with mismatched evidence source",
      "json/evidence_summaries.json",
      (rows) => {
        rows[0].source_id = "STEST002";
      },
      "directed relation lacks evidence bound to its person pair and sources",
    ],
    [
      "directed relation evidence without locator",
      "json/evidence_summaries.json",
      (rows) => {
        rows[0].locator = "";
      },
      "must NOT have fewer than 1 characters",
    ],
    [
      "advisor role without evidence-backed supervision",
      "json/persons.json",
      (rows) => {
        rows[1].roles.push("advisor");
      },
      "role advisor lacks an explicit evidence-backed public relation",
    ],
    [
      "leadership role without explicit public relation",
      "json/persons.json",
      (rows) => {
        rows[1].roles.push("project_lead");
      },
      "role project_lead lacks an explicit evidence-backed public relation",
    ],
    [
      "directed graph relation marked undirected",
      "json/graphs/gptest001.json",
      (graph) => {
        graph.edges.find((edge) => edge.id === "RTEST002").directed = false;
      },
      "directed graph relation is marked undirected",
    ],
    [
      "undirected graph relation marked directed",
      "json/graphs/gptest001.json",
      (graph) => {
        graph.edges.find((edge) => edge.id === "RTEST003").directed = true;
      },
      "undirected graph relation is marked directed",
    ],
    ...["authored", "worked_on_component", "affiliated_with"].map(
      (relationType) => [
        `${relationType} graph relation marked undirected`,
        "json/graphs/gptest001.json",
        (graph) => {
          const edge = graph.edges.find(
            (candidate) => candidate.id === "EGTEST001",
          );
          edge.relation_type = relationType;
          edge.directed = false;
        },
        "directed graph relation is marked undirected",
      ],
    ),
    [
      "graph relation evidence drift",
      "json/graphs/gptest001.json",
      (graph) => {
        graph.edges.find(
          (edge) => edge.id === "RTEST002",
        ).evidence_summary_ids = [];
      },
      "RTEST002.evidence_summary_ids: differs from person relation",
    ],
    [
      "community seed drift",
      "json/graphs/gptest001.json",
      (graph) => {
        graph.community_analysis.seeds[0] = 12;
      },
      "unexpected community seeds",
    ],
    [
      "community assignment gap",
      "json/graphs/gptest001.json",
      (graph) => {
        graph.community_analysis.runs[0].assignments.pop();
      },
      "assignment set differs from graph nodes",
    ],
    [
      "coassignment rate drift",
      "json/graphs/gptest001.json",
      (graph) => {
        graph.community_analysis.coassignment[0].coassignment_rate = 0.5;
      },
      "coassignment rate mismatch",
    ],
    [
      "overlapping core and peripheral membership",
      "json/graphs/gptest001.json",
      (graph) => {
        graph.nodes[0].peripheral_group_version_ids.push("GVTEST001");
      },
      "core and peripheral memberships overlap",
    ],
    [
      "group version membership set drift",
      "json/group_versions.json",
      (rows) => {
        rows[0].membership_ids.pop();
      },
      "membership_ids do not match membership records",
    ],
    [
      "membership period outside group version",
      "json/memberships.json",
      (rows) => {
        rows[0].period.from = 2004;
      },
      "membership period falls outside group version period",
    ],
    [
      "generated group name containing a person name",
      "json/group_versions.json",
      (rows) => {
        rows[0].labels.en.text = "Researcher Alpha school";
      },
      "generated group name contains person-name token",
    ],
    [
      "failed generated group name validation",
      "json/group_versions.json",
      (rows) => {
        rows[0].name_validation = "failed";
      },
      "generated name validation failed",
    ],
    [
      "historical stage without evidence",
      "json/historical_stages.json",
      (rows) => {
        rows[0].evidence_summary_ids = [];
      },
      "must NOT have fewer than 1 items",
    ],
    [
      "historical stage status contradiction",
      "json/historical_stages.json",
      (rows) => {
        rows[0].validation_status = "curated";
      },
      "working_hypothesis and validation_status disagree",
    ],
    [
      "dangling named historical stage",
      "json/graphs/gptest001.json",
      (graph) => {
        graph.named_stage_ids.push("HSTEST999");
      },
      "dangling reference HSTEST999",
    ],
    [
      "graph node entity type mismatch",
      "json/graphs/gptest001.json",
      (graph) => {
        graph.nodes[0].entity_type = "historical_stage";
      },
      "dangling reference PTEST001",
    ],
  ])("rejects %s", async (name, relativePath, mutation, expectedError) => {
    const target = await copyFixture(`negative-${name.replaceAll(" ", "-")}`);
    await mutateJson(target, relativePath, mutation);
    const result = await validateRelease(target);
    expect(result.valid).toBe(false);
    expect(result.errors.join("\n")).toContain(expectedError);
  });

  it("rejects v2 GraphML direction drift", async () => {
    const root = await copyFixture("graphml-direction-drift");
    await mutateText(root, "graphml/gptest001.graphml", (value) =>
      value.replace(
        '<edge id="RTEST002" source="PTEST002" target="PTEST001" directed="true">',
        '<edge id="RTEST002" source="PTEST002" target="PTEST001" directed="false">',
      ),
    );
    const result = await validateRelease(root);
    expect(result.valid).toBe(false);
    expect(result.errors.join("\n")).toContain(
      "graphml/gptest001.graphml: RTEST002 directed mismatch",
    );
  });

  it("rejects v2 static relation parity drift", async () => {
    const root = await copyFixture("static-relation-drift");
    await mutateText(root, "static/gptest001.svg", (value) =>
      value.replace('data-edge-id="RTEST002"', 'data-edge-id="RTEST999"'),
    );
    const result = await validateRelease(root);
    expect(result.valid).toBe(false);
    expect(result.errors.join("\n")).toContain(
      "static/gptest001.svg: edge ID set mismatch",
    );
  });

  it("rejects a graph artifact whose filename differs from its projection ID", async () => {
    const target = await copyFixture("negative-graph-artifact-id");
    await mutateJson(target, "json/graphs/gptest001.json", (graph) => {
      graph.graph_projection_id = "GPTEST999";
    });
    const result = await validateRelease(target);
    expect(result.valid).toBe(false);
    expect(result.errors.join("\n")).toContain(
      "json/graphs/gptest001.json: artifact filename does not match graph_projection_id GPTEST999",
    );
  });

  it("rejects undeclared files even when declared artifacts remain valid", async () => {
    const target = await copyFixture("negative-undeclared-file");
    await writeFile(
      join(target, "private-notes.txt"),
      "must never publish\n",
      "utf8",
    );
    const result = await validateRelease(target);
    expect(result.errors.join("\n")).toContain(
      "undeclared file private-notes.txt",
    );
  });

  it("rejects a static SVG whose graph counts differ from JSON", async () => {
    const target = await copyFixture("negative-static-svg-count");
    const relativePath = join("static", "gptest001.svg");
    const graph = JSON.parse(
      await readFile(join(target, "json", "graphs", "gptest001.json"), "utf8"),
    );
    const svg = await readFile(join(target, relativePath), "utf8");
    await writeFile(
      join(target, relativePath),
      svg.replace(/data-node-count="\d+"/u, 'data-node-count="999"'),
      "utf8",
    );
    const result = await validateRelease(target);
    expect(result.valid).toBe(false);
    expect(result.errors.join("\n")).toContain(
      `static/gptest001.svg: missing data-node-count="${graph.nodes.length}"`,
    );
  });
});
