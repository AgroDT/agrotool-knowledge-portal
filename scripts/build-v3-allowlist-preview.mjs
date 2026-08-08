import {
  copyFile,
  mkdir,
  readFile,
  readdir,
  rm,
  writeFile,
} from "node:fs/promises";
import { basename, dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import {
  filesRecursively,
  mediaType,
  renderCsv,
  renderGraphMl,
  renderStaticPng,
  renderStaticSvg,
} from "./build-synthetic-release.mjs";
import { v3IdFieldByTable } from "./build-v3-synthetic-release.mjs";
import { sha256, stableJson } from "./lib/stable-json.mjs";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const schemaRoot = join(repositoryRoot, "schemas");
const inputPath = join(
  repositoryRoot,
  "release-inputs",
  "portal-v3-allowlist-20260808.json",
);
const releaseRoot = join(repositoryRoot, "public", "data", "releases");
const temporaryRoot = join(
  repositoryRoot,
  "tests",
  ".tmp",
  "v3-allowlist-preview",
);

const lineOrder = ["scientific_model", "software", "data", "validation"];
const evidenceClassByLine = {
  scientific_model: "bibliographic_signal",
  software: "terminology_signal",
  data: "bibliographic_signal_data",
  validation: "bibliographic_signal_validation",
};
const stateValueByLine = {
  scientific_model: "described",
  software: "announced",
  data: "described",
  validation: "reported",
};
const eventTypeByLine = {
  scientific_model: "scientific_model_change",
  software: "software_release_change",
  data: "data_change",
  validation: "validation_change",
};

const unique = (values) => [...new Set(values)].sort();

const localized = (ru, en) => ({
  ru: { text: ru, status: "source" },
  en: { text: en, status: "machine_draft" },
});

const metadata = (snapshotDate, licenseClass = "project_cc_by_4_0") => ({
  record_version: "3.0.0",
  public_status: "active",
  provenance_class: "project_authored",
  license_class: licenseClass,
  last_verified_at: snapshotDate,
});

const exactVersion = (version) => ({ kind: "exact", version });

const stableId = (prefix, key, length = 16) =>
  `${prefix}${sha256(Buffer.from(key, "utf8"))
    .slice(0, length)
    .toLocaleUpperCase("en")}`;

function isWithin(root, target) {
  const path = relative(root, target);
  return path !== "" && path !== ".." && !path.startsWith(`..${sep}`);
}

function assertSafeOutput(output, releaseId) {
  const defaultOutput = join(releaseRoot, releaseId);
  if (output === defaultOutput || isWithin(temporaryRoot, output)) return;
  throw new Error(
    `Refusing recursive build outside the release or test roots: ${output}`,
  );
}

function evidenceRecord({
  id,
  claimType,
  subjectId,
  objectId,
  ru,
  en,
  source,
  locator,
  snapshotDate,
}) {
  return {
    record_version: "1.0.0",
    public_status: "active",
    provenance_class: "project_authored",
    license_class: "project_cc_by_4_0",
    last_verified_at: snapshotDate,
    evidence_summary_id: id,
    claim_type: claimType,
    subject_id: subjectId,
    object_id: objectId,
    summary: localized(ru, en),
    source_id: source.source_id,
    public_url: source.url,
    locator,
    confidence: "high",
    checked_at: snapshotDate,
    short_quote: null,
    quote_license_class: "none",
    redaction_note: null,
  };
}

function validateInput(config, bundle) {
  const errors = [];
  if (!/^[0-9a-f]{40}$/u.test(config.source_private_commit)) {
    errors.push("source_private_commit must be a 40-character lowercase SHA");
  }
  if (config.components.length !== config.selection_policy.component_count) {
    errors.push("component count does not match the frozen policy");
  }
  const components = new Map(
    config.components.map((row) => [row.component_id, row]),
  );
  const works = new Map(bundle.works.map((row) => [row.work_id, row]));
  const sources = new Map(bundle.sources.map((row) => [row.source_id, row]));
  const topics = new Set(bundle.topics.map((row) => row.topic_id));
  const selectionKeys = new Set();
  const linesByComponent = new Map();

  for (const selection of config.selections) {
    const key = `${selection.component_id}:${selection.line}`;
    if (selectionKeys.has(key)) errors.push(`duplicate selection ${key}`);
    selectionKeys.add(key);
    const component = components.get(selection.component_id);
    const work = works.get(selection.work_id);
    const source = sources.get(selection.source_id);
    if (!component) errors.push(`${key}: unknown component`);
    if (!lineOrder.includes(selection.line))
      errors.push(`${key}: invalid line`);
    if (!work) errors.push(`${key}: unknown public work ${selection.work_id}`);
    if (!source)
      errors.push(`${key}: unknown public source ${selection.source_id}`);
    if (source && !source.url.startsWith("https://")) {
      errors.push(`${key}: source URL is not HTTPS`);
    }
    if (work && !work.relation_types.includes(selection.relation_type)) {
      errors.push(`${key}: relation type is not present on the public work`);
    }
    if (work && !work.source_ids.includes(selection.source_id)) {
      errors.push(`${key}: source is not attached to the public work`);
    }
    const topicId = component
      ? `T_${component.module_id.toLocaleUpperCase("en")}`
      : null;
    if (topicId && !topics.has(topicId)) {
      errors.push(`${key}: missing public topic ${topicId}`);
    }
    if (work && topicId && !work.topic_ids.includes(topicId)) {
      errors.push(`${key}: work does not carry topic ${topicId}`);
    }
    if (!/^[A-Za-z0-9][A-Za-z0-9._+-]{0,63}$/u.test(selection.version_token)) {
      errors.push(`${key}: invalid version token`);
    }
    const lines = linesByComponent.get(selection.component_id) ?? new Set();
    lines.add(selection.line);
    linesByComponent.set(selection.component_id, lines);
  }

  for (const component of config.components) {
    const lines = linesByComponent.get(component.component_id) ?? new Set();
    if (lineOrder.some((line) => !lines.has(line))) {
      errors.push(`${component.component_id}: incomplete four-line selection`);
    }
  }
  if (errors.length) {
    throw new Error(`Invalid v3 allowlist input:\n${errors.join("\n")}`);
  }
}

function buildV3Tables(config, bundle, configSha256) {
  validateInput(config, bundle);
  const snapshotDate = config.snapshot_date;
  const componentsById = new Map(
    config.components.map((row) => [row.component_id, row]),
  );
  const worksById = new Map(bundle.works.map((row) => [row.work_id, row]));
  const sourcesById = new Map(
    bundle.sources.map((row) => [row.source_id, row]),
  );
  const selectionsByComponent = new Map();
  for (const selection of config.selections) {
    const rows = selectionsByComponent.get(selection.component_id) ?? [];
    rows.push(selection);
    selectionsByComponent.set(selection.component_id, rows);
  }

  const evidence = [];
  const selectionEvidenceIds = new Map();
  const componentEvidenceIds = new Map();

  for (const component of config.components) {
    const selection = selectionsByComponent
      .get(component.component_id)
      .find((row) => row.line === "scientific_model");
    const source = sourcesById.get(selection.source_id);
    const evidenceId = stableId(
      "E",
      `component:${component.component_id}:${selection.work_id}`,
    );
    componentEvidenceIds.set(component.component_id, evidenceId);
    evidence.push(
      evidenceRecord({
        id: evidenceId,
        claimType: "component_definition",
        subjectId: component.component_id,
        objectId: selection.work_id,
        ru: `Компонент является проектным представлением модуля корпуса ${component.module_id}; работа ${selection.work_id} служит доказательным маршрутом, а не единственным определением компонента.`,
        en: `The component is a project-authored view of corpus module ${component.module_id}; work ${selection.work_id} is an evidence route, not the component's sole definition.`,
        source,
        locator: `Canonical work ${selection.work_id}; module ${component.module_id}`,
        snapshotDate,
      }),
    );
  }

  for (const selection of config.selections) {
    const component = componentsById.get(selection.component_id);
    const source = sourcesById.get(selection.source_id);
    const key = `${selection.component_id}:${selection.line}`;
    const evidenceId = stableId(
      "E",
      `mapping:${key}:${selection.work_id}:${selection.relation_type}`,
    );
    selectionEvidenceIds.set(key, evidenceId);
    evidence.push(
      evidenceRecord({
        id: evidenceId,
        claimType: `${selection.line}_component_mapping`,
        subjectId: selection.component_id,
        objectId: selection.work_id,
        ru: `В каноническом корпусе работа ${selection.work_id} размечена модулем ${component.module_id} и отношением ${selection.relation_type}. Это подтверждает библиографическое отображение, но не текущее состояние реализации.`,
        en: `Canonical work ${selection.work_id} is tagged with module ${component.module_id} and relation ${selection.relation_type}. This supports a bibliographic mapping, not the implementation's current state.`,
        source,
        locator: `Canonical work ${selection.work_id}; relation ${selection.relation_type}; version label ${selection.source_version_label}`,
        snapshotDate,
      }),
    );
  }

  const components = config.components.map((component) => {
    const selections = selectionsByComponent.get(component.component_id);
    return {
      ...metadata(snapshotDate),
      component_id: component.component_id,
      labels: localized(component.label_ru, component.label_en),
      definitions: localized(component.definition_ru, component.definition_en),
      aliases: [component.module_id],
      lifecycle_status: "active",
      predecessor_component_ids: [],
      successor_component_ids: [],
      replacement_component_ids: [],
      evidence_summary_ids: [componentEvidenceIds.get(component.component_id)],
      source_ids: unique(selections.map((row) => row.source_id)),
    };
  });

  const componentIds = components.map((row) => row.component_id);
  const definitionEvidenceIds = components.map(
    (row) => row.evidence_summary_ids[0],
  );
  const allSourceIds = unique(config.selections.map((row) => row.source_id));
  const viewDefinitions = [
    ["CVOVERVIEW", "overview", "new_reader", "Обзорная карта", "Overview map"],
    [
      "CVSCIENTIFIC",
      "scientific",
      "researcher",
      "Научное представление",
      "Scientific view",
    ],
    [
      "CVSOFTWARE",
      "software",
      "developer",
      "Программное представление",
      "Software view",
    ],
    ["CVDATA", "data", "researcher", "Представление данных", "Data view"],
    [
      "CVVALIDATION",
      "validation",
      "expert",
      "Представление валидации",
      "Validation view",
    ],
  ];
  const componentViews = viewDefinitions.map(
    ([id, purpose, audience, ru, en]) => ({
      ...metadata(snapshotDate),
      component_view_id: id,
      view_version: "1.0.0",
      labels: localized(ru, en),
      descriptions: localized(
        "Плоское представление пяти компонентов, выбранных по сквозному доказательному покрытию.",
        "A flat view of five components selected by cross-line evidence coverage.",
      ),
      purpose,
      audience,
      component_ids: componentIds,
      root_component_ids: componentIds,
      edges: [],
      evidence_summary_ids: definitionEvidenceIds,
      source_ids: allSourceIds,
      derivation_method: "frozen_allowlist_selection",
      derivation_version: config.selection_algorithm,
      limitations: localized(
        "Плоская навигационная карта не задаёт единственную истинную иерархию и не выражает причинность между компонентами.",
        "The flat navigation map is not a single true hierarchy and does not express causality between components.",
      ),
    }),
  );

  const componentMappings = config.selections.map((selection) => ({
    ...metadata(snapshotDate),
    component_mapping_id: stableId(
      "CM",
      `mapping:${selection.component_id}:${selection.line}:${selection.work_id}`,
    ),
    component_id: selection.component_id,
    line: selection.line,
    target_kind: "external_record",
    target_id: selection.work_id,
    version_applicability: exactVersion(selection.version_token),
    mapping_status: "source_asserted",
    confidence: null,
    evidence_summary_ids: [
      selectionEvidenceIds.get(`${selection.component_id}:${selection.line}`),
    ],
    source_ids: [selection.source_id],
    derivation_method: "frozen_allowlist_mapping",
    derivation_version: config.selection_algorithm,
  }));

  const componentStateEvents = config.selections.map((selection) => {
    const work = worksById.get(selection.work_id);
    return {
      ...metadata(snapshotDate),
      component_state_event_id: stableId(
        "CSE",
        `state:${selection.component_id}:${selection.line}:${selection.work_id}`,
      ),
      component_id: selection.component_id,
      line: selection.line,
      state_kind: "documentation_status",
      state_value: stateValueByLine[selection.line],
      event_date: `${work.publication_year}-01-01`,
      observed_at: snapshotDate,
      date_precision: "year",
      version_applicability: exactVersion(selection.version_token),
      evidence_class: evidenceClassByLine[selection.line],
      evidence_hierarchy_version: "1.0.0",
      assertion_status: "source_asserted",
      conflict_event_ids: [],
      evidence_summary_ids: [
        selectionEvidenceIds.get(`${selection.component_id}:${selection.line}`),
      ],
      source_ids: [selection.source_id],
      derivation_method: "bibliographic_state_event",
      derivation_version: "1.0.0",
      limitations: localized(
        "Событие подтверждает только опубликованное описание. Оно не доказывает текущую доступность ПО или данных, качество реализации либо независимую полевую валидность.",
        "The event confirms published documentation only. It does not establish current software or data availability, implementation quality, or independent field validity.",
      ),
    };
  });

  const roleGroups = new Map();
  for (const selection of config.selections) {
    const work = worksById.get(selection.work_id);
    for (const personId of work.person_ids) {
      const key = `${personId}:${selection.component_id}:${selection.work_id}`;
      const group = roleGroups.get(key) ?? {
        personId,
        componentId: selection.component_id,
        work,
        selection,
        evidenceIds: [],
        sourceIds: [],
      };
      group.evidenceIds.push(
        selectionEvidenceIds.get(`${selection.component_id}:${selection.line}`),
      );
      group.sourceIds.push(selection.source_id);
      roleGroups.set(key, group);
    }
  }

  const roleEvidence = [];
  const personRoleAssertions = [...roleGroups.values()].map((group) => {
    const sourceId = unique(group.sourceIds)[0];
    const evidenceId = stableId(
      "E",
      `role:${group.personId}:${group.componentId}:${group.work.work_id}`,
    );
    roleEvidence.push(
      evidenceRecord({
        id: evidenceId,
        claimType: "bibliographic_authorship",
        subjectId: group.personId,
        objectId: group.componentId,
        ru: `Персона указана автором работы ${group.work.work_id}. Запись не приписывает ей руководство или индивидуальную ответственность за компонент.`,
        en: `The person is listed as an author of work ${group.work.work_id}. The record does not infer leadership or individual responsibility for the component.`,
        source: sourcesById.get(sourceId),
        locator: `Authorship metadata for ${group.work.work_id}`,
        snapshotDate,
      }),
    );
    return {
      ...metadata(snapshotDate),
      person_role_assertion_id: stableId(
        "PRA",
        `role:${group.personId}:${group.componentId}:${group.work.work_id}`,
      ),
      person_id: group.personId,
      role_type: "bibliographic_authorship",
      component_ids: [group.componentId],
      work_ids: [group.work.work_id],
      period: {
        from: group.work.publication_year,
        to: group.work.publication_year,
      },
      version_applicability: exactVersion(group.selection.version_token),
      assertion_status: "source_asserted",
      evidence_summary_ids: [evidenceId],
      source_ids: [sourceId],
      limitations: localized(
        "Подтверждается только библиографическое авторство; вклад, руководство и качество не выводятся из порядка авторов.",
        "Only bibliographic authorship is asserted; contribution, leadership and quality are not inferred from author order.",
      ),
    };
  });

  const selectionsByWork = new Map();
  for (const selection of config.selections) {
    const rows = selectionsByWork.get(selection.work_id) ?? [];
    rows.push(selection);
    selectionsByWork.set(selection.work_id, rows);
  }
  const stageEvidence = [];
  const historicalStages = [...selectionsByWork.entries()].map(
    ([workId, selections]) => {
      const work = worksById.get(workId);
      const stageId = stableId("HS", `evidence-event:${workId}`);
      const lines = unique(selections.map((row) => row.line));
      const sourceIds = unique(selections.map((row) => row.source_id));
      const evidenceId = stableId("E", `stage:${workId}`);
      stageEvidence.push(
        evidenceRecord({
          id: evidenceId,
          claimType: "historical_evidence_event",
          subjectId: stageId,
          objectId: workId,
          ru: `Работа ${workId} фиксирует датированное доказательное событие для выбранных компонентов и линий; событие не объявляется самостоятельной научной школой или эпохой.`,
          en: `Work ${workId} provides a dated evidence event for the selected components and lines; the event is not presented as a scientific school or broad era.`,
          source: sourcesById.get(sourceIds[0]),
          locator: `Publication year and canonical relations for ${workId}`,
          snapshotDate,
        }),
      );
      return {
        ...metadata(snapshotDate),
        historical_stage_id: stageId,
        period: { from: work.publication_year, to: work.publication_year },
        labels: localized(
          `Доказательное событие ${workId}`,
          `Evidence event ${workId}`,
        ),
        descriptions: localized(
          `Публикационное событие: «${work.title_original}». Оригинальное заглавие сохранено без изменения.`,
          `Publication event: “${work.title_original}”. The original title is preserved unchanged.`,
        ),
        working_hypothesis: false,
        validation_status: "evidence_supported",
        event_type:
          lines.length === 1 ? eventTypeByLine[lines[0]] : "multi_line_change",
        affected_lines: lines,
        component_ids: unique(selections.map((row) => row.component_id)),
        version_applicability: exactVersion(selections[0].version_token),
        evidence_class: evidenceClassByLine[lines[0]],
        evidence_hierarchy_version: "1.0.0",
        group_ids: [],
        group_version_ids: [],
        person_ids: work.person_ids,
        work_ids: [workId],
        topic_ids: unique(
          selections.map(
            (row) =>
              `T_${componentsById
                .get(row.component_id)
                .module_id.toLocaleUpperCase("en")}`,
          ),
        ),
        predecessor_stage_ids: [],
        successor_stage_ids: [],
        conflict_state_event_ids: [],
        evidence_summary_ids: [evidenceId],
        derivation_method: "publication_evidence_event",
        derivation_version: "1.0.0",
        limitations: localized(
          "Это датированное публикационное свидетельство, а не утверждение о непрерывной стадии развития между датами.",
          "This is a dated publication record, not a claim of a continuous development stage between dates.",
        ),
        source_ids: sourceIds,
      };
    },
  );

  const gapCandidates = config.components.map((component) => {
    const selections = selectionsByComponent.get(component.component_id);
    return {
      ...metadata(snapshotDate),
      gap_candidate_id: stableId("GAP", `high-tier:${component.component_id}`),
      gap_type: "coverage_gap_candidate",
      component_ids: [component.component_id],
      affected_lines: ["software", "data", "validation"],
      observations: [
        { observation_type: "selected_high_tier_manifest_count", value: 0 },
        {
          observation_type: "selection_scope",
          value: "five_component_preview",
        },
      ],
      rule_id: "v3_high_tier_evidence_coverage",
      rule_version: "1.0.0",
      input_release_id: config.release_id,
      input_sha256: configSha256,
      lifecycle_status: "active",
      created_at: "2026-08-08",
      status_changed_at: null,
      archive_reason: null,
      replacement_gap_ids: [],
      evidence_summary_ids: selections.map((row) =>
        selectionEvidenceIds.get(`${row.component_id}:${row.line}`),
      ),
      source_ids: unique(selections.map((row) => row.source_id)),
      limitations: localized(
        "Кандидат указывает только на отсутствие высокоуровневых release/data/independent-validation manifests в выбранном v3-срезе. Он не доказывает отсутствие исследований во всём корпусе.",
        "The candidate records only the absence of high-tier release, data and independent-validation manifests in the selected v3 slice. It does not establish absence of research in the full corpus.",
      ),
    };
  });

  const portalConfig = [
    {
      ...metadata(snapshotDate),
      portal_config_id: "PCV3ALLOWLIST",
      default_component_view_id: "CVOVERVIEW",
      allowed_issue_repositories: ["AgroDT/agrotool-knowledge-portal"],
      evidence_hierarchy_version: "1.0.0",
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
      source_ids: allSourceIds,
    },
  ];

  return {
    components,
    component_views: componentViews,
    component_mappings: componentMappings,
    component_state_events: componentStateEvents,
    person_role_assertions: personRoleAssertions,
    gap_candidates: gapCandidates,
    issue_snapshots: [],
    portal_config: portalConfig,
    historical_stages: historicalStages,
    evidence_summaries: [
      ...bundle.evidence_summaries,
      ...evidence,
      ...roleEvidence,
      ...stageEvidence,
    ].sort((left, right) =>
      left.evidence_summary_id.localeCompare(right.evidence_summary_id),
    ),
  };
}

async function writeSchemas(output) {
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
}

async function artifactManifest(output, v3TableNames) {
  const artifacts = [];
  const paths = (await filesRecursively(output)).filter(
    (path) =>
      !path.endsWith(`${sep}release.json`) &&
      !path.endsWith(`${sep}checksums.sha256`),
  );
  for (const path of paths) {
    const bytes = await readFile(path);
    const artifactPath = relative(output, path).split(sep).join("/");
    const graphArtifact = artifactPath.startsWith("json/graphs/");
    const jsonName = artifactPath.match(
      /^json\/(?:graphs\/)?([^/]+)\.json$/u,
    )?.[1];
    const schemaVersion = graphArtifact
      ? "2"
      : jsonName
        ? v3TableNames.has(jsonName)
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
  return artifacts;
}

export async function writeChecksums(output) {
  const paths = (await filesRecursively(output)).filter(
    (path) => !path.endsWith(`${sep}checksums.sha256`),
  );
  const lines = [];
  for (const path of paths) {
    lines.push(
      `${sha256(await readFile(path))}  ${relative(output, path).split(sep).join("/")}`,
    );
  }
  await writeFile(join(output, "checksums.sha256"), `${lines.join("\n")}\n`);
}

export async function buildV3AllowlistPreview(outputDirectory, options = {}) {
  const configBytes = await readFile(inputPath);
  const sourceConfig = JSON.parse(configBytes);
  const config = {
    ...sourceConfig,
    release_id: options.releaseId ?? sourceConfig.release_id,
  };
  const isPrerelease = config.release_id.includes("-");
  const baseRoot = join(releaseRoot, config.base_public_release_id);
  const output = resolve(
    outputDirectory ?? join(releaseRoot, config.release_id),
  );
  assertSafeOutput(output, config.release_id);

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

  const bundle = {};
  for (const name of (await readdir(join(baseRoot, "json")))
    .filter((name) => name.endsWith(".json"))
    .sort()) {
    const table = basename(name, ".json");
    bundle[table] = JSON.parse(
      await readFile(join(baseRoot, "json", name), "utf8"),
    );
  }
  const v3Tables = buildV3Tables(config, bundle, sha256(configBytes));
  Object.assign(bundle, v3Tables);

  for (const name of Object.keys(bundle).sort()) {
    const rows = [...bundle[name]].sort((left, right) =>
      String(left[v3IdFieldByTable[name]]).localeCompare(
        String(right[v3IdFieldByTable[name]]),
      ),
    );
    bundle[name] = rows;
    await writeFile(join(output, "json", `${name}.json`), stableJson(rows));
    await writeFile(
      join(output, "csv", `${name}.csv`),
      rows.length === 0
        ? `${v3IdFieldByTable[name]}\n`
        : renderCsv(rows, v3IdFieldByTable[name]),
    );
  }

  const graphs = {};
  for (const name of (await readdir(join(baseRoot, "json", "graphs")))
    .filter((name) => name.endsWith(".json"))
    .sort()) {
    const graph = JSON.parse(
      await readFile(join(baseRoot, "json", "graphs", name), "utf8"),
    );
    graphs[basename(name, ".json")] = graph;
  }
  for (const [name, graph] of Object.entries(graphs)) {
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
      renderStaticSvg(graph, config.release_id, { synthetic: false }),
    );
    await writeFile(
      join(output, "static", `${name}.png`),
      renderStaticPng(graph, config.release_id),
    );
  }

  await writeSchemas(output);
  await writeFile(
    join(output, "CHANGELOG.md"),
    `# Release ${config.release_id}\n\n- ${isPrerelease ? "Preview" : "Stable"} allowlist package for the v3 map-and-evidence contract.\n- Uses immutable public release ${config.base_public_release_id} for the already approved bibliographic and graph tables.\n- Adds five project-authored component views derived from source commit ${config.source_private_commit}.\n- Excludes raw bodies, local artifacts, unresolved identities and non-public URLs.\n- ${isPrerelease ? "Does not update the production pointer." : "Uses the two-commit stable release protocol; consult public/data/current.json for activation status."}\n`,
  );

  const v3TableNames = new Set([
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
  const baseManifest = JSON.parse(
    await readFile(join(baseRoot, "release.json"), "utf8"),
  );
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
            : name === "public_data" || v3TableNames.has(name)
              ? "3.0.0"
              : "1.0.0",
      ]),
  );
  const artifacts = await artifactManifest(output, v3TableNames);
  const release = {
    release_id: config.release_id,
    snapshot_date: config.snapshot_date,
    source_private_commit: config.source_private_commit,
    public_commit: null,
    schema_versions: schemaVersions,
    algorithm_versions: {
      ...baseManifest.algorithm_versions,
      component_selection: config.selection_algorithm,
      component_state_resolution: "bibliographic-state-1.0.0",
      gap_detection: "v3-high-tier-evidence-coverage-1.0.0",
      v3_allowlist_builder: "1.0.0",
    },
    locales: ["ru", "en", "es", "zh-Hans"],
    counts,
    filters: {
      ...baseManifest.filters,
      base_public_release_id: config.base_public_release_id,
      default_component_view_id: "CVOVERVIEW",
      source_allowlist_input_sha256: sha256(configBytes),
      source_selection_commit: config.source_private_commit,
    },
    translation_completeness: {
      ...baseManifest.translation_completeness,
      es: 0,
      "zh-Hans": 0,
    },
    license_summary: licenseSummary,
    artifacts,
    warnings: [
      isPrerelease
        ? "Preview release; public/data/current.json is intentionally unchanged."
        : "Stable v3 payload built from the frozen allowlist selection through the two-commit release protocol.",
      "The five components are project-authored corpus views, not a universal AgroTool ontology.",
      "Software, data and validation events report publication evidence only and do not assert current availability or independent field validity.",
      "Gap records are bounded candidates for the five-component slice, not claims of universal research absence.",
      isPrerelease
        ? "No GitHub Issue snapshot is included in this preview."
        : "No GitHub Issue snapshot is included because the repository had no open Issues at the release audit date.",
      "Spanish and Chinese component translations are not yet approved and use portal fallback behavior.",
      ...(!isPrerelease
        ? [
            "The owner authorized production publication on 2026-08-08 without a separately recorded five-minute flow review; broad-audience usability remains unvalidated.",
          ]
        : []),
    ],
  };
  await writeFile(join(output, "release.json"), stableJson(release));
  await writeChecksums(output);
  return output;
}

export const v3AllowlistPreviewDirectory = join(
  releaseRoot,
  "3.0.0-rc.1+20260808",
);

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const target = process.argv[2] ? resolve(process.argv[2]) : undefined;
  const output = await buildV3AllowlistPreview(target);
  console.log(`V3_ALLOWLIST_PREVIEW_OK ${output}`);
}
