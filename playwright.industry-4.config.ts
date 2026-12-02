import { defineConfig } from "@playwright/test";
import { resolve } from "node:path";
import baseline from "./playwright.revo.config";

// Each CLI invocation gets a fresh directory, even if a run label is reused.
process.env.REVO_SMART_INVOCATION_ID ??= Date.now().toString();
const label = (process.env.REVO_SMART_RUN_ID ?? "local").replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 80);
export const SMART_RUN_ROOT = resolve("test-results", "industry-4", `${label}-${process.env.REVO_SMART_INVOCATION_ID}`);

export default defineConfig({
  ...baseline,
  testDir: "./tests",
  testMatch: ["revo-smart.e2e.spec.ts"],
  outputDir: resolve(SMART_RUN_ROOT, "artifacts"),
  workers: 1,
  fullyParallel: false,
  retries: 0,
  reporter: [["list"], ["json", { outputFile: resolve(SMART_RUN_ROOT, "results.json") }]],
  use: {
    ...baseline.use,
    baseURL: process.env.REVO_BASE_URL ?? "http://127.0.0.1:3014",
    viewport: { width: 1440, height: 1000 },
    video: "off",
  },
});
