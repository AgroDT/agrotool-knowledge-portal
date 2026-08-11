import { describe, expect, it } from "vitest";

import { uiReleaseCopy } from "../src/i18n/ui-release-copy";
import { getUiReleasePresentation } from "../src/lib/ui-release-presentation";

describe("UI release presentation", () => {
  it("keeps beta visibly not accepted", () => {
    expect(
      getUiReleasePresentation(
        { channel: "beta", acceptance_status: "not_accepted" },
        uiReleaseCopy.en,
      ),
    ).toMatchObject({
      accepted: false,
      channelLabel: "beta",
      acceptanceLabel: "usability not accepted",
      calloutClass: "status-callout--beta",
    });
  });

  it("renders an accepted stable UI without claiming broad usability", () => {
    const state = getUiReleasePresentation(
      { channel: "stable", acceptance_status: "accepted" },
      uiReleaseCopy.en,
    );
    expect(state).toMatchObject({
      accepted: true,
      channelLabel: "stable",
      acceptanceLabel: "owner accepted",
      calloutClass: "status-callout--stable",
    });
    expect(state.notice).toContain("not an independent broad-audience");
  });
});
