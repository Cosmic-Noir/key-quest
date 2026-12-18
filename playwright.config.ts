import { defineConfig } from "@playwright/test";
import { tmpdir } from "os";
import { join } from "path";

export default defineConfig({
  testDir: "./e2e",
  outputDir:
    process.env.PLAYWRIGHT_OUTPUT_DIR ||
    join(tmpdir(), "key-quest-playwright-results"),
  reporter: "line",
  webServer: {
    command: "npm run dev",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    url: "http://127.0.0.1:3001",
  },
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL || "http://localhost:3001",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
});
