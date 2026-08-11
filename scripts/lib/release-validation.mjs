import { readFile, readdir, stat } from "node:fs/promises";
import { basename, dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { parse as parseCsv } from "csv-parse/sync";
import { XMLParser } from "fast-xml-parser";

import { fractionalPairContribution } from "./graph-math.mjs";
import { sha256 } from "./stable-json.mjs";

const repositoryRoot = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
);
const authoritativeSchemaRoot = join(repositoryRoot, "schemas");
const schemaBaseUrl =
  "https://agrodt.github.io/agrotool-knowledge-portal/schemas";

export const tableDefinitions = {
  works: { schema: "works.schema.json", id: "work_id", version: "1.0.0" },
  persons: {
    schema: "persons.schema.json",
    id: "person_id",
    version: "1.0.0",
  },
  sources: {
    schema: "sources.schema.json",
    id: "source_id",
    version: "1.0.0",
  },
  organizations: {
    schema: "organizations.schema.json",
    id: "organization_id",
    version: "1.0.0",
  },
  topics: { schema: "topics.schema.json", id: "topic_id", version: "1.0.0" },
  groups: { schema: "groups.schema.json", id: "group_id", version: "1.0.0" },
  group_versions: {
    schema: "group_versions.schema.json",
    id: "group_version_id",
    version: "1.0.0",
  },
  memberships: {
    schema: "memberships.schema.json",
    id: "membership_id",
    version: "1.0.0",
  },
  person_relations: {
    schema: "person_relations.schema.json",
    id: "relation_id",
    version: "1.0.0",
  },
  evidence_summaries: {
    schema: "evidence_summaries.schema.json",
    id: "evidence_summary_id",
    version: "1.0.0",
  },
  routes: { schema: "routes.schema.json", id: "route_id", version: "1.0.0" },
  metrics: { schema: "metrics.schema.json", id: "metric_id", version: "1.0.0" },
};

const historicalStageDefinition = {
  schema: "historical_stages.schema.json",
  id: "historical_stage_id",
  version: "2.0.0",
};

const historicalStageV3Definition = {
  schema: "historical_stages.schema.json",
  id: "historical_stage_id",
  version: "3.0.0",
};

export const v3TableDefinitions = {
  components: {
    schema: "components.schema.json",
    id: "component_id",
    version: "3.0.0",
  },
  component_views: {
    schema: "component_views.schema.json",
    id: "component_view_id",
    version: "3.0.0",
  },
  component_mappings: {
    schema: "component_mappings.schema.json",
    id: "component_mapping_id",
    version: "3.0.0",
  },
  component_state_events: {
    schema: "component_state_events.schema.json",
    id: "component_state_event_id",
    version: "3.0.0",
  },
  person_role_assertions: {
    schema: "person_role_assertions.schema.json",
    id: "person_role_assertion_id",
    version: "3.0.0",
  },
  gap_candidates: {
    schema: "gap_candidates.schema.json",
    id: "gap_candidate_id",
    version: "3.0.0",
  },
  issue_snapshots: {
    schema: "issue_snapshots.schema.json",
    id: "issue_snapshot_id",
    version: "3.0.0",
  },
  portal_config: {
    schema: "portal_config.schema.json",
    id: "portal_config_id",
    version: "3.0.0",
  },
};

export const v4TableDefinitions = {
  component_version_contexts: {
    schema: "component_version_contexts.schema.json",
    id: "component_version_context_id",
    version: "4.0.0",
  },
};

const componentSystemLines = [
  "scientific_model",
  "software",
  "data",
  "validation",
];

const communitySeeds = [11, 23, 37, 53, 71, 89, 107, 131, 151, 181];
const communityResolutions = [0.5, 0.75, 1, 1.25, 1.5];

async function readJson(path) {
  return JSON.parse(await readFile(path, "utf8"));
}

function schemaMajor(version) {
  return String(version).split(".")[0];
}

function schemaId(version, name) {
  return `${schemaBaseUrl}/v${schemaMajor(version)}/${name}`;
}

export function definitionsForManifest(manifest) {
  if (
    manifest.schema_versions.public_data === "4.0.0" ||
    Object.hasOwn(manifest.schema_versions, "component_version_contexts")
  ) {
    return {
      ...tableDefinitions,
      historical_stages: historicalStageV3Definition,
      ...v3TableDefinitions,
      ...v4TableDefinitions,
    };
  }
  if (
    manifest.schema_versions.public_data === "3.0.0" ||
    Object.hasOwn(manifest.schema_versions, "components")
  ) {
    return {
      ...tableDefinitions,
      historical_stages: historicalStageV3Definition,
      ...v3TableDefinitions,
    };
  }
  return Object.hasOwn(manifest.schema_versions, "historical_stages")
    ? { ...tableDefinitions, historical_stages: historicalStageDefinition }
    : tableDefinitions;
}

export function publicDataVersionForDefinitions(definitions) {
  if (Object.hasOwn(definitions, "component_version_contexts")) return "4.0.0";
  if (Object.hasOwn(definitions, "components")) return "3.0.0";
  if (Object.hasOwn(definitions, "historical_stages")) return "2.0.0";
  return "1.0.0";
}

function schemaSources(manifest, definitions) {
  return [
    { name: "common", file: "common.schema.json", version: "1.0.0" },
    { name: "release", file: "release.schema.json", version: "1.0.0" },
    {
      name: "graphs",
      file: "graphs.schema.json",
      version: manifest.schema_versions.graphs,
    },
    {
      name: "public_data",
      file: "public-data.schema.json",
      version: publicDataVersionForDefinitions(definitions),
    },
    ...Object.entries(definitions).map(([name, definition]) => ({
      name,
      file: definition.schema,
      version: definition.version,
    })),
  ];
}

async function buildAjv(schemaRoot = authoritativeSchemaRoot) {
  const ajv = new Ajv2020({
    allErrors: true,
    strict: true,
    allowUnionTypes: true,
  });
  addFormats(ajv);
  for (const path of await filesRecursively(schemaRoot)) {
    if (path.endsWith(".json")) ajv.addSchema(await readJson(path));
  }
  return ajv;
}

function formatAjvErrors(prefix, errors = []) {
  return errors.map(
    (error) => `${prefix}${error.instancePath || "/"}: ${error.message}`,
  );
}

function asArray(value) {
  if (value === undefined || value === null) return [];
  return Array.isArray(value) ? value : [value];
}

function idSet(rows, field) {
  return new Set(rows.map((row) => row[field]));
}

function sameStringSet(left, right) {
  const leftSet = new Set(left);
  const rightSet = new Set(right);
  return (
    leftSet.size === rightSet.size &&
    [...leftSet].every((value) => rightSet.has(value))
  );
}

function periodContains(outer, inner) {
  const startsInside =
    outer.from === null || (inner.from !== null && inner.from >= outer.from);
  const endsInside =
    outer.to === null || (inner.to !== null && inner.to <= outer.to);
  return startsInside && endsInside;
}

function normalizedNameTokens(value) {
  return (
    value
      .normalize("NFKC")
      .toLocaleLowerCase("und")
      .match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}'’.-]{3,}/gu) ?? []
  );
}

function requireReferences(errors, context, values, available) {
  for (const value of values ?? []) {
    if (!available.has(value))
      errors.push(`${context}: dangling reference ${value}`);
  }
}

function scanForbidden(value, errors, location = "$") {
  const forbiddenExactKeys = new Set([
    "email",
    "raw_artifacts",
    "internal_notes",
    "notes",
    "raw_html",
    "raw_text",
    "full_text",
    "text_body",
    "private_url",
  ]);
  const secretKey = /(^|_)(token|secret|password|cookie|authorization)(_|$)/i;
  const email = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i;
  const windowsPath = /^(?:[A-Za-z]:[\\/]|\\\\)/;
  const unixPath = /^\/(?:home|Users|root|tmp|var|opt|mnt)\//;

  if (Array.isArray(value)) {
    value.forEach((child, index) =>
      scanForbidden(child, errors, `${location}[${index}]`),
    );
    return;
  }
  if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      const childLocation = `${location}.${key}`;
      if (forbiddenExactKeys.has(key) || secretKey.test(key)) {
        errors.push(`${childLocation}: forbidden key`);
      }
      scanForbidden(child, errors, childLocation);
    }
    return;
  }
  if (typeof value !== "string") return;
  if (email.test(value))
    errors.push(`${location}: email-like value is forbidden`);
  if (
    value.startsWith("file://") ||
    windowsPath.test(value) ||
    unixPath.test(value)
  ) {
    errors.push(`${location}: local path is forbidden`);
  }
  if (value === "not_redistributable") {
    errors.push(`${location}: not_redistributable payload is forbidden`);
  }
}

function validatePeriods(value, errors, location = "$") {
  if (Array.isArray(value)) {
    value.forEach((child, index) =>
      validatePeriods(child, errors, `${location}[${index}]`),
    );
    return;
  }
  if (!value || typeof value !== "object") return;
  if (
    Object.hasOwn(value, "from") &&
    Object.hasOwn(value, "to") &&
    Number.isInteger(value.from) &&
    Number.isInteger(value.to) &&
    value.from > value.to
  ) {
    errors.push(`${location}: period.from must not exceed period.to`);
  }
  for (const [key, child] of Object.entries(value)) {
    validatePeriods(child, errors, `${location}.${key}`);
  }
}

