import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import type {
  LocalizedText,
  PublicDataBundle,
  TranslationEntry,
} from "../types/public-data.generated";
import type { PublicGraphProjection } from "../types/graphs.generated";
import type { Locale } from "../i18n/config";

type ReleasePointer = {
  release_id: string;
  release_path: string;
  channel: "preview" | "stable";
  release_manifest_sha256: string;
};

const pointer = JSON.parse(
  readFileSync(resolve("public", "data", "current.json"), "utf8"),
) as ReleasePointer;
export const RELEASE_ID = pointer.release_id;
export const PAGE_SIZE = 50;

const releaseRoot = resolve("public", "data", pointer.release_path);
const cache = new Map<string, unknown>();

export type ReleaseManifest = {
  release_id: string;
  snapshot_date: string;
  source_private_commit: string;
  public_commit: string | null;
  locales: Locale[];
  counts: Record<keyof PublicDataBundle | "graph_projections", number>;
  schema_versions: Record<string, string>;
  algorithm_versions: Record<string, string>;
  filters: Record<string, string | number>;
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

export function getTable<K extends keyof PublicDataBundle>(
  name: K,
): PublicDataBundle[K] {
  return readJson<PublicDataBundle[K]>(`json/${name}.json`);
}

export function getVerifiedPersons(): PublicDataBundle["persons"] {
  return getTable("persons").filter(
    (person) => person.identity_status === "verified",
  );
}

export function getGraph(projectionId: string): PublicGraphProjection {
  return readJson<PublicGraphProjection>(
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

export const collectionKeys = [
  "works",
  "persons",
  "sources",
  "groups",
  "topics",
  "organizations",
] as const;

export type CollectionKey = (typeof collectionKeys)[number];

export function isCollectionKey(value: string): value is CollectionKey {
  return collectionKeys.includes(value as CollectionKey);
}

export function collectionRecords(collection: CollectionKey) {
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
  if (collection === "topics") {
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
