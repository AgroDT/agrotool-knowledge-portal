import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { stat } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";

const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const base = "/agrotool-knowledge-portal";
const distRoot = resolve("dist");
const contentTypes: Record<string, string> = {
  ".css": "text/css; charset=utf-8",
  ".graphml": "application/graphml+xml; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml; charset=utf-8",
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

const auditPages = [
  ...["ru", "en", "es", "zh-Hans"].map((locale) => ({
    path: `${base}/${locale}/`,
  })),
  { path: `${base}/ru/catalog/` },
  { path: `${base}/ru/catalog/works/W000001/` },
  { path: `${base}/ru/search/` },
  { path: `${base}/ru/graphs/` },
  { path: `${base}/ru/routes/` },
  { path: `${base}/ru/methodology/` },
  { path: `${base}/ru/data-dictionary/` },
  { path: `${base}/ru/provenance/` },
];

for (const { path } of auditPages) {
  test(`${path} has no automated WCAG A/AA violations`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("main")).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(wcagTags).analyze();
    expect(results.violations).toEqual([]);
  });
}

for (const { path, contentSelector } of [
  {
    path: `${base}/ru/graphs/GP_PP_AB_VERIFIED_ALL/`,
    contentSelector: ".graph-projection > :not(table)",
  },
  {
    path: `${base}/ru/downloads/`,
    contentSelector: "main > article > :not(table)",
  },
]) {
  test(`${path} representative components meet WCAG A/AA`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("main")).toBeVisible();
    const results = await new AxeBuilder({ page })
      .withTags(wcagTags)
      .include("header")
      .include("main h1")
      .include(contentSelector)
      .include("main table thead")
      .include("main table tbody tr:nth-child(-n+10)")
      .include("footer")
      .analyze();
    expect(results.violations).toEqual([]);
  });
}

test("skip link moves keyboard focus to main content", async ({ page }) => {
  await page.goto(`${base}/ru/`);
  await page.keyboard.press("Tab");
  const skipLink = page.getByRole("link", {
    name: "Перейти к основному содержимому",
  });
  await expect(skipLink).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
});

test("interactive graph is optional, lazy and keeps its table alternative", async ({
  page,
}) => {
  await page.goto(
    `${base}/ru/graphs/GP_PP_AB_VERIFIED_ALL/?include_peripheral=1`,
  );
  await expect(page.locator("#node-table")).toBeVisible();
  await expect(
    page.locator("[data-peripheral-memberships]").first(),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Загрузить интерактивный граф" })
    .click();
  await expect(
    page.getByRole("button", { name: "Интерактивный граф загружен" }),
  ).toBeVisible();
  await expect(page.locator("#node-table")).toBeVisible();
});