function validateUrls(bundle, errors) {
  const urls = [
    ...bundle.sources.map((row) => [row.source_id, row.url]),
    ...bundle.evidence_summaries.map((row) => [
      row.evidence_summary_id,
      row.public_url,
    ]),
    ...bundle.works.flatMap((row) => row.urls.map((url) => [row.work_id, url])),
    ...(bundle.issue_snapshots ?? []).flatMap((row) => [
      [`${row.issue_snapshot_id}.repository_url`, row.repository_url],
      [`${row.issue_snapshot_id}.url`, row.url],
    ]),
  ];
  for (const [id, value] of urls) {
    let parsed;
    try {
      parsed = new URL(value);
    } catch {
      errors.push(`${id}: invalid public URL`);
      continue;
    }
    if (parsed.protocol !== "https:")
      errors.push(`${id}: only HTTPS public URLs are allowed`);
    if (["localhost", "127.0.0.1", "::1"].includes(parsed.hostname)) {
      errors.push(`${id}: local URL is forbidden`);
    }
    if (parsed.username || parsed.password)
      errors.push(`${id}: URL credentials are forbidden`);
    for (const key of parsed.searchParams.keys()) {
      if (/(^|_)(token|secret|password|authorization)(_|$)/i.test(key)) {
        errors.push(`${id}: credential-like URL parameter is forbidden`);
      }
    }
  }
}

function validateEvidenceRules(bundle, errors) {
  const evidenceIds = idSet(bundle.evidence_summaries, "evidence_summary_id");
  const evidenceById = new Map(
    bundle.evidence_summaries.map((row) => [row.evidence_summary_id, row]),
  );
  const groupVersions = new Map(
    bundle.group_versions.map((row) => [row.group_version_id, row]),
  );
  for (const group of bundle.groups) {
    if (group.status === "evidence_supported") {
      for (const versionId of group.version_ids) {
        const version = groupVersions.get(versionId);
        if (!version || version.evidence_summary_ids.length === 0) {
          errors.push(
            `${group.group_id}: evidence_supported group lacks evidence`,
          );
        }
      }
    }
  }
  for (const membership of bundle.memberships) {
    if (
      membership.membership_status === "confirmed" &&
      membership.evidence_summary_ids.length === 0
    ) {
      errors.push(
        `${membership.membership_id}: confirmed membership lacks evidence`,
      );
    }
  }
  const directedTypes = new Set([
    "supervised_by",
    "academic_descendant_of",
    "continued_work_of",
  ]);
  const evidenceBackedAdvisorIds = new Set();
  for (const relation of bundle.person_relations) {
    if (directedTypes.has(relation.relation_type)) {
      if (!relation.directed)
        errors.push(
          `${relation.relation_id}: directed relation is marked undirected`,
        );
      if (relation.evidence_summary_ids.length === 0) {
        errors.push(
          `${relation.relation_id}: directed relation lacks evidence`,
        );
      }
      const hasBoundEvidence = relation.evidence_summary_ids.some(
        (evidenceId) => {
          const evidence = evidenceById.get(evidenceId);
          return (
            evidence?.subject_id === relation.source_person_id &&
            evidence.object_id === relation.target_person_id &&
            relation.source_ids.includes(evidence.source_id) &&
            typeof evidence.locator === "string" &&
            evidence.locator.trim().length > 0
          );
        },
      );
      if (!hasBoundEvidence) {
        errors.push(
          `${relation.relation_id}: directed relation lacks evidence bound to its person pair and sources`,
        );
      } else if (relation.relation_type === "supervised_by") {
        evidenceBackedAdvisorIds.add(relation.target_person_id);
      }
    }
    requireReferences(
      errors,
      `${relation.relation_id}.evidence_summary_ids`,
      relation.evidence_summary_ids,
      evidenceIds,
    );
  }
  const directEvidenceRoles = new Set([
    "advisor",
    "supervisor",
    "mentor",
    "project_lead",
    "leader",
  ]);
  for (const person of bundle.persons) {
    for (const role of person.roles) {
      if (!directEvidenceRoles.has(role)) continue;
      if (
        role === "advisor" &&
        evidenceBackedAdvisorIds.has(person.person_id)
      ) {
        continue;
      }
      errors.push(
        `${person.person_id}: role ${role} lacks an explicit evidence-backed public relation`,
      );
    }
  }
  for (const evidence of bundle.evidence_summaries) {
    if (evidence.short_quote) {
      const words = evidence.short_quote.trim().split(/\s+/u).filter(Boolean);
      if (words.length > 25)
        errors.push(
          `${evidence.evidence_summary_id}: short_quote exceeds 25 words`,
        );
    }
  }
}

function validateCoauthorship(bundle, errors) {
  const works = new Map(bundle.works.map((work) => [work.work_id, work]));
  for (const relation of bundle.person_relations) {
    if (relation.relation_type !== "coauthored_with") continue;
    if (relation.directed)
      errors.push(`${relation.relation_id}: coauthorship must be undirected`);
    if (relation.joint_work_count !== relation.work_ids.length) {
      errors.push(
        `${relation.relation_id}: joint_work_count does not match work_ids`,
      );
    }
    let expectedWeight = 0;
    for (const workId of relation.work_ids) {
      const work = works.get(workId);
      if (!work) continue;
      const authors = new Set(work.person_ids);
      if (
        !authors.has(relation.source_person_id) ||
        !authors.has(relation.target_person_id)
      ) {
        errors.push(
          `${relation.relation_id}: referenced work ${workId} does not contain both persons`,
        );
        continue;
      }
      expectedWeight += fractionalPairContribution(authors);
    }
    if (!Number.isFinite(relation.fractional_weight)) {
      errors.push(
        `${relation.relation_id}: fractional_weight is required for coauthorship`,
      );
    } else if (Math.abs(relation.fractional_weight - expectedWeight) > 1e-10) {
      errors.push(
        `${relation.relation_id}: fractional_weight does not match work author counts`,
      );
    }
  }
}

