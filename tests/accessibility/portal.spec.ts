import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { readFile, stat } from "node:fs/promises";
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
  {
    path: `${base}/ru/catalog/group_versions/GV2D24B75E7A2E4F56/`,
  },
  { path: `${base}/ru/search/` },
  ...[
    "development-history",
    "component-state",
    "methods-publications",
    "people-groups",
    "open-work",
  ].map((id) => ({ path: `${base}/ru/evidence/questions/${id}/` })),
  { path: `${base}/ru/community/` },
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

test("canonical and UI schemas are published at their IDs", async ({
  page,
}) => {
  for (const path of [
    `${base}/schemas/v1/graphs.schema.json`,
    `${base}/schemas/v2/historical_stages.schema.json`,
    `${base}/schemas/v4/component_version_contexts.schema.json`,
    `${base}/schemas/v4/public-data.schema.json`,
    `${base}/schemas/ui/owner-acceptance.schema.json`,
    `${base}/schemas/ui/component-state-resolutions.schema.json`,
  ]) {
    const response = await page.goto(path);
    expect(response?.ok()).toBe(true);
    expect(response?.headers()["content-type"]).toContain("json");
    const schema = JSON.parse((await response?.text()) ?? "{}");
    expect(schema.$id).toContain(path.slice(base.length));
  }
});

