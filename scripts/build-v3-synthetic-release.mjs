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
  mediaType,
  renderCsv,
  renderGraphMl,
  renderStaticPng,
  renderStaticSvg,
  syntheticData,
} from "./build-synthetic-release.mjs";
import { sha256, stableJson } from "./lib/stable-json.mjs";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const schemaRoot = join(repositoryRoot, "schemas");
export const syntheticV3ReleaseDirectory = join(
  repositoryRoot,
  "tests",
  "fixtures",
  "public-release",
  "0.0.0-synthetic-v3+20260807",
);

const releaseId = "0.0.0-synthetic-v3+20260807";
const snapshotDate = "2026-08-07";
const syntheticCommit = "0000000000000000000000000000000000000000";
const hierarchyVersion = "1.0.0";

const localized = (ru, en, es = en, zhHans = en) => ({
  ru: { text: ru, status: "source" },
  en: { text: en, status: "approved" },
  es: { text: es, status: "approved" },
  "zh-Hans": { text: zhHans, status: "approved" },
});

const metadata = (licenseClass = "project_cc_by_4_0") => ({
  record_version: "3.0.0",
  public_status: "active",
  provenance_class: "project_authored",
  license_class: licenseClass,
  last_verified_at: snapshotDate,
});

const evidence = (id, claimType, subjectId, objectId, summary, sourceId) => ({
  record_version: "1.0.0",
  public_status: "active",
  provenance_class: "project_authored",
  license_class: "project_cc_by_4_0",
  last_verified_at: snapshotDate,
  evidence_summary_id: id,
  claim_type: claimType,
  subject_id: subjectId,
  object_id: objectId,
  summary: localized(summary, summary),
  source_id: sourceId,
  public_url: `https://example.org/${id.toLocaleLowerCase("en")}`,
  locator: `synthetic fixture ${id}`,
  confidence: "high",
  checked_at: snapshotDate,
  short_quote: null,
  quote_license_class: "none",
  redaction_note: null,
});

const component = (id, ru, en) => ({
  ...metadata(),
  component_id: id,
  labels: localized(ru, en),
  definitions: localized(
    `Синтетическое определение: ${ru}.`,
    `Synthetic definition: ${en}.`,
  ),
  aliases: [],
  lifecycle_status: "active",
  predecessor_component_ids: [],
  successor_component_ids: [],
  replacement_component_ids: [],
  evidence_summary_ids: ["ETEST005"],
  source_ids: ["STEST001"],
});

const exactVersion = (version = "1.0.0") => ({ kind: "exact", version });