function validateV3Rules(bundle, manifest, errors) {
  if (!Array.isArray(bundle.components)) return;

  const sets = {
    components: idSet(bundle.components, "component_id"),
    componentViews: idSet(bundle.component_views, "component_view_id"),
    componentStateEvents: idSet(
      bundle.component_state_events,
      "component_state_event_id",
    ),
    persons: idSet(bundle.persons, "person_id"),
    works: idSet(bundle.works, "work_id"),
    topics: idSet(bundle.topics, "topic_id"),
    gaps: idSet(bundle.gap_candidates, "gap_candidate_id"),
    sources: idSet(bundle.sources, "source_id"),
    evidence: idSet(bundle.evidence_summaries, "evidence_summary_id"),
  };
  const evidenceById = new Map(
    bundle.evidence_summaries.map((row) => [row.evidence_summary_id, row]),
  );
  const eventById = new Map(
    bundle.component_state_events.map((row) => [
      row.component_state_event_id,
      row,
    ]),
  );
  const config = bundle.portal_config[0];

  if (bundle.portal_config.length !== 1) {
    errors.push("portal_config: exactly one configuration is required");
  }
  if (config) {
    requireReferences(
      errors,
      `${config.portal_config_id}.default_component_view_id`,
      [config.default_component_view_id],
      sets.componentViews,
    );
    requireReferences(
      errors,
      `${config.portal_config_id}.source_ids`,
      config.source_ids,
      sets.sources,
    );
    if (
      manifest.filters.default_component_view_id !==
      config.default_component_view_id
    ) {
      errors.push(
        `${config.portal_config_id}: manifest default component view mismatch`,
      );
    }
  }

  for (const component of bundle.components) {
    for (const [field, ids] of [
      ["predecessor_component_ids", component.predecessor_component_ids],
      ["successor_component_ids", component.successor_component_ids],
      ["replacement_component_ids", component.replacement_component_ids],
    ]) {
      requireReferences(
        errors,
        `${component.component_id}.${field}`,
        ids,
        sets.components,
      );
      if (ids.includes(component.component_id)) {
        errors.push(`${component.component_id}.${field}: self reference`);
      }
    }
    requireReferences(
      errors,
      `${component.component_id}.evidence_summary_ids`,
      component.evidence_summary_ids,
      sets.evidence,
    );
    requireReferences(
      errors,
      `${component.component_id}.source_ids`,
      component.source_ids,
      sets.sources,
    );
  }

  for (const view of bundle.component_views) {
    const viewComponents = new Set(view.component_ids);
    requireReferences(
      errors,
      `${view.component_view_id}.component_ids`,
      view.component_ids,
      sets.components,
    );
    requireReferences(
      errors,
      `${view.component_view_id}.root_component_ids`,
      view.root_component_ids,
      viewComponents,
    );
    requireReferences(
      errors,
      `${view.component_view_id}.evidence_summary_ids`,
      view.evidence_summary_ids,
      sets.evidence,
    );
    requireReferences(
      errors,
      `${view.component_view_id}.source_ids`,
      view.source_ids,
      sets.sources,
    );
    const parents = new Map(view.component_ids.map((id) => [id, new Set()]));
    const children = new Map(view.component_ids.map((id) => [id, new Set()]));
    for (const edge of view.edges) {
      requireReferences(
        errors,
        `${view.component_view_id}.edges.parent_component_id`,
        [edge.parent_component_id],
        viewComponents,
      );
      requireReferences(
        errors,
        `${view.component_view_id}.edges.child_component_id`,
        [edge.child_component_id],
        viewComponents,
      );
      if (edge.parent_component_id === edge.child_component_id) {
        errors.push(`${view.component_view_id}.edges: self edge`);
      }
      parents.get(edge.child_component_id)?.add(edge.parent_component_id);
      children.get(edge.parent_component_id)?.add(edge.child_component_id);
    }
    const expectedRoots = view.component_ids
      .filter((id) => parents.get(id)?.size === 0)
      .sort();
    if (
      JSON.stringify(expectedRoots) !==
      JSON.stringify([...view.root_component_ids].sort())
    ) {
      errors.push(
        `${view.component_view_id}: root_component_ids do not match hierarchy roots`,
      );
    }
    const visiting = new Set();
    const visited = new Set();
    function visit(id) {
      if (visiting.has(id)) return true;
      if (visited.has(id)) return false;
      visiting.add(id);
      for (const child of children.get(id) ?? []) {
        if (visit(child)) return true;
      }
      visiting.delete(id);
      visited.add(id);
      return false;
    }
    if (view.component_ids.some((id) => visit(id))) {
      errors.push(`${view.component_view_id}: component hierarchy has a cycle`);
    }
  }

  for (const mapping of bundle.component_mappings) {
    requireReferences(
      errors,
      `${mapping.component_mapping_id}.component_id`,
      [mapping.component_id],
      sets.components,
    );
    requireReferences(
      errors,
      `${mapping.component_mapping_id}.evidence_summary_ids`,
      mapping.evidence_summary_ids,
      sets.evidence,
    );
    requireReferences(
      errors,
      `${mapping.component_mapping_id}.source_ids`,
      mapping.source_ids,
      sets.sources,
    );
    if (
      mapping.target_kind === "topic" &&
      !sets.topics.has(mapping.target_id)
    ) {
      errors.push(
        `${mapping.component_mapping_id}.target_id: dangling topic reference ${mapping.target_id}`,
      );
    }
    const allowedTargetKinds = {
      scientific_model: new Set(["topic", "external_record"]),
      software: new Set([
        "software_module",
        "software_artifact",
        "external_record",
      ]),
      data: new Set(["dataset", "external_record"]),
      validation: new Set(["validation_record", "external_record"]),
    };
    if (!allowedTargetKinds[mapping.line]?.has(mapping.target_kind)) {
      errors.push(
        `${mapping.component_mapping_id}: target kind ${mapping.target_kind} is invalid for ${mapping.line}`,
      );
    }
    if (mapping.mapping_status === "candidate" && !mapping.confidence) {
      errors.push(
        `${mapping.component_mapping_id}: candidate lacks confidence`,
      );
    }
  }

  for (const event of bundle.component_state_events) {
    requireReferences(
      errors,
      `${event.component_state_event_id}.component_id`,
      [event.component_id],
      sets.components,
    );
    requireReferences(
      errors,
      `${event.component_state_event_id}.conflict_event_ids`,
      event.conflict_event_ids,
      sets.componentStateEvents,
    );
    requireReferences(
      errors,
      `${event.component_state_event_id}.evidence_summary_ids`,
      event.evidence_summary_ids,
      sets.evidence,
    );
    requireReferences(
      errors,
      `${event.component_state_event_id}.source_ids`,
      event.source_ids,
      sets.sources,
    );
    if (event.conflict_event_ids.includes(event.component_state_event_id)) {
      errors.push(`${event.component_state_event_id}: self conflict`);
    }
    const allowedStateValues = {
      scientific_model: new Set([
        "described",
        "tested",
        "supported",
        "contested",
        "superseded",
      ]),
      software: new Set([
        "announced",
        "available",
        "tested",
        "deprecated",
        "withdrawn",
      ]),
      data: new Set([
        "described",
        "available",
        "quality_checked",
        "deprecated",
        "withdrawn",
      ]),
      validation: new Set([
        "reported",
        "supported",
        "mixed",
        "not_supported",
        "superseded",
      ]),
    };
    if (!allowedStateValues[event.line]?.has(event.state_value)) {
      errors.push(
        `${event.component_state_event_id}: state ${event.state_value} is invalid for ${event.line}`,
      );
    }
    const allowedEvidenceClasses =
      config?.evidence_hierarchies?.[event.line] ?? [];
    if (!allowedEvidenceClasses.includes(event.evidence_class)) {
      errors.push(
        `${event.component_state_event_id}: evidence class ${event.evidence_class} is not in the ${event.line} hierarchy`,
      );
    }
    if (
      config &&
      event.evidence_hierarchy_version !== config.evidence_hierarchy_version
    ) {
      errors.push(
        `${event.component_state_event_id}: evidence hierarchy version mismatch`,
      );
    }
    const hasBoundEvidence = event.evidence_summary_ids.some((id) => {
      const evidence = evidenceById.get(id);
      return (
        evidence?.subject_id === event.component_id &&
        event.source_ids.includes(evidence.source_id)
      );
    });
    if (!hasBoundEvidence) {
      errors.push(
        `${event.component_state_event_id}: evidence is not bound to its component and sources`,
      );
    }
    for (const conflictId of event.conflict_event_ids) {
      const conflict = eventById.get(conflictId);
      if (
        conflict &&
        (conflict.component_id !== event.component_id ||
          conflict.line !== event.line)
      ) {
        errors.push(
          `${event.component_state_event_id}: conflict must use the same component and line`,
        );
      }
      if (
        conflict &&
        !conflict.conflict_event_ids.includes(event.component_state_event_id)
      ) {
        errors.push(
          `${event.component_state_event_id}: conflict link ${conflictId} is not reciprocal`,
        );
      }
    }
  }

  for (const role of bundle.person_role_assertions) {
    requireReferences(
      errors,
      `${role.person_role_assertion_id}.person_id`,
      [role.person_id],
      sets.persons,
    );
    requireReferences(
      errors,
      `${role.person_role_assertion_id}.component_ids`,
      role.component_ids,
      sets.components,
    );
    requireReferences(
      errors,
      `${role.person_role_assertion_id}.work_ids`,
      role.work_ids,
      sets.works,
    );
    requireReferences(
      errors,
      `${role.person_role_assertion_id}.evidence_summary_ids`,
      role.evidence_summary_ids,
      sets.evidence,
    );
    requireReferences(
      errors,
      `${role.person_role_assertion_id}.source_ids`,
      role.source_ids,
      sets.sources,
    );
    if (
      role.role_type !== "bibliographic_authorship" &&
      role.component_ids.length === 0
    ) {
      errors.push(
        `${role.person_role_assertion_id}: non-bibliographic role requires a component`,
      );
    }
    const hasBoundEvidence = role.evidence_summary_ids.some((id) => {
      const evidence = evidenceById.get(id);
      return (
        evidence?.subject_id === role.person_id &&
        role.source_ids.includes(evidence.source_id)
      );
    });
    if (!hasBoundEvidence) {
      errors.push(
        `${role.person_role_assertion_id}: role evidence is not bound to its person and sources`,
      );
    }
  }

  for (const gap of bundle.gap_candidates) {
    requireReferences(
      errors,
      `${gap.gap_candidate_id}.component_ids`,
      gap.component_ids,
      sets.components,
    );
    requireReferences(
      errors,
      `${gap.gap_candidate_id}.replacement_gap_ids`,
      gap.replacement_gap_ids,
      sets.gaps,
    );
    requireReferences(
      errors,
      `${gap.gap_candidate_id}.evidence_summary_ids`,
      gap.evidence_summary_ids,
      sets.evidence,
    );
    requireReferences(
      errors,
      `${gap.gap_candidate_id}.source_ids`,
      gap.source_ids,
      sets.sources,
    );
    if (gap.replacement_gap_ids.includes(gap.gap_candidate_id)) {
      errors.push(`${gap.gap_candidate_id}: self replacement`);
    }
  }

  const allowedIssueRepositories = new Set(
    config?.allowed_issue_repositories ?? [],
  );
  for (const issue of bundle.issue_snapshots) {
    requireReferences(
      errors,
      `${issue.issue_snapshot_id}.component_ids`,
      issue.component_ids,
      sets.components,
    );
    requireReferences(
      errors,
      `${issue.issue_snapshot_id}.gap_candidate_ids`,
      issue.gap_candidate_ids,
      sets.gaps,
    );
    requireReferences(
      errors,
      `${issue.issue_snapshot_id}.source_ids`,
      issue.source_ids,
      sets.sources,
    );
    if (!allowedIssueRepositories.has(issue.repository)) {
      errors.push(
        `${issue.issue_snapshot_id}: repository ${issue.repository} is not allowlisted`,
      );
    }
    const expectedRepositoryUrl = `https://github.com/${issue.repository}`;
    const expectedIssueUrl = `${expectedRepositoryUrl}/issues/${issue.issue_number}`;
    if (issue.repository_url.replace(/\/$/u, "") !== expectedRepositoryUrl) {
      errors.push(`${issue.issue_snapshot_id}: repository URL mismatch`);
    }
    if (issue.url.replace(/\/$/u, "") !== expectedIssueUrl) {
      errors.push(`${issue.issue_snapshot_id}: issue URL mismatch`);
    }
    if (issue.captured_at.slice(0, 10) > manifest.snapshot_date) {
      errors.push(`${issue.issue_snapshot_id}: captured_at is after snapshot`);
    }
  }

  for (const stage of bundle.historical_stages) {
    requireReferences(
      errors,
      `${stage.historical_stage_id}.component_ids`,
      stage.component_ids,
      sets.components,
    );
    requireReferences(
      errors,
      `${stage.historical_stage_id}.conflict_state_event_ids`,
      stage.conflict_state_event_ids,
      sets.componentStateEvents,
    );
    if (
      config &&
      stage.evidence_hierarchy_version !== config.evidence_hierarchy_version
    ) {
      errors.push(`${stage.historical_stage_id}: hierarchy version mismatch`);
    }
    if (
      !stage.affected_lines.some((line) =>
        (config?.evidence_hierarchies?.[line] ?? []).includes(
          stage.evidence_class,
        ),
      )
    ) {
      errors.push(
        `${stage.historical_stage_id}: evidence class is not valid for an affected line`,
      );
    }
    const hasBoundEvidence = stage.evidence_summary_ids.some((id) => {
      const evidence = evidenceById.get(id);
      return (
        evidence?.subject_id === stage.historical_stage_id &&
        stage.source_ids.includes(evidence.source_id)
      );
    });
    if (!hasBoundEvidence) {
      errors.push(
        `${stage.historical_stage_id}: evidence is not bound to its stage and sources`,
      );
    }
  }

  if (manifest.schema_versions.public_data !== "3.0.0") {
    errors.push("release.schema_versions.public_data: expected 3.0.0");
  }
}

