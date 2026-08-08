import { access, readFile, readdir } from "node:fs/promises";
import { dirname, extname, join, relative, resolve } from "node:path";

const repositoryRoot = resolve(import.meta.dirname, "..");
const distRoot = process.env.PORTAL_DIST_ROOT
  ? resolve(repositoryRoot, process.env.PORTAL_DIST_ROOT)
  : join(repositoryRoot, "dist");
const basePath = "/agrotool-knowledge-portal";
const locales = ["ru", "en", "es", "zh-Hans"];

async function filesRecursively(root) {
  const files = [];
  for (const entry of await readdir(root, { withFileTypes: true })) {
    const path = join(root, entry.name);
    if (entry.isDirectory()) files.push(...(await filesRecursively(path)));
    else files.push(path);
  }
  return files;
}

function targetOnDisk(source, rawUrl) {
  const withoutFragment = rawUrl.split("#", 1)[0].split("?", 1)[0];
  if (!withoutFragment) return null;
  if (/^(?:[a-z]+:|\/\/)/iu.test(withoutFragment)) return null;

  let target;
  if (withoutFragment.startsWith(`${basePath}/`)) {
    target = join(
      distRoot,
      decodeURIComponent(withoutFragment.slice(basePath.length + 1)),
    );
  } else if (withoutFragment === basePath) {
    target = distRoot;
  } else if (withoutFragment.startsWith("/")) {
    throw new Error(`Path escapes configured base: ${rawUrl}`);
  } else {
    target = resolve(dirname(source), decodeURIComponent(withoutFragment));
  }
  if (!target.startsWith(distRoot)) {
    throw new Error(`Path escapes dist: ${rawUrl}`);
  }
  if (withoutFragment.endsWith("/") || extname(target) === "") {
    return join(target, "index.html");
  }
  return target;
}

const htmlFiles = (await filesRecursively(distRoot)).filter((path) =>
  path.endsWith(".html"),
);
const missing = [];
let localReferences = 0;
for (const source of htmlFiles) {
  const html = await readFile(source, "utf8");
  for (const match of html.matchAll(/\b(?:href|src)="([^"]+)"/gu)) {
    let target;
    try {
      target = targetOnDisk(source, match[1]);
    } catch (error) {
      missing.push(`${relative(distRoot, source)}: ${error.message}`);
      continue;
    }
    if (!target) continue;
    localReferences += 1;
    try {
      await access(target);
    } catch {
      missing.push(
        `${relative(distRoot, source)} -> ${match[1]} (${relative(distRoot, target)})`,
      );
    }
  }
}

const localePaths = new Map(
  locales.map((locale) => [
    locale,
    new Set(
      htmlFiles
        .map((path) => relative(distRoot, path).replaceAll("\\", "/"))
        .filter((path) => path.startsWith(`${locale}/`))
        .map((path) => path.slice(locale.length + 1)),
    ),
  ]),
);
const referenceLocale = localePaths.get(locales[0]);
for (const locale of locales.slice(1)) {
  const paths = localePaths.get(locale);
  for (const path of referenceLocale) {
    if (!paths.has(path))
      missing.push(`${locale}: missing localized page ${path}`);
  }
  for (const path of paths) {
    if (!referenceLocale.has(path)) {
      missing.push(`${locales[0]}: missing localized page ${path}`);
    }
  }
}

if (missing.length) {
  throw new Error(`LINK_LOCALE_FAILURE\n${missing.slice(0, 100).join("\n")}`);
}

console.log(
  `LINK_LOCALE_OK ${htmlFiles.length} html files, ${localReferences} local references`,
);
