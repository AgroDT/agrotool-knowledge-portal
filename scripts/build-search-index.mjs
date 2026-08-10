import {
  mkdir,
  readFile,
  readdir,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";

import { evidenceCopy } from "../src/i18n/evidence-copy.ts";
import { vnextCopy } from "../src/i18n/vnext-copy.ts";
import {
  EVIDENCE_NORMALIZATION_ALGORITHM,
  EVIDENCE_SEARCH_ALGORITHM,
  normalizeEvidenceSearchText,
} from "../src/lib/evidence-search-engine.ts";
import { sha256, stableJson } from "./lib/stable-json.mjs";
import { readCurrentRelease } from "./lib/current-release.mjs";

const locales = ["ru", "en", "es", "zh-Hans"];
const {
  manifest,
  pointer,
  releaseRoot: currentReleaseRoot,
} = await readCurrentRelease();
const releaseRoot = resolve(currentReleaseRoot, "json");
const outputRoot = resolve("public", "search");
const checkRoot = resolve(".cache", "search-index-check");
const checkOnly = process.argv.includes("--check");
const evidenceShardSize = 50;
const preparedQuestionIds = [
  "development-history",
  "component-state",
  "methods-publications",
  "people-groups",
  "open-work",
];

async function readTable(name) {
  return JSON.parse(
    await readFile(resolve(releaseRoot, `${name}.json`), "utf8"),
  );
}

function localized(value, locale) {
  if (value?.[locale]) return { ...value[locale], usedLocale: locale };
  if (value?.ru)
    return { ...value.ru, status: "fallback_ru", usedLocale: "ru" };
  const first = Object.entries(value ?? {})[0];
  return first
    ? { ...first[1], usedLocale: first[0] }
    : { text: "", status: "fallback_ru", usedLocale: "ru" };
}

const [
  works,
  persons,
  sources,
  topics,
  groups,
  groupVersions,
  organizations,
  evidenceSummaries,
  componentStateEvents,
  personRoleAssertions,
  gapCandidates,
  componentMappings,
] = await Promise.all(
  [
    "works",
    "persons",
    "sources",
    "topics",
    "groups",
    "group_versions",
    "organizations",
    "evidence_summaries",
    "component_state_events",
    "person_role_assertions",
    "gap_candidates",
    "component_mappings",
  ].map(readTable),
);
const topicsById = new Map(topics.map((topic) => [topic.topic_id, topic]));
const personsById = new Map(
  persons.map((person) => [person.person_id, person]),
);
const versionsById = new Map(
  groupVersions.map((version) => [version.group_version_id, version]),
);
const historicalStages = Object.hasOwn(
  manifest.schema_versions,
  "historical_stages",
)
  ? await readTable("historical_stages")
  : [];
const worksById = new Map(works.map((work) => [work.work_id, work]));
const mappingsByEvidenceId = new Map();
for (const mapping of componentMappings) {
  for (const evidenceId of mapping.evidence_summary_ids) {
    const values = mappingsByEvidenceId.get(evidenceId) ?? [];
    values.push(mapping);
    mappingsByEvidenceId.set(evidenceId, values);
  }
}
const rolesByEvidenceId = new Map();
for (const role of personRoleAssertions) {
  for (const evidenceId of role.evidence_summary_ids) {
    const values = rolesByEvidenceId.get(evidenceId) ?? [];
    values.push(role);
    rolesByEvidenceId.set(evidenceId, values);
  }
}

function topicTerms(ids, locale) {
  return ids.flatMap((id) => {
    const topic = topicsById.get(id);
    if (!topic) return [];
    return [localized(topic.labels, locale).text, ...topic.aliases];
  });
}

function makeIndex(locale) {
  const entries = [];
  for (const work of works) {
    entries.push({
      id: work.work_id,
      type: "works",
      label: work.title_original,
      secondary: [work.publication_year, work.venue]
        .filter(Boolean)
        .join(" · "),
      terms: [
        work.title_original,
        work.title_translated_ru,
        work.doi,
        work.isbn,
        ...topicTerms(work.topic_ids, locale),
      ].filter(Boolean),
      provisional: false,
    });
  }
  for (const person of persons) {
    entries.push({
      id: person.person_id,
      type: "persons",
      label: person.display_name,
      secondary: person.identity_status,
      terms: [
        person.display_name,
        ...person.aliases,
        ...topicTerms(person.topic_ids, locale),
      ],
      provisional: person.identity_status === "provisional",
    });
  }
  for (const source of sources) {
    entries.push({
      id: source.source_id,
      type: "sources",
      label: source.title,
      secondary: source.source_class,
      terms: [source.title, source.source_type, source.source_class],
      provisional: false,
    });
  }
  for (const topic of topics) {
    const label = localized(topic.labels, locale);
    entries.push({
      id: topic.topic_id,
      type: "topics",
      label: label.text,
      secondary: label.status,
      terms: [
        label.text,
        ...topic.aliases,
        ...topic.component_ids,
        localized(topic.definition, locale).text,
      ],
      provisional: topic.status === "provisional",
    });
  }
  for (const group of groups) {
    const version = versionsById.get(group.version_ids[0]);
    const label = localized(version?.labels, locale);
    entries.push({
      id: group.group_id,
      type: "groups",
      label: label.text || group.group_id,
      secondary: `${group.status} · ${label.status}`,
      terms: [
        label.text,
        ...topicTerms(version?.dominant_topic_ids ?? [], locale),
      ],
      provisional: group.status === "algorithmic_candidate",
    });
  }
  for (const version of groupVersions) {
    const label = localized(version.labels, locale);
    entries.push({
      id: version.group_version_id,
      type: "group_versions",
      label: label.text,
      secondary: `${version.period.from ?? "…"}–${version.period.to ?? "…"} · ${version.name_validation}`,
      terms: [
        label.text,
        localized(version.limitations, locale).text,
        ...topicTerms(version.dominant_topic_ids, locale),
      ],
      provisional: version.working_hypothesis,
    });
  }
  for (const stage of historicalStages) {
    const label = localized(stage.labels, locale);
    entries.push({
      id: stage.historical_stage_id,
      type: "historical_stages",
      label: label.text,
      secondary: `${stage.period.from}–${stage.period.to} · ${stage.validation_status}`,
      terms: [
        label.text,
        localized(stage.descriptions, locale).text,
        localized(stage.limitations, locale).text,
        ...topicTerms(stage.topic_ids, locale),
      ],
      provisional: stage.working_hypothesis,
    });
  }
  for (const organization of organizations) {
    const label = localized(organization.names, locale);
    entries.push({
      id: organization.organization_id,
      type: "organizations",
      label: label.text,
      secondary: `${organization.status} · ${label.status}`,
      terms: [label.text, ...organization.aliases],
      provisional: organization.status === "provisional",
    });
  }
  return {
    locale,
    fields: ["id", "type", "label", "secondary", "terms", "provisional"],
    entries: entries
      .map((entry) => ({
        ...entry,
        terms: [...new Set(entry.terms.map(String))].sort((a, b) =>
          a.localeCompare(b, "en"),
        ),
      }))
      .sort((a, b) =>
        `${a.type}\0${a.id}`.localeCompare(`${b.type}\0${b.id}`, "en"),
      ),
  };
}

function uniqueSorted(values) {
  return [...new Set(values.filter((value) => value !== null && value !== ""))]
    .map(String)
    .sort((left, right) => left.localeCompare(right, "en"));
}

function makeWorksIndex(locale) {
  const statusFields = [
    "screening_status",
    "relevance_status",
    "body_status",
    "doi_status",
    "access_status",
    "verification_status",
  ];
  const entries = works
    .map((work) => ({
      id: work.work_id,
      label: work.title_original,
      secondary: [work.publication_year, work.work_type, work.relation_layer]
        .filter(Boolean)
        .join(" · "),
      year: work.publication_year,
      languages: work.languages,
      workType: work.work_type,
      personIds: work.person_ids,
      personTerms: work.person_ids.flatMap((id) => {
        const person = personsById.get(id);
        return person ? [person.display_name, ...person.aliases] : [id];
      }),
      relationLayer: work.relation_layer,
      topicIds: work.topic_ids,
      topicTerms: topicTerms(work.topic_ids, locale),
      statuses: statusFields.map((field) => `${field}=${work[field]}`),
      terms: [
        work.work_id,
        work.title_original,
        work.title_translated_ru,
        work.doi,
        work.venue,
      ].filter(Boolean),
    }))
    .sort((left, right) => left.id.localeCompare(right.id, "en"));
  return {
    locale,
    release_id: manifest.release_id,
    algorithm_version: "works-facets-v1.0.0",
    page_size: 50,
    facets: {
      years: uniqueSorted(works.map((work) => work.publication_year)).sort(
        (left, right) => Number(right) - Number(left),
      ),
      languages: uniqueSorted(works.flatMap((work) => work.languages)),
      workTypes: uniqueSorted(works.map((work) => work.work_type)),
      relationLayers: uniqueSorted(works.map((work) => work.relation_layer)),
      topics: topics
        .map((topic) => ({
          id: topic.topic_id,
          label: localized(topic.labels, locale).text,
        }))
        .sort((left, right) => left.label.localeCompare(right.label, locale)),
      statuses: uniqueSorted(entries.flatMap((entry) => entry.statuses)),
    },
    entries,
  };
}

function makeEvidenceEntries(locale) {
  return evidenceSummaries
    .map((item) => {
      const summary = localized(item.summary, locale);
      const searchFields = {
        id: item.evidence_summary_id,
        summary: summary.text,
        claimType: item.claim_type,
        subjectId: item.subject_id,
        objectId: item.object_id ?? "",
        sourceId: item.source_id,
        locator: item.locator ?? "",
      };
      const mappings = mappingsByEvidenceId.get(item.evidence_summary_id) ?? [];
      const roles = rolesByEvidenceId.get(item.evidence_summary_id) ?? [];
      const directIds = [item.subject_id, item.object_id].filter(Boolean);
      const workIds = uniqueSorted([
        ...directIds.filter((id) => id.startsWith("W")),
        ...mappings
          .filter(
            (mapping) =>
              mapping.target_kind === "external_record" &&
              String(mapping.target_id).startsWith("W"),
          )
          .map((mapping) => mapping.target_id),
      ]);
      const relatedWorks = workIds
        .map((workId) => worksById.get(workId))
        .filter(Boolean);
      const componentIds = uniqueSorted([
        ...directIds.filter((id) => id.startsWith("CMP")),
        ...mappings.map((mapping) => mapping.component_id),
        ...roles.flatMap((role) => role.component_ids),
      ]);
      const authorIds = uniqueSorted([
        ...directIds.filter((id) => id.startsWith("P")),
        ...roles.map((role) => role.person_id),
        ...relatedWorks.flatMap((work) => work.person_ids),
      ]);
      const facets = {
        entityTypes: uniqueSorted([
          "evidence",
          ...directIds.map((id) =>
            id.startsWith("W")
              ? "work"
              : id.startsWith("P")
                ? "person"
                : id.startsWith("CMP")
                  ? "component"
                  : id.startsWith("G")
                    ? "group"
                    : "other",
          ),
        ]),
        years: uniqueSorted(relatedWorks.map((work) => work.publication_year)),
        languages: uniqueSorted(relatedWorks.flatMap((work) => work.languages)),
        documentTypes: uniqueSorted(relatedWorks.map((work) => work.work_type)),
        authorIds,
        authorTerms: uniqueSorted(
          authorIds.flatMap((personId) => {
            const person = personsById.get(personId);
            return person ? [person.display_name, ...person.aliases] : [];
          }),
        ),
        layers: uniqueSorted(relatedWorks.map((work) => work.relation_layer)),
        componentIds,
        statuses: uniqueSorted(
          relatedWorks.flatMap((work) =>
            [
              "screening_status",
              "relevance_status",
              "body_status",
              "doi_status",
              "access_status",
              "verification_status",
            ].map((field) => `${field}=${work[field]}`),
          ),
        ),
      };
      return {
        id: item.evidence_summary_id,
        claimType: item.claim_type,
        summary,
        subjectId: item.subject_id,
        objectId: item.object_id ?? null,
        sourceId: item.source_id,
        locator: item.locator ?? null,
        checkedAt: item.checked_at,
        confidence: item.confidence,
        publicUrl: item.public_url ?? null,
        facets,
        searchFields,
        searchText: normalizeEvidenceSearchText(
          Object.values(searchFields).join(" "),
          locale,
        ),
      };
    })
    .sort((left, right) => left.id.localeCompare(right.id, "en"));
}

function stableId(row) {
  return String(
    row.historical_stage_id ??
      row.component_state_event_id ??
      row.evidence_summary_id ??
      row.person_role_assertion_id ??
      row.gap_candidate_id ??
      "",
  );
}

function makePreparedAnswer(locale, questionId) {
  const inputs = {
    "development-history": historicalStages,
    "component-state": componentStateEvents,
    "methods-publications": evidenceSummaries.filter(
      (row) =>
        !["bibliographic_authorship", "academic_supervision"].includes(
          row.claim_type,
        ),
    ),
    "people-groups": personRoleAssertions,
    "open-work": gapCandidates,
  }[questionId];
  const inputIds = inputs.map(stableId).filter(Boolean);
  const evidenceIds = [
    ...new Set(
      inputs.flatMap((row) =>
        Array.isArray(row.evidence_summary_ids)
          ? row.evidence_summary_ids
          : row.evidence_summary_id
            ? [row.evidence_summary_id]
            : [],
      ),
    ),
  ].sort((left, right) => left.localeCompare(right, "en"));
  const flowIndex = preparedQuestionIds.indexOf(questionId);
  return {
    format_version: "1.0.0",
    schema_version: "1.0.0",
    release_id: manifest.release_id,
    source_release_manifest_sha256: pointer.release_manifest_sha256,
    locale,
    question_id: questionId,
    query: vnextCopy[locale].questions[flowIndex],
    state: inputIds.length > 0 ? "partial" : "no_answer",
    algorithm_version: "prepared-d30-v1.0.0",
    input_ids: inputIds,
    evidence_summary_ids: evidenceIds,
    limitations: evidenceCopy[locale].searchLimitationsText,
    destination: [
      `/${locale}/development/`,
      `/${locale}/components/`,
      `/${locale}/evidence/#evidence-results`,
      `/${locale}/community/`,
      `/${locale}/open-work/`,
    ][flowIndex],
  };
}

function artifact(path, payload) {
  const content = stableJson(payload);
  return { path, content, sha256: sha256(content) };
}

function makeEvidenceArtifacts(locale) {
  const entries = makeEvidenceEntries(locale);
  const root = join(manifest.release_id, locale);
  const shards = [];
  for (let start = 0; start < entries.length; start += evidenceShardSize) {
    const shardEntries = entries.slice(start, start + evidenceShardSize);
    const shardId = `query-${String(shards.length).padStart(2, "0")}`;
    shards.push(
      artifact(join(root, `${shardId}.json`), {
        format_version: "1.0.0",
        schema_version: "1.0.0",
        release_id: manifest.release_id,
        locale,
        shard_id: shardId,
        algorithm_version: EVIDENCE_SEARCH_ALGORITHM,
        normalization_version: EVIDENCE_NORMALIZATION_ALGORITHM,
        entries: shardEntries,
      }),
    );
  }
  const answers = preparedQuestionIds.map((questionId) =>
    artifact(
      join(root, "answers", `${questionId}.json`),
      makePreparedAnswer(locale, questionId),
    ),
  );
  const manifestArtifact = artifact(join(root, "manifest.json"), {
    format_version: "1.0.0",
    schema_version: "1.0.0",
    release_id: manifest.release_id,
    source_release_manifest_sha256: pointer.release_manifest_sha256,
    locale,
    algorithm_version: EVIDENCE_SEARCH_ALGORITHM,
    normalization_version: EVIDENCE_NORMALIZATION_ALGORITHM,
    stable_field_weights: {
      id: 100,
      subject_id: 80,
      object_id: 80,
      source_id: 60,
      claim_type: 50,
      summary: 40,
      locator: 20,
    },
    input_count: entries.length,
    input_ids_sha256: sha256(stableJson(entries.map((entry) => entry.id))),
    shard_strategy: {
      kind: "stable-id-pages",
      maximum_entries: evidenceShardSize,
    },
    shards: shards.map((item) => ({
      path: relative(root, item.path).split(sep).join("/"),
      sha256: item.sha256,
      count: JSON.parse(item.content).entries.length,
    })),
    answers: answers.map((item) => ({
      question_id: item.path
        .split(sep)
        .at(-1)
        .replace(/\.json$/u, ""),
      path: relative(root, item.path).split(sep).join("/"),
      sha256: item.sha256,
    })),
    limitations: evidenceCopy[locale].searchLimitationsText,
  });
  return [manifestArtifact, ...shards, ...answers];
}

async function writeArtifacts(root, artifacts) {
  for (const item of artifacts) {
    const path = resolve(root, item.path);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, item.content, "utf8");
  }
}