export function validateV4Rules(bundle, errors) {
  if (!Array.isArray(bundle.component_version_contexts)) return;

  const componentIds = new Set(
    bundle.components.map((component) => component.component_id),
  );
  const activeComponentIds = bundle.components
    .filter((component) => component.lifecycle_status === "active")
    .map((component) => component.component_id)
    .sort();
  const evidenceIds = idSet(bundle.evidence_summaries, "evidence_summary_id");
  const sourceIds = idSet(bundle.sources, "source_id");
  const config = bundle.portal_config[0];
  const hierarchyVersion = config?.evidence_hierarchy_version;
  const activeDefaults = new Map();

  for (const context of bundle.component_version_contexts) {
    const id = context.component_version_context_id;
    if (!componentIds.has(context.component_id)) {
      errors.push(
        `${id}.component_id: dangling reference ${context.component_id}`,
      );
    }
    requireReferences(
      errors,
      `${id}.evidence_summary_ids`,
      context.evidence_summary_ids,
      evidenceIds,
    );
    requireReferences(
      errors,
      `${id}.source_ids`,
      context.source_ids,
      sourceIds,
    );
    if (context.evidence_hierarchy_version !== hierarchyVersion) {
      errors.push(
        `${id}: evidence hierarchy version differs from portal_config`,
      );
    }
    if (context.public_status !== "active" && context.is_default) {
      errors.push(`${id}: a non-active context cannot be the default`);
    }
    if (context.public_status === "active" && context.is_default) {
      const scope = `${context.component_id}\u0000${context.line}`;
      activeDefaults.set(scope, (activeDefaults.get(scope) ?? 0) + 1);
    }
  }

  for (const componentId of activeComponentIds) {
    for (const line of componentSystemLines) {
      const count = activeDefaults.get(`${componentId}\u0000${line}`) ?? 0;
      if (count !== 1) {
        errors.push(
          `${componentId}/${line}: expected exactly one active default version context, found ${count}`,
        );
      }
    }
  }
}

function validateCommunityAnalyses(graphs, errors) {
  const allRunIds = new Set();
  for (const graph of Object.values(graphs)) {
    const analysis = graph.community_analysis;
    if (!analysis) continue;
    if (graph.mode !== "person_person") {
      errors.push(
        `${graph.graph_projection_id}: community analysis requires person_person mode`,
      );
    }
    if (JSON.stringify(analysis.seeds) !== JSON.stringify(communitySeeds)) {
      errors.push(`${graph.graph_projection_id}: unexpected community seeds`);
    }
    if (
      JSON.stringify(analysis.resolutions) !==
      JSON.stringify(communityResolutions)
    ) {
      errors.push(
        `${graph.graph_projection_id}: unexpected community resolutions`,
      );
    }
    if (
      analysis.core_threshold !== 0.8 ||
      analysis.periphery_threshold !== 0.6
    ) {
      errors.push(
        `${graph.graph_projection_id}: consensus thresholds must be 0.8/0.6 for algorithm v1`,
      );
    }
    const nodeIds = new Set(
      graph.nodes
        .filter((node) => node.entity_type === "person")
        .map((node) => node.id),
    );
    const combinations = new Set();
    const coassignmentCounts = new Map();
    for (const run of analysis.runs) {
      if (allRunIds.has(run.run_id)) {
        errors.push(`community runs: duplicate run_id ${run.run_id}`);
      }
      allRunIds.add(run.run_id);
      const expectedImplementation =
        run.algorithm === "louvain" ? "networkx" : "igraph";
      if (run.implementation !== expectedImplementation) {
        errors.push(
          `${run.run_id}: ${run.algorithm} must use ${expectedImplementation}`,
        );
      }
      if (!communitySeeds.includes(run.seed)) {
        errors.push(`${run.run_id}: unexpected seed`);
      }
      if (!communityResolutions.includes(run.resolution)) {
        errors.push(`${run.run_id}: unexpected resolution`);
      }
      const combination = `${run.algorithm}|${run.resolution}|${run.seed}`;
      if (combinations.has(combination)) {
        errors.push(
          `${graph.graph_projection_id}: duplicate community run combination ${combination}`,
        );
      }
      combinations.add(combination);
      if (run.input_sha256 !== graph.input_sha256) {
        errors.push(`${run.run_id}: input_sha256 differs from graph input`);
      }
      const assignments = new Map();
      for (const assignment of run.assignments) {
        if (assignments.has(assignment.person_id)) {
          errors.push(
            `${run.run_id}: duplicate assignment for ${assignment.person_id}`,
          );
        }
        assignments.set(assignment.person_id, assignment.community_id);
        if (!nodeIds.has(assignment.person_id)) {
          errors.push(
            `${run.run_id}: assignment references missing node ${assignment.person_id}`,
          );
        }
      }
      if (
        assignments.size !== nodeIds.size ||
        [...nodeIds].some((id) => !assignments.has(id))
      ) {
        errors.push(`${run.run_id}: assignment set differs from graph nodes`);
      }
      const communities = new Map();
      for (const [personId, communityId] of assignments) {
        if (!communities.has(communityId)) communities.set(communityId, []);
        communities.get(communityId).push(personId);
      }
      for (const members of communities.values()) {
        members.sort();
        for (let left = 0; left < members.length; left += 1) {
          for (let right = left + 1; right < members.length; right += 1) {
            const key = `${members[left]}|${members[right]}`;
            coassignmentCounts.set(key, (coassignmentCounts.get(key) ?? 0) + 1);
          }
        }
      }
    }
    const expectedRunCount =
      2 * communitySeeds.length * communityResolutions.length;
    if (analysis.runs.length !== expectedRunCount) {
      errors.push(
        `${graph.graph_projection_id}: expected ${expectedRunCount} community runs`,
      );
    }
    const observedPairs = new Set();
    for (const row of analysis.coassignment) {
      const [source, target] = [
        row.source_person_id,
        row.target_person_id,
      ].sort();
      const key = `${source}|${target}`;
      if (row.source_person_id !== source || row.target_person_id !== target) {
        errors.push(
          `${graph.graph_projection_id}: coassignment pair is not stably ordered`,
        );
      }
      if (observedPairs.has(key)) {
        errors.push(
          `${graph.graph_projection_id}: duplicate coassignment pair ${key}`,
        );
      }
      observedPairs.add(key);
      if (!nodeIds.has(source) || !nodeIds.has(target)) {
        errors.push(
          `${graph.graph_projection_id}: coassignment references missing node`,
        );
      }
      const expectedCount = coassignmentCounts.get(key) ?? 0;
      if (row.run_count !== analysis.runs.length) {
        errors.push(
          `${graph.graph_projection_id}: coassignment run_count mismatch`,
        );
      }
      const expectedRate =
        analysis.runs.length === 0 ? 0 : expectedCount / analysis.runs.length;
      if (Math.abs(row.coassignment_rate - expectedRate) > 1e-12) {
        errors.push(
          `${graph.graph_projection_id}: coassignment rate mismatch for ${key}`,
        );
      }
    }
    for (const [key, count] of coassignmentCounts) {
      if (count > 0 && !observedPairs.has(key)) {
        errors.push(
          `${graph.graph_projection_id}: missing coassignment pair ${key}`,
        );
      }
    }
  }
  return allRunIds;
}

