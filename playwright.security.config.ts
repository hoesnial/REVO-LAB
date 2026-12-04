import { defineConfig } from "@playwright/test";
import baseline from "./playwright.revo.config";
// Only the isolated lab uses a generated CA. TLS chain is also verified separately with curl --cacert.
export default defineConfig({ ...baseline, testMatch: /revo(?:-[\w-]+)?\.e2e\.spec\.ts$/,
  use: { ...baseline.use, baseURL: "https://localhost:3001", ignoreHTTPSErrors: true },
  outputDir: "test-results/security/artifacts",
});
