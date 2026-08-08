import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { stat } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";

const base = "/agrotool-knowledge-portal";
const distRoot = resolve(
  "tests",
  ".tmp",
  "v3-allowlist-preview-portal",
  "dist",
);
const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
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

for (const path of [
  `${base}/ru/`,
  `${base}/ru/development/`,
  `${base}/ru/components/CMPSOILWATER/`,
  `${base}/ru/evidence/`,
  `${base}/ru/community/`,
  `${base}/ru/open-work/`,
  `${base}/ru/graphs/GP_PP_AB_VERIFIED_ALL/`,
]) {
  test(`${path} has no automated WCAG A/AA violations`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.ok()).toBe(true);
    await expect(page.locator("main")).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(wcagTags).analyze();
    expect(results.violations).toEqual([]);
  });
}

test("home identifies the allowlist build as a preview, not a fixture", async ({
  page,
}) => {
  await page.goto(`${base}/ru/`);
  await expect(page.getByRole("note")).toContainText(
    "Кандидат публичного выпуска",
  );
  await expect(page.getByRole("note")).toContainText("3.0.0-rc.1+20260808");
  await expect(page.locator("main")).not.toContainText("SYN ·");
  await expect(page.locator("main")).not.toContainText("STEST");
  await expect(page.locator(".vnext-question-routes li")).toHaveCount(5);
});

test("real component profile exposes four bounded evidence lines", async ({
  page,
}) => {
  await page.goto(`${base}/ru/components/CMPSOILWATER/`);
  await expect(page.locator(".line-state")).toHaveCount(4);
  await expect(page.locator("main")).toContainText("scientific_model");
  await expect(page.locator("main")).toContainText("software");
  await expect(page.locator("main")).toContainText("data");
  await expect(page.locator("main")).toContainText("validation");
  await expect(page.locator("main")).toContainText("bibliographic_");
});

test("real open-work page exposes all bounded gap candidates", async ({
  page,
}) => {
  await page.goto(`${base}/ru/open-work/`);
  await expect(
    page.locator(".open-work-list").nth(1).locator("li"),
  ).toHaveCount(5);
  await expect(page.locator("main")).toContainText("не оценка готовности");
  await expect(page.locator("main")).toContainText("GAP0B250BAEEBA41575");
});

test("expert graph retains interactive, tabular and static alternatives", async ({
  page,
}) => {
  await page.goto(`${base}/ru/graphs/GP_PP_AB_VERIFIED_ALL/`);
  await expect(
    page.getByRole("button", { name: "Загрузить интерактивный граф" }),
  ).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Доступная таблица связей" }),
  ).toBeVisible();
  await expect(
    page.locator('a[href$="/static/gp_pp_ab_verified_all.svg"]'),
  ).toBeVisible();
  await expect(
    page.locator('a[href$="/static/gp_pp_ab_verified_all.png"]'),
  ).toBeVisible();
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("core map, evidence and graph alternatives remain navigable", async ({
    page,
  }) => {
    await page.goto(`${base}/en/components/`);
    await expect(page.locator("[data-view-panel]")).toHaveCount(5);
    await expect(
      page.getByRole("link", { name: /Open component/u }),
    ).not.toHaveCount(0);

    await page.goto(`${base}/en/evidence/`);
    await expect(page.locator("[data-evidence-row]")).toHaveCount(117);

    await page.goto(`${base}/en/graphs/GP_PP_AB_VERIFIED_ALL/`);
    await expect(
      page.getByRole("region", { name: "Accessible relation table" }),
    ).toBeVisible();
  });
});
