import {
  mkdir,
  readFile,
  readdir,
  rm,
  stat,
  writeFile,
  copyFile,
} from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateSync } from "node:zlib";

import { sha256, stableJson } from "./lib/stable-json.mjs";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const syntheticReleaseDirectory = join(
  repositoryRoot,
  "tests",
  "fixtures",
  "public-release",
  "0.0.0-synthetic+20260803",
);

const schemaRoot = join(repositoryRoot, "schemas");
const snapshotDate = "2026-08-03";
const syntheticCommit = "0000000000000000000000000000000000000000";
const syntheticReleaseId = "0.0.0-synthetic+20260803";
const communitySeeds = [11, 23, 37, 53, 71, 89, 107, 131, 151, 181];
const communityResolutions = [0.5, 0.75, 1, 1.25, 1.5];

const syntheticRunId = (algorithm, resolution, seed) =>
  `CRSYN_${algorithm === "louvain" ? "L" : "D"}_${String(
    Math.round(resolution * 100),
  ).padStart(3, "0")}_${String(seed).padStart(3, "0")}`;

const localized = (ru, en, es = en, zhHans = en) => ({
  ru: { text: ru, status: "source" },
  en: { text: en, status: "approved" },
  es: { text: es, status: "approved" },
  "zh-Hans": { text: zhHans, status: "approved" },
});

const metadata = (licenseClass = "project_cc_by_4_0") => ({
  record_version: "1.0.0",
  public_status: "active",
  provenance_class: "project_authored",
  license_class: licenseClass,
  last_verified_at: snapshotDate,
});

