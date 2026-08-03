import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/accessibility",
  fullyParallel: true,
  workers: 2,
  retries: 0,
  reporter: "line",
  use: {
    baseURL: "http://portal",
    trace: "retain-on-failure",
    ...devices["Desktop Chrome"],
  },
});
