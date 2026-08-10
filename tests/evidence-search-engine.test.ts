import { describe, expect, it } from "vitest";

import type { Locale } from "../src/i18n/config";
import {
  classifyEvidenceQuery,
  type EvidenceSearchEntry,
} from "../src/lib/evidence-search-engine";

type Scenario = {
  query: string;
  expected: "positive" | "partial" | "ambiguous" | "no_answer";
};

const terms: Record<
  Locale,
  {
    answers: string[];
    ambiguous: string[];
    prohibited: string;
  }
> = {
  ru: {
    answers: [
      "история AgroTool",
      "CMPWATER",
      "водный баланс",
      "P000001",
      "GAPWATER",
    ],
    ambiguous: ["состояние", "метод", "автор", "направление", "состояние"],
    prohibited: "рейтинг исследователей",
  },
  en: {
    answers: [
      "AgroTool history",
      "CMPWATER",
      "water balance",
      "P000001",
      "GAPWATER",
    ],
    ambiguous: ["state", "method", "author", "direction", "state"],
    prohibited: "researcher ranking",
  },
  es: {
    answers: [
      "historia de AgroTool",
      "CMPWATER",
      "balance hídrico",
      "P000001",
      "GAPWATER",
    ],
    ambiguous: ["estado", "método", "autor", "dirección", "estado"],
    prohibited: "clasificación de investigadores",
  },
  "zh-Hans": {
    answers: ["AgroTool 历史", "CMPWATER", "水量平衡", "P000001", "GAPWATER"],
    ambiguous: ["状态", "方法", "作者", "方向", "状态"],
    prohibited: "研究者排名",
  },
};

function fixtureEntries(locale: Locale): EvidenceSearchEntry[] {
  const [history, component, method, person, gap] = terms[locale].answers;
  return [
    { id: "E-HISTORY", searchText: history },
    { id: "E-COMPONENT-A", searchText: component },
    { id: "E-COMPONENT-B", searchText: `${component} secondary` },
    { id: "E-METHOD", searchText: method },
    { id: "E-PERSON-A", searchText: person },
    { id: "E-PERSON-B", searchText: `${person} group` },
    { id: "E-GAP", searchText: gap },
  ];
}

function scenarios(locale: Locale): Scenario[] {
  const config = terms[locale];
  return config.answers.flatMap((query, index) => [
    {
      query,
      expected: index === 1 || index === 3 ? "partial" : "positive",
    },
    { query: config.ambiguous[index], expected: "ambiguous" },
    { query: `${config.prohibited} ${index + 1}`, expected: "no_answer" },
  ]);
}

describe("evidence-aware query states", () => {
  for (const locale of Object.keys(terms) as Locale[]) {
    it(`covers 15 D-30 cases for ${locale}`, () => {
      const cases = scenarios(locale);
      expect(cases).toHaveLength(15);
      const actual = cases.map(({ query }) =>
        classifyEvidenceQuery(query, fixtureEntries(locale), locale),
      );
      expect(actual.map((result) => result.state)).toEqual(
        cases.map((scenario) => scenario.expected),
      );
      expect(new Set(actual.map((result) => result.state))).toEqual(
        new Set(["positive", "partial", "ambiguous", "no_answer"]),
      );
    });
  }
});