for (const { path, contentSelector } of [
  {
    path: `${base}/ru/graphs/GP_PP_AB_VERIFIED_ALL/`,
    contentSelector: ".graph-projection > :not(.graph-equivalents)",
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

test("catalogue cards name their collections and works filters keep URL state", async ({
  page,
}) => {
  await page.goto(`${base}/ru/catalog/`);
  await expect(page.locator(".catalogue-grid article h2")).toHaveCount(8);
  await expect(page.locator(".catalogue-grid")).toContainText("Публикации");
  await expect(page.locator(".catalogue-grid")).toContainText("Персоны");

  await page.goto(`${base}/ru/catalog/works/`);
  await page.getByLabel("Год").selectOption("2002");
  await page.getByRole("button", { name: "Применить" }).click();
  await expect(page.locator("[data-works-filter-status]")).toContainText(
    "публикаций найдено",
  );
  await expect(page).toHaveURL(/year=2002/u);
  const results = page.locator("[data-work-results] .record-list li");
  await expect(results.first()).toContainText("2002");
  expect(await results.count()).toBeLessThanOrEqual(50);
});

test("primary records localize enums and expose reproducible group parameters", async ({
  page,
}) => {
  await page.goto(`${base}/ru/catalog/works/W000001/`);
  await expect(page.locator("main")).toContainText("Статья в журнале");
  await expect(page.locator("main")).toContainText(
    "Локальный полный текст проверен",
  );
  await expect(page.locator("main")).not.toContainText("journal_article");
  await expect(page.locator("main")).not.toContainText(
    "local_fulltext_verified",
  );

  await page.goto(`${base}/ru/catalog/group_versions/GV2D24B75E7A2E4F56/`);
  const parameters = page.getByRole("heading", {
    name: "Параметры воспроизводимого алгоритма",
  });
  await expect(parameters).toBeVisible();
  const section = parameters.locator("xpath=ancestor::section");
  await expect(section).toContainText("100/100");
  await expect(section).toContainText("louvain");
  await expect(section).toContainText("leiden");
  await expect(section).toContainText("networkx");
  await expect(section).toContainText("0.8 / 0.6");
  await expect(section).toContainText("A — ядро");

  await page.goto(`${base}/ru/catalog/groups/G00EAD57F4521E0BE/`);
  await expect(page.locator("main")).toContainText("Группы-предшественники");
  await expect(page.locator("main")).toContainText("Группы-продолжатели");
  await expect(page.locator("main")).toContainText(
    "это не доказывает их отсутствие",
  );
  await expect(
    page.getByRole("heading", { name: "Публичное основание" }),
  ).toBeVisible();
  await expect(page.locator('a[href*="/catalog/sources/"]')).not.toHaveCount(0);

  await page.goto(`${base}/ru/catalog/persons/P000001/`);
  await expect(
    page.getByRole("heading", { name: "Описательные сетевые метрики" }),
  ).toBeVisible();
  await expect(page.locator("main")).toContainText("Количество публикаций");
  await expect(page.locator("main")).toContainText("не образуют рейтинг");
  await expect(page.locator("main")).toContainText("R.A. Poluektov");
  await expect(page.locator("main")).toContainText("Источники (36)");
  await expect(
    page.locator('a[href*="/graphs/GP_PP_AB_VERIFIED_ALL/"]'),
  ).not.toHaveCount(0);

  await page.goto(`${base}/ru/catalog/sources/S000001/`);
  await expect(page.locator("main")).toContainText("Первичный источник");
  await expect(page.locator("main")).not.toContainText("primary");

  await page.goto(`${base}/ru/graphs/GP_PP_AB_VERIFIED_ALL/`);
  await expect(page.locator(".graph-state-strip strong").nth(1)).toHaveText(
    "Связи между персонами",
  );
  await expect(page.locator(".graph-state-strip strong").nth(2)).toContainText(
    "A — ядро",
  );
});

test("community is paginated and zero Issue snapshot is explicit", async ({
  page,
}) => {
  await page.goto(`${base}/ru/community/`);
  await expect(page.locator(".community-record-grid article")).toHaveCount(30);
  await expect(page.locator(".pagination")).toContainText("1");
  const firstCard = page.locator(".community-record-grid article").first();
  const detail = firstCard.locator(".community-card-details");
  await detail.locator("summary").click();
  await expect(detail).toHaveAttribute("open", "");
  await expect(detail).toContainText("Подтверждённые роли");
  const results = await new AxeBuilder({ page })
    .include(".community-record-grid")
    .withTags(wcagTags)
    .analyze();
  expect(results.violations).toEqual([]);

  await page.goto(`${base}/ru/open-work/`);
  await expect(page.locator(".open-work-empty")).toContainText(
    "В этом снимке нет записей Issues",
  );
  await expect(page.locator(".open-work-empty")).toContainText(
    "не делает live-запрос к GitHub",
  );
});

test("claim-first evidence search reaches records outside the initial page", async ({
  page,
}) => {
  const portalBuild = JSON.parse(
    await readFile(resolve(distRoot, "portal-build.json"), "utf8"),
  ) as { data_release_id: string };
  const manifestRoot = resolve(
    distRoot,
    "search",
    portalBuild.data_release_id,
    "en",
  );
  const manifest = JSON.parse(
    await readFile(resolve(manifestRoot, "manifest.json"), "utf8"),
  ) as {
    shards: Array<{ path: string; count: number }>;
  };
  const entries = (
    await Promise.all(
      manifest.shards.map(async (descriptor) => {
        const shard = JSON.parse(
          await readFile(resolve(manifestRoot, descriptor.path), "utf8"),
        ) as {
          entries: Array<{
            id: string;
            summary: { text: string };
            facets: {
              entityTypes: string[];
              years: string[];
              languages: string[];
              documentTypes: string[];
              authorIds: string[];
              layers: string[];
              componentIds: string[];
              statuses: string[];
            };
          }>;
        };
        expect(shard.entries).toHaveLength(descriptor.count);
        return shard.entries;
      }),
    )
  ).flat();
  const target = entries.at(-1);
  expect(target).toBeTruthy();

  await page.goto(`${base}/en/evidence/`);
  await expect(page.locator("[data-evidence-row]")).toHaveCount(10);
  await page.locator("[data-evidence-query]").fill(target?.id ?? "");
  await expect(page.locator("[data-search-status]")).toContainText("1 /");
  await expect(page.locator("[data-evidence-row]")).toHaveCount(1);
  await expect(page.locator("[data-evidence-row] h3")).toContainText(
    target?.summary.text ?? "",
  );

  await page.goto(`${base}/en/evidence/page/2/`);
  await expect(page.locator("[data-evidence-row]")).toHaveCount(10);
  await expect(page.locator("[data-evidence-row]").first()).toHaveAttribute(
    "data-evidence-id",
    entries[10]?.id ?? "",
  );

  const faceted = entries.find(
    (entry) =>
      entry.facets.years.length > 0 &&
      entry.facets.languages.length > 0 &&
      entry.facets.documentTypes.length > 0 &&
      entry.facets.authorIds.length > 0 &&
      entry.facets.layers.length > 0 &&
      entry.facets.componentIds.length > 0 &&
      entry.facets.statuses.length > 0,
  );
  expect(faceted).toBeTruthy();
  await page.goto(`${base}/en/evidence/`);
  await page.getByText("Advanced filters").click();
  await page.locator('[name="entity"]').selectOption("evidence");
  await page
    .locator('[name="year"]')
    .selectOption(faceted?.facets.years[0] ?? "");
  await page
    .locator('[name="lang"]')
    .selectOption(faceted?.facets.languages[0] ?? "");
  await page
    .locator('[name="type"]')
    .selectOption(faceted?.facets.documentTypes[0] ?? "");
  await page
    .locator('[name="author"]')
    .fill(faceted?.facets.authorIds[0] ?? "");
  await page
    .locator('[name="layer"]')
    .selectOption(faceted?.facets.layers[0] ?? "");
  await page
    .locator('[name="component"]')
    .selectOption(faceted?.facets.componentIds[0] ?? "");
  await page
    .locator('[name="status"]')
    .selectOption(faceted?.facets.statuses[0] ?? "");
  await page.locator("[data-evidence-query]").fill(faceted?.id ?? "");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(page.locator("[data-evidence-row]")).toHaveCount(1);
  for (const parameter of [
    "q",
    "entity",
    "year",
    "lang",
    "type",
    "author",
    "layer",
    "component",
    "status",
  ]) {
    await expect(page).toHaveURL(new RegExp(`[?&]${parameter}=`));
  }
});

test("all prepared D-30 answers start in the first desktop and mobile viewport", async ({
  page,
}) => {
  const flowIds = [
    "development-history",
    "component-state",
    "methods-publications",
    "people-groups",
    "open-work",
  ];
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(viewport);
    for (const id of flowIds) {
      await page.goto(`${base}/ru/evidence/questions/${id}/`);
      const answer = page.locator("[data-answer-state]");
      await expect(answer).toBeVisible();
      const box = await answer.boundingBox();
      expect(box?.y).toBeLessThan(viewport.height);
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);
      await expect(answer.locator("details")).toBeVisible();
      await expect(answer.locator("a.button-link")).toBeVisible();
    }
  }
});

test("cluster-first graph loads an addressable detail chunk on demand", async ({
  page,
}) => {
  await page.goto(`${base}/en/graphs/`);
  await expect(page.locator("main h1")).toContainText(
    "Research graph by thematic cluster",
  );
  await expect(page.locator("[data-cluster-card]")).toHaveCount(21);
  const first = page.locator("[data-cluster-card]").first();
  const clusterId = await first.getAttribute("data-cluster-id");
  await first
    .getByRole("button", { name: "Show short membership preview" })
    .click();
  await expect(first.locator("[data-cluster-preview]")).toBeVisible();
  await expect(
    first.locator("[data-cluster-preview] li").first(),
  ).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`expanded=${clusterId}`));

  await first.getByRole("link", { name: /Open cluster/u }).click();
  await expect(page.locator(".cluster-detail h1")).toBeVisible();
  await expect(page.locator(".cluster-detail table").first()).toBeVisible();
});

