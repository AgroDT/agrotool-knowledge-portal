import type { Locale } from "../i18n/config";
import type { EvidenceAnswerState } from "../i18n/evidence-copy";

export const EVIDENCE_SEARCH_ALGORITHM = "evidence-substring-v1.0.0";

export type EvidenceSearchEntry = {
  id: string;
  searchText: string;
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

export function classifyEvidenceQuery(
  query: string,
  entries: EvidenceSearchEntry[],
  locale: Locale,
): EvidenceSearchResult {
  const normalized = query.trim().toLocaleLowerCase(locale);
  if (normalized.length < 2) return { state: "ambiguous", matches: [] };
  if (prohibited[locale].some((term) => normalized.includes(term))) {
    return { state: "no_answer", matches: [] };
  }
  if (
    ambiguous[locale].some((term) => normalized === term) &&
    !/[A-Z]{1,4}\d{2,}/u.test(query)
  ) {
    return { state: "ambiguous", matches: [] };
  }
  const matches = entries
    .filter((entry) =>
      entry.searchText.toLocaleLowerCase(locale).includes(normalized),
    )
    .map((entry) => entry.id);
  if (matches.length === 0) return { state: "no_answer", matches: [] };
  return {
    state: matches.length === 1 ? "positive" : "partial",
    matches,
  };
}