async function tree(root) {
  const values = new Map();
  async function visit(directory) {
    for (const name of (await readdir(directory)).sort()) {
      const path = join(directory, name);
      if ((await stat(path)).isDirectory()) await visit(path);
      else {
        values.set(
          relative(root, path).split(sep).join("/"),
          sha256(await readFile(path)),
        );
      }
    }
  }
  await visit(root);
  return values;
}

const artifacts = [];
for (const locale of locales) {
  artifacts.push(
    artifact(`${locale}.json`, makeIndex(locale)),
    artifact(`works-${locale}.json`, makeWorksIndex(locale)),
    ...makeEvidenceArtifacts(locale),
  );
}

if (checkOnly) {
  await rm(checkRoot, { recursive: true, force: true });
  await writeArtifacts(checkRoot, artifacts);
  const [expected, current] = await Promise.all([
    tree(checkRoot),
    tree(outputRoot),
  ]);
  const paths = new Set([...expected.keys(), ...current.keys()]);
  const differences = [...paths].filter(
    (path) => expected.get(path) !== current.get(path),
  );
  await rm(checkRoot, { recursive: true, force: true });
  if (differences.length > 0) {
    throw new Error(`Search artifact drift: ${differences.join(", ")}`);
  }
  console.log(
    `SEARCH_ARTIFACTS_CURRENT release=${manifest.release_id} files=${artifacts.length}`,
  );
} else {
  await rm(outputRoot, { recursive: true, force: true });
  await writeArtifacts(outputRoot, artifacts);
  console.log(
    `SEARCH_ARTIFACTS_BUILT release=${manifest.release_id} files=${artifacts.length}`,
  );
}
