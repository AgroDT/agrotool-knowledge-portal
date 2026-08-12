import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { stat } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";

const base = "/agrotool-knowledge-portal";
const distRoot = resolve("tests", ".tmp", "v4-portal", "dist");
const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const contentTypes: Record<string, string> = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

test.beforeEach(async ({ page }) => {
  await page.route("http://portal/**", async (route) => {
    const url = new URL(route.request().url());
    if (!url.pathname.startsWith(`${base}/`)) {
      await route.fulfill({ status: 404, body: "Not found\n" });
      return;
    }
    const relativeUrl = decodeURIComponent(url.pathname.slice(base.length + 1));
    const relativePath = relativeUrl.endsWith("/")
      ? `${relativeUrl}index.html`
      : relativeUrl;
    const path = resolve(distRoot, relativePath);
    if (path !== distRoot && !path.startsWith(`${distRoot}${sep}`)) {
      await route.fulfill({ status: 403, body: "Forbidden\n" });
      return;
    }
    try {
      const metadata = await stat(path);
      if (!metadata.isFile()) throw new Error("Not a file");
      await route.fulfill({
        path,
        contentType:
          contentTypes[extname(path).toLocaleLowerCase("en")] ??
          "application/octet-stream",
      });
    } catch {
      await route.fulfill({ status: 404, body: "Not found\n" });
    }
  });
});

test("v4 component page exposes version-bound states and their stable contexts", async ({
  page,
}) => {
  const response = await page.goto(`${base}/ru/components/CMPWATER/`);
  expect(response?.ok()).toBe(true);
  const states = page.locator(".line-state");
  await expect(states).toHaveCount(4);
  await expect(states).toContainText([
    "CVCWATER_SCIENTIFIC_MODEL",
    "CVCWATER_SOFTWARE",
    "CVCWATER_DATA",
    "CVCWATER_VALIDATION",
  ]);
  await expect(
    page.locator(".line-state dd").filter({ hasText: "1.0.0 · semver" }),
  ).toHaveCount(4);
  await expect(
    page.locator('.line-state[data-state="last_known"]'),
  ).toHaveCount(2);
  await expect(page.locator('.line-state[data-state="unknown"]')).toContainText(
    "no_applicable_evidence",
  );
  await expect(
    page.locator('.line-state[data-state="conflict"]'),
  ).toContainText("CVCWATER_VALIDATION");
  await expect(page.locator(".fixture-inline")).toContainText(
    "не описывают реальное состояние AgroTool",
  );
});

test("v4 resolution artifact binds every active component-line pair", async ({
  page,
}) => {
  const response = await page.goto(`${base}/component-state-resolutions.json`);
  expect(response?.ok()).toBe(true);
  const artifact = await response?.json();
  expect(artifact.data_release_id).toBe("0.0.0-synthetic-v4+20260812");
  expect(artifact.resolutions).toHaveLength(20);
  expect(
    artifact.resolutions.every(
      (row: { context_id: string; reason: string }) =>
        row.context_id && row.reason !== "version_context_unavailable",
    ),
  ).toBe(true);
});

test("v4 component page has no automated WCAG A/AA violations", async ({
  page,
}) => {
  await page.goto(`${base}/ru/components/CMPWATER/`);
  const results = await new AxeBuilder({ page }).withTags(wcagTags).analyze();
  expect(results.violations).toEqual([]);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("version contexts and explicit unknown/conflict states remain readable", async ({
    page,
  }) => {
    await page.goto(`${base}/en/components/CMPWATER/`);
    await expect(page.locator(".line-state")).toHaveCount(4);
    await expect(page.locator("main")).toContainText("CVCWATER_DATA");
    await expect(page.locator("main")).toContainText("no_applicable_evidence");
    await expect(page.locator("main")).toContainText("CVCWATER_VALIDATION");
  });
});