function validateReferentialIntegrity(
  bundle,
  graphs,
  communityRunIds,
  definitions,
  graphSchemaVersion,
  errors,
) {
  const directedGraphRelationTypes = new Set([
    "authored",
    "supervised_by",
    "academic_descendant_of",
    "worked_on_component",
    "affiliated_with",
    "continued_work_of",
    "member_of_group_version",
    "version_of_group",
    "active_during_stage",
  ]);
  const undirectedGraphRelationTypes = new Set([
    "coauthored_with",
    "same_project_as",
    "related_by_topic",
  ]);
  const sets = Object.fromEntries(
    Object.entries(definitions).map(([name, definition]) => [
      name,
      idSet(bundle[name], definition.id),
    ]),
  );
  const graphIds = new Set(
    Object.values(graphs).map((graph) => graph.graph_projection_id),
  );
  const allEntityIds = new Set([
    ...Object.values(sets).flatMap((set) => [...set]),
    ...graphIds,
  ]);
  const personRelationsById = new Map(
    bundle.person_relations.map((relation) => [relation.relation_id, relation]),
  );
  const groupVersionsById = new Map(
    bundle.group_versions.map((version) => [version.group_version_id, version]),
  );
  const membershipsByGroupVersion = new Map();
  for (const membership of bundle.memberships) {
    const memberships =
      membershipsByGroupVersion.get(membership.group_version_id) ?? [];
    memberships.push(membership.membership_id);
    membershipsByGroupVersion.set(membership.group_version_id, memberships);
  }
  const personNameTokens = new Set(
    bundle.persons.flatMap((person) =>
      [person.display_name, ...person.aliases].flatMap(normalizedNameTokens),
    ),
  );

  for (const work of bundle.works) {
    requireReferences(
      errors,
      `${work.work_id}.person_ids`,
      work.person_ids,
      sets.persons,
    );
    requireReferences(
      errors,
      `${work.work_id}.topic_ids`,
      work.topic_ids,
      sets.topics,
    );
    requireReferences(
      errors,
      `${work.work_id}.source_ids`,
      work.source_ids,
      sets.sources,
    );
  }
  for (const person of bundle.persons) {
    requireReferences(
      errors,
      `${person.person_id}.work_ids`,
      person.work_ids,
      sets.works,
    );
    requireReferences(
      errors,
      `${person.person_id}.group_ids`,
      person.group_ids,
      sets.groups,
    );
    requireReferences(
      errors,
      `${person.person_id}.topic_ids`,
      person.topic_ids,
      sets.topics,
    );
    requireReferences(
      errors,
      `${person.person_id}.organization_ids`,
      person.organization_ids,
      sets.organizations,
    );
    requireReferences(
      errors,
      `${person.person_id}.source_ids`,
      person.source_ids,
      sets.sources,
    );
    if (person.identity_status === "provisional" && !person.warning) {
      errors.push(`${person.person_id}: provisional identity lacks warning`);
    }
  }
  for (const organization of bundle.organizations) {
    requireReferences(
      errors,
      `${organization.organization_id}.predecessor_ids`,
      organization.predecessor_ids,
      sets.organizations,
    );
    requireReferences(
      errors,
      `${organization.organization_id}.successor_ids`,
      organization.successor_ids,
      sets.organizations,
    );
    requireReferences(
      errors,
      `${organization.organization_id}.source_ids`,
      organization.source_ids,
      sets.sources,
    );
  }
  for (const topic of bundle.topics) {
    if (topic.parent_topic_id)
      requireReferences(
        errors,
        `${topic.topic_id}.parent_topic_id`,
        [topic.parent_topic_id],
        sets.topics,
      );
    requireReferences(
      errors,
      `${topic.topic_id}.source_ids`,
      topic.source_ids,
      sets.sources,
    );
  }
  for (const group of bundle.groups) {
    requireReferences(
      errors,
      `${group.group_id}.predecessor_ids`,
      group.predecessor_ids,
      sets.groups,
    );
    requireReferences(
      errors,
      `${group.group_id}.successor_ids`,
      group.successor_ids,
      sets.groups,
    );
    requireReferences(
      errors,
      `${group.group_id}.version_ids`,
      group.version_ids,
      sets.group_versions,
    );
    requireReferences(
      errors,
      `${group.group_id}.source_ids`,
      group.source_ids,
      sets.sources,
    );
  }
  for (const version of bundle.group_versions) {
    requireReferences(
      errors,
      `${version.group_version_id}.group_id`,
      [version.group_id],
      sets.groups,
    );
    requireReferences(
      errors,
      `${version.group_version_id}.dominant_topic_ids`,
      version.dominant_topic_ids,
      sets.topics,
    );
    requireReferences(
      errors,
      `${version.group_version_id}.membership_ids`,
      version.membership_ids,
      sets.memberships,
    );
    requireReferences(
      errors,
      `${version.group_version_id}.evidence_summary_ids`,
      version.evidence_summary_ids,
      sets.evidence_summaries,
    );
    requireReferences(
      errors,
      `${version.group_version_id}.source_ids`,
      version.source_ids,
      sets.sources,
    );
    requireReferences(
      errors,
      `${version.group_version_id}.algorithm_run_ids`,
      version.algorithm_run_ids,
      communityRunIds,
    );
    const expectedMembershipIds =
      membershipsByGroupVersion.get(version.group_version_id) ?? [];
    if (!sameStringSet(version.membership_ids, expectedMembershipIds)) {
      errors.push(
        `${version.group_version_id}: membership_ids do not match membership records`,
      );
    }
    if (version.name_validation === "failed") {
      errors.push(
        `${version.group_version_id}: generated name validation failed`,
      );
    }
    for (const [locale, label] of Object.entries(version.labels)) {
      const personToken = normalizedNameTokens(label.text).find((token) =>
        personNameTokens.has(token),
      );
      if (personToken) {
        errors.push(
          `${version.group_version_id}.labels.${locale}: generated group name contains person-name token ${personToken}`,
        );
      }
    }
  }
  for (const stage of bundle.historical_stages ?? []) {
    requireReferences(
      errors,
      `${stage.historical_stage_id}.group_ids`,
      stage.group_ids,
      sets.groups,
    );
    requireReferences(
      errors,
      `${stage.historical_stage_id}.group_version_ids`,
      stage.group_version_ids,
      sets.group_versions,
    );
    requireReferences(
      errors,
      `${stage.historical_stage_id}.person_ids`,
      stage.person_ids,
      sets.persons,
    );
    requireReferences(
      errors,
      `${stage.historical_stage_id}.work_ids`,
      stage.work_ids,
      sets.works,
    );
    requireReferences(
      errors,
      `${stage.historical_stage_id}.topic_ids`,
      stage.topic_ids,
      sets.topics,
    );
    requireReferences(
      errors,
      `${stage.historical_stage_id}.predecessor_stage_ids`,
      stage.predecessor_stage_ids,
      sets.historical_stages,
    );
    requireReferences(
      errors,
      `${stage.historical_stage_id}.successor_stage_ids`,
      stage.successor_stage_ids,
      sets.historical_stages,
    );
    requireReferences(
      errors,
      `${stage.historical_stage_id}.evidence_summary_ids`,
      stage.evidence_summary_ids,
      sets.evidence_summaries,
    );
    requireReferences(
      errors,
      `${stage.historical_stage_id}.source_ids`,
      stage.source_ids,
      sets.sources,
    );
    if (
      stage.working_hypothesis !==
      (stage.validation_status === "working_hypothesis")
    ) {
      errors.push(
        `${stage.historical_stage_id}: working_hypothesis and validation_status disagree`,
      );
    }
  }
  for (const membership of bundle.memberships) {
    requireReferences(
      errors,
      `${membership.membership_id}.person_id`,
      [membership.person_id],
      sets.persons,
    );
    requireReferences(
      errors,
      `${membership.membership_id}.group_version_id`,
      [membership.group_version_id],
      sets.group_versions,
    );
    requireReferences(
      errors,
      `${membership.membership_id}.evidence_summary_ids`,
      membership.evidence_summary_ids,
      sets.evidence_summaries,
    );
    requireReferences(
      errors,
      `${membership.membership_id}.source_ids`,
      membership.source_ids,
      sets.sources,
    );
    const groupVersion = groupVersionsById.get(membership.group_version_id);
    if (
      groupVersion &&
      !periodContains(groupVersion.period, membership.period)
    ) {
      errors.push(
        `${membership.membership_id}: membership period falls outside group version period`,
      );
    }
  }
  for (const relation of bundle.person_relations) {
    requireReferences(
      errors,
      `${relation.relation_id}.source_person_id`,
      [relation.source_person_id],
      sets.persons,
    );
    requireReferences(
      errors,
      `${relation.relation_id}.target_person_id`,
      [relation.target_person_id],
      sets.persons,
    );
    requireReferences(
      errors,
      `${relation.relation_id}.work_ids`,
      relation.work_ids,
      sets.works,
    );
    requireReferences(
      errors,
      `${relation.relation_id}.topic_ids`,
      relation.topic_ids,
      sets.topics,
    );
    requireReferences(
      errors,
      `${relation.relation_id}.organization_ids`,
      relation.organization_ids,
      sets.organizations,
    );
    requireReferences(
      errors,
      `${relation.relation_id}.source_ids`,
      relation.source_ids,
      sets.sources,
    );
  }
  for (const evidence of bundle.evidence_summaries) {
    requireReferences(
      errors,
      `${evidence.evidence_summary_id}.subject_id`,
      [evidence.subject_id],
      allEntityIds,
    );
    if (evidence.object_id)
      requireReferences(
        errors,
        `${evidence.evidence_summary_id}.object_id`,
        [evidence.object_id],
        allEntityIds,
      );
    requireReferences(
      errors,
      `${evidence.evidence_summary_id}.source_id`,
      [evidence.source_id],
      sets.sources,
    );
  }
  for (const route of bundle.routes) {
    requireReferences(
      errors,
      `${route.route_id}.source_ids`,
      route.source_ids,
      sets.sources,
    );
    for (const step of route.steps) {
      requireReferences(
        errors,
        `${route.route_id}.${step.step_id}.entity_ids`,
        step.entity_ids,
        allEntityIds,
      );
      requireReferences(
        errors,
        `${route.route_id}.${step.step_id}.evidence_summary_ids`,
        step.evidence_summary_ids,
        sets.evidence_summaries,
      );
    }
  }
  for (const metric of bundle.metrics) {
    requireReferences(
      errors,
      `${metric.metric_id}.entity_id`,
      [metric.entity_id],
      allEntityIds,
    );
    requireReferences(
      errors,
      `${metric.metric_id}.graph_projection_id`,
      [metric.graph_projection_id],
      graphIds,
    );
    requireReferences(
      errors,
      `${metric.metric_id}.source_ids`,
      metric.source_ids,
      sets.sources,
    );
  }
  for (const graph of Object.values(graphs)) {
    const nodeIds = new Set(graph.nodes.map((node) => node.id));
    requireReferences(
      errors,
      `${graph.graph_projection_id}.named_stage_ids`,
      graph.named_stage_ids,
      sets.historical_stages ?? new Set(),
    );
    const entitySets = {
      person: sets.persons,
      work: sets.works,
      topic: sets.topics,
      organization: sets.organizations,
      group: sets.groups,
      group_version: sets.group_versions,
      historical_stage: sets.historical_stages,
    };
    for (const node of graph.nodes) {
      requireReferences(
        errors,
        `${graph.graph_projection_id}.nodes`,
        [node.id],
        entitySets[node.entity_type] ?? new Set(),
      );
      requireReferences(
        errors,
        `${graph.graph_projection_id}.${node.id}.group_version_ids`,
        node.group_version_ids,
        sets.group_versions,
      );
      requireReferences(
        errors,
        `${graph.graph_projection_id}.${node.id}.historical_stage_ids`,
        node.historical_stage_ids,
        sets.historical_stages ?? new Set(),
      );
      const coreGroupIds = node.core_group_version_ids;
      const peripheralGroupIds = node.peripheral_group_version_ids;
      if (coreGroupIds || peripheralGroupIds) {
        if (!coreGroupIds || !peripheralGroupIds) {
          errors.push(
            `${graph.graph_projection_id}.${node.id}: core and peripheral memberships must be published together`,
          );
        } else {
          requireReferences(
            errors,
            `${graph.graph_projection_id}.${node.id}.core_group_version_ids`,
            coreGroupIds,
            sets.group_versions,
          );
          requireReferences(
            errors,
            `${graph.graph_projection_id}.${node.id}.peripheral_group_version_ids`,
            peripheralGroupIds,
            sets.group_versions,
          );
          const core = new Set(coreGroupIds);
          if (peripheralGroupIds.some((id) => core.has(id))) {
            errors.push(
              `${graph.graph_projection_id}.${node.id}: core and peripheral memberships overlap`,
            );
          }
          const partition = [
            ...new Set([...coreGroupIds, ...peripheralGroupIds]),
          ].sort();
          if (
            JSON.stringify(partition) !==
            JSON.stringify([...node.group_version_ids].sort())
          ) {
            errors.push(
              `${graph.graph_projection_id}.${node.id}: membership partition differs from group_version_ids`,
            );
          }
        }
      }
      if (
        graph.identity_statuses.length === 1 &&
        graph.identity_statuses[0] === "verified" &&
        sets.persons.has(node.id)
      ) {
        const person = bundle.persons.find((row) => row.person_id === node.id);
        if (person?.identity_status !== "verified")
          errors.push(
            `${graph.graph_projection_id}: provisional person in verified-only graph`,
          );
      }
    }
    for (const edge of graph.edges) {
      requireReferences(
        errors,
        `${graph.graph_projection_id}.${edge.id}.source`,
        [edge.source],
        nodeIds,
      );
      requireReferences(
        errors,
        `${graph.graph_projection_id}.${edge.id}.target`,
        [edge.target],
        nodeIds,
      );
      requireReferences(
        errors,
        `${graph.graph_projection_id}.${edge.id}.work_ids`,
        edge.work_ids,
        sets.works,
      );
      requireReferences(
        errors,
        `${graph.graph_projection_id}.${edge.id}.evidence_summary_ids`,
        edge.evidence_summary_ids,
        sets.evidence_summaries,
      );
      requireReferences(
        errors,
        `${graph.graph_projection_id}.${edge.id}.source_ids`,
        edge.source_ids,
        sets.sources,
      );
      if (graphSchemaVersion === "2.0.0") {
        if (
          directedGraphRelationTypes.has(edge.relation_type) &&
          !edge.directed
        ) {
          errors.push(
            `${graph.graph_projection_id}.${edge.id}: directed graph relation is marked undirected`,
          );
        }
        if (
          undirectedGraphRelationTypes.has(edge.relation_type) &&
          edge.directed
        ) {
          errors.push(
            `${graph.graph_projection_id}.${edge.id}: undirected graph relation is marked directed`,
          );
        }
        const relation = personRelationsById.get(edge.id);
        if (relation) {
          const expected = {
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
          };
          for (const [field, value] of Object.entries(expected)) {
            if (JSON.stringify(edge[field]) !== JSON.stringify(value)) {
              errors.push(
                `${graph.graph_projection_id}.${edge.id}.${field}: differs from person relation`,
              );
            }
          }
        }
      }
    }
  }
}

