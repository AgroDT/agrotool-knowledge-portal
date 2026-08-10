import { chromium } from "@playwright/test";
import { readFile, readdir, stat, writeFile } from "node:fs/promises";
import { extname, join, relative, resolve, sep } from "node:path";
import { gzipSync } from "node:zlib";

const dist = resolve(process.env.PORTAL_DIST_ROOT ?? "dist");
const base = "/agrotool-knowledge-portal";
const locales = ["ru", "en", "es", "zh-Hans"];
const KiB = 1024;
const limits = {
  core: {
    htmlRaw: 250 * KiB,
    htmlGzip: 80 * KiB,
    domNodes: 2_000,
    focusable: 80,
    initialRows: 50,
    viewportHeights: 12,
  },
  detail: {
    htmlRaw: 500 * KiB,
    htmlGzip: 150 * KiB,
    domNodes: 3_500,
    focusable: 120,
    initialRows: 100,
    viewportHeights: 24,
  },
  initialJsGzip: {
    home: 150 * KiB,
    componentMap: 100 * KiB,
    evidence: 100 * KiB,
    graphIndex: 100 * KiB,
  },
  lazyGraphJsGzip: 250 * KiB,
  artifactsGzip: {
    clusterManifest: 500 * KiB,
    clusterDetail: 250 * KiB,
    graphFacets: 250 * KiB,
    searchIndex: 750 * KiB,
  },
  taskTabsAfterSkip: 3,
};

const failures = [];
const report = {
  format_version: "1.0.0",
  scope: "production-static-build",
  limits,
  html: {},
  javascript: {},
  artifacts: {},
  routes: [],
  status: "pending",
};
const portalBuild = JSON.parse(
  await readFile(join(dist, "portal-build.json"), "utf8"),
);

function fail(message) {
  failures.push(message);
}

async function filesUnder(root) {
  const files = [];
  async function visit(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) await visit(path);
      else files.push(path);
    }
  }
  await visit(root);
  return files.sort((left, right) => left.localeCompare(right, "en"));
}

function isGraphDetail(path) {
  return /\/(?:ru|en|es|zh-Hans)\/graphs\/GP_[^/]+\/index\.html$/u.test(
    `/${path.replaceAll("\\", "/")}`,
  );
}

const htmlFiles = (await filesUnder(dist)).filter(
  (path) => path.endsWith(`${sep}index.html`) || path.endsWith("/index.html"),
);
const htmlMaxima = {
  core: { raw: 0, gzip: 0, path: "" },
  detail: { raw: 0, gzip: 0, path: "" },
};
for (const path of htmlFiles) {
  const relativePath = relative(dist, path).replaceAll(sep, "/");
  const kind = isGraphDetail(relativePath) ? "detail" : "core";
  const content = await readFile(path);
  const raw = content.byteLength;
  const gzip = gzipSync(content, { level: 9 }).byteLength;
  if (raw > htmlMaxima[kind].raw) {
    htmlMaxima[kind].raw = raw;
    htmlMaxima[kind].path = relativePath;
  }
  htmlMaxima[kind].gzip = Math.max(htmlMaxima[kind].gzip, gzip);
  if (raw > limits[kind].htmlRaw)
    fail(`${relativePath}: raw HTML ${raw} > ${limits[kind].htmlRaw}`);
  if (gzip > limits[kind].htmlGzip)
    fail(`${relativePath}: gzip HTML ${gzip} > ${limits[kind].htmlGzip}`);
}
report.html = { pages: htmlFiles.length, maxima: htmlMaxima };

async function initialJavaScript(relativePage) {
  const html = await readFile(join(dist, relativePage, "index.html"), "utf8");
  const payloads = [];
  const sources = [];
  for (const match of html.matchAll(
    /<script\b([^>]*)>([\s\S]*?)<\/script>/gu,
  )) {
    const source = match[1].match(/\bsrc=["']([^"']+)["']/u)?.[1];
    if (source?.startsWith(`${base}/`)) {
      payloads.push(await readFile(join(dist, source.slice(base.length + 1))));
      sources.push(source);
    } else if (!source && match[2].trim()) {
      payloads.push(Buffer.from(match[2]));
      sources.push("inline");
    }
  }
  const combined = Buffer.concat(payloads);
  return {
    raw: combined.byteLength,
    gzip: gzipSync(combined, { level: 9 }).byteLength,
    sources,
  };
}

