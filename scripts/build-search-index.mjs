import { readFile, mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

import { stableJson } from "./lib/stable-json.mjs";
import { readCurrentRelease } from "./lib/current-release.mjs";

const locales = ["ru", "en", "es", "zh-Hans"];
const { manifest, releaseRoot: currentReleaseRoot } =
  await readCurrentRelease();
const releaseRoot = resolve(currentReleaseRoot, "json");
const outputRoot = resolve("public", "search");
const checkOnly = process.argv.includes("--check");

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

function makeEvidenceIndex(locale) {
  const entries = evidenceSummaries
    .map((item) => {
      const summary = localized(item.summary, locale);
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
        searchText: [
          item.evidence_summary_id,
          item.claim_type,
          summary.text,
          item.source_id,
          item.subject_id,
          item.object_id ?? "",
          item.locator ?? "",
        ]
          .join(" ")
          .toLocaleLowerCase(locale),
      };
    })
    .sort((left, right) => left.id.localeCompare(right.id, "en"));
  return {
    locale,
    release_id: manifest.release_id,
    algorithm_version: "evidence-substring-v1.0.0",
    page_size: 25,
    entries,
  };
}

await mkdir(outputRoot, { recursive: true });
for (const locale of locales) {
  for (const [file, payload] of [
    [`${locale}.json`, makeIndex(locale)],
    [`works-${locale}.json`, makeWorksIndex(locale)],
    [`evidence-${locale}.json`, makeEvidenceIndex(locale)],
  ]) {
    const content = stableJson(payload);
    const path = resolve(outputRoot, file);
    if (checkOnly) {
      const current = await readFile(path, "utf8");
      if (current !== content) throw new Error(`Search index drift: ${file}`);
    } else {
      await writeFile(path, content, "utf8");
    }
  }
}

console.log(checkOnly ? "SEARCH_INDEX_CURRENT" : "SEARCH_INDEX_BUILT");
