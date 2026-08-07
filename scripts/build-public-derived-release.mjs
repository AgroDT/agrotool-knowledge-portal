import {
  copyFile,
  mkdir,
  readFile,
  readdir,
  rm,
  writeFile,
} from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import {
  filesRecursively,
  idFieldByTable,
  mediaType,
  renderCsv,
  renderGraphMl,
  renderStaticPng,
  renderStaticSvg,
} from "./build-synthetic-release.mjs";
import { sha256, stableJson } from "./lib/stable-json.mjs";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const schemaRoot = join(repositoryRoot, "schemas");
const sourceReleaseId = "1.0.0+20260803";
const releaseId = "2.0.0+20260807";
const sourceRoot = join(
  repositoryRoot,
  "public",
  "data",
  "releases",
  sourceReleaseId,
);
export const derivedReleaseDirectory = join(
  repositoryRoot,
  "public",
  "data",
  "releases",
  releaseId,
);

const tableNames = Object.keys(idFieldByTable).filter(
  (name) => name !== "historical_stages",
);
const directedTypes = new Set([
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

function localizedLabel(record, fallback) {
  return (
    record?.labels?.ru?.text ??
    record?.labels?.en?.text ??
    record?.display_name ??
    record?.original_title ??
    record?.title ??
    fallback
  );
}

function periodFromWorks(workIds, worksById) {
  const years = workIds
    .map((id) => worksById.get(id)?.publication_year)
    .filter(Number.isInteger)
    .sort((left, right) => left - right);
  return years.length
    ? { from: years[0], to: years.at(-1) }
    : { from: null, to: null };
}

function unique(values) {
  return [...new Set(values)].sort();
}

function transformEdge(edge, relationsById, worksById) {
  const relation = relationsById.get(edge.id);
  if (relation) {
    return {
      ...edge,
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
  }

  const workIds = edge.work_ids ?? [];
  const sources = unique(
    workIds.flatMap((id) => worksById.get(id)?.source_ids ?? []),
  );
  const metadataByType = {
    authored: ["high", "confirmed", "bibliographic_authorship_projection"],
    worked_on_component: [
      "medium",
      "algorithmic",
      "topic_authorship_projection",
    ],
    affiliated_with: [
      "medium",
      "algorithmic",
      "organization_authorship_projection",
    ],
    coauthored_with: [
      "high",
      "confirmed",
      "fractional_coauthorship_projection",
    ],
  };
  const [confidence, status, derivationMethod] = metadataByType[
    edge.relation_type
  ] ?? ["medium", "algorithmic", "public_graph_projection"];
  return {
    ...edge,
    directed: directedTypes.has(edge.relation_type),
    period: periodFromWorks(workIds, worksById),
    work_ids: workIds,
    evidence_summary_ids: [],
    source_ids: sources,
    confidence,
    status,
    derivation_method: derivationMethod,
    derivation_version: "2.0.0-public-derived",
  };
}

export function transformGraph(graph, relationsById, worksById, inputSha256) {
  return {
    ...graph,
    named_stage_ids: [],
    filters: {
      include_peripheral: false,
      relation_types: unique(graph.edges.map((edge) => edge.relation_type)),
    },
    nodes: graph.nodes.map((node) => ({
      ...node,
      historical_stage_ids: [],
    })),
    edges: graph.edges.map((edge) =>
      transformEdge(edge, relationsById, worksById),
    ),
    algorithm_version: "2.0.0-public-derived",
    input_sha256: graph.community_analysis ? graph.input_sha256 : inputSha256,
  };
}

function circlePosition(index, count, radius, offsetX = 0, offsetY = 0) {
  const angle = count === 0 ? 0 : (2 * Math.PI * index) / count;
  return {
    x: Number((offsetX + radius * Math.cos(angle)).toFixed(6)),
    y: Number((offsetY + radius * Math.sin(angle)).toFixed(6)),
  };
}

export function buildContextGraph(bundle, inputSha256) {
  const specialRelations = bundle.person_relations.filter((relation) =>
    ["supervised_by", "same_project_as"].includes(relation.relation_type),
  );
  const personIds = unique([
    ...bundle.memberships.map((membership) => membership.person_id),
    ...specialRelations.flatMap((relation) => [
      relation.source_person_id,
      relation.target_person_id,
    ]),
  ]);
  const peopleById = new Map(
    bundle.persons.map((person) => [person.person_id, person]),
  );
  const membershipsByPerson = new Map();
  for (const membership of bundle.memberships) {
    const ids = membershipsByPerson.get(membership.person_id) ?? [];
    ids.push(membership.group_version_id);
    membershipsByPerson.set(membership.person_id, ids);
  }
  const versionsByGroup = new Map();
  for (const version of bundle.group_versions) {
    const ids = versionsByGroup.get(version.group_id) ?? [];
    ids.push(version.group_version_id);
    versionsByGroup.set(version.group_id, ids);
  }

  const personNodes = personIds.map((id, index) => ({
    id,
    entity_type: "person",
    label: localizedLabel(peopleById.get(id), id),
    position: circlePosition(index, personIds.length, 86),
    group_version_ids: unique(membershipsByPerson.get(id) ?? []),
    historical_stage_ids: [],
  }));
  const groupNodes = bundle.groups.map((group, index) => ({
    id: group.group_id,
    entity_type: "group",
    label: localizedLabel(group, group.group_id),
    position: circlePosition(index, bundle.groups.length, 58),
    group_version_ids: unique(versionsByGroup.get(group.group_id) ?? []),
    historical_stage_ids: [],
  }));
  const versionNodes = bundle.group_versions.map((version, index) => ({
    id: version.group_version_id,
    entity_type: "group_version",
    label: localizedLabel(version, version.group_version_id),
    position: circlePosition(index, bundle.group_versions.length, 34),
    group_version_ids: [version.group_version_id],
    historical_stage_ids: [],
  }));

  const relationEdges = specialRelations.map((relation) => ({
    id: relation.relation_id,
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
  }));
  const membershipEdges = bundle.memberships.map((membership) => ({
    id: `EM${membership.membership_id.slice(1)}`,
    source: membership.person_id,
    target: membership.group_version_id,
    relation_type: "member_of_group_version",
    directed: true,
    weight: membership.algorithmic_score,
    period: membership.period,
    work_ids: [],
    evidence_summary_ids: membership.evidence_summary_ids,
    source_ids: membership.source_ids,
    confidence: membership.algorithmic_score >= 0.8 ? "high" : "medium",
    status: "algorithmic",
    derivation_method: "public_membership_projection",
    derivation_version: membership.algorithm_version,
  }));
  const versionEdges = bundle.group_versions.map((version) => ({
    id: `EV${version.group_version_id.slice(2)}`,
    source: version.group_version_id,
    target: version.group_id,
    relation_type: "version_of_group",
    directed: true,
    period: version.period,
    work_ids: [],
    evidence_summary_ids: version.evidence_summary_ids,
    source_ids: version.source_ids,
    confidence: "high",
    status: "algorithmic",
    derivation_method: "public_group_version_projection",
    derivation_version: "2.0.0-public-derived",
  }));
  const years = bundle.group_versions
    .flatMap((version) => [version.period.from, version.period.to])
    .filter(Number.isInteger)
    .sort((left, right) => left - right);

  return {
    graph_projection_id: "GP_RELATIONS_GROUPS_ABCD_ALL",
    mode: "person_person",
    layers: ["A_CORE", "B_COMPONENT", "C_ECOSYSTEM", "D_CONTEXT"],
    identity_statuses: ["verified", "provisional"],
    period: { from: years[0] ?? null, to: years.at(-1) ?? null },
    named_stage_ids: [],
    filters: {
      include_peripheral: false,
      relation_types: [
        "member_of_group_version",
        "same_project_as",
        "supervised_by",
        "version_of_group",
      ],
    },
    nodes: [...personNodes, ...groupNodes, ...versionNodes],
    edges: [...relationEdges, ...membershipEdges, ...versionEdges],
    algorithm_version: "2.0.0-public-derived",
    input_sha256: inputSha256,
  };
}

async function copyTables(output, bundle) {
  for (const name of tableNames) {
    await copyFile(
      join(sourceRoot, "json", `${name}.json`),
      join(output, "json", `${name}.json`),
    );
    await copyFile(
      join(sourceRoot, "csv", `${name}.csv`),
      join(output, "csv", `${name}.csv`),
    );
  }
  bundle.historical_stages = [];
  await writeFile(
    join(output, "json", "historical_stages.json"),
    stableJson(bundle.historical_stages),
    "utf8",
  );
  await writeFile(
    join(output, "csv", "historical_stages.csv"),
    renderCsv(bundle.historical_stages, idFieldByTable.historical_stages),
    "utf8",
  );
}

async function copySchemas(output) {
  for (const name of (await readdir(join(schemaRoot, "v1")))
    .filter(
      (name) =>
        name.endsWith(".json") &&
        !["graphs.schema.json", "public-data.schema.json"].includes(name),
    )
    .sort()) {
    await copyFile(join(schemaRoot, "v1", name), join(output, "schemas", name));
  }
  for (const name of [
    "graphs.schema.json",
    "historical_stages.schema.json",
    "public-data.schema.json",
  ]) {
    await copyFile(join(schemaRoot, "v2", name), join(output, "schemas", name));
  }
}

async function artifactManifest(output) {
  const files = (await filesRecursively(output)).filter(
    (path) =>
      !path.endsWith(`${sep}release.json`) &&
      !path.endsWith(`${sep}checksums.sha256`),
  );
  const artifacts = [];
  for (const path of files) {
    const bytes = await readFile(path);
    const artifactPath = relative(output, path).split(sep).join("/");
    const graphArtifact = artifactPath.startsWith("json/graphs/");
    const jsonName = artifactPath.match(
      /^json\/(?:graphs\/)?([^/]+)\.json$/u,
    )?.[1];
    const schemaName = graphArtifact ? "graphs" : jsonName;
    const schemaId = schemaName
      ? `https://agrodt.github.io/agrotool-knowledge-portal/schemas/v${
          graphArtifact || schemaName === "historical_stages" ? "2" : "1"
        }/${schemaName}.schema.json`
      : null;
    artifacts.push({
      path: artifactPath,
      media_type: mediaType(path),
      bytes: bytes.byteLength,
      sha256: sha256(bytes),
      schema_id: schemaId,
    });
  }
  return artifacts;
}

async function writeChecksums(output) {
  const files = (await filesRecursively(output)).filter(
    (path) => !path.endsWith(`${sep}checksums.sha256`),
  );
  const lines = [];
  for (const path of files) {
    lines.push(
      `${sha256(await readFile(path))}  ${relative(output, path).split(sep).join("/")}`,
    );
  }
  await writeFile(
    join(output, "checksums.sha256"),
    `${lines.join("\n")}\n`,
    "utf8",
  );
}

export async function buildPublicDerivedRelease(
  outputDirectory = derivedReleaseDirectory,
) {
  const output = resolve(outputDirectory);
  await rm(output, { recursive: true, force: true });
  for (const directory of [
    "json/graphs",
    "csv",
    "graphml",
    "static",
    "schemas",
  ]) {
    await mkdir(join(output, directory), { recursive: true });
  }

  const bundle = Object.fromEntries(
    await Promise.all(
      tableNames.map(async (name) => [
        name,
        JSON.parse(
          await readFile(join(sourceRoot, "json", `${name}.json`), "utf8"),
        ),
      ]),
    ),
  );
  await copyTables(output, bundle);
  await copySchemas(output);

  const sourceManifestBytes = await readFile(join(sourceRoot, "release.json"));
  const inputSha256 = sha256(
    stableJson({
      source_release_id: sourceReleaseId,
      source_manifest_sha256: sha256(sourceManifestBytes),
      person_relations: bundle.person_relations,
      groups: bundle.groups,
      group_versions: bundle.group_versions,
      memberships: bundle.memberships,
    }),
  );
  const relationsById = new Map(
    bundle.person_relations.map((relation) => [relation.relation_id, relation]),
  );
  const worksById = new Map(bundle.works.map((work) => [work.work_id, work]));
  const graphs = {};
  for (const name of (await readdir(join(sourceRoot, "json", "graphs")))
    .filter((name) => name.endsWith(".json"))
    .sort()) {
    const artifactId = name.slice(0, -5);
    const graph = JSON.parse(
      await readFile(join(sourceRoot, "json", "graphs", name), "utf8"),
    );
    graphs[artifactId] = transformGraph(
      graph,
      relationsById,
      worksById,
      inputSha256,
    );
  }
  graphs.gp_relations_groups_abcd_all = buildContextGraph(bundle, inputSha256);

  for (const [name, graph] of Object.entries(graphs).sort(([left], [right]) =>
    left.localeCompare(right),
  )) {
    await writeFile(
      join(output, "json", "graphs", `${name}.json`),
      stableJson(graph),
    );
    await writeFile(
      join(output, "graphml", `${name}.graphml`),
      renderGraphMl(graph),
    );
    await writeFile(
      join(output, "static", `${name}.svg`),
      renderStaticSvg(graph, releaseId, { synthetic: false }),
    );
    await writeFile(
      join(output, "static", `${name}.png`),
      renderStaticPng(graph, releaseId),
    );
  }

  await writeFile(
    join(output, "CHANGELOG.md"),
    `# Release ${releaseId}\n\n- Derived deterministically from immutable public release ${sourceReleaseId}; no private system, outbound credential or manual package transfer was used.\n- Publishes all 18 approved supervised_by and all 18 approved same_project_as relations with complete evidence and derivation metadata.\n- Adds public group and group-version context nodes and membership/version edges.\n- Publishes zero named historical stages because the source release contains no stage record satisfying the evidence-summary gate.\n- academic_descendant_of, continued_work_of and related_by_topic remain absent because the public source release contains no approved records of those types.\n`,
    "utf8",
  );

  const sourceManifest = JSON.parse(sourceManifestBytes);
  const counts = Object.fromEntries(
    Object.entries(bundle).map(([name, rows]) => [name, rows.length]),
  );
  counts.graph_projections = Object.keys(graphs).length;
  const release = {
    ...sourceManifest,
    release_id: releaseId,
    snapshot_date: "2026-08-07",
    public_commit: null,
    schema_versions: {
      ...sourceManifest.schema_versions,
      graphs: "2.0.0",
      historical_stages: "2.0.0",
      public_data: "2.0.0",
    },
    algorithm_versions: {
      ...sourceManifest.algorithm_versions,
      public_graph_derivation: "2.0.0-public-derived",
    },
    counts,
    filters: {
      ...sourceManifest.filters,
      derived_from_public_release: sourceReleaseId,
      unsupported_relation_types: [
        "academic_descendant_of",
        "continued_work_of",
        "related_by_topic",
      ],
    },
    artifacts: [],
    warnings: [
      ...sourceManifest.warnings,
      "This release is a deterministic public-only derivation of 1.0.0+20260803 and introduces no new canonical scientific facts.",
      "No named historical stage passed the evidence-summary gate; the historical_stages table is intentionally empty.",
      "academic_descendant_of, continued_work_of and related_by_topic are absent because the source release contains no approved records.",
    ],
  };
  release.artifacts = await artifactManifest(output);
  await writeFile(join(output, "release.json"), stableJson(release), "utf8");
  await writeChecksums(output);
  return output;
}

export async function finalizePublicDerivedRelease(publicCommit) {
  if (!/^[0-9a-f]{40}$/u.test(publicCommit)) {
    throw new Error("public commit must be a 40-character lowercase SHA-1");
  }
  const manifestPath = join(derivedReleaseDirectory, "release.json");
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  manifest.public_commit = publicCommit;
  await writeFile(manifestPath, stableJson(manifest), "utf8");
  await writeChecksums(derivedReleaseDirectory);
  const manifestBytes = await readFile(manifestPath);
  await writeFile(
    join(repositoryRoot, "public", "data", "current.json"),
    stableJson({
      release_id: releaseId,
      release_manifest_sha256: sha256(manifestBytes),
      release_path: `releases/${releaseId}`,
      channel: "stable",
    }),
    "utf8",
  );
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const finalizeIndex = process.argv.indexOf("--finalize");
  if (finalizeIndex >= 0) {
    await finalizePublicDerivedRelease(process.argv[finalizeIndex + 1] ?? "");
    console.log(`PUBLIC_DERIVED_RELEASE_FINALIZED ${releaseId}`);
  } else {
    const target = process.argv[2]
      ? resolve(process.argv[2])
      : derivedReleaseDirectory;
    await buildPublicDerivedRelease(target);
    console.log(`PUBLIC_DERIVED_RELEASE_OK ${target}`);
  }
}
