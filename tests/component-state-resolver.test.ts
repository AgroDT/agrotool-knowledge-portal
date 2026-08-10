import { describe, expect, it } from "vitest";

import {
  appliesToVersion,
  assertPublishableComponentStateResolution,
  resolveComponentState,
  type StateEvent,
  type VersionContext,
} from "../src/lib/component-state-resolver";

const context: VersionContext = {
  contextId: "CTX-CMPWATER-SOFTWARE-1.0.0",
  componentId: "CMPWATER",
  line: "software",
  targetVersion: "1.0.0",
  versionScheme: "semver",
};

function event(id: string, overrides: Partial<StateEvent> = {}): StateEvent {
  return {
    component_state_event_id: id,
    component_id: "CMPWATER",
    line: "software",
    state_value: "available",
    event_date: "2026-01-01",
    version_applicability: { kind: "exact", version: "1.0.0" },
    evidence_class: "signed_release_manifest",
    conflict_event_ids: [],
    public_status: "active",
    ...overrides,
  };
}

const hierarchy = [
  "signed_release_manifest",
  "release_manifest",
  "repository_documentation",
];

describe("component state resolver", () => {
  it("does not choose a newer event that is inapplicable to the target version", () => {
    const result = resolveComponentState({
      componentId: "CMPWATER",
      line: "software",
      context,
      evidenceHierarchy: hierarchy,
      events: [
        event("CSE-OLD", { event_date: "2025-01-01" }),
        event("CSE-NEW-INAPPLICABLE", {
          event_date: "2026-08-01",
          state_value: "withdrawn",
          version_applicability: { kind: "exact", version: "2.0.0" },
        }),
      ],
    });

    expect(result.status).toBe("last_known");
    expect(result.events.map((row) => row.component_state_event_id)).toEqual([
      "CSE-OLD",
    ]);
    expect(result.excludedEventIds).toEqual(["CSE-NEW-INAPPLICABLE"]);
  });

  it("chooses more authoritative older evidence before comparing dates", () => {
    const result = resolveComponentState({
      componentId: "CMPWATER",
      line: "software",
      context,
      evidenceHierarchy: hierarchy,
      events: [
        event("CSE-AUTHORITATIVE-OLD", { event_date: "2024-01-01" }),
        event("CSE-WEAK-NEW", {
          event_date: "2026-01-01",
          evidence_class: "repository_documentation",
          state_value: "withdrawn",
        }),
      ],
    });

    expect(result.events[0]?.component_state_event_id).toBe(
      "CSE-AUTHORITATIVE-OLD",
    );
  });

  it("preserves an explicitly reciprocal applicable conflict", () => {
    const result = resolveComponentState({
      componentId: "CMPWATER",
      line: "software",
      context,
      evidenceHierarchy: hierarchy,
      events: [
        event("CSE-A", {
          state_value: "available",
          conflict_event_ids: ["CSE-B"],
        }),
        event("CSE-B", {
          state_value: "withdrawn",
          evidence_class: "release_manifest",
          conflict_event_ids: ["CSE-A"],
        }),
      ],
    });

    expect(result.status).toBe("conflict");
    expect(
      result.events.map((row) => row.component_state_event_id).sort(),
    ).toEqual(["CSE-A", "CSE-B"]);
  });

  it("does not leak newer evidence from another state line", () => {
    const result = resolveComponentState({
      componentId: "CMPWATER",
      line: "software",
      context,
      evidenceHierarchy: hierarchy,
      events: [
        event("CSE-SOFTWARE"),
        event("CSE-VALIDATION", {
          line: "validation",
          event_date: "2026-08-01",
          state_value: "not_supported",
        }),
      ],
    });

    expect(result.events.map((row) => row.component_state_event_id)).toEqual([
      "CSE-SOFTWARE",
    ]);
    expect(result.ledgerEvents).toHaveLength(1);
  });

  it("supports explicit inclusive semver ranges and fails closed for opaque ranges", () => {
    const range = { kind: "range", from: "1.0.0", to: "1.2.0" } as const;
    expect(appliesToVersion(range, context)).toBe(true);
    expect(
      appliesToVersion(range, {
        ...context,
        targetVersion: "release-one",
        versionScheme: "opaque",
      }),
    ).toBe(false);
    const result = resolveComponentState({
      componentId: "CMPWATER",
      line: "software",
      context: {
        ...context,
        targetVersion: "release-one",
        versionScheme: "opaque",
      },
      evidenceHierarchy: hierarchy,
      events: [event("CSE-RANGE", { version_applicability: range })],
    });
    expect(result).toMatchObject({
      status: "unknown",
      reason: "unresolvable_version_range",
      selectedEventIds: [],
    });
    expect(() => assertPublishableComponentStateResolution(result)).toThrow(
      /unresolvable_version_range/u,
    );
  });

  it("blocks publication when equally authoritative states lack reciprocal conflict", () => {
    const result = resolveComponentState({
      componentId: "CMPWATER",
      line: "software",
      context,
      evidenceHierarchy: hierarchy,
      events: [
        event("CSE-AVAILABLE"),
        event("CSE-WITHDRAWN", { state_value: "withdrawn" }),
      ],
    });

    expect(result).toMatchObject({
      status: "unknown",
      reason: "ambiguous_unlinked_state",
      selectedEventIds: [],
    });
    expect(() => assertPublishableComponentStateResolution(result)).toThrow(
      "Component state package is invalid for CMPWATER/software/CTX-CMPWATER-SOFTWARE-1.0.0: ambiguous_unlinked_state",
    );
  });

  it("allows honest unknown results that do not make the package invalid", () => {
    const result = resolveComponentState({
      componentId: "CMPWATER",
      line: "software",
      context,
      evidenceHierarchy: hierarchy,
      events: [],
    });

    expect(() =>
      assertPublishableComponentStateResolution(result),
    ).not.toThrow();
  });

  it("returns unknown when a valid context has no event", () => {
    const result = resolveComponentState({
      componentId: "CMPWATER",
      line: "software",
      context,
      evidenceHierarchy: hierarchy,
      events: [],
    });
    expect(result).toMatchObject({
      status: "unknown",
      reason: "no_applicable_evidence",
      applicableEventIds: [],
      selectedEventIds: [],
    });
  });

  it("retains equally authoritative same-state events in stable order", () => {
    const result = resolveComponentState({
      componentId: "CMPWATER",
      line: "software",
      context,
      evidenceHierarchy: hierarchy,
      events: [event("CSE-B"), event("CSE-A")],
    });
    expect(result.status).toBe("last_known");
    expect(result.selectedEventIds).toEqual(["CSE-A", "CSE-B"]);
    expect(result.events.map((row) => row.component_state_event_id)).toEqual([
      "CSE-A",
      "CSE-B",
    ]);
    expect(result.decisionTrace.map((step) => step.step)).toEqual([
      "scope",
      "version_applicability",
      "authority",
      "date",
      "conflict",
    ]);
  });

  it("returns unknown and retains the ledger when target context is absent", () => {
    const result = resolveComponentState({
      componentId: "CMPWATER",
      line: "software",
      evidenceHierarchy: hierarchy,
      events: [event("CSE-LEDGER")],
    });

    expect(result).toMatchObject({
      status: "unknown",
      reason: "version_context_unavailable",
      events: [],
    });
    expect(result.ledgerEvents).toHaveLength(1);
  });
});
