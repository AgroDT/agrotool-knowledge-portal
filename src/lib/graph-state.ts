import type { PublicGraph } from "./release-data";
import type { PublicTableBundle } from "./release-data";

export type ProjectionDescriptor = Pick<
  PublicGraph,
  "graph_projection_id" | "mode" | "layers" | "identity_statuses" | "period"
> & { named_stage_ids?: string[] };

export type GraphFacetRecord = {
  groups: string[];
  groupStatuses: string[];
  membershipStatuses: string[];
  topics: string[];
  organizations: string[];
  evidence: string[];
  works: string[];
  years: number[];
};

export type GraphFacetBundle = {
  nodes: Record<string, GraphFacetRecord>;
  edgeEvidence: Record<string, string[]>;
  workYears: Record<string, number>;
};

const confidenceByWorkLevel: Record<string, string> = {
  "1_indirect": "low",
  "2_strong": "medium",
  "3_explicit": "high",
};

function stable(values: Iterable<string>): string[] {
  return [...new Set(values)].sort((left, right) =>
    left.localeCompare(right, "en"),
  );
}

function yearsInPeriod(
  period: { from: number | null; to: number | null } | undefined,
): number[] {
  const from = period?.from;
  const to = period?.to;
  return typeof from === "number" && typeof to === "number" && to - from <= 400
    ? Array.from({ length: to - from + 1 }, (_, index) => from + index)
    : [];
}

function pairKey(left: string, right: string, relationType: string): string {
  return (
    [left, right].sort((a, b) => a.localeCompare(b, "en")).join("|") +
    `|${relationType}`
  );
}

export function buildGraphFacets(
  graph: PublicGraph,
  data: Pick<
    PublicTableBundle,
    | "works"
    | "persons"
    | "groups"
    | "group_versions"
    | "memberships"
    | "person_relations"
  > &
    Partial<Pick<PublicTableBundle, "historical_stages">>,
): GraphFacetBundle {
  const works = new Map(data.works.map((row) => [row.work_id, row]));
  const persons = new Map(data.persons.map((row) => [row.person_id, row]));
  const groups = new Map(data.groups.map((row) => [row.group_id, row]));
  const groupVersions = new Map(
    data.group_versions.map((row) => [row.group_version_id, row]),
  );
  const historicalStages = new Map(
    (data.historical_stages ?? []).map((row) => [row.historical_stage_id, row]),
  );
  const membershipsByPerson = new Map<string, typeof data.memberships>();
  for (const membership of data.memberships) {
    const current = membershipsByPerson.get(membership.person_id) ?? [];
    current.push(membership);
    membershipsByPerson.set(membership.person_id, current);
  }
  const relationsByPerson = new Map<string, typeof data.person_relations>();
  const relationConfidence = new Map<string, Set<string>>();
  for (const relation of data.person_relations) {
    for (const personId of [
      relation.source_person_id,
      relation.target_person_id,
    ]) {
      const current = relationsByPerson.get(personId) ?? [];
      current.push(relation);
      relationsByPerson.set(personId, current);
    }
    const key = pairKey(
      relation.source_person_id,
      relation.target_person_id,
      relation.relation_type,
    );
    const values = relationConfidence.get(key) ?? new Set<string>();
    values.add(relation.confidence);
    relationConfidence.set(key, values);
  }

  const nodes: Record<string, GraphFacetRecord> = {};
  for (const node of graph.nodes) {
    const person = persons.get(node.id);
    const work = works.get(node.id);
    const groupVersion = groupVersions.get(node.id);
    const historicalStage = historicalStages.get(node.id);
    const relations = relationsByPerson.get(node.id) ?? [];
    const memberships = (membershipsByPerson.get(node.id) ?? []).filter(
      (membership) =>
        node.group_version_ids.includes(membership.group_version_id),
    );
    const groupStatuses = node.group_version_ids.flatMap((versionId) => {
      const version = groupVersions.get(versionId);
      const group = version ? groups.get(version.group_id) : undefined;
      return group ? [group.status] : [];
    });
    const workIds = stable([
      ...(person?.work_ids ?? []),
      ...(work ? [work.work_id] : []),
      ...(historicalStage?.work_ids ?? []),
      ...relations.flatMap((relation) => relation.work_ids),
    ]);
    nodes[node.id] = {
      groups: stable(node.group_version_ids),
      groupStatuses: stable(groupStatuses),
      membershipStatuses: stable(
        memberships.map((membership) => membership.membership_status),
      ),
      topics: stable([
        ...(person?.topic_ids ?? []),
        ...(work?.topic_ids ?? []),
        ...(groupVersion?.dominant_topic_ids ?? []),
        ...(historicalStage?.topic_ids ?? []),
        ...(node.entity_type === "topic" ? [node.id] : []),
        ...relations.flatMap((relation) => relation.topic_ids),
      ]),
      organizations: stable([
        ...(person?.organization_ids ?? []),
        ...(node.entity_type === "organization" ? [node.id] : []),
        ...relations.flatMap((relation) => relation.organization_ids),
      ]),
      evidence: stable(
        [
          ...(work ? [confidenceByWorkLevel[work.relation_confidence]] : []),
          ...relations.map((relation) => relation.confidence),
        ].filter((value): value is string => Boolean(value)),
      ),
      works: workIds,
      years: [
        ...new Set(
          [
            ...workIds.map((workId) => works.get(workId)?.publication_year),
            ...[groupVersion?.period, historicalStage?.period].flatMap(
              yearsInPeriod,
            ),
          ].filter((year): year is number => typeof year === "number"),
        ),
      ].sort((left, right) => left - right),
    };
  }

  const edgeEvidence: Record<string, string[]> = {};
  for (const edge of graph.edges) {
    const levels = new Set(
      relationConfidence.get(
        pairKey(edge.source, edge.target, edge.relation_type),
      ) ?? [],
    );
    for (const workId of edge.work_ids) {
      const level = works.get(workId)?.relation_confidence;
      if (level) levels.add(confidenceByWorkLevel[level]);
    }
    if ("confidence" in edge) levels.add(edge.confidence);
    edgeEvidence[edge.id] = stable(levels);
  }

  return {
    nodes,
    edgeEvidence,
    workYears: Object.fromEntries(
      [...works.values()]
        .filter((work) => typeof work.publication_year === "number")
        .map((work) => [work.work_id, work.publication_year as number]),
    ),
  };
}

export function projectionDescriptor(graph: PublicGraph): ProjectionDescriptor {
  return {
    graph_projection_id: graph.graph_projection_id,
    mode: graph.mode,
    layers: graph.layers,
    identity_statuses: graph.identity_statuses,
    period: graph.period,
    named_stage_ids:
      "named_stage_ids" in graph ? graph.named_stage_ids : undefined,
  };
}
