import type { Locale } from "../i18n/config";
import type { EvidenceAnswerState } from "../i18n/evidence-copy";

export const EVIDENCE_SEARCH_ALGORITHM = "evidence-weighted-extractive-v2.0.0";
export const EVIDENCE_NORMALIZATION_ALGORITHM = "unicode-nfkd-alias-v1.0.0";
export const EVIDENCE_PAGE_SIZE = 10;

export type EvidenceSearchFields = {
  id: string;
  summary: string;
  claimType: string;
  subjectId: string;
  objectId: string;
  sourceId: string;
  locator: string;
};

export type EvidenceSearchEntry = {
  id: string;
  searchText: string;
  searchFields?: EvidenceSearchFields;
  facets?: EvidenceSearchFacets;
};

export type EvidenceSearchFacets = {
  entityTypes: string[];
  years: string[];
  languages: string[];
  documentTypes: string[];
  authorIds: string[];
  authorTerms: string[];
  layers: string[];
  componentIds: string[];
  statuses: string[];
};

export type EvidenceQueryFilters = {
  entity: string;
  year: string;
  lang: string;
  type: string;
  author: string;
  layer: string;
  component: string;
  status: string;
};

export type EvidenceSearchResult = {
  state: EvidenceAnswerState;
  matches: string[];
};

const prohibited: Record<Locale, string[]> = {
  ru: ["лучший", "рейтинг", "лидер"],
  en: ["best", "ranking", "leader"],
  es: ["mejor", "clasificación", "líder"],
  "zh-Hans": ["最佳", "排名", "领导者"],
};

const ambiguous: Record<Locale, string[]> = {
  ru: ["состояние", "метод", "автор", "направление"],
  en: ["state", "method", "author", "direction"],
  es: ["estado", "método", "autor", "dirección"],
  "zh-Hans": ["状态", "方法", "作者", "方向"],
};

const aliasGroups = [
  ["history", "история", "historia", "历史"],
  ["state", "состояние", "estado", "状态"],
  ["method", "метод", "método", "方法"],
  ["author", "person", "автор", "persona", "作者", "人员"],
  ["open work", "открытая работа", "trabajo abierto", "开放工作"],
] as const;

function cjkBigrams(value: string): string[] {
  const characters = [...value];
  if (
    characters.length < 2 ||
    !characters.some((char) => /\p{Script=Han}/u.test(char))
  ) {
    return [];
  }
  return characters
    .slice(0, -1)
    .map((char, index) => `${char}${characters[index + 1]}`);
}

export function normalizeEvidenceSearchText(
  value: string,
  locale: Locale,
): string {
  const normalized = value
    .normalize("NFKD")
    .replace(/\p{Mark}+/gu, "")
    .toLocaleLowerCase(locale)
    .replace(/[^\p{Letter}\p{Number}]+/gu, " ")
    .trim()
    .replace(/\s+/gu, " ");
  if (locale !== "zh-Hans") return normalized;
  return normalized
    .split(" ")
    .flatMap((token) => {
      const bigrams = cjkBigrams(token);
      return bigrams.length > 0 ? bigrams : [token];
    })
    .filter(Boolean)
    .join(" ");
}

function queryVariants(query: string, locale: Locale): string[] {
  const normalized = normalizeEvidenceSearchText(query, locale);
  const variants = new Set([normalized]);
  for (const group of aliasGroups) {
    const normalizedAliases = group.map((alias) =>
      normalizeEvidenceSearchText(alias, locale),
    );
    for (const alias of normalizedAliases) {
      if (!alias || !normalized.includes(alias)) continue;
      for (const replacement of normalizedAliases) {
        variants.add(normalized.replaceAll(alias, replacement));
      }
    }
  }
  return [...variants].filter(Boolean);
}

const fieldWeights: Record<keyof EvidenceSearchFields, number> = {
  id: 100,
  subjectId: 80,
  objectId: 80,
  sourceId: 60,
  claimType: 50,
  summary: 40,
  locator: 20,
};

function scoreEntry(
  entry: EvidenceSearchEntry,
  variants: string[],
  locale: Locale,
): number {
  if (!entry.searchFields) {
    const haystack = normalizeEvidenceSearchText(entry.searchText, locale);
    return variants.some((variant) => haystack.includes(variant)) ? 1 : 0;
  }
  return Object.entries(fieldWeights).reduce((score, [field, weight]) => {
    const haystack = normalizeEvidenceSearchText(
      entry.searchFields?.[field as keyof EvidenceSearchFields] ?? "",
      locale,
    );
    return variants.some((variant) => haystack.includes(variant))
      ? score + weight
      : score;
  }, 0);
}

export function classifyEvidenceQuery(
  query: string,
  entries: EvidenceSearchEntry[],
  locale: Locale,
): EvidenceSearchResult {
  const normalized = normalizeEvidenceSearchText(query, locale);
  if (normalized.length < 2) return { state: "ambiguous", matches: [] };
  if (
    prohibited[locale].some((term) =>
      normalized.includes(normalizeEvidenceSearchText(term, locale)),
    )
  ) {
    return { state: "no_answer", matches: [] };
  }
  if (
    ambiguous[locale].some(
      (term) => normalized === normalizeEvidenceSearchText(term, locale),
    ) &&
    !/[A-Z]{1,4}\d{2,}/u.test(query)
  ) {
    return { state: "ambiguous", matches: [] };
  }
  const variants = queryVariants(query, locale);
  const matches = entries
    .map((entry) => ({ entry, score: scoreEntry(entry, variants, locale) }))
    .filter(({ score }) => score > 0)
    .sort(
      (left, right) =>
        right.score - left.score ||
        left.entry.id.localeCompare(right.entry.id, "en"),
    )
    .map(({ entry }) => entry.id);
  if (matches.length === 0) return { state: "no_answer", matches: [] };
  return {
    state: matches.length === 1 ? "positive" : "partial",
    matches,
  };
}

export function filterEvidenceEntries<T extends EvidenceSearchEntry>(
  entries: T[],
  filters: EvidenceQueryFilters,
  locale: Locale,
): T[] {
  const author = normalizeEvidenceSearchText(filters.author, locale);
  const includes = (values: string[] | undefined, value: string) =>
    !value || Boolean(values?.includes(value));
  return entries.filter((entry) => {
    const facets = entry.facets;
    if (!facets) return !Object.values(filters).some(Boolean);
    if (!includes(facets.entityTypes, filters.entity)) return false;
    if (!includes(facets.years, filters.year)) return false;
    if (!includes(facets.languages, filters.lang)) return false;
    if (!includes(facets.documentTypes, filters.type)) return false;
    if (!includes(facets.layers, filters.layer)) return false;
    if (!includes(facets.componentIds, filters.component)) return false;
    if (!includes(facets.statuses, filters.status)) return false;
    if (
      author &&
      !normalizeEvidenceSearchText(
        [...facets.authorIds, ...facets.authorTerms].join(" "),
        locale,
      ).includes(author)
    ) {
      return false;
    }
    return true;
  });
}
