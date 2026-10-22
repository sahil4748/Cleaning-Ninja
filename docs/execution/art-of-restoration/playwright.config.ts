import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
  testDir: "../../../tests",
  testMatch: "restoration-services.spec.ts",
  fullyParallel: true,
  timeout: 90000,
  workers: 3,
  retries: 0,
  outputDir: "../../../.local-evidence/restoration/test-results",
  reporter: [
    ["list"],
    ["json", { outputFile: "../../../.local-evidence/restoration/results.json" }],
  ],
  use: {
    baseURL: "http://127.0.0.1:8136",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
});