test("large inventories and graph equivalents expose bounded first pages", async ({
  page,
}) => {
  await page.goto(`${base}/en/downloads/`);
  await expect(page.locator("#artifact-inventory + p")).toContainText("1");
  await expect(
    page.locator("#artifact-inventory ~ .table-scroll tbody tr"),
  ).toHaveCount(50);
  await expect(page.locator(".pagination")).toContainText("Next");

  await page.goto(`${base}/en/graphs/GP_PP_AB_VERIFIED_ALL/`);
  await expect(page.locator("[data-node-row]")).toHaveCount(18);
  await expect(page.locator("[data-edge-row]")).toHaveCount(18);
  await expect(page.locator('a[href*="/nodes/page/2/"]')).toBeVisible();
  await expect(page.locator('a[href*="/edges/page/2/"]')).toBeVisible();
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

test("multiple memberships use deterministic segmented outlines with a text equivalent", async ({
  page,
}) => {
  await page.goto(
    `${base}/en/graphs/GP_PP_AB_VERIFIED_ALL/?include_peripheral=1`,
  );
  await page.locator(".graph-legend > summary").click();
  await expect(page.getByText("Solid segment: core membership.")).toBeVisible();
  await expect(
    page.getByText("Dashed segment: peripheral membership."),
  ).toBeVisible();
  await expect(
    page.locator('[data-node-row][data-node-id="P000007"]'),
  ).toContainText(/GV[^,]+, GV/u);

  await page.getByRole("button", { name: "Load interactive graph" }).click();
  await expect(page.locator("[data-graph-island]")).toHaveAttribute(
    "data-segmented-membership-nodes",
    /^[1-9]\d*$/u,
  );
  await expect(page.locator("[data-graph-island]")).toHaveAttribute(
    "data-label-policy",
    "on-demand",
  );
});

test("time-range sliders synchronize canonical year fields and the shareable URL", async ({
  page,
}) => {
  await page.goto(`${base}/en/graphs/GP_PP_AB_VERIFIED_ALL/`);
  const timeline = page.getByRole("group", {
    name: "Quick time-range selection",
  });
  const fromRange = timeline.locator("[data-from-range]");
  const toRange = timeline.locator("[data-to-range]");

  await fromRange.fill("2000");
  await toRange.fill("2020");
  await expect(page.locator('input[name="from"]')).toHaveValue("2000");
  await expect(page.locator('input[name="to"]')).toHaveValue("2020");
  await expect(page.locator('select[name="stage"]')).toHaveValue("custom");
  await expect(timeline.locator("[data-from-range-output]")).toHaveText("2000");
  await expect(timeline.locator("[data-to-range-output]")).toHaveText("2020");

  await page
    .getByRole("button", { name: "Apply and update shareable URL" })
    .click();
  await expect(page).toHaveURL(/stage=custom/u);
  await expect(page).toHaveURL(/from=2000/u);
  await expect(page).toHaveURL(/to=2020/u);
});

test("interactive graph navigation finds, focuses and clears a node", async ({
  page,
}) => {
  await page.goto(`${base}/en/graphs/GP_PP_AB_VERIFIED_ALL/`);
  await page.getByRole("button", { name: "Load interactive graph" }).click();

  const navigation = page.getByRole("region", {
    name: "Graph projection",
  });
  await expect(navigation).toBeVisible();
  await page.getByLabel("Find a node by label or ID").fill("Полуэктов");
  await page.getByRole("button", { name: "Find and select" }).click();

  await expect(page).toHaveURL(/selected=P000001/);
  await expect(
    page.locator('[data-node-selection][value="P000001"]'),
  ).toBeChecked();
  await expect(page.locator("[data-node-details]")).toContainText("P000001");
  await expect(page.locator("[data-node-detail-type]")).toHaveText("Person");
  await expect(page.locator("[data-node-detail-relations]")).not.toContainText(
    "_",
  );
  await expect(
    page.getByRole("link", { name: "Open entity profile" }),
  ).toHaveAttribute("href", /\/catalog\/persons\/P000001\/$/);

  await page
    .getByRole("button", { name: "Show selection and neighbours" })
    .click();
  await expect(page.locator("[data-graph-island]")).toHaveAttribute(
    "data-focused",
    "true",
  );
  await expect(page.getByRole("button", { name: "Clear focus" })).toBeEnabled();

  await navigation.focus();
  await page.keyboard.press("Escape");
  await expect(page).not.toHaveURL(/selected=/);
  await expect(page.locator("[data-node-details]")).toBeHidden();
});

test("interactive graph restores a selected node from a shared URL", async ({
  page,
}) => {
  await page.goto(`${base}/en/graphs/GP_PP_AB_VERIFIED_ALL/?selected=P000001`);
  await expect(
    page.locator('[data-node-selection][value="P000001"]'),
  ).toBeChecked();
  await page.getByRole("button", { name: "Load interactive graph" }).click();
  await expect(page.locator("[data-node-details]")).toContainText("P000001");
  await expect(
    page.getByRole("button", { name: "Show selection and neighbours" }),
  ).toBeEnabled();
});

test("interactive graph toolbar and canvas shortcuts control the viewport", async ({
  page,
}) => {
  await page.goto(`${base}/en/graphs/GP_PP_AB_VERIFIED_ALL/`);
  await page.getByRole("button", { name: "Load interactive graph" }).click();
  const view = page.locator("[data-graph-view]");
  await expect(view).toHaveAttribute("data-zoom", /\d/u);
  const initialZoom = Number(await view.getAttribute("data-zoom"));

  await page.getByRole("button", { name: "Zoom in" }).click();
  await expect
    .poll(async () => Number(await view.getAttribute("data-zoom")))
    .toBeGreaterThan(initialZoom);

  await view.focus();
  await page.keyboard.press("0");
  await expect(view).toBeFocused();
  await page.getByRole("button", { name: "Fit the full graph" }).click();
});

test("interactive graph navigation controls meet WCAG A/AA after loading", async ({
  page,
}) => {
  await page.goto(`${base}/en/graphs/GP_PP_AB_VERIFIED_ALL/`);
  await page.getByRole("button", { name: "Load interactive graph" }).click();
  await expect(page.locator("[data-graph-navigation]")).toBeVisible();
  const results = await new AxeBuilder({ page })
    .withTags(wcagTags)
    .include("[data-graph-navigation]")
    .include("[data-graph-view]")
    .analyze();
  expect(results.violations).toEqual([]);
});

test("graph workbench keeps filters, canvas, inspector and equivalents navigable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto(`${base}/en/graphs/GP_PP_AB_VERIFIED_ALL/`);

  const workbench = page.locator(".graph-workbench");
  await expect(workbench.locator("[data-graph-controls]")).toBeVisible();
  await expect(workbench.locator("[data-graph-view]")).toBeHidden();
  await expect(workbench.locator(".graph-workbench__inspector")).toBeVisible();
  await expect(page.locator(".graph-equivalents #node-table")).toBeVisible();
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

  await page.getByRole("button", { name: "Load interactive graph" }).click();
  await page.getByLabel("Find a node by label or ID").fill("P000001");
  await page.getByRole("button", { name: "Find and select" }).click();
  await expect(workbench.locator("[data-node-details]")).toContainText(
    "P000001",
  );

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
  const mobileFilterRail = await workbench
    .locator("[data-graph-controls]")
    .evaluate((element) => ({
      clientHeight: element.clientHeight,
      scrollHeight: element.scrollHeight,
    }));
  expect(mobileFilterRail.scrollHeight).toBeGreaterThan(
    mobileFilterRail.clientHeight,
  );
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    ),
  ).toBeLessThanOrEqual(1);
});

