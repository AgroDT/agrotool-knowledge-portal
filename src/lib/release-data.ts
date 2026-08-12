import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import type {
  LocalizedText,
  PublicDataBundle,
  TranslationEntry,
} from "../types/public-data.generated";
import type { PublicGraphProjection } from "../types/graphs.generated";
import type { PublicGraphProjectionV2 } from "../types/graphs-v2.generated";
import type { PublicHistoricalStages } from "../types/historical-stages.generated";
import type { Locale } from "../i18n/config";

type ReleasePointer = {
  release_id: string;
  release_path: string;
  channel: "preview" | "stable";
  release_manifest_sha256: string;
};

const v2ContractFixture = process.env.AGROTOOL_V2_CONTRACT_FIXTURE === "1";
const v3ContractFixture = process.env.AGROTOOL_V3_CONTRACT_FIXTURE === "1";
const v4ContractFixture = process.env.AGROTOOL_V4_CONTRACT_FIXTURE === "1";
const v3AllowlistPreview = process.env.AGROTOOL_V3_ALLOWLIST_PREVIEW === "1";
const v2FixtureReleaseId = "0.0.0-synthetic+20260803";
const v3FixtureReleaseId = "0.0.0-synthetic-v3+20260807";
const v4FixtureReleaseId = "0.0.0-synthetic-v4+20260812";
const v3AllowlistPreviewReleaseId = "3.0.0-rc.1+20260808";

if (
  [
    v2ContractFixture,
    v3ContractFixture,
    v4ContractFixture,
    v3AllowlistPreview,
  ].filter(Boolean).length > 1
) {
  throw new Error(
    "AGROTOOL fixture and preview build modes are mutually exclusive",
  );
}

const fixtureReleaseId = v3ContractFixture
  ? v3FixtureReleaseId
  : v4ContractFixture
    ? v4FixtureReleaseId
    : v2FixtureReleaseId;
const pointer =
  v2ContractFixture ||
  v3ContractFixture ||
  v4ContractFixture ||
  v3AllowlistPreview
    ? ({
        release_id: v3AllowlistPreview
          ? v3AllowlistPreviewReleaseId
          : fixtureReleaseId,
        release_path: `releases/${
          v3AllowlistPreview ? v3AllowlistPreviewReleaseId : fixtureReleaseId
        }`,
        channel: "preview",
        release_manifest_sha256: v3AllowlistPreview
          ? "local-allowlist-preview"
          : "test-only-fixed-fixture",
      } satisfies ReleasePointer)
    : (JSON.parse(
        readFileSync(resolve("public", "data", "current.json"), "utf8"),
      ) as ReleasePointer);
export const RELEASE_ID = pointer.release_id;
export const RELEASE_MANIFEST_SHA256 = pointer.release_manifest_sha256;
export const RELEASE_CHANNEL = pointer.channel;
export const IS_V3_RELEASE =
  v3ContractFixture ||
  v4ContractFixture ||
  v3AllowlistPreview ||
  /^(?:3|4)\./u.test(pointer.release_id);
// Legacy public name: both v3 and v4 contract releases use the synthetic
// vNext presentation path and never read production search/graph artifacts.
export const IS_V3_FIXTURE = v3ContractFixture || v4ContractFixture;
export const IS_V4_FIXTURE = v4ContractFixture;
export const IS_V3_ALLOWLIST_PREVIEW = v3AllowlistPreview;
export const PAGE_SIZE = 40;

export type PublicGraph = PublicGraphProjection | PublicGraphProjectionV2;
export type PublicTableBundle = PublicDataBundle & {
  historical_stages: PublicHistoricalStages;
  components: Array<Record<string, unknown>>;
  component_views: Array<Record<string, unknown>>;
  component_mappings: Array<Record<string, unknown>>;
  component_state_events: Array<Record<string, unknown>>;
  component_version_contexts: Array<Record<string, unknown>>;
  person_role_assertions: Array<Record<string, unknown>>;
  gap_candidates: Array<Record<string, unknown>>;
  issue_snapshots: Array<Record<string, unknown>>;
  portal_config: Array<Record<string, unknown>>;
};

const releaseRoot =
  v2ContractFixture || v3ContractFixture || v4ContractFixture
    ? resolve("tests", "fixtures", "public-release", fixtureReleaseId)
    : v3AllowlistPreview
      ? resolve("public", "data", "releases", v3AllowlistPreviewReleaseId)
      : resolve("public", "data", pointer.release_path);
const cache = new Map<string, unknown>();

