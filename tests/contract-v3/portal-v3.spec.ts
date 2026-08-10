import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { stat } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";

const base = "/agrotool-knowledge-portal";
const distRoot = resolve("tests", ".tmp", "v3-portal", "dist");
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
  `${base}/ru/components/CMPWATER/`,
  `${base}/ru/evidence/`,
  `${base}/ru/community/`,
  `${base}/ru/open-work/`,
  `${base}/ru/graphs/GPTEST001/`,
]) {
  test(`${path} has no automated WCAG A/AA violations`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.ok()).toBe(true);
    await expect(page.locator("main")).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(wcagTags).analyze();
    expect(results.violations).toEqual([]);
  });
}

test("home exposes five question-led routes and URL-addressable component views", async ({
  page,
}) => {
  await page.goto(`${base}/ru/`);
  await expect(
    page.getByRole("heading", {
      name: "Карта модели, состояния и доказательств",
    }),
  ).toBeVisible();
  await expect(page.locator(".vnext-question-routes li")).toHaveCount(5);
  await expect(
    page.locator(
      '.vnext-question-routes a[href$="/ru/evidence/questions/development-history/"]',
    ),
  ).toHaveCount(1);
  await expect(page.getByRole("note")).toContainText(
    "не описывают реальное состояние AgroTool",
  );

  const select = page.getByLabel("Представление карты");
  await expect(select).toHaveValue("CVOVERVIEW");
  await select.selectOption("CVSCIENTIFIC");
  await expect(page).toHaveURL(/component_view=CVSCIENTIFIC/u);
  await expect(page.locator('[data-view-panel="CVSCIENTIFIC"]')).toBeVisible();
  await expect(page.locator('[data-view-panel="CVOVERVIEW"]')).toBeHidden();
  if (process.env.CAPTURE_V3 === "1") {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.screenshot({
      path: "tests/.tmp/v3-portal/home-desktop.png",
      fullPage: true,
    });
  }
});

test("development stages remain evidence-bounded and line-specific", async ({
  page,
}) => {
  await page.goto(`${base}/ru/development/`);
  await expect(
    page.getByRole("heading", { name: "Развитие AgroTool" }),
  ).toBeVisible();
  await expect(page.locator("main")).toContainText("HSTEST001");
  await expect(page.locator("main")).toContainText(
    "scientific_model, software",
  );
  await expect(page.locator("main")).toContainText("Рабочая гипотеза");
  await expect(page.getByRole("link", { name: "ETEST003" })).toHaveAttribute(
    "href",
    /\/evidence\/\?q=ETEST003$/u,
  );
});

test("invalid component view is explicit and resolves to the default", async ({
  page,
}) => {
  await page.goto(`${base}/en/components/?component_view=DOES_NOT_EXIST`);
  await expect(page.locator("[data-invalid-view]")).toBeVisible();
  await expect(page.locator("[data-invalid-view]")).toContainText(
    "absent from this release",
  );
  await expect(page.getByLabel("Map view")).toHaveValue("CVOVERVIEW");
  await expect(page).toHaveURL(/component_view=CVOVERVIEW/u);
});

test("all vNext locale routes render localized interface copy", async ({
  page,
}) => {
  for (const [locale, title] of [
    ["en", "A map of the model, state, and evidence"],
    ["es", "Mapa del modelo, estado y evidencia"],
    ["zh-Hans", "模型、状态与证据地图"],
  ]) {
    await page.goto(`${base}/${locale}/`);
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
    await expect(page.locator("main")).not.toContainText(
      "Карта модели, состояния и доказательств",
    );
  }
});

test("component profile keeps four lines, unknown and conflicts distinct", async ({
  page,
}) => {
  await page.goto(`${base}/ru/components/CMPWATER/`);
  await expect(page.locator(".line-state")).toHaveCount(4);
  await expect(page.locator('.line-state[data-state="unknown"]')).toContainText(
    "data",
  );
  await expect(page.locator('.line-state[data-state="unknown"]')).toContainText(
    "Портал не делает отрицательного вывода",
  );
  await expect(
    page.locator('.line-state[data-state="conflict"]'),
  ).toContainText("validation");
  await expect(
    page.locator('.line-state[data-state="conflict"]'),
  ).toContainText("supported");
  await expect(
    page.locator('.line-state[data-state="conflict"]'),
  ).toContainText("mixed");
  await expect(page.getByRole("link", { name: "ETEST012" })).toHaveAttribute(
    "href",
    /\/evidence\/\?q=ETEST012$/u,
  );
  if (process.env.CAPTURE_V3 === "1") {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({
      path: "tests/.tmp/v3-portal/component-mobile.png",
      fullPage: true,
    });
  }
});