const jsRoutes = {
  home: "en",
  componentMap: join("en", "components"),
  evidence: join("en", "evidence"),
  graphIndex: join("en", "graphs"),
};
for (const [name, path] of Object.entries(jsRoutes)) {
  const result = await initialJavaScript(path);
  report.javascript[name] = result;
  if (result.gzip > limits.initialJsGzip[name])
    fail(
      `${name}: initial JavaScript ${result.gzip} > ${limits.initialJsGzip[name]}`,
    );
}
const jsAssets = (await filesUnder(join(dist, "_astro"))).filter(
  (path) => extname(path) === ".js",
);
let maxJsAsset = { path: "", raw: 0, gzip: 0 };
for (const path of jsAssets) {
  const content = await readFile(path);
  const entry = {
    path: relative(dist, path).replaceAll(sep, "/"),
    raw: content.byteLength,
    gzip: gzipSync(content, { level: 9 }).byteLength,
  };
  if (entry.gzip > maxJsAsset.gzip) maxJsAsset = entry;
}
report.javascript.max_asset = maxJsAsset;
if (maxJsAsset.gzip > limits.lazyGraphJsGzip)
  fail(
    `largest JavaScript asset ${maxJsAsset.gzip} > ${limits.lazyGraphJsGzip}`,
  );

async function artifactMaximum(root, pattern, budget, name) {
  const paths = (await filesUnder(root)).filter((path) => pattern.test(path));
  let maximum = { path: "", raw: 0, gzip: 0 };
  for (const path of paths) {
    const content = await readFile(path);
    const entry = {
      path: relative(dist, path).replaceAll(sep, "/"),
      raw: content.byteLength,
      gzip: gzipSync(content, { level: 9 }).byteLength,
    };
    if (entry.gzip > maximum.gzip) maximum = entry;
    if (entry.gzip > budget)
      fail(`${entry.path}: artifact gzip ${entry.gzip} > ${budget}`);
  }
  report.artifacts[name] = { count: paths.length, maximum };
}

const graphRoot = join(dist, "graph", portalBuild.data_release_id);
await artifactMaximum(
  graphRoot,
  /manifest\.json$/u,
  limits.artifactsGzip.clusterManifest,
  "cluster_manifest",
);
await artifactMaximum(
  join(graphRoot, "clusters"),
  /\.json$/u,
  limits.artifactsGzip.clusterDetail,
  "cluster_details",
);
await artifactMaximum(
  join(graphRoot, "facets"),
  /\.json$/u,
  limits.artifactsGzip.graphFacets,
  "graph_facets",
);
const searchRoot = join(dist, "search", portalBuild.data_release_id);
await artifactMaximum(
  searchRoot,
  /manifest\.json$/u,
  limits.artifactsGzip.searchIndex,
  "search_manifests",
);
await artifactMaximum(
  searchRoot,
  /query-[0-9]+\.json$/u,
  limits.artifactsGzip.searchIndex,
  "search_query_shards",
);
await artifactMaximum(
  searchRoot,
  /answers[/\\].+\.json$/u,
  limits.artifactsGzip.searchIndex,
  "prepared_search_answers",
);

const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".graphml": "application/graphml+xml; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml; charset=utf-8",
};
const routeSpecs = [
  { path: "", kind: "core", primary: ".home-actions .button-link" },
  { path: "catalog/", kind: "core", primary: ".catalogue-grid article a" },
  {
    path: "catalog/works/",
    kind: "core",
    primary: "[data-works-filter] select",
  },
  {
    path: "evidence/",
    kind: "core",
    primary: "[data-evidence-query]",
  },
  ...[
    "development-history",
    "component-state",
    "methods-publications",
    "people-groups",
    "open-work",
  ].map((question) => ({
    path: `evidence/questions/${question}/`,
    kind: "core",
    primary: "[data-answer-state]",
  })),
  {
    path: "community/",
    kind: "core",
    primary: ".community-page-intro .button-link",
  },
  { path: "downloads/", kind: "core", primary: ".download-list a" },
  { path: "graphs/", kind: "core", primary: "#cluster-query" },
  {
    path: "graphs/GP_PP_AB_VERIFIED_ALL/",
    kind: "detail",
    primary: ".graph-page__cluster-link",
  },
];
const viewports = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
];

