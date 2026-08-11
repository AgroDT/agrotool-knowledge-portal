import {
  assertPublishableComponentStateResolution,
  COMPONENT_STATE_RESOLVER_VERSION,
  componentSystemLines,
  resolveComponentState,
  type ResolutionDecisionStep,
} from "./component-state-resolver";
import {
  toVersionContext,
  validateComponentVersionContexts,
  type PublicComponentVersionContext,
} from "./component-version-contexts";
import {
  getOptionalTable,
  getTable,
  manifest,
  RELEASE_ID,
  RELEASE_MANIFEST_SHA256,
} from "./release-data";
import type {
  ComponentRecord,
  ComponentStateRecord,
  SystemLine,
  VNextRecord,
} from "./vnext-data";

const GENERAL_LIMITATION =
  "Resolution selects public evidence for a declared component version context; it does not establish software quality, scientific validity, or field suitability.";
const MISSING_CONTEXT_LIMITATION =
  "No public default component version context is present in this data release, so the resolver fails closed with unknown.";

function snakeCaseStep(step: ResolutionDecisionStep) {
  return {
    step: step.step,
    input_event_ids: step.inputEventIds,
    output_event_ids: step.outputEventIds,
    outcome: step.outcome,
  };
}

function resolutionId(componentId: string, line: SystemLine): string {
  return `CSR${componentId.replace(/^CMP/u, "")}_${line}`.toUpperCase();
}

export function buildComponentStateArtifact() {
  const components = getTable("components") as ComponentRecord[];
  const events = getTable("component_state_events") as ComponentStateRecord[];
  const contexts = getOptionalTable(
    "component_version_contexts",
  ) as PublicComponentVersionContext[];
  const config = (getTable("portal_config") as VNextRecord[])[0];
  const evidenceHierarchyVersion = String(
    config?.evidence_hierarchy_version ?? "0.0.0",
  );
  const hierarchies = (config?.evidence_hierarchies ?? {}) as Record<
    SystemLine,
    string[]
  >;
  const contextValidation = validateComponentVersionContexts({
    contexts,
    componentIds: components
      .filter((component) => component.lifecycle_status === "active")
      .map((component) => component.component_id),
    allowedComponentIds: components.map((component) => component.component_id),
    lines: componentSystemLines,
    evidenceHierarchyVersion,
  });
  const contextContractAvailable = contexts.length > 0;
  if (contextContractAvailable && !contextValidation.valid) {
    throw new Error(
      `Invalid component version contexts: ${contextValidation.errors.join("; ")}`,
    );
  }
  const defaults = new Map(
    contexts
      .filter((context) => context.is_default)
      .map((context) => [
        `${context.component_id}\u0000${context.line}`,
        context,
      ]),
  );
  const eventArtifact = manifest.artifacts.find(
    (artifact) => artifact.path === "json/component_state_events.json",
  );
  if (!eventArtifact) {
    throw new Error("Release manifest omits component state events artifact");
  }

  const resolutions = components
    .flatMap((component) =>
      componentSystemLines.map((line) => {
        const publicContext = defaults.get(
          `${component.component_id}\u0000${line}`,
        );
        const result = resolveComponentState({
          componentId: component.component_id,
          line,
          events,
          context: publicContext ? toVersionContext(publicContext) : undefined,
          evidenceHierarchy: hierarchies[line] ?? [],
        });
        assertPublishableComponentStateResolution(result);
        return {
          component_state_resolution_id: resolutionId(
            component.component_id,
            line,
          ),
          component_id: component.component_id,
          line,
          context_id: result.context?.contextId ?? null,
          target_version: result.context?.targetVersion ?? null,
          version_scheme: result.context?.versionScheme ?? null,
          status: result.status,
          reason: result.reason,
          applicable_event_ids: result.applicableEventIds,
          selected_event_ids: result.selectedEventIds,
          excluded_event_ids: result.excludedEventIds,
          decision_trace: result.decisionTrace.map(snakeCaseStep),
          limitations: contextContractAvailable
            ? [GENERAL_LIMITATION]
            : [MISSING_CONTEXT_LIMITATION, GENERAL_LIMITATION],
        };
      }),
    )
    .sort((left, right) =>
      left.component_state_resolution_id.localeCompare(
        right.component_state_resolution_id,
        "en",
      ),
    );

  return {
    schema_version: "1.0.0",
    resolver_version: COMPONENT_STATE_RESOLVER_VERSION,
    data_release_id: RELEASE_ID,
    input_release_manifest_sha256: RELEASE_MANIFEST_SHA256,
    input_component_state_events_sha256: eventArtifact.sha256,
    evidence_hierarchy_version: evidenceHierarchyVersion,
    resolutions,
  };
}