export type ReleaseManifest = {
  release_id: string;
  snapshot_date: string;
  source_private_commit: string;
  public_commit: string | null;
  locales: Locale[];
  counts: Record<string, number>;
  schema_versions: Record<string, string>;
  algorithm_versions: Record<string, string>;
  filters: Record<string, unknown>;
  translation_completeness: Record<Locale, number>;
  warnings: string[];
  artifacts: Array<{
    path: string;
    bytes: number;
    media_type: string;
    schema_id: string | null;
    sha256: string;
  }>;
};

function readJson<T>(relativePath: string): T {
  if (!cache.has(relativePath)) {
    const path = resolve(releaseRoot, relativePath);
    cache.set(relativePath, JSON.parse(readFileSync(path, "utf8")) as T);
  }
  return cache.get(relativePath) as T;
}

export const manifest = readJson<ReleaseManifest>("release.json");

export function getTable<K extends keyof PublicTableBundle>(
  name: K,
): PublicTableBundle[K] {
  return readJson<PublicTableBundle[K]>(`json/${name}.json`);
}

export function getOptionalTable<K extends keyof PublicTableBundle>(
  name: K,
): PublicTableBundle[K] {
  const artifactPath = `json/${name}.json`;
  return manifest.artifacts.some((artifact) => artifact.path === artifactPath)
    ? getTable(name)
    : ([] as unknown as PublicTableBundle[K]);
}

export function getVerifiedPersons(): PublicDataBundle["persons"] {
  return getTable("persons").filter(
    (person) => person.identity_status === "verified",
  );
}

export function getGraph(projectionId: string): PublicGraph {
  return readJson<PublicGraph>(
    `json/graphs/${projectionId.toLocaleLowerCase("en")}.json`,
  );
}

export function getGraphProjectionIds(): string[] {
  return manifest.artifacts
    .map((artifact) => artifact.path.match(/^json\/graphs\/(.+)\.json$/)?.[1])
    .filter((value): value is string => Boolean(value))
    .map((value) => value.toLocaleUpperCase("en"))
    .sort((left, right) => left.localeCompare(right, "en"));
}

export function pickLocalized(
  value: LocalizedText,
  locale: Locale,
): TranslationEntry & { usedLocale: Locale } {
  const selected = value[locale];
  if (selected) return { ...selected, usedLocale: locale };

  const fallback = value.ru;
  if (fallback) {
    return { ...fallback, status: "fallback_ru", usedLocale: "ru" };
  }

  const first = Object.entries(value)[0] as
    [Locale, TranslationEntry] | undefined;
  if (first) return { ...first[1], usedLocale: first[0] };

  return { text: "", status: "fallback_ru", usedLocale: "ru" };
}

const baseCollectionKeys = [
  "works",
  "persons",
  "sources",
  "groups",
  "group_versions",
  "topics",
  "organizations",
] as const;

export type CollectionKey =
  (typeof baseCollectionKeys)[number] | "historical_stages";

export const collectionKeys: CollectionKey[] = [
  ...baseCollectionKeys,
  ...(Number.parseInt(manifest.schema_versions.historical_stages ?? "0", 10) >=
  2
    ? (["historical_stages"] as const)
    : []),
];

export function isCollectionKey(value: string): value is CollectionKey {
  return collectionKeys.includes(value as CollectionKey);
}

export function collectionRecords(collection: CollectionKey): unknown[] {
  return collection === "persons" ? getVerifiedPersons() : getTable(collection);
}

export function recordId(collection: CollectionKey, record: unknown): string {
  const row = record as Record<string, unknown>;
  const key = collection.slice(0, -1) + "_id";
  return String(row[key]);
}

export function recordLabel(
  collection: CollectionKey,
  record: unknown,
  locale: Locale,
): string {
  const row = record as Record<string, unknown>;
  if (collection === "works") return String(row.title_original);
  if (collection === "persons") return String(row.display_name);
  if (collection === "sources") return String(row.title);
  if (collection === "groups") {
    const versionId = (row.version_ids as string[])[0];
    const version = getTable("group_versions").find(
      (item) => item.group_version_id === versionId,
    );
    return version
      ? pickLocalized(version.labels, locale).text
      : String(row.group_id);
  }
  if (collection === "group_versions") {
    return pickLocalized(row.labels as LocalizedText, locale).text;
  }
  if (collection === "topics") {
    return pickLocalized(row.labels as LocalizedText, locale).text;
  }
  if (collection === "historical_stages") {
    return pickLocalized(row.labels as LocalizedText, locale).text;
  }
  return pickLocalized(row.names as LocalizedText, locale).text;
}

export function relatedLink(
  locale: Locale,
  collection: CollectionKey,
  id: string,
): string {
  return `/${locale}/catalog/${collection}/${encodeURIComponent(id)}/`;
}