export function syntheticV3Data() {
  const base = syntheticData();
  const bundle =
    /** @type {typeof base.bundle & Record<string, Array<Record<string, unknown>>>} */ (
      base.bundle
    );
  const { graphs } = base;
  bundle.evidence_summaries.push(
    evidence(
      "ETEST005",
      "component_definition",
      "CMPAGRO",
      null,
      "Synthetic components describe a fixture-only AgroTool map.",
      "STEST001",
    ),
    evidence(
      "ETEST006",
      "software_component_mapping",
      "CMPWATER",
      null,
      "The fixture release maps a water component to a synthetic module.",
      "STEST001",
    ),
    evidence(
      "ETEST007",
      "scientific_component_state",
      "CMPWATER",
      null,
      "A synthetic source describes the water component.",
      "STEST001",
    ),
    evidence(
      "ETEST008",
      "validation_component_state",
      "CMPWATER",
      null,
      "A synthetic validation record reports support in bounded conditions.",
      "STEST001",
    ),
    evidence(
      "ETEST009",
      "scientific_model_contribution",
      "PTEST001",
      "CMPWATER",
      "A synthetic source explicitly assigns a scientific contribution role.",
      "STEST001",
    ),
    evidence(
      "ETEST010",
      "gap_candidate_observation",
      "GAPVALID001",
      "CMPWEATHER",
      "The synthetic matrix has no applicable validation state.",
      "STEST002",
    ),
    evidence(
      "ETEST011",
      "software_development",
      "PTEST002",
      "CMPWATER",
      "A synthetic source explicitly assigns a software development role.",
      "STEST001",
    ),
    evidence(
      "ETEST012",
      "validation_component_state",
      "CMPWATER",
      null,
      "A second synthetic validation record reports mixed evidence.",
      "STEST002",
    ),
    evidence(
      "ETEST013",
      "candidate_component_mapping",
      "CMPWEATHER",
      null,
      "A terminology match creates only a synthetic mapping candidate.",
      "STEST002",
    ),
  );

  bundle.components = [
    component("CMPAGRO", "Система AgroTool", "AgroTool system"),
    component("CMPWATER", "Водный режим", "Water regime"),
    component("CMPSOIL", "Почвенные процессы", "Soil processes"),
    component("CMPCROP", "Продукционный процесс", "Crop production"),
    component("CMPWEATHER", "Погодные данные", "Weather data"),
  ];

  const viewBase = {
    ...metadata(),
    view_version: "1.0.0",
    audience: "new_reader",
    component_ids: ["CMPAGRO", "CMPCROP", "CMPSOIL", "CMPWATER", "CMPWEATHER"],
    root_component_ids: ["CMPAGRO"],
    evidence_summary_ids: ["ETEST005"],
    source_ids: ["STEST001"],
    derivation_method: "synthetic_fixture",
    derivation_version: "1.0.0",
    limitations: localized(
      "Только синтетический fixture; не описывает реальную AgroTool.",
      "Synthetic fixture only; it does not describe the real AgroTool.",
    ),
  };
  bundle.component_views = [
    {
      ...viewBase,
      component_view_id: "CVOVERVIEW",
      labels: localized("Обзорная карта", "Overview map"),
      descriptions: localized(
        "Компактная синтетическая карта для нового читателя.",
        "A compact synthetic map for a new reader.",
      ),
      purpose: "overview",
      edges: [
        ["CMPAGRO", "CMPCROP"],
        ["CMPAGRO", "CMPSOIL"],
        ["CMPAGRO", "CMPWATER"],
        ["CMPAGRO", "CMPWEATHER"],
      ].map(([parent_component_id, child_component_id]) => ({
        parent_component_id,
        child_component_id,
      })),
    },
    {
      ...viewBase,
      component_view_id: "CVSCIENTIFIC",
      labels: localized("Научное представление", "Scientific view"),
      descriptions: localized(
        "Альтернативная синтетическая предметная иерархия.",
        "An alternative synthetic scientific hierarchy.",
      ),
      purpose: "scientific",
      audience: "researcher",
      edges: [
        ["CMPAGRO", "CMPCROP"],
        ["CMPAGRO", "CMPSOIL"],
        ["CMPSOIL", "CMPWATER"],
        ["CMPAGRO", "CMPWEATHER"],
      ].map(([parent_component_id, child_component_id]) => ({
        parent_component_id,
        child_component_id,
      })),
    },
  ];

  bundle.component_mappings = [
    {
      ...metadata(),
      component_mapping_id: "CMWATERSOFTWARE",
      component_id: "CMPWATER",
      line: "software",
      target_kind: "software_module",
      target_id: "agrotool.water",
      version_applicability: exactVersion(),
      mapping_status: "source_asserted",
      confidence: null,
      evidence_summary_ids: ["ETEST006"],
      source_ids: ["STEST001"],
      derivation_method: "release_manifest",
      derivation_version: "1.0.0",
    },
    {
      ...metadata(),
      component_mapping_id: "CMWATERSCIENCE",
      component_id: "CMPWATER",
      line: "scientific_model",
      target_kind: "topic",
      target_id: "TTEST002",
      version_applicability: exactVersion(),
      mapping_status: "source_asserted",
      confidence: null,
      evidence_summary_ids: ["ETEST007"],
      source_ids: ["STEST001"],
      derivation_method: "source_assertion",
      derivation_version: "1.0.0",
    },
    {
      ...metadata(),
      component_mapping_id: "CMWEATHERCANDIDATE",
      component_id: "CMPWEATHER",
      line: "software",
      target_kind: "software_module",
      target_id: "agrotool.weather",
      version_applicability: exactVersion(),
      mapping_status: "candidate",
      confidence: "medium",
      evidence_summary_ids: ["ETEST013"],
      source_ids: ["STEST002"],
      derivation_method: "terminology_match",
      derivation_version: "1.0.0",
    },
  ];

  const eventBase = {
    ...metadata(),
    state_kind: "availability",
    event_date: "2010-01-01",
    observed_at: snapshotDate,
    date_precision: "year",
    version_applicability: exactVersion(),
    evidence_hierarchy_version: hierarchyVersion,
    assertion_status: "source_asserted",
    derivation_method: "source_assertion",
    derivation_version: "1.0.0",
    limitations: localized(
      "Синтетическое состояние только для проверки контракта.",
      "Synthetic state for contract testing only.",
    ),
  };
  bundle.component_state_events = [
    {
      ...eventBase,
      component_state_event_id: "CSEWATERSCI",
      component_id: "CMPWATER",
      line: "scientific_model",
      state_value: "described",
      evidence_class: "peer_reviewed_primary",
      conflict_event_ids: [],
      evidence_summary_ids: ["ETEST007"],
      source_ids: ["STEST001"],
    },
    {
      ...eventBase,
      component_state_event_id: "CSEWATERSOFT",
      component_id: "CMPWATER",
      line: "software",
      state_value: "available",
      evidence_class: "signed_release_manifest",
      conflict_event_ids: [],
      evidence_summary_ids: ["ETEST006"],
      source_ids: ["STEST001"],
    },
    {
      ...eventBase,
      component_state_event_id: "CSEWATERVALA",
      component_id: "CMPWATER",
      line: "validation",
      state_kind: "validation_result",
      state_value: "supported",
      evidence_class: "validation_report_primary",
      conflict_event_ids: ["CSEWATERVALB"],
      evidence_summary_ids: ["ETEST008"],
      source_ids: ["STEST001"],
    },
    {
      ...eventBase,
      component_state_event_id: "CSEWATERVALB",
      component_id: "CMPWATER",
      line: "validation",
      state_kind: "validation_result",
      state_value: "mixed",
      evidence_class: "peer_reviewed_validation",
      conflict_event_ids: ["CSEWATERVALA"],
      evidence_summary_ids: ["ETEST012"],
      source_ids: ["STEST002"],
    },
  ];

  bundle.person_role_assertions = [
    {
      ...metadata(),
      person_role_assertion_id: "PRASCIENCE001",
      person_id: "PTEST001",
      role_type: "scientific_model_contribution",
      component_ids: ["CMPWATER"],
      work_ids: ["WTEST001"],
      period: { from: 2005, to: 2010 },
      version_applicability: exactVersion(),
      assertion_status: "source_asserted",
      evidence_summary_ids: ["ETEST009"],
      source_ids: ["STEST001"],
      limitations: localized(
        "Синтетическая роль, не описывает реального человека.",
        "Synthetic role; it does not describe a real person.",
      ),
    },
    {
      ...metadata(),
      person_role_assertion_id: "PRASOFTWARE001",
      person_id: "PTEST002",
      role_type: "software_development",
      component_ids: ["CMPWATER"],
      work_ids: ["WTEST002"],
      period: { from: 2008, to: 2010 },
      version_applicability: exactVersion(),
      assertion_status: "source_asserted",
      evidence_summary_ids: ["ETEST011"],
      source_ids: ["STEST001"],
      limitations: localized(
        "Синтетическая роль, не описывает реального человека.",
        "Synthetic role; it does not describe a real person.",
      ),
    },
  ];

  const inputSha256 = sha256(Buffer.from("synthetic-v3-gap-input", "utf8"));
  bundle.gap_candidates = [
    {
      ...metadata(),
      gap_candidate_id: "GAPVALID001",
      gap_type: "validation_gap_candidate",
      component_ids: ["CMPWEATHER"],
      affected_lines: ["validation"],
      observations: [{ observation_type: "applicable_state_count", value: 0 }],
      rule_id: "component_line_matrix",
      rule_version: "1.0.0",
      input_release_id: releaseId,
      input_sha256: inputSha256,
      lifecycle_status: "active",
      created_at: snapshotDate,
      status_changed_at: null,
      archive_reason: null,
      replacement_gap_ids: [],
      evidence_summary_ids: ["ETEST010"],
      source_ids: ["STEST002"],
      limitations: localized(
        "Отсутствие записи означает только сигнал покрытия.",
        "A missing record is only a coverage signal.",
      ),
    },
    {
      ...metadata(),
      gap_candidate_id: "GAPCOVER001",
      gap_type: "coverage_gap_candidate",
      component_ids: ["CMPSOIL"],
      affected_lines: ["scientific_model"],
      observations: [{ observation_type: "record_count", value: 1 }],
      rule_id: "component_line_matrix",
      rule_version: "1.0.0",
      input_release_id: releaseId,
      input_sha256: inputSha256,
      lifecycle_status: "rejected",
      created_at: "2026-08-06",
      status_changed_at: snapshotDate,
      archive_reason: "Synthetic evidence invalidated the coverage signal.",
      replacement_gap_ids: [],
      evidence_summary_ids: [],
      source_ids: ["STEST002"],
      limitations: localized(
        "Архивная запись сохранена для проверки жизненного цикла.",
        "Archived record retained to test lifecycle history.",
      ),
    },
  ];

  const repository = "AgroDT/agrotool-synthetic-fixture";
  bundle.issue_snapshots = [
    {
      ...metadata("link_only"),
      issue_snapshot_id: "ISTEST001",
      repository,
      repository_url: `https://github.com/${repository}`,
      issue_number: 1,
      title: "Synthetic open work for contract testing",
      state: "open",
      labels: ["synthetic", "validation"],
      url: `https://github.com/${repository}/issues/1`,
      captured_at: "2026-08-07T12:00:00Z",
      source_api_identity: "fixture:issues:1",
      snapshot_sha256: sha256(
        Buffer.from(`${repository}:1:open:2026-08-07`, "utf8"),
      ),
      component_ids: ["CMPWEATHER"],
      gap_candidate_ids: ["GAPVALID001"],
      source_ids: ["STEST002"],
    },
  ];

  bundle.portal_config = [
    {
      ...metadata(),
      portal_config_id: "PCV3TEST",
      default_component_view_id: "CVOVERVIEW",
      allowed_issue_repositories: [repository],
      evidence_hierarchy_version: hierarchyVersion,
      evidence_hierarchies: {
        scientific_model: [
          "peer_reviewed_primary",
          "reviewed_synthesis",
          "project_documentation",
          "bibliographic_signal",
        ],
        software: [
          "signed_release_manifest",
          "release_manifest",
          "repository_documentation",
          "terminology_signal",
        ],
        data: [
          "data_release_manifest",
          "data_descriptor",
          "repository_documentation_data",
          "bibliographic_signal_data",
        ],
        validation: [
          "validation_report_primary",
          "peer_reviewed_validation",
          "project_validation_report",
          "bibliographic_signal_validation",
        ],
      },
      source_ids: ["STEST001"],
    },
  ];

  bundle.historical_stages = bundle.historical_stages.map((stage) => ({
    ...stage,
    record_version: "3.0.0",
    event_type: "multi_line_change",
    affected_lines: ["scientific_model", "software"],
    component_ids: ["CMPWATER"],
    version_applicability: exactVersion(),
    evidence_class: "peer_reviewed_primary",
    evidence_hierarchy_version: hierarchyVersion,
    conflict_state_event_ids: [],
  }));

  return { bundle, graphs };
}

