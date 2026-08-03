import { expect, it } from "vitest";

import { scanText } from "../scripts/secret-scan.mjs";

it.each([
  [
    "public/data/leak.json",
    "owner: person" + "@" + "example.org",
    "email address",
  ],
  ["config.txt", "-----BEGIN " + "PRIVATE KEY-----", "private key"],
  [
    "config.txt",
    "https://user:secret" + "@" + "example.org/data",
    "credential-bearing URL",
  ],
  ["notes.txt", "C:\\Users\\person\\private.txt", "Windows user path"],
])("blocks %s as %s", (path, text, label) => {
  expect(scanText(path, text)).toContainEqual({ label, line: 1, path });
});

it("does not print or classify neutral documentation", () => {
  expect(
    scanText("docs/security.md", "Credentials are stored outside the repo."),
  ).toEqual([]);
});
