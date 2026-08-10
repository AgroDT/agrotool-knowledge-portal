export const componentSystemLines = [
  "scientific_model",
  "software",
  "data",
  "validation",
] as const;

export type ComponentSystemLine = (typeof componentSystemLines)[number];

export type VersionApplicability =
  | { kind: "exact"; version: string }
  | { kind: "range"; from: string; to: string };

export type VersionContext = {
  contextId: string;
  componentId: string;
  line: ComponentSystemLine;
  targetVersion: string;
  versionScheme: "semver" | "opaque";
};

export type StateEvent = {
  component_state_event_id: string;
  component_id: string;
  line: ComponentSystemLine;
  state_value: string;
  event_date: string;
  version_applicability: VersionApplicability;
  evidence_class: string;
  conflict_event_ids: string[];
  public_status?: string;
};

export type ResolutionReason =
  | "resolved"
  | "version_context_unavailable"
  | "context_scope_mismatch"
  | "unresolvable_version_range"
  | "no_applicable_evidence"
  | "ambiguous_unlinked_state"
  | "invalid_conflict_link";

export const COMPONENT_STATE_RESOLVER_VERSION =
  "component-state-resolver-v2.0.0";

export type ResolutionDecisionStep = {
  step: "scope" | "version_applicability" | "authority" | "date" | "conflict";
  inputEventIds: string[];
  outputEventIds: string[];
  outcome: string;
};

export type StateResolution<T extends StateEvent> = {
  status: "unknown" | "last_known" | "conflict";
  reason: ResolutionReason;
  context: VersionContext | null;
  events: T[];
  ledgerEvents: T[];
  applicableEventIds: string[];
  selectedEventIds: string[];
  excludedEventIds: string[];
  decisionTrace: ResolutionDecisionStep[];
};

export const nonPublishableResolutionReasons = [
  "context_scope_mismatch",
  "unresolvable_version_range",
  "ambiguous_unlinked_state",
  "invalid_conflict_link",
] as const satisfies readonly ResolutionReason[];

export function assertPublishableComponentStateResolution<T extends StateEvent>(
  resolution: StateResolution<T>,
): void {
  if (
    (nonPublishableResolutionReasons as readonly ResolutionReason[]).includes(
      resolution.reason,
    )
  ) {
    const scope = resolution.context
      ? `${resolution.context.componentId}/${resolution.context.line}/${resolution.context.contextId}`
      : "context-unavailable";
    throw new Error(
      `Component state package is invalid for ${scope}: ${resolution.reason}`,
    );
  }
}

function parseSemver(version: string): {
  core: [number, number, number];
  prerelease: string[];
} | null {
  const match = version.match(
    /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/u,
  );
  if (!match) return null;
  return {
    core: [Number(match[1]), Number(match[2]), Number(match[3])],
    prerelease: match[4]?.split(".") ?? [],
  };
}

function compareSemver(left: string, right: string): number | null {
  const a = parseSemver(left);
  const b = parseSemver(right);
  if (!a || !b) return null;
  for (let index = 0; index < a.core.length; index += 1) {
    const difference = a.core[index] - b.core[index];
    if (difference !== 0) return Math.sign(difference);
  }
  if (a.prerelease.length === 0 && b.prerelease.length === 0) return 0;
  if (a.prerelease.length === 0) return 1;
  if (b.prerelease.length === 0) return -1;
  const length = Math.max(a.prerelease.length, b.prerelease.length);
  for (let index = 0; index < length; index += 1) {
    const leftPart = a.prerelease[index];
    const rightPart = b.prerelease[index];
    if (leftPart === undefined) return -1;
    if (rightPart === undefined) return 1;
    if (leftPart === rightPart) continue;
    const leftNumeric = /^\d+$/u.test(leftPart);
    const rightNumeric = /^\d+$/u.test(rightPart);
    if (leftNumeric && rightNumeric) {
      return Math.sign(Number(leftPart) - Number(rightPart));
    }
    if (leftNumeric !== rightNumeric) return leftNumeric ? -1 : 1;
    return leftPart.localeCompare(rightPart, "en");
  }
  return 0;
}

