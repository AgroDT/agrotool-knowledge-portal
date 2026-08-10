import type { Locale } from "../i18n/config";
import type {
  LocalizedText,
  TranslationEntry,
} from "../types/public-data.generated";
import {
  getTable,
  getOptionalTable,
  IS_V3_FIXTURE,
  IS_V3_RELEASE,
  pickLocalized,
  type PublicTableBundle,
} from "./release-data";
import {
  componentSystemLines,
  resolveComponentState,
  type ComponentSystemLine,
  type ResolutionReason,
  type VersionApplicability,
  type VersionContext,
} from "./component-state-resolver";
import {
  toVersionContext,
  validateComponentVersionContexts,
  type PublicComponentVersionContext,
} from "./component-version-contexts";

export const systemLines = componentSystemLines;

export type SystemLine = ComponentSystemLine;
export type VNextRecord = Record<string, unknown>;

export type ComponentRecord = VNextRecord & {
  component_id: string;
  labels: LocalizedText;
  definitions: LocalizedText;
  lifecycle_status: string;
  evidence_summary_ids: string[];
  source_ids: string[];
  last_verified_at: string;
};

export type ComponentViewRecord = VNextRecord & {
  component_view_id: string;
  labels: LocalizedText;
  descriptions: LocalizedText;
  limitations: LocalizedText;
  purpose: string;
  audience: string;
  view_version: string;
  component_ids: string[];
  root_component_ids: string[];
  edges: Array<{
    parent_component_id: string;
    child_component_id: string;
  }>;
};

export type ComponentStateRecord = VNextRecord & {
  component_state_event_id: string;
  component_id: string;
  line: SystemLine;
  state_kind: string;
  state_value: string;
  event_date: string;
  observed_at: string;
  version_applicability: VersionApplicability;
  evidence_class: string;
  assertion_status: string;
  conflict_event_ids: string[];
  evidence_summary_ids: string[];
  source_ids: string[];
  limitations: LocalizedText;
};

export type EvidenceRecord = VNextRecord & {
  evidence_summary_id: string;
  claim_type: string;
  summary: LocalizedText;
  source_id: string;
  subject_id: string;
  object_id: string | null;
  locator: string | null;
  public_url: string | null;
  confidence: string;
  checked_at: string;
};

export type LineState = {
  line: SystemLine;
  status: "unknown" | "last_known" | "conflict";
  reason: ResolutionReason;
  context: VersionContext | null;
  events: ComponentStateRecord[];
  ledgerEvents: ComponentStateRecord[];
  excludedEventIds: string[];
};

export type LocalizedPresentation = TranslationEntry & {
  requestedLocale: Locale;
  usedLocale: Locale;
  isFallback: boolean;
};

export function getV3Table<K extends keyof PublicTableBundle>(
  name: K,
): PublicTableBundle[K] {
  if (!IS_V3_RELEASE) return [] as unknown as PublicTableBundle[K];
  return getTable(name);
}

export function getComponents(): ComponentRecord[] {
  return getV3Table("components") as ComponentRecord[];
}

export function getComponentViews(): ComponentViewRecord[] {
  return getV3Table("component_views") as ComponentViewRecord[];
}

export function getDefaultComponentView(): ComponentViewRecord | undefined {
  const config = (getV3Table("portal_config") as VNextRecord[])[0];
  const id = config?.default_component_view_id;
  return getComponentViews().find((view) => view.component_view_id === id);
}

export function getComponent(id: string): ComponentRecord | undefined {
  return getComponents().find((component) => component.component_id === id);
}

export function localized(
  value: LocalizedText | undefined,
  locale: Locale,
): LocalizedPresentation {
  const selected = value
    ? pickLocalized(value, locale)
    : ({ text: "", status: "fallback_ru", usedLocale: "ru" } as const);
  return {
    ...selected,
    requestedLocale: locale,
    isFallback:
      selected.status === "fallback_ru" || selected.usedLocale !== locale,
  };
}

export function componentLineStates(componentId: string): LineState[] {
  const events = getV3Table("component_state_events") as ComponentStateRecord[];
  const config = (getV3Table("portal_config") as VNextRecord[])[0];
  const hierarchies = (config?.evidence_hierarchies ?? {}) as Record<
    SystemLine,
    string[]
  >;
  const contexts = getOptionalTable(
    "component_version_contexts",
  ) as PublicComponentVersionContext[];
  if (contexts.length > 0) {
    const validation = validateComponentVersionContexts({
      contexts,
      componentIds: getComponents().map((component) => component.component_id),
      lines: systemLines,
      evidenceHierarchyVersion: String(
        config?.evidence_hierarchy_version ?? "0.0.0",
      ),
    });
    if (!validation.valid) {
      throw new Error(
        `Invalid component version contexts: ${validation.errors.join("; ")}`,
      );
    }
  }
  return systemLines.map((line) => {
    const publicContext = contexts.find(
      (item) =>
        item.component_id === componentId &&
        item.line === line &&
        item.is_default,
    );
    const context: VersionContext | undefined = publicContext
      ? toVersionContext(publicContext)
      : IS_V3_FIXTURE
        ? {
            contextId: `SYNTHETIC-${componentId}-${line}-1.0.0`,
            componentId,
            line,
            targetVersion: "1.0.0",
            versionScheme: "semver",
          }
        : undefined;
    return {
      line,
      ...resolveComponentState({
        componentId,
        line,
        events,
        context,
        evidenceHierarchy: hierarchies[line] ?? [],
      }),
    };
  });
}

export function evidenceById(id: string): EvidenceRecord | undefined {
  return (getV3Table("evidence_summaries") as EvidenceRecord[]).find(
    (evidence) => evidence.evidence_summary_id === id,
  );
}

export function evidenceForIds(ids: string[]): EvidenceRecord[] {
  const wanted = new Set(ids);
  return (getV3Table("evidence_summaries") as EvidenceRecord[])
    .filter((evidence) => wanted.has(evidence.evidence_summary_id))
    .sort((left, right) =>
      left.evidence_summary_id.localeCompare(right.evidence_summary_id, "en"),
    );
}

export function componentHref(locale: Locale, componentId: string): string {
  return `/${locale}/components/${encodeURIComponent(componentId)}/`;
}
