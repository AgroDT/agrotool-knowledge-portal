export const ownerAcceptanceFlowIds = [
  "development-history",
  "component-state",
  "methods-publications",
  "people-groups",
  "open-work",
];

const reportPattern = /^docs\/[A-Za-z0-9_.-]+\.md$/u;
const allowedActivationPathPatterns = [
  /^docs\/[A-Za-z0-9_./-]+\.md$/u,
  /^src\/lib\/portal-build\.ts$/u,
  /^package(?:-lock)?\.json$/u,
];
const stableContextArtifactPaths = [
  "json/component_version_contexts.json",
  "csv/component_version_contexts.csv",
  "schemas/component_version_contexts.schema.json",
  "schemas/public-data.schema.json",
];

export function acceptanceRecordPath(reportPath) {
  if (!reportPattern.test(reportPath)) {
    throw new Error("Owner acceptance report path is invalid");
  }
  return reportPath.replace(/\.md$/u, ".json");
}

export function validateOwnerAcceptanceRecord({ record, portalBuild }) {
  const errors = [];
  if (record.ui_version !== portalBuild.ui_version) {
    errors.push("owner acceptance UI version differs from portal build");
  }
  if (record.data_release_id !== portalBuild.data_release_id) {
    errors.push("owner acceptance data release differs from portal build");
  }
  if (record.reviewed_commit !== portalBuild.accepted_candidate_commit) {
    errors.push("owner acceptance reviewed commit differs from portal build");
  }
  if (record.report_path !== portalBuild.acceptance_report_path) {
    errors.push("owner acceptance report path differs from portal build");
  }
  if (
    record.deployed_url !==
    "https://agrodt.github.io/agrotool-knowledge-portal/"
  ) {
    errors.push("owner acceptance used an unexpected deployment URL");
  }

  const acceptedDate = String(record.accepted_at)
    .slice(0, 10)
    .replaceAll("-", "");
  if (!record.report_path.endsWith(`_${acceptedDate}.md`)) {
    errors.push("owner acceptance report filename does not match accepted_at");
  }

  const flowIds = record.flows.map((flow) => flow.flow_id);
  if (
    flowIds.length !== ownerAcceptanceFlowIds.length ||
    new Set(flowIds).size !== ownerAcceptanceFlowIds.length ||
    ownerAcceptanceFlowIds.some((flowId) => !flowIds.includes(flowId))
  ) {
    errors.push("owner acceptance must contain each D-30 flow exactly once");
  }

  for (const limitation of portalBuild.known_limitations) {
    if (!record.acknowledged_limitations.includes(limitation)) {
      errors.push(`owner acceptance omits known limitation: ${limitation}`);
    }
  }

  if (errors.length > 0) {
    throw new Error(`Invalid owner acceptance: ${errors.join("; ")}`);
  }
  return `UI_OWNER_ACCEPTANCE_OK ${record.reviewed_commit}`;
}

export function validateStableUiDataContext({ portalBuild, manifest }) {
  if (portalBuild.channel !== "stable") {
    return "UI_STABLE_DATA_CONTEXT_PENDING beta";
  }

  const errors = [];
  if (manifest.schema_versions?.public_data !== "4.0.0") {
    errors.push("public_data schema is not 4.0.0");
  }
  if (manifest.schema_versions?.component_version_contexts !== "4.0.0") {
    errors.push("component_version_contexts schema is not 4.0.0");
  }
  if (
    !Number.isInteger(manifest.counts?.component_version_contexts) ||
    manifest.counts.component_version_contexts < 1
  ) {
    errors.push("component_version_contexts count is not positive");
  }

  const artifactPaths = new Set(
    (manifest.artifacts ?? []).map((artifact) => artifact.path),
  );
  for (const path of stableContextArtifactPaths) {
    if (!artifactPaths.has(path)) {
      errors.push(`release manifest omits ${path}`);
    }
  }

  if (errors.length > 0) {
    throw new Error(
      `Stable UI requires a validated production v4 context release: ${errors.join("; ")}`,
    );
  }
  return `UI_STABLE_DATA_CONTEXT_OK ${manifest.release_id}`;
}

export function validateAcceptanceActivationPaths({ paths, reportPath }) {
  const recordPath = acceptanceRecordPath(reportPath);
  const uniquePaths = [...new Set(paths)].sort();
  const forbidden = uniquePaths.filter(
    (path) =>
      path !== recordPath &&
      !allowedActivationPathPatterns.some((pattern) => pattern.test(path)),
  );
  if (forbidden.length > 0) {
    throw new Error(
      `Stable activation changes reviewed product files: ${forbidden.join(", ")}`,
    );
  }
  for (const required of ["src/lib/portal-build.ts", reportPath, recordPath]) {
    if (!uniquePaths.includes(required)) {
      throw new Error(`Stable activation omits required file: ${required}`);
    }
  }
  return `UI_ACCEPTANCE_ACTIVATION_OK ${uniquePaths.length} files`;
}