test("extractive evidence search exposes the claim and explicit answer states", async ({
  page,
}) => {
  await page.goto(`${base}/ru/evidence/`);
  await expect(page.locator(".prepared-question-routes li")).toHaveCount(5);
  await expect(page.locator("[data-evidence-row]").first()).toContainText(
    "Синтетический источник явно называет направленную роль.",
  );
  await expect(page.locator("[data-answer]")).toHaveAttribute(
    "data-answer-state",
    "partial",
  );

  const query = page.getByLabel("Термин, ID, тип утверждения или источник");
  await query.fill("ETEST012");
  await expect(page.locator("[data-search-status]")).toHaveText("1 / 13");
  await expect(page.locator("[data-evidence-row]:visible")).toHaveCount(1);
  await expect(page.locator("[data-evidence-row]:visible")).toContainText(
    "A second synthetic validation record reports mixed evidence.",
  );
  await expect(page.locator("[data-answer]")).toHaveAttribute(
    "data-answer-state",
    "positive",
  );
  await expect(page).toHaveURL(/q=ETEST012/u);

  await query.fill("NO_SUCH_EVIDENCE");
  await expect(page.locator("[data-search-status]")).toHaveText("0 / 13");
  await expect(page.locator("[data-search-empty]")).toBeVisible();
  await expect(page.locator("[data-answer]")).toHaveAttribute(
    "data-answer-state",
    "no_answer",
  );
});

test("people and open work avoid inferred leadership and readiness claims", async ({
  page,
}) => {
  await page.goto(`${base}/ru/community/`);
  await expect(page.getByText("Researcher Alpha")).toBeVisible();
  await expect(page.getByText("Researcher Gamma")).toHaveCount(0);
  await expect(page.locator("main")).toContainText("без primary");
  await expect(page.locator("main")).toContainText(
    "не превращаются в утверждение о лидерстве",
  );

  await page.goto(`${base}/ru/open-work/`);
  await expect(page.locator("main")).toContainText("GAPVALID001");
  await expect(page.locator("main")).toContainText("GAPCOVER001");
  await expect(page.locator("main")).toContainText("ISTEST001");
  await expect(page.locator("main")).toContainText("не оценка готовности");
  await expect(page.locator("main")).toContainText("2026-08-07T12:00:00Z");
});

test("mobile navigation is collapsed and uses a native disclosure", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${base}/ru/`);
  const disclosure = page.locator(".navigation-disclosure");
  const summary = disclosure.locator("summary");
  await expect(summary).toBeVisible();
  await expect(disclosure).not.toHaveAttribute("open", "");
  const componentLink = disclosure.getByRole("link", {
    name: "Компоненты",
    exact: true,
  });
  await expect(componentLink).not.toBeVisible();
  await summary.click();
  await expect(disclosure).toHaveAttribute("open", "");
  await expect(componentLink).toBeVisible();
  await expect(disclosure.getByRole("link", { name: "English" })).toBeVisible();
});

test("expert graph retains interactive, tabular and static equivalents", async ({
  page,
}) => {
  await page.goto(`${base}/ru/graphs/GPTEST001/`);
  await expect(
    page.getByRole("button", { name: "Загрузить интерактивный граф" }),
  ).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Доступная таблица связей" }),
  ).toBeVisible();
  await expect(page.locator('a[href$="/static/gptest001.svg"]')).toBeVisible();
  await expect(page.locator('a[href$="/static/gptest001.png"]')).toBeVisible();
  await expect(page.locator("[data-node-row]")).not.toHaveCount(0);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("core map, evidence and graph alternatives remain navigable", async ({
    page,
  }) => {
    await page.goto(`${base}/en/components/`);
    await expect(page.locator("[data-view-panel]")).toHaveCount(2);
    await expect(
      page.getByRole("link", { name: /Open component/u }),
    ).not.toHaveCount(0);

    await page.goto(`${base}/en/evidence/`);
    await expect(page.locator("[data-evidence-row]")).toHaveCount(13);
    await expect(page.locator("[data-evidence-row]").first()).toContainText(
      "The synthetic source explicitly names the directed role.",
    );

    await page.goto(`${base}/en/graphs/GPTEST001/`);
    await expect(
      page.getByRole("region", { name: "Accessible relation table" }),
    ).toBeVisible();
    await expect(
      page.locator('a[href$="/static/gptest001.svg"]'),
    ).toBeVisible();
  });
});
