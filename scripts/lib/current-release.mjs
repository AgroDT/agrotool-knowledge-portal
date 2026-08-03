import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

import { sha256 } from "./stable-json.mjs";

export async function readCurrentRelease(repositoryRoot = resolve(".")) {
  const pointerPath = resolve(repositoryRoot, "public", "data", "current.json");
  const schemaPath = resolve(
    repositoryRoot,
    "schemas",
    "v1",
    "current.schema.json",
  );
  const [pointerBytes, schemaText] = await Promise.all([
    readFile(pointerPath),
    readFile(schemaPath, "utf8"),
  ]);
  const pointer = JSON.parse(pointerBytes.toString("utf8"));
  const ajv = new Ajv2020({ allErrors: true, strict: true });
  addFormats(ajv);
  const validate = ajv.compile(JSON.parse(schemaText));
  if (!validate(pointer)) {
    const details = (validate.errors ?? [])
      .map((error) => `${error.instancePath || "/"} ${error.message}`)
      .join("; ");
    throw new Error(`Invalid public/data/current.json: ${details}`);
  }

  const expectedPath = `releases/${pointer.release_id}`;
  if (pointer.release_path !== expectedPath) {
    throw new Error(
      `Current release path mismatch: ${pointer.release_path} != ${expectedPath}`,
    );
  }
  if (pointer.channel === "stable" && pointer.release_id.includes("-")) {
    throw new Error("Stable current pointer cannot select a prerelease");
  }
  if (pointer.channel === "preview" && !pointer.release_id.includes("-")) {
    throw new Error("Preview current pointer must select a prerelease");
  }

  const releaseRoot = resolve(repositoryRoot, "public", "data", expectedPath);
  const manifestBytes = await readFile(resolve(releaseRoot, "release.json"));
  if (sha256(manifestBytes) !== pointer.release_manifest_sha256) {
    throw new Error("Current pointer release manifest hash mismatch");
  }
  const manifest = JSON.parse(manifestBytes.toString("utf8"));
  if (manifest.release_id !== pointer.release_id) {
    throw new Error("Current pointer and release manifest IDs differ");
  }
  if (
    pointer.channel === "stable" &&
    !/^[0-9a-f]{40}$/.test(manifest.public_commit ?? "")
  ) {
    throw new Error("Stable current release must record its payload commit");
  }

  return { manifest, pointer, releaseRoot };
}