async function filesRecursively(root) {
  const entries = [];
  for (const name of await readdir(root)) {
    const path = join(root, name);
    if ((await stat(path)).isDirectory())
      entries.push(...(await filesRecursively(path)));
    else entries.push(path);
  }
  return entries.sort();
}

function isAllowedArtifactPath(path) {
  return (
    /^schemas\/[a-z0-9_-]+\.schema\.json$/u.test(path) ||
    /^json\/[a-z0-9_]+\.json$/u.test(path) ||
    /^json\/graphs\/[a-z0-9_]+\.json$/u.test(path) ||
    /^csv\/[a-z0-9_]+\.csv$/u.test(path) ||
    /^graphml\/[a-z0-9_]+\.graphml$/u.test(path) ||
    /^static\/[a-zA-Z0-9_./-]+\.(?:svg|png)$/u.test(path) ||
    path === "CHANGELOG.md"
  );
}

async function validateArtifacts(
  releaseDirectory,
  manifest,
  schemaRoot,
  definitions,
  schemas,
  errors,
) {
  const artifactPaths = new Set();
  for (const artifact of manifest.artifacts) {
    if (artifactPaths.has(artifact.path))
      errors.push(`release.artifacts: duplicate path ${artifact.path}`);
    artifactPaths.add(artifact.path);
    const absolute = resolve(releaseDirectory, artifact.path);
    if (!absolute.startsWith(`${resolve(releaseDirectory)}${sep}`)) {
      errors.push(`release.artifacts: unsafe path ${artifact.path}`);
      continue;
    }
    if (!isAllowedArtifactPath(artifact.path)) {
      errors.push(
        `release.artifacts: path is outside the allowlist: ${artifact.path}`,
      );
    }
    const graphMatch = artifact.path.match(/^json\/graphs\/[a-z0-9_]+\.json$/u);
    const tableMatch = artifact.path.match(/^json\/([a-z0-9_]+)\.json$/u);
    const tableDefinition = tableMatch ? definitions[tableMatch[1]] : undefined;
    const expectedSchemaId = graphMatch
      ? schemaId(manifest.schema_versions.graphs, "graphs.schema.json")
      : tableDefinition
        ? schemaId(tableDefinition.version, tableDefinition.schema)
        : null;
    if (artifact.schema_id !== expectedSchemaId) {
      errors.push(`${artifact.path}: schema_id mismatch`);
    }
    try {
      const bytes = await readFile(absolute);
      if (bytes.byteLength !== artifact.bytes)
        errors.push(`${artifact.path}: byte count mismatch`);
      if (sha256(bytes) !== artifact.sha256)
        errors.push(`${artifact.path}: SHA-256 mismatch`);
    } catch {
      errors.push(`${artifact.path}: artifact missing`);
    }
  }

  const actualFiles = (await filesRecursively(releaseDirectory)).map((path) =>
    relative(releaseDirectory, path).split(sep).join("/"),
  );
  const declaredFiles = new Set([
    "release.json",
    "checksums.sha256",
    ...artifactPaths,
  ]);
  for (const path of actualFiles) {
    if (!declaredFiles.has(path))
      errors.push(`release: undeclared file ${path}`);
  }
  for (const { file, version } of schemas) {
    const releaseSchema = join(releaseDirectory, "schemas", file);
    try {
      if (
        sha256(await readFile(releaseSchema)) !==
        sha256(
          await readFile(join(schemaRoot, `v${schemaMajor(version)}`, file)),
        )
      ) {
        errors.push(
          `schemas/${file}: differs from the authoritative public schema`,
        );
      }
    } catch {
      errors.push(`schemas/${file}: required schema missing`);
    }
  }

  const checksumPath = join(releaseDirectory, "checksums.sha256");
  const lines = (await readFile(checksumPath, "utf8"))
    .trim()
    .split(/\r?\n/u)
    .filter(Boolean);
  const seen = new Set();
  for (const line of lines) {
    const match = line.match(/^([0-9a-f]{64})  ([^\\]+)$/u);
    if (!match) {
      errors.push("checksums.sha256: invalid line");
      continue;
    }
    const [, expected, path] = match;
    if (seen.has(path)) errors.push(`checksums.sha256: duplicate path ${path}`);
    seen.add(path);
    const absolute = resolve(releaseDirectory, path);
    if (!absolute.startsWith(`${resolve(releaseDirectory)}${sep}`)) {
      errors.push(`checksums.sha256: unsafe path ${path}`);
      continue;
    }
    try {
      if (sha256(await readFile(absolute)) !== expected)
        errors.push(`${path}: checksum manifest mismatch`);
    } catch {
      errors.push(`${path}: checksum target missing`);
    }
  }
  if (seen.has("checksums.sha256"))
    errors.push("checksums.sha256 must not hash itself");
  for (const required of [
    "release.json",
    ...manifest.artifacts.map(({ path }) => path),
  ]) {
    if (!seen.has(required))
      errors.push(`checksums.sha256: missing ${required}`);
  }
}

