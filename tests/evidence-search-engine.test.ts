import { describe, expect, it } from "vitest";

import type { Locale } from "../src/i18n/config";
import {
  classifyEvidenceQuery,
  filterEvidenceEntries,
  normalizeEvidenceSearchText,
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

  it("uses stable field weights before the stable ID tie-breaker", () => {
    const result = classifyEvidenceQuery(
      "CMPWATER",
      [
        {
          id: "E-SUMMARY",
          searchText: "CMPWATER",
          searchFields: {
            id: "E-SUMMARY",
            summary: "CMPWATER",
            claimType: "component_state",
            subjectId: "OTHER",
            objectId: "",
            sourceId: "SRC1",
            locator: "",
          },
        },
        {
          id: "E-SUBJECT",
          searchText: "CMPWATER",
          searchFields: {
            id: "E-SUBJECT",
            summary: "Water component",
            claimType: "component_state",
            subjectId: "CMPWATER",
            objectId: "",
            sourceId: "SRC2",
            locator: "",
          },
        },
      ],
      "en",
    );
    expect(result.matches).toEqual(["E-SUBJECT", "E-SUMMARY"]);
  });

  it("normalizes accents, cross-locale aliases and zh-Hans bigrams", () => {
    expect(normalizeEvidenceSearchText("Método agrícola", "es")).toBe(
      "metodo agricola",
    );
    expect(
      classifyEvidenceQuery(
        "history",
        [{ id: "E-HISTORY", searchText: "история AgroTool" }],
        "en",
      ).matches,
    ).toEqual(["E-HISTORY"]);
    expect(
      classifyEvidenceQuery(
        "水量",
        [{ id: "E-WATER", searchText: "水量平衡" }],
        "zh-Hans",
      ).matches,
    ).toEqual(["E-WATER"]);
  });

  it("combines all evidence URL facets without weakening exact matches", () => {
    const complete = {
      id: "E-COMPLETE",
      searchText: "water component",
      facets: {
        entityTypes: ["evidence", "component"],
        years: ["2024"],
        languages: ["en"],
        documentTypes: ["journal_article"],
        authorIds: ["P000001"],
        authorTerms: ["Ada Researcher"],
        layers: ["B_COMPONENT"],
        componentIds: ["CMPWATER"],
        statuses: ["relevance_status=included"],
      },
    } satisfies EvidenceSearchEntry;
    const other = {
      ...complete,
      id: "E-OTHER",
      facets: { ...complete.facets, years: ["2023"] },
    } satisfies EvidenceSearchEntry;
    const matches = filterEvidenceEntries(
      [other, complete],
      {
        entity: "component",
        year: "2024",
        lang: "en",
        type: "journal_article",
        author: "Ada",
        layer: "B_COMPONENT",
        component: "CMPWATER",
        status: "relevance_status=included",
      },
      "en",
    );
    expect(matches.map((entry) => entry.id)).toEqual(["E-COMPLETE"]);
  });
});