for (const { projection, nodeId, collection } of [
  {
    projection: "GP_PP_AB_VERIFIED_ALL",
    nodeId: "P000001",
    collection: "persons",
  },
  {
    projection: "GP_PW_AB_VERIFIED_ALL",
    nodeId: "W000001",
    collection: "works",
  },
  {
    projection: "GP_PC_AB_VERIFIED_ALL",
    nodeId: "T_AGROMETEOROLOGY",
    collection: "topics",
  },
  {
    projection: "GP_PO_ABCD_VERIFIED_ALL",
    nodeId: "O2715E54281EFCCBB",
    collection: "organizations",
  },
]) {
  test(`${projection} supports interactive entity navigation`, async ({
    page,
  }) => {
    await page.goto(`${base}/en/graphs/${projection}/`);
    await page.getByRole("button", { name: "Load interactive graph" }).click();
    await page.getByLabel("Find a node by label or ID").fill(nodeId);
    await page.getByRole("button", { name: "Find and select" }).click();

    await expect(page).toHaveURL(new RegExp(`selected=${nodeId}`));
    await expect(page.locator("[data-node-details]")).toContainText(nodeId);
    await expect(
      page.getByRole("link", { name: "Open entity profile" }),
    ).toHaveAttribute("href", new RegExp(`/${collection}/${nodeId}/$`));
  });
}

