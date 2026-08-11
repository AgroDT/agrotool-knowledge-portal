export function validateDataReleaseTag({ refName, pointer, manifest }) {
  if (pointer.channel !== "stable") {
    throw new Error("Release tags require a stable current pointer");
  }
  const match = pointer.release_id.match(
    /^([0-9]+\.[0-9]+\.[0-9]+)\+([0-9]{8})$/,
  );
  if (!match) throw new Error("Stable release ID has an invalid tag mapping");
  const expectedTag = `v${match[1]}-${match[2]}`;
  if (refName !== expectedTag) {
    throw new Error(`Tag mismatch: ${refName} != ${expectedTag}`);
  }
  if (manifest.release_id !== pointer.release_id) {
    throw new Error("Tag manifest and current pointer differ");
  }
  return `DATA_RELEASE_TAG_OK ${refName}`;
}

export function validateUiReleaseTag({ refName, portalBuild, sourceCommit }) {
  if (portalBuild.channel !== "stable") {
    throw new Error("UI release tags require channel=stable");
  }
  if (portalBuild.acceptance_status !== "accepted") {
    throw new Error("UI release tags require acceptance_status=accepted");
  }
  if (
    typeof portalBuild.acceptance_report_path !== "string" ||
    portalBuild.acceptance_report_path.length === 0
  ) {
    throw new Error("UI release tags require a dated acceptance report");
  }
  if (!/^[0-9a-f]{40}$/u.test(portalBuild.accepted_candidate_commit ?? "")) {
    throw new Error("UI release tags require an accepted beta candidate");
  }
  if (!/^[0-9]+\.[0-9]+\.[0-9]+$/u.test(portalBuild.ui_version)) {
    throw new Error("Stable UI release tags require a stable SemVer");
  }
  const expectedTag = `portal-ui-v${portalBuild.ui_version}`;
  if (refName !== expectedTag) {
    throw new Error(`UI tag mismatch: ${refName} != ${expectedTag}`);
  }
  if (
    sourceCommit &&
    portalBuild.source_commit !== sourceCommit.toLocaleLowerCase("en")
  ) {
    throw new Error(
      `UI source commit mismatch: ${portalBuild.source_commit} != ${sourceCommit.toLocaleLowerCase("en")}`,
    );
  }
  return `UI_RELEASE_TAG_OK ${refName}`;
}
