import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const repositoryRoot = resolve(".");
const pointer = JSON.parse(
  await readFile(
    join(repositoryRoot, "public", "data", "current.json"),
    "utf8",
  ),
);

if (
  pointer.channel !== "preview" ||
  !/^4\.0\.0-rc\.[0-9]+\+[0-9]{8}$/u.test(pointer.release_id)
) {
  console.log("V4_COMPONENT_CONTEXT_PORTAL_BUILD_SKIPPED");
  process.exit(0);
}

const manifest = JSON.parse(
  await readFile(
    join(
      repositoryRoot,
      "public",
      "data",
      pointer.release_path,
      "release.json",
    ),
    "utf8",
  ),
);
const markup = await readFile(
  join(repositoryRoot, "dist", "ru", "index.html"),
  "utf8",
);
const formattedWorks = new Intl.NumberFormat("ru-RU").format(
  manifest.counts.works,
);
const formattedSources = new Intl.NumberFormat("ru-RU").format(
  manifest.counts.sources,
);

for (const [label, expected] of [
  ["preview release identity", `PREVIEW · ${pointer.release_id}`],
  ["preview title", "Кандидат публичного выпуска"],
  ["public data schema", `public_data ${manifest.schema_versions.public_data}`],
  ["works count", formattedWorks],
  ["sources count", formattedSources],
]) {
  assert(markup.includes(expected), `v4 preview home is missing ${label}`);
}
assert(
  !markup.includes(`PUBLIC · ${pointer.release_id}`),
  "v4 preview home is mislabeled as PUBLIC",
);

console.log(
  `V4_COMPONENT_CONTEXT_PORTAL_BUILD_OK release=${pointer.release_id} schema=${manifest.schema_versions.public_data} works=${manifest.counts.works} sources=${manifest.counts.sources}`,
);