test("graph controls round-trip projection and facet state through the URL", async ({
  page,
}) => {
  await page.goto(`${base}/en/graphs/GP_PP_AB_VERIFIED_ALL/`);
  await expect(page).toHaveURL(/locale=en/);
  await expect(page).toHaveURL(/mode=person_person/);
  await page
    .locator('select[name="layers"]')
    .selectOption("A_CORE,B_COMPONENT,C_ECOSYSTEM");
  await page
    .locator('select[name="topics"]')
    .selectOption(["T_SYSTEM_ARCHITECTURE"]);
  await page
    .getByRole("button", { name: "Apply and update shareable URL" })
    .click();
  await expect(page).toHaveURL(/GP_PP_ABC_VERIFIED_ALL/);
  await expect(page).toHaveURL(/topics=T_SYSTEM_ARCHITECTURE/);
  await expect(page.locator('select[name="topics"]')).toHaveValues([
    "T_SYSTEM_ARCHITECTURE",
  ]);
  await expect(page.locator("[data-node-row]:visible")).not.toHaveCount(0);
});

test("keyboard table selection synchronizes the selected node URL state", async ({
  page,
}) => {
  await page.goto(`${base}/en/graphs/GP_PP_AB_VERIFIED_ALL/`);
  const firstSelection = page.locator("[data-node-selection]").first();
  const selectedId = await firstSelection.getAttribute("value");
  await firstSelection.focus();
  await page.keyboard.press("Space");
  await expect(firstSelection).toBeChecked();
  await expect(page).toHaveURL(new RegExp(`selected=${selectedId}`));
});

