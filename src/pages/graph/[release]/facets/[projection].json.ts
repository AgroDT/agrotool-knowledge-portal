import type { APIRoute, GetStaticPaths } from "astro";

import { buildGraphFacets } from "../../../../lib/graph-state";
import {
  getGraph,
  getGraphProjectionIds,
  getTable,
  manifest,
  RELEASE_ID,
} from "../../../../lib/release-data";

export const getStaticPaths = (() =>
  getGraphProjectionIds().map((projection) => ({
    params: { release: RELEASE_ID, projection },
    props: { projection },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => {
  const graph = getGraph(String(props.projection));
  const historicalStages =
    Number.parseInt(manifest.schema_versions.historical_stages ?? "0", 10) >= 2
      ? getTable("historical_stages")
      : [];
  const payload = buildGraphFacets(graph, {
    works: getTable("works"),
    persons: getTable("persons"),
    groups: getTable("groups"),
    group_versions: getTable("group_versions"),
    memberships: getTable("memberships"),
    person_relations: getTable("person_relations"),
    historical_stages: historicalStages,
  });
  return new Response(JSON.stringify(payload), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
};
