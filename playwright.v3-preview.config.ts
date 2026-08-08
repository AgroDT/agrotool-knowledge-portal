import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/contract-v3-preview",
  fullyParallel: true,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  reporter: "line",
  use: {
    baseURL: "http://portal",
    trace: "retain-on-failure",
    ...devices["Desktop Chrome"],
  },
});
