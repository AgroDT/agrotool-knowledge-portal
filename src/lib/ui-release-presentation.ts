import type { UiReleaseCopy } from "../i18n/ui-release-copy";
import type { UiAcceptanceStatus, UiChannel } from "./portal-build";

export function getUiReleasePresentation(
  identity: { channel: UiChannel; acceptance_status: UiAcceptanceStatus },
  copy: UiReleaseCopy,
) {
  const accepted =
    identity.channel === "stable" && identity.acceptance_status === "accepted";
  return {
    accepted,
    channelLabel: accepted ? copy.stable : copy.beta,
    acceptanceLabel: accepted ? copy.accepted : copy.notAccepted,
    notice: accepted ? copy.stableNotice : copy.betaNotice,
    calloutClass: accepted ? "status-callout--stable" : "status-callout--beta",
  };
}
