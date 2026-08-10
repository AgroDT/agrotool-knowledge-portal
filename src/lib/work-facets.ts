import type { Locale } from "../i18n/config";
import { humanLabel } from "../i18n/domain-labels";
import type { PublicDataBundle } from "../types/public-data.generated";
import { getTable, pickLocalized } from "./release-data";

export const workFacetKeys = [
  "year",
  "language",
  "type",
  "layer",
  "topic",
  "status",
] as const;

export type WorkFacetKey = (typeof workFacetKeys)[number];
export type WorkRecord = PublicDataBundle["works"][number];
export type WorkFacetOption = {
  facet: WorkFacetKey;
  value: string;
  label: string;
  count: number;
};

const statusFields = [
  "screening_status",
  "relevance_status",
  "body_status",
  "doi_status",
  "access_status",
  "verification_status",
] as const;

function unique(values: string[]): string[] {
  return [...new Set(values)].sort((left, right) =>
    left.localeCompare(right, "en"),
  );
}

export function isWorkFacetKey(value: string): value is WorkFacetKey {
  return workFacetKeys.includes(value as WorkFacetKey);
}

export function matchesWorkFacet(
  work: WorkRecord,
  facet: WorkFacetKey,
  value: string,
): boolean {
  if (facet === "year") return String(work.publication_year) === value;
  if (facet === "language") return work.languages.includes(value);
  if (facet === "type") return work.work_type === value;
  if (facet === "layer") return work.relation_layer === value;
  if (facet === "topic") return work.topic_ids.includes(value);
  const [field, status] = value.split("=", 2);
  return (
    statusFields.includes(field as (typeof statusFields)[number]) &&
    String(work[field as (typeof statusFields)[number]]) === status
  );
}

export function workFacetOptions(locale: Locale): WorkFacetOption[] {
  const works = getTable("works");
  const topics = new Map(
    getTable("topics").map((topic) => [
      topic.topic_id,
      pickLocalized(topic.labels, locale).text,
    ]),
  );
  const values: Record<WorkFacetKey, string[]> = {
    year: unique(works.map((work) => String(work.publication_year))),
    language: unique(works.flatMap((work) => work.languages)),
    type: unique(works.map((work) => work.work_type)),
    layer: unique(works.map((work) => work.relation_layer)),
    topic: unique(works.flatMap((work) => work.topic_ids)),
    status: unique(
      works.flatMap((work) =>
        statusFields.map((field) => `${field}=${work[field]}`),
      ),
    ),
  };

  return workFacetKeys.flatMap((facet) =>
    values[facet].map((value) => {
      const [field, status] = value.split("=", 2);
      const label =
        facet === "topic"
          ? (topics.get(value) ?? value)
          : facet === "status"
            ? `${humanLabel(field, locale)}: ${humanLabel(status, locale)}`
            : facet === "year"
              ? value
              : humanLabel(value, locale);
      return {
        facet,
        value,
        label,
        count: works.filter((work) => matchesWorkFacet(work, facet, value))
          .length,
      };
    }),
  );
}

export function filteredWorks(
  facet: WorkFacetKey,
  value: string,
): WorkRecord[] {
  return getTable("works").filter((work) =>
    matchesWorkFacet(work, facet, value),
  );
}