async function validateCsvParity(
  releaseDirectory,
  bundle,
  definitions,
  errors,
) {
  for (const [name, definition] of Object.entries(definitions)) {
    const path = join(releaseDirectory, "csv", `${name}.csv`);
    let rows;
    try {
      rows = parseCsv(await readFile(path, "utf8"), {
        columns: true,
        bom: true,
        skip_empty_lines: true,
      });
    } catch (error) {
      errors.push(`csv/${name}.csv: ${error.message}`);
      continue;
    }
    if (rows.length !== bundle[name].length)
      errors.push(`csv/${name}.csv: row count mismatch`);
    const csvIds = new Set(rows.map((row) => row[definition.id]));
    const jsonIds = idSet(bundle[name], definition.id);
    if (
      csvIds.size !== jsonIds.size ||
      [...jsonIds].some((id) => !csvIds.has(id))
    ) {
      errors.push(`csv/${name}.csv: ID set mismatch`);
    }
  }
}

function graphMlData(record) {
  return new Map(
    asArray(record?.data).map((entry) => [
      String(entry["@_key"]),
      String(entry["#text"] ?? ""),
    ]),
  );
}

async function validateGraphMlParity(
  releaseDirectory,
  manifest,
  graphs,
  errors,
) {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@_",
  });
  for (const [name, graph] of Object.entries(graphs)) {
    let parsed;
    try {
      parsed = parser.parse(
        await readFile(
          join(releaseDirectory, "graphml", `${name}.graphml`),
          "utf8",
        ),
      );
    } catch (error) {
      errors.push(`graphml/${name}.graphml: ${error.message}`);
      continue;
    }
    const xmlGraph = parsed?.graphml?.graph;
    if (!xmlGraph) {
      errors.push(`graphml/${name}.graphml: graph missing`);
      continue;
    }
    const nodeIds = new Set(asArray(xmlGraph.node).map((node) => node["@_id"]));
    const edgeIds = new Set(asArray(xmlGraph.edge).map((edge) => edge["@_id"]));
    if (
      nodeIds.size !== graph.nodes.length ||
      graph.nodes.some((node) => !nodeIds.has(node.id))
    ) {
      errors.push(`graphml/${name}.graphml: node ID set mismatch`);
    }
    if (
      edgeIds.size !== graph.edges.length ||
      graph.edges.some((edge) => !edgeIds.has(edge.id))
    ) {
      errors.push(`graphml/${name}.graphml: edge ID set mismatch`);
    }
    if (manifest.schema_versions.graphs !== "2.0.0") continue;
    const xmlNodes = new Map(
      asArray(xmlGraph.node).map((node) => [node["@_id"], node]),
    );
    for (const node of graph.nodes) {
      const data = graphMlData(xmlNodes.get(node.id));
      for (const [field, expected] of [
        ["label", node.label],
        ["entity_type", node.entity_type],
      ]) {
        if (data.get(field) !== String(expected)) {
          errors.push(`graphml/${name}.graphml: ${node.id} ${field} mismatch`);
        }
      }
    }
    const xmlEdges = new Map(
      asArray(xmlGraph.edge).map((edge) => [edge["@_id"], edge]),
    );
    for (const edge of graph.edges) {
      const xmlEdge = xmlEdges.get(edge.id);
      if (!xmlEdge) continue;
      for (const [attribute, expected] of [
        ["source", edge.source],
        ["target", edge.target],
        ["directed", String(edge.directed)],
      ]) {
        if (String(xmlEdge[`@_${attribute}`]) !== String(expected)) {
          errors.push(
            `graphml/${name}.graphml: ${edge.id} ${attribute} mismatch`,
          );
        }
      }
      const data = graphMlData(xmlEdge);
      const expectedData = {
        relation_type: edge.relation_type,
        directed: String(edge.directed),
        weight: String(edge.weight ?? 1),
        period: JSON.stringify(edge.period),
        work_ids: JSON.stringify(edge.work_ids),
        evidence_summary_ids: JSON.stringify(edge.evidence_summary_ids),
        source_ids: JSON.stringify(edge.source_ids),
        confidence: edge.confidence,
        status: edge.status,
        derivation_method: edge.derivation_method,
        derivation_version: edge.derivation_version,
      };
      for (const [field, expected] of Object.entries(expectedData)) {
        if (data.get(field) !== String(expected)) {
          errors.push(`graphml/${name}.graphml: ${edge.id} ${field} mismatch`);
        }
      }
    }
  }
}

