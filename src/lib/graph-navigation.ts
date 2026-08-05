import type { ProjectionDescriptor } from "./graph-state";

export type ProjectionQuery = {
  mode?: string;
  layers?: string[];
  identityStatuses?: string[];
  stage?: string;
  from?: number | null;
  to?: number | null;
};

const stable = (values: string[]) =>
  [...values].sort((left, right) => left.localeCompare(right, "en")).join(",");

export function selectProjection(
  projections: ProjectionDescriptor[],
  current: ProjectionDescriptor,
  query: ProjectionQuery,
): ProjectionDescriptor {
  const matching = projections.filter(
    (item) =>
      item.mode === (query.mode ?? current.mode) &&
      stable(item.layers) === stable(query.layers ?? current.layers) &&
      stable(item.identity_statuses) ===
        stable(query.identityStatuses ?? current.identity_statuses) &&
      !item.graph_projection_id.endsWith("_MAX9"),
  );
  const stage = query.stage ?? "all";
  if (stage !== "all" && stage !== "custom") {
    const named = matching.find((item) =>
      item.named_stage_ids?.includes(stage),
    );
    if (named) return named;
  }
  if (
    stage !== "custom" &&
    typeof query.from === "number" &&
    typeof query.to === "number"
  ) {
    const exact = matching.find(
      (item) => item.period.from === query.from && item.period.to === query.to,
    );
    if (exact) return exact;
  }
  return (
    matching.find((item) => item.graph_projection_id.includes("_ALL")) ??
    current
  );
}
