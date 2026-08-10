import { readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

import { readCurrentRelease } from "./lib/current-release.mjs";
import { sha256, stableJson } from "./lib/stable-json.mjs";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const locales = ["ru", "en", "es", "zh-Hans"];
const questionIds = [
  "development-history",
  "component-state",
  "methods-publications",
  "people-groups",
  "open-work",
];
const { manifest: releaseManifest, pointer } =
  await readCurrentRelease(repositoryRoot);
const searchRoot = resolve(
  repositoryRoot,
  "public",
  "search",
  releaseManifest.release_id,
);

async function json(path) {
  return JSON.parse(await readFile(path, "utf8"));
}

const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const schemaRoot = resolve(repositoryRoot, "schemas", "ui");
const validators = Object.fromEntries(
  await Promise.all(
    [
      ["manifest", "evidence-search-manifest.schema.json"],
      ["shard", "evidence-search-shard.schema.json"],
      ["answer", "prepared-evidence-answer.schema.json"],
    ].map(async ([name, file]) => [
      name,
      ajv.compile(await json(join(schemaRoot, file))),
    ]),
  ),
);

function validate(name, payload, path) {
  if (validators[name](payload)) return;
  const details = (validators[name].errors ?? [])
    .map((error) => `${error.instancePath || "/"} ${error.message}`)
    .join("; ");
  throw new Error(`${path}: ${details}`);
}

function same(actual, expected, message) {
  if (actual !== expected)
    throw new Error(`${message}: ${actual} != ${expected}`);
}

let totalShards = 0;
let totalAnswers = 0;
for (const locale of locales) {
  const localeRoot = join(searchRoot, locale);
  const manifestPath = join(localeRoot, "manifest.json");
  const searchManifest = await json(manifestPath);
  validate("manifest", searchManifest, manifestPath);
  same(
    searchManifest.release_id,
    releaseManifest.release_id,
    `${locale} release`,
  );
  same(searchManifest.locale, locale, `${locale} locale`);
  same(
    searchManifest.source_release_manifest_sha256,
    pointer.release_manifest_sha256,
    `${locale} source manifest hash`,
  );

  const answerIds = searchManifest.answers.map((answer) => answer.question_id);
  same(
    JSON.stringify(answerIds),
    JSON.stringify(questionIds),
    `${locale} prepared answer order`,
  );
  const ids = [];
  let previousId = "";
  for (const descriptor of searchManifest.shards) {
    const path = join(localeRoot, descriptor.path);
    const bytes = await readFile(path);
    same(
      sha256(bytes),
      descriptor.sha256,
      `${locale} shard hash ${descriptor.path}`,
    );
    const shard = JSON.parse(bytes.toString("utf8"));
    validate("shard", shard, path);
    same(
      shard.release_id,
      releaseManifest.release_id,
      `${locale} shard release`,
    );
    same(shard.locale, locale, `${locale} shard locale`);
    same(shard.entries.length, descriptor.count, `${locale} shard count`);
    for (const entry of shard.entries) {
      if (previousId && previousId.localeCompare(entry.id, "en") >= 0) {
        throw new Error(
          `${locale}: evidence shard IDs are not strictly sorted at ${entry.id}`,
        );
      }
      previousId = entry.id;
      ids.push(entry.id);
    }
    totalShards += 1;
  }
  same(ids.length, searchManifest.input_count, `${locale} input count`);
  same(new Set(ids).size, ids.length, `${locale} unique input IDs`);
  same(
    sha256(stableJson(ids)),
    searchManifest.input_ids_sha256,
    `${locale} input ID hash`,
  );

  for (const descriptor of searchManifest.answers) {
    const path = join(localeRoot, descriptor.path);
    const bytes = await readFile(path);
    same(
      sha256(bytes),
      descriptor.sha256,
      `${locale} answer hash ${descriptor.path}`,
    );
    const answer = JSON.parse(bytes.toString("utf8"));
    validate("answer", answer, path);
    same(
      answer.release_id,
      releaseManifest.release_id,
      `${locale} answer release`,
    );
    same(answer.locale, locale, `${locale} answer locale`);
    same(
      answer.question_id,
      descriptor.question_id,
      `${locale} answer question`,
    );
    same(
      answer.source_release_manifest_sha256,
      pointer.release_manifest_sha256,
      `${locale} answer source hash`,
    );
    totalAnswers += 1;
  }
}

console.log(
  `SEARCH_ARTIFACTS_VALID release=${releaseManifest.release_id} shards=${totalShards} answers=${totalAnswers}`,
);
