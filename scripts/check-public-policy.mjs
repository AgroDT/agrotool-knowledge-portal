import { readFile, readdir } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(".");
const errors = [];

const lock = JSON.parse(
  await readFile(resolve(root, "package-lock.json"), "utf8"),
);
const allowedLicenses = new Set([
  "0BSD",
  "Apache-2.0",
  "Apache-2.0 AND LGPL-3.0-or-later",
  "Apache-2.0 AND LGPL-3.0-or-later AND MIT",
  "BlueOak-1.0.0",
  "BSD-2-Clause",
  "BSD-3-Clause",
  "CC0-1.0",
  "ISC",
  "LGPL-3.0-or-later",
  "MIT",
  "MPL-2.0",
  "Python-2.0",
]);

for (const [packagePath, metadata] of Object.entries(lock.packages ?? {})) {
  if (!packagePath) continue;
  const license = String(metadata.license ?? "");
  if (!allowedLicenses.has(license)) {
    errors.push(
      `${packagePath}: unreviewed dependency license ${license || "MISSING"}`,
    );
  }
}

const license = await readFile(resolve(root, "LICENSE.md"), "utf8");
const notice = await readFile(resolve(root, "NOTICE.md"), "utf8");
if (!license.includes("Apache-2.0") || !license.includes("CC-BY-4.0")) {
  errors.push("LICENSE.md: split Apache-2.0 / CC-BY-4.0 terms are missing");
}
if (
  !/source-specific\s+attribution/u.test(notice) ||
  !notice.includes("does not imply")
) {
  errors.push(
    "NOTICE.md: third-party attribution or scientific-boundary notice is missing",
  );
}

const workflowRoot = resolve(root, ".github", "workflows");
const workflowNames = (await readdir(workflowRoot)).filter((name) =>
  name.endsWith(".yml"),
);
for (const name of workflowNames) {
  const content = await readFile(resolve(workflowRoot, name), "utf8");
  if (/^\s*schedule\s*:/mu.test(content)) {
    errors.push(`${name}: scheduled workflow is forbidden`);
  }
  if (/w_AgroTool_knowledge|gitlab\.esoil\.ru|secrets\./iu.test(content)) {
    errors.push(
      `${name}: public workflow references private infrastructure or credentials`,
    );
  }
  if (!content.includes("npm audit --audit-level=high")) {
    errors.push(`${name}: high-severity dependency audit is missing`);
  }
  for (const match of content.matchAll(
    /^\s*uses:\s*([^\s#]+)(?:\s+#.*)?$/gmu,
  )) {
    const action = match[1];
    if (action.startsWith("./")) continue;
    const reference = action.split("@")[1] ?? "";
    if (!/^[a-f0-9]{40}$/u.test(reference)) {
      errors.push(
        `${name}: action is not pinned to a full commit SHA: ${action}`,
      );
    }
  }
}

const trackedSourceFiles = [
  "package.json",
  ...(await readdir(resolve(root, "src"), { recursive: true }))
    .filter((name) => /\.(astro|css|js|mjs|ts)$/u.test(name))
    .map((name) => `src/${name.replaceAll("\\", "/")}`),
];
const trackerPattern =
  /google-analytics|googletagmanager|hotjar|mixpanel|segment\.com|plausible\.io|matomo|posthog/iu;
for (const relative of trackedSourceFiles) {
  const content = await readFile(resolve(root, relative), "utf8");
  if (trackerPattern.test(content)) {
    errors.push(`${relative}: external analytics or tracking code detected`);
  }
}

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log(
    `PUBLIC_POLICY_OK ${Object.keys(lock.packages ?? {}).length - 1} dependencies, ${workflowNames.length} workflows`,
  );
}