const browser = await chromium.launch();
try {
  for (const viewport of viewports) {
    const context = await browser.newContext({ viewport });
    await context.route("http://portal/**", async (route) => {
      const url = new URL(route.request().url());
      if (!url.pathname.startsWith(`${base}/`)) {
        await route.fulfill({ status: 404, body: "Not found\n" });
        return;
      }
      const relativeUrl = decodeURIComponent(
        url.pathname.slice(base.length + 1),
      );
      const relativePath = relativeUrl.endsWith("/")
        ? `${relativeUrl}index.html`
        : relativeUrl;
      const path = resolve(dist, relativePath);
      if (path !== dist && !path.startsWith(`${dist}${sep}`)) {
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
    const page = await context.newPage();
    for (const locale of locales) {
      for (const spec of routeSpecs) {
        const url = `${base}/${locale}/${spec.path}`;
        await page.goto(`http://portal${url}`, {
          // Focus and geometry budgets describe the rendered interface. Waiting
          // only for DOMContentLoaded races the external stylesheet and can
          // momentarily count both desktop and mobile navigation variants.
          waitUntil: "load",
        });
        const metrics = await page.evaluate(
          ({ primary, viewportHeight }) => {
            const visible = (element) => {
              const closedDetails = element.closest("details:not([open])");
              if (
                closedDetails &&
                element !== closedDetails.querySelector(":scope > summary")
              )
                return false;
              const style = getComputedStyle(element);
              const rect = element.getBoundingClientRect();
              return (
                style.display !== "none" &&
                style.visibility !== "hidden" &&
                !element.closest("[hidden]") &&
                rect.width > 0 &&
                rect.height > 0
              );
            };
            const focusables = [
              ...document.querySelectorAll(
                'a[href],button,input,select,textarea,summary,[tabindex]:not([tabindex="-1"])',
              ),
            ].filter((element) => visible(element) && !element.disabled);
            const rows = [...document.querySelectorAll("tbody tr")].filter(
              visible,
            );
            const target = document.querySelector(primary);
            return {
              domNodes: document.querySelectorAll("*").length,
              focusable: focusables.length,
              initialRows: rows.length,
              viewportHeights:
                document.documentElement.scrollHeight / viewportHeight,
              primaryTop: target?.getBoundingClientRect().top ?? null,
              primaryInFirstViewport:
                Boolean(target && visible(target)) &&
                target.getBoundingClientRect().top < viewportHeight,
            };
          },
          { primary: spec.primary, viewportHeight: viewport.height },
        );

        await page.keyboard.press("Tab");
        await page.keyboard.press("Enter");
        let taskTabs = null;
        for (let index = 1; index <= limits.taskTabsAfterSkip; index += 1) {
          await page.keyboard.press("Tab");
          const reached = await page
            .locator(spec.primary)
            .first()
            .evaluate(
              (element) =>
                element === document.activeElement ||
                element.contains(document.activeElement),
            );
          if (reached) {
            taskTabs = index;
            break;
          }
        }
        const entry = {
          locale,
          path: spec.path || "/",
          kind: spec.kind,
          viewport: viewport.name,
          ...metrics,
          taskTabsAfterSkip: taskTabs,
        };
        report.routes.push(entry);
        const budget = limits[spec.kind];
        for (const metric of ["domNodes", "focusable", "initialRows"]) {
          if (entry[metric] > budget[metric])
            fail(
              `${locale}/${spec.path} ${viewport.name}: ${metric} ${entry[metric]} > ${budget[metric]}`,
            );
        }
        if (entry.viewportHeights > budget.viewportHeights)
          fail(
            `${locale}/${spec.path} ${viewport.name}: height ${entry.viewportHeights.toFixed(2)} > ${budget.viewportHeights}`,
          );
        if (!entry.primaryInFirstViewport)
          fail(
            `${locale}/${spec.path} ${viewport.name}: primary task is below the first viewport`,
          );
        if (entry.taskTabsAfterSkip === null)
          fail(
            `${locale}/${spec.path} ${viewport.name}: primary task needs more than ${limits.taskTabsAfterSkip} tabs after skip`,
          );
      }
    }
    await context.close();
  }
} finally {
  await browser.close();
}

report.status = failures.length === 0 ? "pass" : "fail";
report.failures = failures;
await writeFile(
  join(dist, "portal-route-budgets.json"),
  `${JSON.stringify(report, null, 2)}\n`,
  "utf8",
);
if (failures.length > 0) {
  throw new Error(`Portal route budgets failed:\n${failures.join("\n")}`);
}
console.log(
  `PORTAL_ROUTE_BUDGETS_OK html=${htmlFiles.length} routes=${report.routes.length} report=dist/portal-route-budgets.json`,
);
