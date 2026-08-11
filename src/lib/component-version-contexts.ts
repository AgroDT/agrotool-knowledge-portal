import type {
  ComponentSystemLine,
  VersionContext,
} from "./component-state-resolver";

export type PublicComponentVersionContext = {
  component_version_context_id: string;
  component_id: string;
  line: ComponentSystemLine;
  target_version: string;
  version_scheme: "semver" | "opaque";
  is_default: boolean;
  evidence_hierarchy_version: string;
  public_status: "active" | "deprecated" | "withdrawn";
};

export type ComponentVersionContextValidation = {
  valid: boolean;
  errors: string[];
};

export function validateComponentVersionContexts(options: {
  contexts: PublicComponentVersionContext[];
  componentIds: string[];
  allowedComponentIds?: string[];
  lines: readonly ComponentSystemLine[];
  evidenceHierarchyVersion: string;
}): ComponentVersionContextValidation {
  const errors: string[] = [];
  const expectedScopes = new Set(
    options.componentIds.flatMap((componentId) =>
      options.lines.map((line) => `${componentId}\u0000${line}`),
    ),
  );
  const allowedScopes = new Set(
    (options.allowedComponentIds ?? options.componentIds).flatMap(
      (componentId) =>
        options.lines.map((line) => `${componentId}\u0000${line}`),
    ),
  );
  const seenIds = new Set<string>();
  const defaultsByScope = new Map<string, number>();

  for (const context of options.contexts) {
    const scope = `${context.component_id}\u0000${context.line}`;
    if (seenIds.has(context.component_version_context_id)) {
      errors.push(
        `duplicate component_version_context_id ${context.component_version_context_id}`,
      );
    }
    seenIds.add(context.component_version_context_id);
    if (!allowedScopes.has(scope)) {
      errors.push(
        `unexpected component-line scope ${context.component_id}/${context.line}`,
      );
    }
    if (
      context.evidence_hierarchy_version !== options.evidenceHierarchyVersion
    ) {
      errors.push(
        `${context.component_version_context_id}: evidence hierarchy version differs from portal_config`,
      );
    }
    if (context.public_status !== "active" && context.is_default) {
      errors.push(
        `${context.component_version_context_id}: a non-active context cannot be the default`,
      );
    }
    if (context.public_status === "active" && context.is_default) {
      defaultsByScope.set(scope, (defaultsByScope.get(scope) ?? 0) + 1);
    }
  }

  for (const scope of [...expectedScopes].sort()) {
    const defaultCount = defaultsByScope.get(scope) ?? 0;
    if (defaultCount !== 1) {
      const [componentId, line] = scope.split("\u0000");
      errors.push(
        `${componentId}/${line}: expected exactly one default version context, found ${defaultCount}`,
      );
    }
  }

  return { valid: errors.length === 0, errors };
}

export function toVersionContext(
  context: PublicComponentVersionContext,
): VersionContext {
  return {
    contextId: context.component_version_context_id,
    componentId: context.component_id,
    line: context.line,
    targetVersion: context.target_version,
    versionScheme: context.version_scheme,
  };
}