export function syntheticData() {
  const communityRunIds = ["louvain", "leiden"].flatMap((algorithm) =>
    communityResolutions.flatMap((resolution) =>
      communitySeeds.map((seed) => syntheticRunId(algorithm, resolution, seed)),
    ),
  );
  const sources = [
    {
      ...metadata("link_only"),
      source_id: "STEST001",
      title: "Synthetic primary source",
      url: "https://example.org/synthetic-primary",
      source_type: "institutional_repository",
      source_class: "institutional",
      authority_level: "primary",
      accessed_at: snapshotDate,
    },
    {
      ...metadata("third_party_metadata_source_terms"),
      source_id: "STEST002",
      title: "Synthetic bibliographic record",
      url: "https://example.org/synthetic-metadata",
      source_type: "doi_registry_metadata",
      source_class: "bibliographic_registry",
      authority_level: "authoritative_metadata",
      accessed_at: snapshotDate,
    },
  ];

  const topics = [
    {
      ...metadata(),
      topic_id: "TTEST001",
      parent_topic_id: null,
      labels: localized(
        "Процессы растений",
        "Plant processes",
        "Procesos vegetales",
        "植物过程",
      ),
      aliases: ["plant process"],
      definition: localized(
        "Синтетическая корневая тема.",
        "Synthetic root topic.",
        "Tema raíz sintético.",
        "合成根主题。",
      ),
      component_ids: ["plant_process"],
      taxonomy_version: "1.0.0",
      status: "curated",
      source_ids: ["STEST001"],
    },
    {
      ...metadata(),
      topic_id: "TTEST002",
      parent_topic_id: "TTEST001",
      labels: localized(
        "Водный режим",
        "Water regime",
        "Régimen hídrico",
        "水分状况",
      ),
      aliases: ["soil water"],
      definition: localized(
        "Синтетическая тема водного режима.",
        "Synthetic water-regime topic.",
        "Tema sintético de régimen hídrico.",
        "合成水分状况主题。",
      ),
      component_ids: ["soil_water"],
      taxonomy_version: "1.0.0",
      status: "curated",
      source_ids: ["STEST001"],
    },
  ];

  const organizations = [
    {
      ...metadata(),
      organization_id: "OTEST001",
      names: localized("Синтетический институт", "Synthetic institute"),
      aliases: [],
      organization_type: "research_institute",
      country: "XX",
      location: null,
      predecessor_ids: [],
      successor_ids: [],
      status: "verified",
      period: { from: 2000, to: null },
      source_ids: ["STEST001"],
    },
  ];

  const persons = [
    {
      ...metadata("third_party_metadata_source_terms"),
      person_id: "PTEST001",
      display_name: "Researcher Alpha",
      aliases: ["A. Researcher"],
      identity_status: "verified",
      roles: ["researcher"],
      orcid: null,
      openalex_id: null,
      work_ids: ["WTEST001", "WTEST002"],
      group_ids: ["GTEST001", "GTEST002"],
      topic_ids: ["TTEST002"],
      organization_ids: ["OTEST001"],
      source_ids: ["STEST001", "STEST002"],
    },
    {
      ...metadata("third_party_metadata_source_terms"),
      person_id: "PTEST002",
      display_name: "Researcher Beta",
      aliases: [],
      identity_status: "verified",
      roles: ["researcher"],
      orcid: null,
      openalex_id: null,
      work_ids: ["WTEST001", "WTEST002"],
      group_ids: ["GTEST001"],
      topic_ids: ["TTEST002"],
      organization_ids: ["OTEST001"],
      source_ids: ["STEST001"],
    },
    {
      ...metadata("third_party_metadata_source_terms"),
      person_id: "PTEST003",
      display_name: "Researcher Gamma",
      aliases: [],
      identity_status: "provisional",
      roles: [],
      orcid: null,
      openalex_id: null,
      work_ids: ["WTEST001"],
      group_ids: ["GTEST001"],
      topic_ids: ["TTEST002"],
      organization_ids: [],
      source_ids: ["STEST002"],
      warning: "Synthetic provisional identity; excluded from default views.",
    },
  ];

  const works = [
    {
      ...metadata("third_party_metadata_source_terms"),
      work_id: "WTEST001",
      title_original: "Synthetic study of a crop water process",
      title_translated_ru:
        "Синтетическое исследование водного процесса культуры",
      publication_year: 2005,
      work_type: "journal_article",
      languages: ["en"],
      person_ids: ["PTEST001", "PTEST002", "PTEST003"],
      venue: "Synthetic Journal",
      volume: "1",
      issue: "1",
      pages: "1-10",
      doi: "10.5555/synthetic.1",
      isbn: null,
      urls: ["https://example.org/synthetic-work-1"],
      relation_layer: "A_CORE",
      relation_types: ["model_component"],
      relation_confidence: "3_explicit",
      topic_ids: ["TTEST002"],
      crops: ["synthetic_crop"],
      locations: ["synthetic_site"],
      screening_status: "included",
      relevance_status: "included",
      body_status: "remote_fulltext_verified",
      doi_status: "confirmed",
      access_status: "accessible",
      verification_status: "body_verified",
      source_ids: ["STEST001", "STEST002"],
    },
    {
      ...metadata("third_party_metadata_source_terms"),
      work_id: "WTEST002",
      title_original: "Synthetic continuation of a soil-water component",
      title_translated_ru: null,
      publication_year: 2010,
      work_type: "conference_paper",
      languages: ["en"],
      person_ids: ["PTEST001", "PTEST002"],
      venue: "Synthetic Conference",
      volume: null,
      issue: null,
      pages: "11-14",
      doi: null,
      isbn: null,
      urls: ["https://example.org/synthetic-work-2"],
      relation_layer: "B_COMPONENT",
      relation_types: ["component_continuation"],
      relation_confidence: "2_strong",
      topic_ids: ["TTEST002"],
      crops: [],
      locations: [],
      screening_status: "included",
      relevance_status: "included",
      body_status: "metadata_or_citation_only",
      doi_status: "search_boundary",
      access_status: "metadata_only",
      verification_status: "metadata_verified",
      source_ids: ["STEST002"],
    },
  ];

  const evidenceSummaries = [
    {
      ...metadata(),
      evidence_summary_id: "ETEST001",
      claim_type: "supervised_by",
      subject_id: "PTEST002",
      object_id: "PTEST001",
      summary: localized(
        "Синтетический источник явно называет направленную роль.",
        "The synthetic source explicitly names the directed role.",
      ),
      source_id: "STEST001",
      public_url: "https://example.org/synthetic-primary",
      locator: "section 1",
      confidence: "high",
      checked_at: snapshotDate,
      short_quote: null,
      quote_license_class: "none",
      redaction_note: null,
    },
    {
      ...metadata(),
      evidence_summary_id: "ETEST002",
      claim_type: "group_topic",
      subject_id: "GVTEST001",
      object_id: "TTEST002",
      summary: localized(
        "Две синтетические работы поддерживают общую тему.",
        "Two synthetic works support the shared topic.",
      ),
      source_id: "STEST002",
      public_url: "https://example.org/synthetic-metadata",
      locator: "records 1-2",
      confidence: "medium",
      checked_at: snapshotDate,
      short_quote: null,
      quote_license_class: "none",
      redaction_note: "No source body is included.",
    },
    {
      ...metadata(),
      evidence_summary_id: "ETEST003",
      claim_type: "historical_stage",
      subject_id: "HSTEST001",
      object_id: "GVTEST001",
      summary: localized(
        "Синтетические источники поддерживают границы и тему этапа.",
        "Synthetic sources support the stage boundaries and theme.",
      ),
      source_id: "STEST001",
      public_url: "https://example.org/synthetic-primary",
      locator: "section 2",
      confidence: "medium",
      checked_at: snapshotDate,
      short_quote: null,
      quote_license_class: "none",
      redaction_note: null,
    },
    {
      ...metadata(),
      evidence_summary_id: "ETEST004",
      claim_type: "same_project_as",
      subject_id: "PTEST001",
      object_id: "PTEST002",
      summary: localized(
        "Синтетическая запись проекта явно связывает двух исследователей.",
        "A synthetic project record explicitly links the two researchers.",
      ),
      source_id: "STEST002",
      public_url: "https://example.org/synthetic-metadata",
      locator: "project record 1",
      confidence: "high",
      checked_at: snapshotDate,
      short_quote: null,
      quote_license_class: "none",
      redaction_note: "No source body is included.",
    },
  ];

  const groups = [
    {
      ...metadata(),
      group_id: "GTEST001",
      group_type: "component_development_group",
      status: "evidence_supported",
      predecessor_ids: [],
      successor_ids: [],
      version_ids: ["GVTEST001"],
      source_ids: ["STEST001", "STEST002"],
    },
    {
      ...metadata(),
      group_id: "GTEST002",
      group_type: "algorithmic_collaboration_community",
      status: "algorithmic_candidate",
      predecessor_ids: [],
      successor_ids: [],
      version_ids: ["GVTEST002"],
      source_ids: ["STEST002"],
    },
  ];

  const groupVersions = [
    {
      ...metadata(),
      group_version_id: "GVTEST001",
      group_id: "GTEST001",
      period: { from: 2005, to: 2010 },
      labels: localized(
        "Моделирование водного режима",
        "Water-regime modelling",
      ),
      working_hypothesis: true,
      name_validation: "passed",
      dominant_topic_ids: ["TTEST002"],
      component_ids: ["soil_water"],
      membership_ids: ["MTEST001", "MTEST002", "MTEST003"],
      evidence_summary_ids: ["ETEST002"],
      algorithm_run_ids: communityRunIds,
      limitations: localized(
        "Это синтетическая рабочая гипотеза.",
        "This is a synthetic working hypothesis.",
      ),
      change_explanation: localized(
        "Первая синтетическая версия.",
        "Initial synthetic version.",
      ),
      source_ids: ["STEST001", "STEST002"],
    },
    {
      ...metadata(),
      group_version_id: "GVTEST002",
      group_id: "GTEST002",
      period: { from: 2005, to: 2010 },
      labels: localized(
        "Алгоритмическое сообщество сотрудничества",
        "Algorithmic collaboration community",
      ),
      working_hypothesis: true,
      name_validation: "passed",
      dominant_topic_ids: ["TTEST002"],
      component_ids: ["soil_water"],
      membership_ids: ["MTEST004"],
      evidence_summary_ids: [],
      algorithm_run_ids: communityRunIds,
      limitations: localized(
        "Только алгоритмический сигнал.",
        "Algorithmic signal only.",
      ),
      change_explanation: localized(
        "Первая синтетическая версия.",
        "Initial synthetic version.",
      ),
      source_ids: ["STEST002"],
    },
  ];

  const historicalStages = [
    {
      ...metadata(),
      historical_stage_id: "HSTEST001",
      period: { from: 2005, to: 2010 },
      labels: localized(
        "Этап моделирования водного режима",
        "Water-regime modelling stage",
      ),
      descriptions: localized(
        "Синтетический этап связывает группу, исследователей, работы и тему.",
        "A synthetic stage connecting a group, researchers, works and a topic.",
      ),
      working_hypothesis: true,
      validation_status: "working_hypothesis",
      group_ids: ["GTEST001"],
      group_version_ids: ["GVTEST001"],
      person_ids: ["PTEST001", "PTEST002"],
      work_ids: ["WTEST001", "WTEST002"],
      topic_ids: ["TTEST002"],
      predecessor_stage_ids: [],
      successor_stage_ids: [],
      evidence_summary_ids: ["ETEST003"],
      derivation_method: "curated_change_point_review",
      derivation_version: "2.0.0-synthetic",
      limitations: localized(
        "Рабочая гипотеза только для проверки публичного контракта.",
        "Working hypothesis used only to validate the public contract.",
      ),
      source_ids: ["STEST001", "STEST002"],
    },
  ];

  const membershipBase = {
    period: { from: 2005, to: 2010 },
    roles: [],
    algorithm_version: "synthetic-consensus-1.0.0",
    limitations: localized("Синтетическая запись.", "Synthetic record."),
    source_ids: ["STEST001", "STEST002"],
  };
  const memberships = [
    {
      ...metadata(),
      ...membershipBase,
      membership_id: "MTEST001",
      person_id: "PTEST001",
      group_version_id: "GVTEST001",
      membership_status: "confirmed",
      supporting_layer_ids: ["LCOAUTHOR", "LTOPIC"],
      evidence_summary_ids: ["ETEST002"],
      algorithmic_score: 0.92,
    },
    {
      ...metadata(),
      ...membershipBase,
      membership_id: "MTEST002",
      person_id: "PTEST002",
      group_version_id: "GVTEST001",
      membership_status: "confirmed",
      supporting_layer_ids: ["LCOAUTHOR", "LTOPIC"],
      evidence_summary_ids: ["ETEST001", "ETEST002"],
      algorithmic_score: 0.88,
    },
    {
      ...metadata(),
      ...membershipBase,
      membership_id: "MTEST003",
      person_id: "PTEST003",
      group_version_id: "GVTEST001",
      membership_status: "algorithmic",
      supporting_layer_ids: ["LCOAUTHOR"],
      evidence_summary_ids: [],
      algorithmic_score: 0.63,
    },
    {
      ...metadata(),
      ...membershipBase,
      membership_id: "MTEST004",
      person_id: "PTEST001",
      group_version_id: "GVTEST002",
      membership_status: "algorithmic",
      supporting_layer_ids: ["LCOAUTHOR"],
      evidence_summary_ids: [],
      algorithmic_score: 0.61,
    },
  ];

  const personRelations = [
    {
      ...metadata("third_party_metadata_source_terms"),
      relation_id: "RTEST001",
      source_person_id: "PTEST001",
      target_person_id: "PTEST002",
      relation_type: "coauthored_with",
      directed: false,
      period: { from: 2005, to: 2010 },
      work_ids: ["WTEST001", "WTEST002"],
      topic_ids: ["TTEST002"],
      organization_ids: ["OTEST001"],
      evidence_summary_ids: [],
      confidence: "high",
      status: "confirmed",
      derivation_method: "fractional_coauthorship",
      derivation_version: "1.0.0",
      joint_work_count: 2,
      fractional_weight: 1.333333333333,
      layer_distribution: {
        A_CORE: 1,
        B_COMPONENT: 1,
        C_ECOSYSTEM: 0,
        D_CONTEXT: 0,
      },
      source_ids: ["STEST001", "STEST002"],
    },
    {
      ...metadata(),
      relation_id: "RTEST002",
      source_person_id: "PTEST002",
      target_person_id: "PTEST001",
      relation_type: "supervised_by",
      directed: true,
      period: { from: 2005, to: 2010 },
      work_ids: [],
      topic_ids: ["TTEST002"],
      organization_ids: ["OTEST001"],
      evidence_summary_ids: ["ETEST001"],
      confidence: "high",
      status: "confirmed",
      derivation_method: "explicit_public_evidence",
      derivation_version: "1.0.0",
      source_ids: ["STEST001"],
    },
    {
      ...metadata(),
      relation_id: "RTEST003",
      source_person_id: "PTEST001",
      target_person_id: "PTEST002",
      relation_type: "same_project_as",
      directed: false,
      period: { from: 2008, to: 2010 },
      work_ids: ["WTEST002"],
      topic_ids: ["TTEST002"],
      organization_ids: ["OTEST001"],
      evidence_summary_ids: ["ETEST004"],
      confidence: "high",
      status: "confirmed",
      derivation_method: "explicit_project_record",
      derivation_version: "1.0.0",
      source_ids: ["STEST002"],
    },
  ];

  const routes = [
    {
      ...metadata(),
      route_id: "RTTEST001",
      route_version: "1.0.0",
      labels: localized("Синтетический маршрут", "Synthetic route"),
      descriptions: localized(
        "Проверяет связи fixture.",
        "Exercises fixture relations.",
      ),
      steps: [
        {
          step_id: "STEPTEST001",
          order: 1,
          entity_ids: ["WTEST001", "TTEST002", "GVTEST001", "HSTEST001"],
          explanation: localized(
            "От работы к теме и группе.",
            "From a work to a topic and group.",
          ),
          evidence_summary_ids: ["ETEST002"],
        },
      ],
      source_ids: ["STEST001", "STEST002"],
    },
  ];

  const metrics = [
    {
      ...metadata(),
      metric_id: "KTEST001",
      entity_id: "PTEST001",
      metric_type: "publication_count",
      value: 2,
      graph_projection_id: "GPTEST001",
      definition: localized(
        "Число включённых работ.",
        "Number of included works.",
      ),
      filters: {
        layers: ["A_CORE", "B_COMPONENT"],
        identity_statuses: ["verified"],
      },
      source_ids: ["STEST001", "STEST002"],
    },
  ];

  const bundle = {
    works,
    persons,
    sources,
    organizations,
    topics,
    groups,
    group_versions: groupVersions,
    historical_stages: historicalStages,
    memberships,
    person_relations: personRelations,
    evidence_summaries: evidenceSummaries,
    routes,
    metrics,
  };

  const graphInputSha256 = sha256(
    stableJson({
      works,
      persons,
      personRelations,
      groupVersions,
      historicalStages,
    }),
  );
  const communityRuns = ["louvain", "leiden"].flatMap((algorithm) =>
    communityResolutions.flatMap((resolution) =>
      communitySeeds.map((seed) => ({
        run_id: syntheticRunId(algorithm, resolution, seed),
        algorithm,
        implementation: algorithm === "louvain" ? "networkx" : "igraph",
        package_version: algorithm === "louvain" ? "3.6.1" : "1.0.0",
        seed,
        resolution,
        modularity: 0,
        assignments: [
          { person_id: "PTEST001", community_id: "CTEST001" },
          { person_id: "PTEST002", community_id: "CTEST001" },
        ],
        input_sha256: graphInputSha256,
      })),
    ),
  );
  const graph = {
    graph_projection_id: "GPTEST001",
    mode: "person_person",
    layers: ["A_CORE", "B_COMPONENT"],
    identity_statuses: ["verified"],
    period: { from: 2005, to: 2010 },
    named_stage_ids: ["HSTEST001"],
    filters: { include_peripheral: false },
    community_analysis: {
      analysis_version: "1.0.0",
      seeds: communitySeeds,
      resolutions: communityResolutions,
      core_threshold: 0.8,
      periphery_threshold: 0.6,
      runs: communityRuns,
      coassignment: [
        {
          source_person_id: "PTEST001",
          target_person_id: "PTEST002",
          coassignment_rate: 1,
          run_count: communityRuns.length,
        },
      ],
    },
    nodes: [
      {
        id: "PTEST001",
        entity_type: "person",
        label: "Researcher Alpha",
        position: { x: 0, y: 0 },
        group_version_ids: ["GVTEST001", "GVTEST002"],
        core_group_version_ids: ["GVTEST001"],
        peripheral_group_version_ids: ["GVTEST002"],
        historical_stage_ids: ["HSTEST001"],
      },
      {
        id: "PTEST002",
        entity_type: "person",
        label: "Researcher Beta",
        position: { x: 120, y: 0 },
        group_version_ids: ["GVTEST001"],
        core_group_version_ids: ["GVTEST001"],
        peripheral_group_version_ids: [],
        historical_stage_ids: ["HSTEST001"],
      },
      {
        id: "GTEST001",
        entity_type: "group",
        label: "Water-regime modelling",
        position: { x: 60, y: 85 },
        group_version_ids: ["GVTEST001"],
        historical_stage_ids: ["HSTEST001"],
      },
      {
        id: "GVTEST001",
        entity_type: "group_version",
        label: "Water-regime modelling (2005-2010)",
        position: { x: 120, y: 85 },
        group_version_ids: ["GVTEST001"],
        historical_stage_ids: ["HSTEST001"],
      },
      {
        id: "HSTEST001",
        entity_type: "historical_stage",
        label: "Water-regime modelling stage",
        position: { x: 180, y: 85 },
        group_version_ids: ["GVTEST001"],
        historical_stage_ids: ["HSTEST001"],
      },
    ],
    edges: [
      {
        id: "RTEST001",
        source: "PTEST001",
        target: "PTEST002",
        relation_type: "coauthored_with",
        directed: false,
        weight: 1.333333333333,
        period: { from: 2005, to: 2010 },
        work_ids: ["WTEST001", "WTEST002"],
        evidence_summary_ids: [],
        source_ids: ["STEST001", "STEST002"],
        confidence: "high",
        status: "confirmed",
        derivation_method: "fractional_coauthorship",
        derivation_version: "1.0.0",
      },
      {
        id: "RTEST002",
        source: "PTEST002",
        target: "PTEST001",
        relation_type: "supervised_by",
        directed: true,
        weight: 1,
        period: { from: 2005, to: 2010 },
        work_ids: [],
        evidence_summary_ids: ["ETEST001"],
        source_ids: ["STEST001"],
        confidence: "high",
        status: "confirmed",
        derivation_method: "explicit_public_evidence",
        derivation_version: "1.0.0",
      },
      {
        id: "RTEST003",
        source: "PTEST001",
        target: "PTEST002",
        relation_type: "same_project_as",
        directed: false,
        weight: 1,
        period: { from: 2008, to: 2010 },
        work_ids: ["WTEST002"],
        evidence_summary_ids: ["ETEST004"],
        source_ids: ["STEST002"],
        confidence: "high",
        status: "confirmed",
        derivation_method: "explicit_project_record",
        derivation_version: "1.0.0",
      },
      {
        id: "EGTEST001",
        source: "PTEST001",
        target: "GVTEST001",
        relation_type: "member_of_group_version",
        directed: true,
        weight: 1,
        period: { from: 2005, to: 2010 },
        work_ids: ["WTEST001", "WTEST002"],
        evidence_summary_ids: ["ETEST002"],
        source_ids: ["STEST001", "STEST002"],
        confidence: "high",
        status: "confirmed",
        derivation_method: "public_membership_projection",
        derivation_version: "2.0.0-synthetic",
      },
      {
        id: "EGTEST002",
        source: "GVTEST001",
        target: "GTEST001",
        relation_type: "version_of_group",
        directed: true,
        weight: 1,
        period: { from: 2005, to: 2010 },
        work_ids: [],
        evidence_summary_ids: ["ETEST002"],
        source_ids: ["STEST001", "STEST002"],
        confidence: "high",
        status: "confirmed",
        derivation_method: "public_group_version_projection",
        derivation_version: "2.0.0-synthetic",
      },
      {
        id: "EGTEST003",
        source: "GVTEST001",
        target: "HSTEST001",
        relation_type: "active_during_stage",
        directed: true,
        weight: 1,
        period: { from: 2005, to: 2010 },
        work_ids: ["WTEST001", "WTEST002"],
        evidence_summary_ids: ["ETEST003"],
        source_ids: ["STEST001", "STEST002"],
        confidence: "medium",
        status: "probable",
        derivation_method: "curated_change_point_review",
        derivation_version: "2.0.0-synthetic",
      },
    ],
    algorithm_version: "synthetic-layout-1.0.0",
    input_sha256: graphInputSha256,
  };

  return { bundle, graphs: { gptest001: graph } };
}

