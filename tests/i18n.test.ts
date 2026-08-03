import { describe, expect, it } from "vitest";

import { interfaceCopy, isLocale, locales } from "../src/i18n/config";

describe("locale contract", () => {
  it("keeps the four approved locales in stable order", () => {
    expect(locales).toEqual(["ru", "en", "es", "zh-Hans"]);
  });

  it("provides non-empty core interface copy for every locale", () => {
    for (const locale of locales) {
      expect(interfaceCopy[locale].heading.trim()).not.toBe("");
      expect(interfaceCopy[locale].statusItems).toHaveLength(3);
    }
  });

  it("rejects unsupported locale values", () => {
    expect(isLocale("ru")).toBe(true);
    expect(isLocale("de")).toBe(false);
    expect(isLocale(undefined)).toBe(false);
  });
});
