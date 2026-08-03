import { describe, expect, it } from "vitest";

import { interfaceCopy, isLocale, locales } from "../src/i18n/config";
import { pageCopy } from "../src/i18n/page-copy";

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
    ] as const;
    for (const locale of locales) {
      for (const key of requiredKeys) {
        expect(pageCopy[locale][key].trim()).not.toBe("");
      }
      expect(pageCopy[locale].limitationItems).toHaveLength(6);
    }
  });
});
