import { defineConfig } from "@playwright/test";
import { existsSync } from "node:fs";
import { join } from "node:path";

// An explicit executable also supports managed browser installations. Otherwise
// prefer a local Chromium browser before falling back to Playwright's download.
const localBrowser = process.env.REVO_BROWSER_EXECUTABLE ?? [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ...[process.env.PROGRAMFILES, process.env["PROGRAMFILES(X86)"], process.env.LOCALAPPDATA]
    .filter((root): root is string => Boolean(root))
    .flatMap(root => [join(root, "Google/Chrome/Application/chrome.exe"), join(root, "Microsoft/Edge/Application/msedge.exe")]),
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
].find(existsSync);

// Reuse an already-running REVO server; browser tests need no database.
export default defineConfig({
  testDir: "./tests",
  testMatch: ["revo-viewport.e2e.spec.ts", "revo-exploration.e2e.spec.ts", "revo-briefing.e2e.spec.ts", "revo-menu-routing.e2e.spec.ts", "revo.e2e.spec.ts", "revo-menu.e2e.spec.ts", "revo-journey.e2e.spec.ts", "revo-assembly.e2e.spec.ts", "revo-filling.e2e.spec.ts", "revo-progress.e2e.spec.ts", "revo-polish.e2e.spec.ts", "revo-learning.e2e.spec.ts", "revo-ui.e2e.spec.ts", "revo-industry-2.e2e.spec.ts", "revo-cross-era.e2e.spec.ts", "revo-electric-experiment.e2e.spec.ts", "revo-design.e2e.spec.ts", "revo-electric-reflection.e2e.spec.ts", "revo-automation.e2e.spec.ts"],
  fullyParallel: false,
  workers: 1,
  timeout: 180_000,
  expect: { timeout: 10_000 },
  outputDir: "test-results/revo/artifacts",
  reporter: "list",
  use: {
    actionTimeout: 15_000,
    baseURL: process.env.REVO_BASE_URL ?? "http://127.0.0.1:3001",
    viewport: { width: 1440, height: 1100 },
    reducedMotion: "reduce",
    launchOptions: {
      ...(localBrowser ? { executablePath: localBrowser } : {}),
      args: ["--use-angle=swiftshader", "--enable-webgl", "--enable-unsafe-swiftshader"],
    },
    // Keep action/DOM/source diagnostics without continuously reading the
    // software-rendered framebuffer. Tests still capture their real screenshots.
    // Per-action ARIA box snapshots add synchronous layout work on slow hosts.
    // DOM/action/source evidence and all accessibility assertions stay active.
    trace: { mode: "retain-on-failure", screenshots: false, snapshots: { dom: true, aria: false, screen: false }, sources: true },
    screenshot: "only-on-failure",
  },
});
