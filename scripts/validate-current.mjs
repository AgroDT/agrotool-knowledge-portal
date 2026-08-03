import { readCurrentRelease } from "./lib/current-release.mjs";

const { manifest, pointer } = await readCurrentRelease();
console.log(
  JSON.stringify(
    {
      channel: pointer.channel,
      public_commit: manifest.public_commit,
      release_id: pointer.release_id,
    },
    null,
    2,
  ),
);
console.log("CURRENT_RELEASE_POINTER_OK");
