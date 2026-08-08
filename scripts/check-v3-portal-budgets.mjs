import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { gzipSync } from "node:zlib";

const dist = resolve(
  process.env.PORTAL_DIST_ROOT ?? join("tests", ".tmp", "v3-portal", "dist"),
);
const base = "/agrotool-knowledge-portal/";

async function initialJavaScript(relativePage) {
  const htmlPath = join(dist, relativePage, "index.html");
  const html = await readFile(htmlPath, "utf8");
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gu)];
  const payloads = [];
  const sources = [];
  for (const [, attributes, inline] of scripts) {
    const source = attributes.match(/\bsrc=["']([^"']+)["']/u)?.[1];
    if (source) {
      if (!source.startsWith(base)) continue;
      const asset = source.slice(base.length);
      payloads.push(await readFile(join(dist, asset)));
      sources.push(source);
    } else if (inline.trim()) {
      payloads.push(Buffer.from(inline));
      sources.push("inline");
    }
  }
  const combined = Buffer.concat(payloads);
  return {
    bytes: combined.byteLength,
    gzipBytes: gzipSync(combined, { level: 9 }).byteLength,
    sources,
    html,
  };
}

const home = await initialJavaScript("en");
const componentMap = await initialJavaScript(join("en", "components"));
const budgets = {
  home: 150 * 1024,
  componentMap: 100 * 1024,
};

if (home.gzipBytes > budgets.home) {
  throw new Error(`Home JavaScript ${home.gzipBytes} exceeds 150 KiB gzip`);
}
if (componentMap.gzipBytes > budgets.componentMap) {
  throw new Error(
    `Component map JavaScript ${componentMap.gzipBytes} exceeds 100 KiB gzip`,
  );
}
if (/cytoscape|GraphProjectionView/u.test(home.html)) {
  throw new Error("Home page eagerly references expert graph JavaScript");
}

console.log(
  `V3_PORTAL_BUDGETS_OK home_js_gzip=${home.gzipBytes} component_map_js_gzip=${componentMap.gzipBytes}`,
);
