import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { stat } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";

const base = "/agrotool-knowledge-portal";
const distRoot = resolve("tests", ".tmp", "v2-portal", "dist");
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
  `${base}/ru/catalog/historical_stages/`,
  `${base}/ru/catalog/historical_stages/HSTEST001/`,
  `${base}/ru/catalog/group_versions/GVTEST001/`,
  `${base}/ru/graphs/GPTEST001/`,
]) {
  test(`${path} builds from v2 and has no automated WCAG A/AA violations`, async ({
    page,
  }) => {
    const response = await page.goto(path);
    expect(response?.ok()).toBe(true);
    await expect(page.locator("main")).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(wcagTags).analyze();
    expect(results.violations).toEqual([]);
  });
}

test("historical stage has a static evidence-bound profile and linked entities", async ({
  page,
}) => {
  await page.goto(`${base}/ru/catalog/historical_stages/HSTEST001/`);
  await expect(
    page.getByRole("heading", { name: "Этап моделирования водного режима" }),
  ).toBeVisible();
  await expect(page.getByRole("note")).toContainText("Рабочая гипотеза");
  await expect(page.getByText("2005–2010")).toBeVisible();
  await expect(
    page.locator('a[href$="/catalog/group_versions/GVTEST001/"]'),
  ).toHaveText("Моделирование водного режима");
  await expect(page.getByText("ETEST003")).toBeVisible();
});

test("named stage, graph table and interactive entity navigation share stable IDs", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto(`${base}/ru/graphs/GPTEST001/`);
  const workbench = page.locator(".graph-workbench");
  await expect(workbench.locator("[data-graph-controls]")).toBeVisible();
  await expect(workbench.locator(".graph-workbench__inspector")).toBeVisible();
  await expect
    .poll(() =>
      workbench.evaluate(
        (element) =>
          getComputedStyle(element)
            .gridTemplateColumns.split(" ")
            .filter(Boolean).length,
      ),
    )
    .toBe(3);

  const stageControl = workbench.locator('select[name="stage"]');
  await expect(stageControl).toHaveValue("HSTEST001");
  await expect(stageControl.locator("option:checked")).toContainText(
    "Этап моделирования водного режима",
  );
  await expect(
    page.locator(
      '.graph-equivalents [data-node-row][data-node-id="HSTEST001"]',
    ),
  ).toHaveAttribute("data-node-type", "historical_stage");
  await expect(
    page.locator('[data-node-row][data-node-id="GVTEST001"] a'),
  ).toHaveAttribute("href", /\/catalog\/group_versions\/GVTEST001\/$/u);

  await page
    .getByRole("button", { name: "Загрузить интерактивный граф" })
    .click();
  await page.getByLabel("Найти узел по названию или ID").fill("HSTEST001");
  await page.getByRole("button", { name: "Найти и выбрать" }).click();
  await expect(page).toHaveURL(/stage=HSTEST001/u);
  await expect(page).toHaveURL(/selected=HSTEST001/u);
  await expect(page.locator("[data-node-details]")).toContainText("HSTEST001");
  await expect(
    page.getByRole("link", { name: "Открыть карточку сущности" }),
  ).toHaveAttribute("href", /\/catalog\/historical_stages\/HSTEST001\/$/u);

  await page.setViewportSize({ width: 390, height: 844 });
  await expect
    .poll(() =>
      workbench.evaluate(
        (element) =>
          getComputedStyle(element)
            .gridTemplateColumns.split(" ")
            .filter(Boolean).length,
      ),
    )
    .toBe(1);
  await expect(stageControl).toHaveValue("HSTEST001");
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    ),
  ).toBeLessThanOrEqual(1);
});

test("v2 search finds a working-hypothesis stage only after explicit opt-in", async ({
  page,
}) => {
  await page.goto(`${base}/ru/search/`);
  await page.getByRole("searchbox").fill("HSTEST001");
  await page.getByRole("button", { name: "Найти" }).click();
  await expect(page.locator("#search-results li")).toHaveCount(0);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Найти" }).click();
  await expect(
    page.getByRole("link", { name: "Этап моделирования водного режима" }),
  ).toHaveAttribute("href", /\/catalog\/historical_stages\/HSTEST001\/$/u);
});