export function appliesToVersion(
  applicability: VersionApplicability,
  context: VersionContext,
): boolean {
  if (applicability.kind === "exact") {
    return applicability.version === context.targetVersion;
  }
  if (context.versionScheme !== "semver") return false;
  const from = compareSemver(context.targetVersion, applicability.from);
  const to = compareSemver(context.targetVersion, applicability.to);
  return from !== null && to !== null && from >= 0 && to <= 0;
}

function eventOrder<T extends StateEvent>(left: T, right: T): number {
  return (
    right.event_date.localeCompare(left.event_date, "en") ||
    left.component_state_event_id.localeCompare(
      right.component_state_event_id,
      "en",
    )
  );
}

export function resolveComponentState<T extends StateEvent>(options: {
  componentId: string;
  line: ComponentSystemLine;
  events: T[];
  context?: VersionContext;
  evidenceHierarchy: string[];
}): StateResolution<T> {
  const eventIds = (events: T[]) =>
    events.map((event) => event.component_state_event_id);
  const ledgerEvents = options.events
    .filter(
      (event) =>
        event.component_id === options.componentId &&
        event.line === options.line &&
        event.public_status !== "inactive",
    )
    .sort(eventOrder);
  const decisionTrace: ResolutionDecisionStep[] = [
    {
      step: "scope",
      inputEventIds: options.events.map(
        (event) => event.component_state_event_id,
      ),
      outputEventIds: eventIds(ledgerEvents),
      outcome: "active component-line events retained",
    },
  ];
  const context = options.context;
  if (!context) {
    decisionTrace.push({
      step: "version_applicability",
      inputEventIds: eventIds(ledgerEvents),
      outputEventIds: [],
      outcome: "version context unavailable",
    });
    return {
      status: "unknown",
      reason: "version_context_unavailable",
      context: null,
      events: [],
      ledgerEvents,
      applicableEventIds: [],
      selectedEventIds: [],
      excludedEventIds: ledgerEvents.map(
        (event) => event.component_state_event_id,
      ),
      decisionTrace,
    };
  }

  if (
    context.componentId !== options.componentId ||
    context.line !== options.line
  ) {
    decisionTrace.push({
      step: "version_applicability",
      inputEventIds: eventIds(ledgerEvents),
      outputEventIds: [],
      outcome: "context scope does not match component and line",
    });
    return {
      status: "unknown",
      reason: "context_scope_mismatch",
      context,
      events: [],
      ledgerEvents,
      applicableEventIds: [],
      selectedEventIds: [],
      excludedEventIds: eventIds(ledgerEvents),
      decisionTrace,
    };
  }

  if (
    context.versionScheme === "opaque" &&
    ledgerEvents.some((event) => event.version_applicability.kind === "range")
  ) {
    decisionTrace.push({
      step: "version_applicability",
      inputEventIds: eventIds(ledgerEvents),
      outputEventIds: [],
      outcome: "opaque version cannot be compared with a range",
    });
    return {
      status: "unknown",
      reason: "unresolvable_version_range",
      context,
      events: [],
      ledgerEvents,
      applicableEventIds: [],
      selectedEventIds: [],
      excludedEventIds: eventIds(ledgerEvents),
      decisionTrace,
    };
  }

  const applicable = ledgerEvents.filter((event) =>
    appliesToVersion(event.version_applicability, context),
  );
  decisionTrace.push({
    step: "version_applicability",
    inputEventIds: eventIds(ledgerEvents),
    outputEventIds: eventIds(applicable),
    outcome: "target version applied",
  });
  const excludedEventIds = ledgerEvents
    .filter((event) => !applicable.includes(event))
    .map((event) => event.component_state_event_id);
  if (applicable.length === 0) {
    return {
      status: "unknown",
      reason: "no_applicable_evidence",
      context,
      events: [],
      ledgerEvents,
      applicableEventIds: [],
      selectedEventIds: [],
      excludedEventIds,
      decisionTrace,
    };
  }

  const hierarchyRank = new Map(
    options.evidenceHierarchy.map((evidenceClass, index) => [
      evidenceClass,
      index,
    ]),
  );
  const rank = (event: T) =>
    hierarchyRank.get(event.evidence_class) ?? Number.MAX_SAFE_INTEGER;
  const strongestRank = Math.min(...applicable.map(rank));
  const strongest = applicable.filter((event) => rank(event) === strongestRank);
  decisionTrace.push({
    step: "authority",
    inputEventIds: eventIds(applicable),
    outputEventIds: eventIds(strongest),
    outcome: `evidence hierarchy rank ${strongestRank} retained`,
  });
  const latestDate = strongest
    .map((event) => event.event_date)
    .sort((left, right) => right.localeCompare(left, "en"))[0];
  const winners = strongest
    .filter((event) => event.event_date === latestDate)
    .sort(eventOrder);
  decisionTrace.push({
    step: "date",
    inputEventIds: eventIds(strongest),
    outputEventIds: eventIds(winners),
    outcome: `latest date ${latestDate} retained within one authority level`,
  });

  const applicableById = new Map(
    applicable.map((event) => [event.component_state_event_id, event]),
  );
  const conflicts = new Map<string, T>();
  for (const winner of winners) {
    for (const conflictId of winner.conflict_event_ids) {
      const conflict = applicableById.get(conflictId);
      if (!conflict) continue;
      if (
        !conflict.conflict_event_ids.includes(winner.component_state_event_id)
      ) {
        decisionTrace.push({
          step: "conflict",
          inputEventIds: eventIds(winners),
          outputEventIds: [],
          outcome: `non-reciprocal conflict ${winner.component_state_event_id} -> ${conflictId}`,
        });
        return {
          status: "unknown",
          reason: "invalid_conflict_link",
          context,
          events: [],
          ledgerEvents,
          applicableEventIds: eventIds(applicable),
          selectedEventIds: [],
          excludedEventIds: eventIds(ledgerEvents),
          decisionTrace,
        };
      }
      conflicts.set(winner.component_state_event_id, winner);
      conflicts.set(conflict.component_state_event_id, conflict);
    }
  }
  if (conflicts.size > 0) {
    const conflictEvents = [...conflicts.values()].sort(eventOrder);
    const selectedEventIds = eventIds(conflictEvents);
    decisionTrace.push({
      step: "conflict",
      inputEventIds: eventIds(winners),
      outputEventIds: eventIds(conflictEvents),
      outcome: "reciprocal applicable conflict retained",
    });
    return {
      status: "conflict",
      reason: "resolved",
      context,
      events: conflictEvents,
      ledgerEvents,
      applicableEventIds: eventIds(applicable),
      selectedEventIds,
      excludedEventIds: eventIds(ledgerEvents).filter(
        (eventId) => !selectedEventIds.includes(eventId),
      ),
      decisionTrace,
    };
  }

  if (new Set(winners.map((event) => event.state_value)).size > 1) {
    decisionTrace.push({
      step: "conflict",
      inputEventIds: eventIds(winners),
      outputEventIds: [],
      outcome:
        "different equally authoritative states lack reciprocal conflict",
    });
    return {
      status: "unknown",
      reason: "ambiguous_unlinked_state",
      context,
      events: [],
      ledgerEvents,
      applicableEventIds: eventIds(applicable),
      selectedEventIds: [],
      excludedEventIds: eventIds(ledgerEvents),
      decisionTrace,
    };
  }

  decisionTrace.push({
    step: "conflict",
    inputEventIds: eventIds(winners),
    outputEventIds: eventIds(winners),
    outcome: "no conflicting state",
  });

  return {
    status: "last_known",
    reason: "resolved",
    context,
    events: winners,
    ledgerEvents,
    applicableEventIds: eventIds(applicable),
    selectedEventIds: eventIds(winners),
    excludedEventIds: eventIds(ledgerEvents).filter(
      (eventId) => !eventIds(winners).includes(eventId),
    ),
    decisionTrace,
  };
}
