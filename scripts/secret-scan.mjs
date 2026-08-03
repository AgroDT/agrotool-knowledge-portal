import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repositoryRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const scannerPath = "scripts/secret-scan.mjs";
const emailFixturePath = "tests/public-release.test.mjs";

const detectors = [
  {
    label: "private key",
    pattern: new RegExp(
      `-----BEGIN (?:RSA |EC |OPENSSH )?${"PRIVATE"} KEY-----`,
    ),
  },
  {
    label: "GitHub token",
    pattern: new RegExp(`${"gh"}[pousr]_[A-Za-z0-9]{30,}`),
  },
  {
    label: "GitHub fine-grained token",
    pattern: new RegExp(`${"github"}_pat_[A-Za-z0-9_]{40,}`),
  },
  {
    label: "AWS access key",
    pattern: new RegExp(`${"AK"}IA[0-9A-Z]{16}`),
  },
  {
    label: "Slack token",
    pattern: new RegExp(`${"xox"}[abprs]-[A-Za-z0-9-]{20,}`),
  },
  {
    label: "credential-bearing URL",
    pattern: /https?:\/\/[^\s/:]+:[^\s/@]+@/i,
  },
  {
    label: "secret assignment",
    pattern:
      /(?:api[_-]?key|client[_-]?secret|password|private[_-]?token)\s*[:=]\s*["'][A-Za-z0-9/+_.=-]{16,}["']/i,
  },
  {
    label: "Windows user path",
    pattern: /[A-Za-z]:\\Users\\[^\\\s]+\\/i,
  },
  {
    label: "POSIX user path",
    pattern: new RegExp(`/(?:${"home"}|Users)/[^/\\s]+/`),
  },
];

const emailPattern = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;

export function scanText(path, text) {
  const findings = [];
  const lines = text.split(/\r?\n/u);
  for (const [index, line] of lines.entries()) {
    for (const detector of detectors) {
      if (detector.pattern.test(line)) {
        findings.push({ label: detector.label, line: index + 1, path });
      }
    }
    if (path !== emailFixturePath && emailPattern.test(line)) {
      findings.push({ label: "email address", line: index + 1, path });
    }
  }
  return findings;
}

export function scanRepository() {
  const output = execFileSync(
    "git",
    ["ls-files", "-co", "--exclude-standard", "-z"],
    { cwd: repositoryRoot },
  );
  const paths = output
    .toString("utf8")
    .split("\0")
    .filter(Boolean)
    .sort((left, right) => left.localeCompare(right, "en"));
  const findings = [];
  for (const path of paths) {
    if (path === scannerPath) continue;
    const content = readFileSync(resolve(repositoryRoot, path));
    if (content.includes(0)) continue;
    findings.push(...scanText(path, content.toString("utf8")));
  }
  return { findings, scannedFiles: paths.length };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { findings, scannedFiles } = scanRepository();
  if (findings.length > 0) {
    for (const finding of findings) {
      console.error(
        `SECRET_SCAN_BLOCKED ${finding.path}:${finding.line} ${finding.label}`,
      );
    }
    process.exit(1);
  }
  console.log(`SECRET_SCAN_OK ${scannedFiles} files`);
}