async function validateStaticGraphParity(
  releaseDirectory,
  manifest,
  graphs,
  errors,
) {
  const signature = Buffer.from("89504e470d0a1a0a", "hex");
  for (const [name, graph] of Object.entries(graphs)) {
    const svgPath = join(releaseDirectory, "static", `${name}.svg`);
    const pngPath = join(releaseDirectory, "static", `${name}.png`);
    try {
      const svg = await readFile(svgPath, "utf8");
      for (const expected of [
        `data-projection-id="${graph.graph_projection_id}"`,
        `data-release-id="${manifest.release_id}"`,
        `data-node-count="${graph.nodes.length}"`,
        `data-edge-count="${graph.edges.length}"`,
        '"include_peripheral":false',
      ]) {
        if (!svg.includes(expected)) {
          errors.push(`static/${name}.svg: missing ${expected}`);
        }
      }
      const staticNodeIds = new Set(
        [...svg.matchAll(/data-node-id="([A-Z][A-Z0-9_-]+)"/gu)].map(
          (match) => match[1],
        ),
      );
      if (
        staticNodeIds.size !== graph.nodes.length ||
        graph.nodes.some((node) => !staticNodeIds.has(node.id))
      ) {
        errors.push(`static/${name}.svg: node ID set mismatch`);
      }
      if (manifest.schema_versions.graphs === "2.0.0") {
        const staticEdgeIds = new Set(
          [...svg.matchAll(/data-edge-id="([A-Z][A-Z0-9_-]+)"/gu)].map(
            (match) => match[1],
          ),
        );
        if (
          staticEdgeIds.size !== graph.edges.length ||
          graph.edges.some((edge) => !staticEdgeIds.has(edge.id))
        ) {
          errors.push(`static/${name}.svg: edge ID set mismatch`);
        }
        for (const edge of graph.edges) {
          for (const expected of [
            `data-edge-id="${edge.id}"`,
            `data-source-id="${edge.source}"`,
            `data-target-id="${edge.target}"`,
            `data-relation-type="${edge.relation_type}"`,
            `data-directed="${edge.directed}"`,
          ]) {
            if (!svg.includes(expected)) {
              errors.push(`static/${name}.svg: missing ${expected}`);
            }
          }
          if (
            edge.directed &&
            !new RegExp(
              `data-edge-id="${edge.id}"[^>]*marker-end="url\\(#directed-arrow\\)"`,
              "u",
            ).test(svg)
          ) {
            errors.push(
              `static/${name}.svg: ${edge.id} directed marker missing`,
            );
          }
        }
      }
      if (!svg.includes("<title>") || !svg.includes("<desc>")) {
        errors.push(`static/${name}.svg: caption or long description missing`);
      }
    } catch (error) {
      errors.push(`static/${name}.svg: ${error.message}`);
    }
    try {
      const png = await readFile(pngPath);
      if (!png.subarray(0, signature.length).equals(signature)) {
        errors.push(`static/${name}.png: invalid PNG signature`);
      }
      for (const expected of [
        `Projection\0${graph.graph_projection_id}`,
        `Release\0${manifest.release_id}`,
        `NodeCount\0${graph.nodes.length}`,
        `EdgeCount\0${graph.edges.length}`,
      ]) {
        if (!png.includes(Buffer.from(expected, "latin1"))) {
          errors.push(`static/${name}.png: missing ${expected}`);
        }
      }
      if (manifest.schema_versions.graphs === "2.0.0") {
        const expectedMetadata = [
          `EdgeIds\0${graph.edges
            .map((edge) => edge.id)
            .sort()
            .join(",")}`,
          `RelationTypes\0${[
            ...new Set(graph.edges.map((edge) => edge.relation_type)),
          ]
            .sort()
            .join(",")}`,
          `DirectedEdgeIds\0${graph.edges
            .filter((edge) => edge.directed)
            .map((edge) => edge.id)
            .sort()
            .join(",")}`,
        ];
        for (const expected of expectedMetadata) {
          if (!png.includes(Buffer.from(expected, "latin1"))) {
            errors.push(`static/${name}.png: missing ${expected}`);
          }
        }
      }
    } catch (error) {
      errors.push(`static/${name}.png: ${error.message}`);
    }
  }
}

export async function validateRelease(releaseDirectory, options = {}) {
  const root = resolve(releaseDirectory);
  const schemaRoot = options.schemaRoot ?? authoritativeSchemaRoot;
  const errors = [];
  const manifest = await readJson(join(root, "release.json"));
  const definitions = definitionsForManifest(manifest);
  const schemas = schemaSources(manifest, definitions);
  const ajv = await buildAjv(schemaRoot);
  const manifestValidator = ajv.getSchema(
    "https://agrodt.github.io/agrotool-knowledge-portal/schemas/v1/release.schema.json",
  );
  if (!manifestValidator(manifest))
    errors.push(...formatAjvErrors("release.json", manifestValidator.errors));

  const bundle = {};
  for (const [name, definition] of Object.entries(definitions)) {
    let data;
    try {
      data = await readJson(join(root, "json", `${name}.json`));
    } catch (error) {
      errors.push(
        `json/${name}.json: missing or invalid JSON (${error.message})`,
      );
      data = [];
    }
    const validator = ajv.getSchema(
      schemaId(definition.version, definition.schema),
    );
    if (!validator) {
      errors.push(`json/${name}.json: authoritative schema is unavailable`);
    } else if (!validator(data)) {
      errors.push(...formatAjvErrors(`json/${name}.json`, validator.errors));
    }
    if (!Array.isArray(data)) {
      errors.push(`json/${name}.json: expected an array`);
      data = [];
    }
    bundle[name] = data;
    const ids = data.map((row) => row[definition.id]);
    if (new Set(ids).size !== ids.length)
      errors.push(`json/${name}.json: duplicate stable ID`);
  }

  const graphs = {};
  const graphDirectory = join(root, "json", "graphs");
  for (const name of (await readdir(graphDirectory))
    .filter((entry) => entry.endsWith(".json"))
    .sort()) {
    const graph = await readJson(join(graphDirectory, name));
    const validator = ajv.getSchema(
      schemaId(manifest.schema_versions.graphs, "graphs.schema.json"),
    );
    if (!validator) {
      errors.push(`json/graphs/${name}: unsupported graph schema version`);
    } else if (!validator(graph)) {
      errors.push(...formatAjvErrors(`json/graphs/${name}`, validator.errors));
    }
    const artifactId = basename(name, ".json");
    if (artifactId !== graph.graph_projection_id?.toLocaleLowerCase("en")) {
      errors.push(
        `json/graphs/${name}: artifact filename does not match graph_projection_id ${graph.graph_projection_id}`,
      );
    }
    graphs[artifactId] = graph;
  }
  const graphProjectionIds = Object.values(graphs).map(
    (graph) => graph.graph_projection_id,
  );
  if (new Set(graphProjectionIds).size !== graphProjectionIds.length) {
    errors.push("json/graphs: duplicate graph_projection_id");
  }

  scanForbidden(manifest, errors, "$.release");
  scanForbidden(bundle, errors);
  scanForbidden(graphs, errors, "$.graphs");
  validatePeriods(bundle, errors);
  validatePeriods(graphs, errors, "$.graphs");
  validateUrls(bundle, errors);
  const communityRunIds = validateCommunityAnalyses(graphs, errors);
  validateReferentialIntegrity(
    bundle,
    graphs,
    communityRunIds,
    definitions,
    manifest.schema_versions.graphs,
    errors,
  );
  validateV3Rules(bundle, manifest, errors);
  validateV4Rules(bundle, errors);
  validateEvidenceRules(bundle, errors);
  validateCoauthorship(bundle, errors);

  for (const [name, rows] of Object.entries(bundle)) {
    if (manifest.counts[name] !== rows.length)
      errors.push(`release.counts.${name}: count mismatch`);
  }
  if (manifest.counts.graph_projections !== Object.keys(graphs).length) {
    errors.push("release.counts.graph_projections: count mismatch");
  }
  if (manifest.schema_versions.release !== "1.0.0") {
    errors.push("release.schema_versions.release: expected 1.0.0");
  }
  if (!["1.0.0", "2.0.0"].includes(manifest.schema_versions.graphs)) {
    errors.push("release.schema_versions.graphs: expected 1.0.0 or 2.0.0");
  }
  for (const [schemaName, definition] of Object.entries(definitions)) {
    if (manifest.schema_versions[schemaName] !== definition.version) {
      errors.push(
        `release.schema_versions.${schemaName}: expected ${definition.version}`,
      );
    }
  }
  const expectedPublicDataVersion =
    publicDataVersionForDefinitions(definitions);
  if (
    Object.hasOwn(manifest.schema_versions, "public_data") &&
    manifest.schema_versions.public_data !== expectedPublicDataVersion
  ) {
    errors.push(
      `release.schema_versions.public_data: expected ${expectedPublicDataVersion}`,
    );
  }
  if (
    expectedPublicDataVersion !== "1.0.0" &&
    manifest.schema_versions.public_data !== expectedPublicDataVersion
  ) {
    errors.push(
      `release.schema_versions.public_data: expected ${expectedPublicDataVersion}`,
    );
  }
  const bundleValidator = ajv.getSchema(
    schemaId(expectedPublicDataVersion, "public-data.schema.json"),
  );
  if (!bundleValidator) {
    errors.push("public data bundle: authoritative schema is unavailable");
  } else if (!bundleValidator(bundle)) {
    errors.push(
      ...formatAjvErrors("public data bundle", bundleValidator.errors),
    );
  }
  const actualLicenses = {};
  for (const row of Object.values(bundle).flat()) {
    actualLicenses[row.license_class] =
      (actualLicenses[row.license_class] ?? 0) + 1;
  }
  for (const [licenseClass, count] of Object.entries(actualLicenses)) {
    if (manifest.license_summary[licenseClass] !== count) {
      errors.push(`release.license_summary.${licenseClass}: count mismatch`);
    }
  }
  for (const licenseClass of Object.keys(manifest.license_summary)) {
    if (!Object.hasOwn(actualLicenses, licenseClass)) {
      errors.push(
        `release.license_summary.${licenseClass}: class has no records`,
      );
    }
  }

  await validateArtifacts(
    root,
    manifest,
    schemaRoot,
    definitions,
    schemas,
    errors,
  );
  await validateCsvParity(root, bundle, definitions, errors);
  await validateGraphMlParity(root, manifest, graphs, errors);
  await validateStaticGraphParity(root, manifest, graphs, errors);

  return {
    valid: errors.length === 0,
    errors,
    counts: Object.fromEntries(
      Object.entries(bundle).map(([name, rows]) => [name, rows.length]),
    ),
    graph_projections: Object.keys(graphs).length,
  };
}