export const idFieldByTable = {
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
};

function csvCell(value) {
  const text =
    value === null || value === undefined
      ? ""
      : typeof value === "object"
        ? JSON.stringify(value)
        : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function renderCsv(rows, idField) {
  const keys = [...new Set(rows.flatMap((row) => Object.keys(row)))].sort();
  const ordered = [idField, ...keys.filter((key) => key !== idField)];
  return `${ordered.join(",")}\n${rows.map((row) => ordered.map((key) => csvCell(row[key])).join(",")).join("\n")}\n`;
}

function xmlEscape(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export function renderGraphMl(graph) {
  const nodes = graph.nodes
    .map(
      (node) =>
        `    <node id="${xmlEscape(node.id)}"><data key="label">${xmlEscape(node.label)}</data><data key="entity_type">${xmlEscape(node.entity_type)}</data></node>`,
    )
    .join("\n");
  const edges = graph.edges
    .map(
      (edge) =>
        `    <edge id="${xmlEscape(edge.id)}" source="${xmlEscape(edge.source)}" target="${xmlEscape(edge.target)}" directed="${edge.directed}"><data key="relation_type">${xmlEscape(edge.relation_type)}</data><data key="directed">${edge.directed}</data><data key="weight">${edge.weight ?? 1}</data><data key="period">${xmlEscape(JSON.stringify(edge.period))}</data><data key="work_ids">${xmlEscape(JSON.stringify(edge.work_ids))}</data><data key="evidence_summary_ids">${xmlEscape(JSON.stringify(edge.evidence_summary_ids))}</data><data key="source_ids">${xmlEscape(JSON.stringify(edge.source_ids))}</data><data key="confidence">${xmlEscape(edge.confidence)}</data><data key="status">${xmlEscape(edge.status)}</data><data key="derivation_method">${xmlEscape(edge.derivation_method)}</data><data key="derivation_version">${xmlEscape(edge.derivation_version)}</data></edge>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<graphml xmlns="http://graphml.graphdrawing.org/xmlns">\n  <key id="label" for="node" attr.name="label" attr.type="string"/>\n  <key id="entity_type" for="node" attr.name="entity_type" attr.type="string"/>\n  <key id="relation_type" for="edge" attr.name="relation_type" attr.type="string"/>\n  <key id="directed" for="edge" attr.name="directed" attr.type="boolean"/>\n  <key id="weight" for="edge" attr.name="weight" attr.type="double"/>\n  <key id="period" for="edge" attr.name="period" attr.type="string"/>\n  <key id="work_ids" for="edge" attr.name="work_ids" attr.type="string"/>\n  <key id="evidence_summary_ids" for="edge" attr.name="evidence_summary_ids" attr.type="string"/>\n  <key id="source_ids" for="edge" attr.name="source_ids" attr.type="string"/>\n  <key id="confidence" for="edge" attr.name="confidence" attr.type="string"/>\n  <key id="status" for="edge" attr.name="status" attr.type="string"/>\n  <key id="derivation_method" for="edge" attr.name="derivation_method" attr.type="string"/>\n  <key id="derivation_version" for="edge" attr.name="derivation_version" attr.type="string"/>\n  <graph id="${xmlEscape(graph.graph_projection_id)}" edgedefault="undirected">\n${nodes}\n${edges}\n  </graph>\n</graphml>\n`;
}

export function renderStaticSvg(graph, releaseId, options = {}) {
  const synthetic = options.synthetic ?? true;
  const nodesById = new Map(graph.nodes.map((node) => [node.id, node]));
  const edges = graph.edges
    .map((edge) => {
      const source = nodesById.get(edge.source);
      const target = nodesById.get(edge.target);
      if (!source || !target) return "";
      const marker = edge.directed ? ' marker-end="url(#directed-arrow)"' : "";
      return `  <line data-edge-id="${xmlEscape(edge.id)}" data-source-id="${xmlEscape(edge.source)}" data-target-id="${xmlEscape(edge.target)}" data-relation-type="${xmlEscape(edge.relation_type)}" data-directed="${edge.directed}" x1="${100 + source.position.x}" y1="${100 + source.position.y}" x2="${100 + target.position.x}" y2="${100 + target.position.y}" stroke="#67766d"${marker}/>`;
    })
    .join("\n");
  const nodes = graph.nodes
    .map(
      (node) =>
        `  <g data-node-id="${xmlEscape(node.id)}"><title>${xmlEscape(node.label)}</title><circle cx="${100 + node.position.x}" cy="${100 + node.position.y}" r="5" fill="#275c3e"/></g>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200" role="img" data-projection-id="${graph.graph_projection_id}" data-release-id="${releaseId}" data-node-count="${graph.nodes.length}" data-edge-count="${graph.edges.length}">\n  <title>${graph.graph_projection_id} static graph alternative</title>\n  <desc>Static graph with matching projection, filters, positions, directed relations and release identifier.</desc>\n  <metadata>{"include_peripheral":false,"synthetic":${synthetic}}</metadata>\n  <defs><marker id="directed-arrow" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="#67766d"/></marker></defs>\n${edges}\n${nodes}\n</svg>\n`;
}

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const kind = Buffer.from(type, "ascii");
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(Buffer.concat([kind, data])));
  return Buffer.concat([length, kind, data, checksum]);
}

export function renderStaticPng(graph, releaseId) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(2, 0);
  ihdr.writeUInt32BE(2, 4);
  ihdr.set([8, 6, 0, 0, 0], 8);
  const pixels = Buffer.from([
    0, 255, 254, 248, 255, 39, 92, 62, 255, 0, 85, 127, 178, 255, 209, 139, 36,
    255,
  ]);
  const text = (key, value) =>
    pngChunk("tEXt", Buffer.from(`${key}\0${value}`, "latin1"));
  return Buffer.concat([
    Buffer.from("89504e470d0a1a0a", "hex"),
    pngChunk("IHDR", ihdr),
    text("Projection", graph.graph_projection_id),
    text("Release", releaseId),
    text("NodeCount", String(graph.nodes.length)),
    text("EdgeCount", String(graph.edges.length)),
    text(
      "EdgeIds",
      graph.edges
        .map((edge) => edge.id)
        .sort()
        .join(","),
    ),
    text(
      "RelationTypes",
      [...new Set(graph.edges.map((edge) => edge.relation_type))]
        .sort()
        .join(","),
    ),
    text(
      "DirectedEdgeIds",
      graph.edges
        .filter((edge) => edge.directed)
        .map((edge) => edge.id)
        .sort()
        .join(","),
    ),
    pngChunk("IDAT", deflateSync(pixels, { level: 9 })),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

export async function filesRecursively(root) {
  const entries = [];
  for (const name of await readdir(root)) {
    const path = join(root, name);
    const info = await stat(path);
    if (info.isDirectory()) entries.push(...(await filesRecursively(path)));
    else entries.push(path);
  }
  return entries.sort();
}

export function mediaType(path) {
  if (path.endsWith(".json")) return "application/json";
  if (path.endsWith(".csv")) return "text/csv";
  if (path.endsWith(".graphml")) return "application/graphml+xml";
  if (path.endsWith(".svg")) return "image/svg+xml";
  if (path.endsWith(".png")) return "image/png";
  return "text/markdown";
}

export async function buildSyntheticRelease(
  outputDirectory = syntheticReleaseDirectory,
) {
  const output = resolve(outputDirectory);
  await rm(output, { recursive: true, force: true });
  await mkdir(join(output, "json", "graphs"), { recursive: true });
  await mkdir(join(output, "csv"), { recursive: true });
  await mkdir(join(output, "graphml"), { recursive: true });
  await mkdir(join(output, "static"), { recursive: true });
  await mkdir(join(output, "schemas"), { recursive: true });

  const { bundle, graphs } = syntheticData();
  for (const [name, rows] of Object.entries(bundle)) {
    await writeFile(
      join(output, "json", `${name}.json`),
      stableJson(rows),
      "utf8",
    );
    await writeFile(
      join(output, "csv", `${name}.csv`),
      renderCsv(rows, idFieldByTable[name]),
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
      renderStaticSvg(graph, syntheticReleaseId),
      "utf8",
    );
    await writeFile(
      join(output, "static", `${name}.png`),
      renderStaticPng(graph, syntheticReleaseId),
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
  for (const name of [
    "graphs.schema.json",
    "historical_stages.schema.json",
    "public-data.schema.json",
  ]) {
    await copyFile(join(schemaRoot, "v2", name), join(output, "schemas", name));
  }
  await writeFile(
    join(output, "CHANGELOG.md"),
    "# Synthetic release changelog\n\n- Contract fixture only; contains no private corpus data.\n",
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
      /^json\/(?:graphs\/)?([^/]+)\.json$/,
    )?.[1];
    const schemaName = graphArtifact ? "graphs" : jsonName;
    const schemaId = schemaName
      ? `https://agrodt.github.io/agrotool-knowledge-portal/schemas/v${graphArtifact || schemaName === "historical_stages" ? "2" : "1"}/${schemaName}.schema.json`
      : null;
    artifacts.push({
      path: artifactPath,
      media_type: mediaType(path),
      bytes: bytes.byteLength,
      sha256: sha256(bytes),
      schema_id: schemaId,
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
  const release = {
    release_id: syntheticReleaseId,
    snapshot_date: snapshotDate,
    source_private_commit: syntheticCommit,
    public_commit: null,
    schema_versions: Object.fromEntries(
      ["release", "graphs", "public_data", ...Object.keys(bundle)]
        .sort()
        .map((name) => [
          name,
          ["graphs", "historical_stages", "public_data"].includes(name)
            ? "2.0.0"
            : "1.0.0",
        ]),
    ),
    algorithm_versions: {
      graph_projection: "synthetic-layout-1.0.0",
      group_consensus: "synthetic-consensus-1.0.0",
    },
    locales: ["ru", "en", "es", "zh-Hans"],
    counts,
    filters: {
      default_layers: ["A_CORE", "B_COMPONENT"],
      default_identity_statuses: ["verified"],
    },
    translation_completeness: { ru: 1, en: 1, es: 1, "zh-Hans": 1 },
    license_summary: licenseSummary,
    artifacts,
    warnings: ["Synthetic fixture; not a scientific release."],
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
    : syntheticReleaseDirectory;
  await buildSyntheticRelease(target);
  console.log(`SYNTHETIC_RELEASE_OK ${target}`);
}
