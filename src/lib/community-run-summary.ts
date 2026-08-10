import type { PublicGraphProjectionV2 } from "../types/graphs-v2.generated";
import { getGraph, getGraphProjectionIds } from "./release-data";

export type CommunityRunSummary = {
  graphProjectionId: string;
  algorithmVersion: string;
  analysisVersion: string;
  inputSha256: string;
  matchedRunCount: number;
  requestedRunCount: number;
  algorithms: string[];
  implementations: string[];
  packageVersions: string[];
  layers: string[];
  seeds: number[];
  resolutions: number[];
  coreThreshold: number;
  peripheryThreshold: number;
};

const cache = new Map<string, CommunityRunSummary | null>();

const uniqueStrings = (values: string[]) =>
  [...new Set(values)].sort((left, right) => left.localeCompare(right, "en"));
const uniqueNumbers = (values: number[]) =>
  [...new Set(values)].sort((left, right) => left - right);

/**
 * Resolve allowlisted group-version run IDs to the parameter ledger already
 * published inside a graph artifact. The public portal never reconstructs or
 * guesses an absent run.
 */
export function communityRunSummary(
  algorithmRunIds: string[],
): CommunityRunSummary | null {
  const stableIds = [...new Set(algorithmRunIds)].sort((left, right) =>
    left.localeCompare(right, "en"),
  );
  const key = stableIds.join("|");
  const cached = cache.get(key);
  if (cached !== undefined) return cached;

  const requested = new Set(stableIds);
  const preferredProjection = "GP_PP_AB_VERIFIED_ALL";
  const projectionIds = getGraphProjectionIds();
  const candidates = projectionIds.includes(preferredProjection)
    ? [
        preferredProjection,
        ...projectionIds.filter(
          (projectionId) => projectionId !== preferredProjection,
        ),
      ]
    : projectionIds;

  for (const projectionId of candidates) {
    const graph = getGraph(projectionId);
    if (!("community_analysis" in graph) || !graph.community_analysis) continue;

    const v2 = graph as PublicGraphProjectionV2;
    const analysis = v2.community_analysis;
    if (!analysis) continue;
    const runs = analysis.runs.filter((run) => requested.has(run.run_id));
    if (runs.length !== requested.size) continue;

    const summary: CommunityRunSummary = {
      graphProjectionId: v2.graph_projection_id,
      algorithmVersion: v2.algorithm_version,
      analysisVersion: analysis.analysis_version,
      inputSha256: v2.input_sha256,
      matchedRunCount: runs.length,
      requestedRunCount: requested.size,
      algorithms: uniqueStrings(runs.map((run) => run.algorithm)),
      implementations: uniqueStrings(runs.map((run) => run.implementation)),
      packageVersions: uniqueStrings(runs.map((run) => run.package_version)),
      layers: [...v2.layers],
      seeds: uniqueNumbers(runs.map((run) => run.seed)),
      resolutions: uniqueNumbers(runs.map((run) => run.resolution)),
      coreThreshold: analysis.core_threshold,
      peripheryThreshold: analysis.periphery_threshold,
    };
    cache.set(key, summary);
    return summary;
  }

  cache.set(key, null);
  return null;
}