test("filtered SVG export covers the visible node-table page", async ({
  page,
}) => {
  await page.goto(
    `${base}/en/graphs/GP_PP_AB_VERIFIED_ALL/?topics=T_SYSTEM_ARCHITECTURE`,
  );
  await page.getByRole("button", { name: "Load interactive graph" }).click();
  await expect(
    page.getByRole("button", { name: "Interactive graph loaded" }),
  ).toBeVisible();

  const visibleIds = await page
    .locator("[data-node-row]:visible")
    .evaluateAll((rows) =>
      rows.map((row) => (row as HTMLElement).dataset.nodeId).sort(),
    );
  const downloadPromise = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Export current filtered SVG" })
    .click();
  const download = await downloadPromise;
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  const svg = Buffer.concat(chunks).toString("utf8");
  const exportedIds = [...svg.matchAll(/data-node-id="([^"]+)"/gu)]
    .map((match) => match[1])
    .sort();

  expect(exportedIds.length).toBeGreaterThanOrEqual(visibleIds.length);
  expect(visibleIds.every((id) => exportedIds.includes(id ?? ""))).toBe(true);
});

for (const { label, width } of [
  { label: "200%", width: 640 },
  { label: "400%", width: 320 },
]) {
  test(`graph content reflows without page-level horizontal loss at ${label} zoom equivalent`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${base}/en/graphs/GP_PP_AB_VERIFIED_ALL/`);
    await expect(page.locator("main")).toBeVisible();
    const reflow = await page.evaluate(() => ({
      overflow:
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
      offenders: [...document.querySelectorAll<HTMLElement>("body *")]
        .filter(
          (element) => element.getBoundingClientRect().right > innerWidth + 1,
        )
        .slice(0, 8)
        .map((element) => ({
          tag: element.tagName,
          className: element.className,
          right: Math.round(element.getBoundingClientRect().right),
          scrollWidth: element.scrollWidth,
        })),
      tableAncestors: (() => {
        const result = [];
        let element: HTMLElement | null = document.querySelector("table");
        while (element) {
          result.push({
            tag: element.tagName,
            className: element.className,
            width: Math.round(element.getBoundingClientRect().width),
            clientWidth: element.clientWidth,
            scrollWidth: element.scrollWidth,
            overflowX: getComputedStyle(element).overflowX,
          });
          element = element.parentElement;
        }
        return result;
      })(),
      scrollContainers: [...document.querySelectorAll<HTMLElement>("body *")]
        .filter(
          (element) =>
            element.scrollWidth > element.clientWidth + 1 &&
            getComputedStyle(element).overflowX === "visible",
        )
        .slice(0, 12)
        .map((element) => ({
          tag: element.tagName,
          className: element.className,
          clientWidth: element.clientWidth,
          scrollWidth: element.scrollWidth,
          text: element.textContent?.trim().slice(0, 80),
        })),
    }));
    expect(
      reflow.overflow,
      JSON.stringify({
        offenders: reflow.offenders,
        tableAncestors: reflow.tableAncestors,
        scrollContainers: reflow.scrollContainers,
      }),
    ).toBeLessThanOrEqual(1);
    await expect(page.locator(".table-scroll").first()).toBeVisible();
  });
}

test("graph exposes a coherent screen-reader accessibility tree", async ({
  page,
}) => {
  await page.goto(`${base}/en/graphs/GP_PP_AB_VERIFIED_ALL/`);
  const snapshot = await page.locator("main").ariaSnapshot();
  expect(snapshot).toContain(
    'heading "Person ↔ person · A — core + B — component · 1959–2026" [level=1]',
  );
  expect(snapshot).toContain("GP_PP_AB_VERIFIED_ALL");
  expect(snapshot).toContain('group "Filters and reproducible URL"');
  expect(snapshot).toContain('region "Accessible node table"');
  expect(snapshot).toContain('checkbox "Select:');
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("all five prepared D-30 routes retain answers and public source paths", async ({
    page,
  }) => {
    for (const id of [
      "development-history",
      "component-state",
      "methods-publications",
      "people-groups",
      "open-work",
    ]) {
      await page.goto(`${base}/ru/evidence/questions/${id}/`);
      await expect(page.locator("[data-answer-state]")).toBeVisible();
      await expect(
        page.locator("[data-answer-state] a.button-link"),
      ).toBeVisible();
      expect(
        await page.locator('main a[href*="/catalog/sources/"]').count(),
      ).toBeGreaterThan(0);
    }
  });

  test("core navigation and the graph table remain usable", async ({
    page,
  }) => {
    await page.goto(`${base}/ru/`);
    const navigationDisclosure = page.locator(
      ".navigation-disclosure > summary",
    );
    if (await navigationDisclosure.isVisible()) {
      await navigationDisclosure.click();
    }
    await page
      .getByRole("navigation", { name: "Основная навигация" })
      .getByRole("link", { name: "Компоненты", exact: true })
      .click();
    await expect(page).toHaveURL(new RegExp(`${base}/ru/components/$`));
    await expect(page.locator("main h1")).toContainText("Компоненты");

    await page.goto(`${base}/ru/catalog/works/`);
    await page
      .getByRole("link", { name: "Фильтры без JavaScript", exact: false })
      .click();
    await page.getByRole("link", { name: /^2002 \(/u }).click();
    await expect(page).toHaveURL(/\/catalog\/works\/filter\/year\/2002\/$/u);
    const facetRows = page.locator(".record-list > li");
    await expect(facetRows.first()).toBeVisible();
    expect(await facetRows.count()).toBeLessThanOrEqual(50);
    for (const value of await facetRows.locator("p").allTextContents()) {
      expect(value).toContain("2002");
    }

    await page.goto(`${base}/ru/graphs/`);
    await expect(page).toHaveURL(new RegExp(`${base}/ru/graphs/$`));
    await page.locator("[data-cluster-card] a").first().click();
    await expect(page.locator(".cluster-detail table").first()).toBeVisible();
    await page
      .getByRole("link", { name: /Открыть интерактивную проекцию/u })
      .click();
    await expect(page.locator("#node-table")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Загрузить интерактивный граф" }),
    ).toBeVisible();
  });
});