export const v3IdFieldByTable = {
  works: "work_id",
  persons: "person_id",
  sources: "source_id",
  organizations: "organization_id",
  topics: "topic_id",
  groups: "group_id",
  group_versions: "group_version_id",
  historical_stages: "historical_stage_id",
  memberships: "membership_id",
  person_relations: "relation_id",
  evidence_summaries: "evidence_summary_id",
  routes: "route_id",
  metrics: "metric_id",
  components: "component_id",
  component_views: "component_view_id",
  component_mappings: "component_mapping_id",
  component_state_events: "component_state_event_id",
  person_role_assertions: "person_role_assertion_id",
  gap_candidates: "gap_candidate_id",
  issue_snapshots: "issue_snapshot_id",
  portal_config: "portal_config_id",
};

const v3Tables = new Set([
  "components",
  "component_views",
  "component_mappings",
  "component_state_events",
  "person_role_assertions",
  "gap_candidates",
  "issue_snapshots",
  "portal_config",
  "historical_stages",
]);

export async function buildSyntheticV3Release(
  outputDirectory = syntheticV3ReleaseDirectory,
) {
  const output = resolve(outputDirectory);
  await rm(output, { recursive: true, force: true });
  await mkdir(join(output, "json", "graphs"), { recursive: true });
  await mkdir(join(output, "csv"), { recursive: true });
  await mkdir(join(output, "graphml"), { recursive: true });
  await mkdir(join(output, "static"), { recursive: true });
  await mkdir(join(output, "schemas"), { recursive: true });

  const { bundle, graphs } = syntheticV3Data();
  for (const [name, rows] of Object.entries(bundle)) {
    await writeFile(
      join(output, "json", `${name}.json`),
      stableJson(rows),
      "utf8",
    );
    await writeFile(
      join(output, "csv", `${name}.csv`),
      renderCsv(rows, v3IdFieldByTable[name]),
      "utf8",
    );
  }
  for (const [name, graph] of Object.entries(graphs)) {
    await writeFile(
      join(output, "json", "graphs", `${name}.json`),
      stableJson(graph),
      "utf8",
    );
    await writeFile(
      join(output, "graphml", `${name}.graphml`),
      renderGraphMl(graph),
      "utf8",
    );
    await writeFile(
      join(output, "static", `${name}.svg`),
      renderStaticSvg(graph, releaseId),
      "utf8",
    );
    await writeFile(
      join(output, "static", `${name}.png`),
      renderStaticPng(graph, releaseId),
    );
  }

  for (const name of (await readdir(join(schemaRoot, "v1")))
    .filter(
      (name) =>
        name.endsWith(".json") &&
        !["graphs.schema.json", "public-data.schema.json"].includes(name),
    )
    .sort()) {
    await copyFile(join(schemaRoot, "v1", name), join(output, "schemas", name));
  }
  await copyFile(
    join(schemaRoot, "v2", "graphs.schema.json"),
    join(output, "schemas", "graphs.schema.json"),
  );
  for (const name of (await readdir(join(schemaRoot, "v3")))
    .filter((name) => name.endsWith(".json"))
    .sort()) {
    await copyFile(join(schemaRoot, "v3", name), join(output, "schemas", name));
  }

  await writeFile(
    join(output, "CHANGELOG.md"),
    "# Synthetic v3 release changelog\n\n- Contract fixture only; contains no private or real AgroTool component data.\n",
    "utf8",
  );

  const artifactFiles = (await filesRecursively(output)).filter(
    (path) =>
      !path.endsWith(`${sep}release.json`) &&
      !path.endsWith(`${sep}checksums.sha256`),
  );
  const artifacts = [];
  for (const path of artifactFiles) {
    const bytes = await readFile(path);
    const artifactPath = relative(output, path).split(sep).join("/");
    const graphArtifact = artifactPath.startsWith("json/graphs/");
    const jsonName = artifactPath.match(
      /^json\/(?:graphs\/)?([^/]+)\.json$/u,
    )?.[1];
    const schemaVersion = graphArtifact
      ? "2"
      : jsonName
        ? v3Tables.has(jsonName)
          ? "3"
          : "1"
        : null;
    const schemaName = graphArtifact ? "graphs" : jsonName;
    artifacts.push({
      path: artifactPath,
      media_type: mediaType(path),
      bytes: bytes.byteLength,
      sha256: sha256(bytes),
      schema_id:
        schemaName && schemaVersion
          ? `https://agrodt.github.io/agrotool-knowledge-portal/schemas/v${schemaVersion}/${schemaName}.schema.json`
          : null,
    });
  }

  const counts = Object.fromEntries(
    Object.entries(bundle).map(([name, rows]) => [name, rows.length]),
  );
  counts.graph_projections = Object.keys(graphs).length;
  const licenseSummary = {};
  for (const row of Object.values(bundle).flat()) {
    licenseSummary[row.license_class] =
      (licenseSummary[row.license_class] ?? 0) + 1;
  }
  const schemaVersions = Object.fromEntries(
    ["release", "graphs", "public_data", ...Object.keys(bundle)]
      .sort()
      .map((name) => [
        name,
        name === "graphs"
          ? "2.0.0"
          : name === "release"
            ? "1.0.0"
            : name === "public_data" || v3Tables.has(name)
              ? "3.0.0"
              : "1.0.0",
      ]),
  );
  const release = {
    release_id: releaseId,
    snapshot_date: snapshotDate,
    source_private_commit: syntheticCommit,
    public_commit: null,
    schema_versions: schemaVersions,
    algorithm_versions: {
      component_state_resolution: "synthetic-state-1.0.0",
      gap_detection: "synthetic-gap-1.0.0",
      graph_projection: "synthetic-layout-1.0.0",
      group_consensus: "synthetic-consensus-1.0.0",
    },
    locales: ["ru", "en", "es", "zh-Hans"],
    counts,
    filters: {
      default_component_view_id: "CVOVERVIEW",
      default_layers: ["A_CORE", "B_COMPONENT"],
      default_identity_statuses: ["verified"],
      fixture_kind: "synthetic_v3",
    },
    translation_completeness: { ru: 1, en: 1, es: 1, "zh-Hans": 1 },
    license_summary: licenseSummary,
    artifacts,
    warnings: ["Synthetic v3 fixture; not a scientific or production release."],
  };
  await writeFile(join(output, "release.json"), stableJson(release), "utf8");

  const checksumFiles = (await filesRecursively(output)).filter(
    (path) => !path.endsWith(`${sep}checksums.sha256`),
  );
  const checksumLines = [];
  for (const path of checksumFiles) {
    const bytes = await readFile(path);
    checksumLines.push(
      `${sha256(bytes)}  ${relative(output, path).split(sep).join("/")}`,
    );
  }
  await writeFile(
    join(output, "checksums.sha256"),
    `${checksumLines.join("\n")}\n`,
    "utf8",
  );
  return output;
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const target = process.argv[2]
    ? resolve(process.argv[2])
    : syntheticV3ReleaseDirectory;
  await buildSyntheticV3Release(target);
  console.log(`SYNTHETIC_V3_RELEASE_OK ${target}`);
}
