import { describe, expect, it } from "vitest";

import { interfaceCopy, isLocale, locales } from "../src/i18n/config";
import { humanLabel } from "../src/i18n/domain-labels";
import { pageCopy } from "../src/i18n/page-copy";
import { getTable, pickLocalized, recordLabel } from "../src/lib/release-data";
import { localized } from "../src/lib/vnext-data";

describe("locale contract", () => {
  it("keeps the four approved locales in stable order", () => {
    expect(locales).toEqual(["ru", "en", "es", "zh-Hans"]);
  });

  it("provides non-empty core interface copy for every locale", () => {
    const requiredKeys = [
      "heading",
      "catalogueHeading",
      "methodHeading",
      "limitationsHeading",
      "downloadsHeading",
      "correctionsHeading",
      "fallbackNotice",
    ] as const;
    for (const locale of locales) {
      for (const key of requiredKeys) {
        expect(interfaceCopy[locale][key].trim()).not.toBe("");
      }
    }
  });

  it("rejects unsupported locale values", () => {
    expect(isLocale("ru")).toBe(true);
    expect(isLocale("de")).toBe(false);
    expect(isLocale(undefined)).toBe(false);
  });

  it("provides complete localized copy for scientific and graph pages", () => {
    const requiredKeys = [
      "searchTitle",
      "evidenceLayersText",
      "publicSafetyText",
      "graphWarning",
      "staticCaption",
      "coreAndPeripheral",
      "graphNavigationHelp",
      "graphFindNode",
      "graphFocusSelection",
      "graphNodeNotFound",
    ] as const;
    for (const locale of locales) {
      for (const key of requiredKeys) {
        expect(pageCopy[locale][key].trim()).not.toBe("");
      }
      expect(pageCopy[locale].limitationItems).toHaveLength(7);
    }
  });

  it("shows the canonical fractional pair formula in every locale", () => {
    for (const locale of locales) {
      expect(pageCopy[locale].graphAnalysisText).toContain("2/(n×(n−1))");
      expect(pageCopy[locale].graphAnalysisText).not.toContain("1/(n-1)");
    }
  });

  it("marks Russian scientific fallback without relabelling it as a translation", () => {
    expect(
      pickLocalized(
        { ru: { text: "Научное описание", status: "approved" } },
        "es",
      ),
    ).toEqual({
      text: "Научное описание",
      status: "fallback_ru",
      usedLocale: "ru",
    });
  });

  it("preserves fallback locale and status for the presentation layer", () => {
    expect(
      localized({ ru: { text: "Научное описание", status: "source" } }, "es"),
    ).toEqual({
      text: "Научное описание",
      status: "fallback_ru",
      requestedLocale: "es",
      usedLocale: "ru",
      isFallback: true,
    });
  });

  it("keeps publication titles original in every locale", () => {
    const work = getTable("works")[0];
    for (const locale of locales) {
      expect(recordLabel("works", work, locale)).toBe(work.title_original);
      expect(recordLabel("works", work, locale)).not.toBe(
        work.title_translated_ru,
      );
    }
  });

  it("labels a v2 historical stage from localized public fields", () => {
    const [stage] = JSON.parse(
      readFileSync(
        resolve(
          "tests/fixtures/public-release/0.0.0-synthetic+20260803/json/historical_stages.json",
        ),
        "utf8",
      ),
    );
    for (const locale of locales) {
      expect(recordLabel("historical_stages", stage, locale)).toBe(
        stage.labels[locale].text,
      );
    }
  });

  it("localizes public domain enums instead of exposing raw values", () => {
    const values = [
      "metadata_or_citation_only",
      "source_asserted",
      "coverage_gap_candidate",
      "algorithmic_collaboration_community",
      "bibliographic_signal_validation",
      "conference_or_collection_paper",
      "member_of_group_version",
      "software_release_change",
    ];

    for (const value of values) {
      for (const locale of locales) {
        expect(humanLabel(value, locale)).not.toBe(value);
        expect(humanLabel(value, locale)).not.toContain("_");
      }
    }
  });

  it("keeps unknown future enum values readable without inventing semantics", () => {
    expect(humanLabel("future_public_status", "en")).toBe(
      "Future public status",
    );
  });
});
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
