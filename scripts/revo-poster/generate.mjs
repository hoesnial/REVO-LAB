import { chromium } from "@playwright/test";
import { createServer } from "vite";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const path = value => fileURLToPath(new URL(value, import.meta.url));
const server = await createServer({
  root: path("../../"),
  configFile: false,
  esbuild: { jsx: "automatic" },
  resolve: { alias: { "@": path("../../src") } },
  server: { host: "127.0.0.1", port: 4194, strictPort: true },
});
const chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
let browser;
try {
  await server.listen();
  browser = await chromium.launch({
    executablePath: process.env.REVO_PREVIEW_CHROME || (existsSync(chrome) ? chrome : undefined),
    args: ["--use-angle=swiftshader", "--enable-webgl", "--enable-unsafe-swiftshader"],
  });
  const page = await browser.newPage({ viewport: { width: 1600, height: 1200 }, deviceScaleFactor: 1 });
  page.on("pageerror", error => console.error(error));
  await page.goto("http://127.0.0.1:4194/scripts/revo-poster/index.html");
  await page.locator('body[data-ready="true"]').waitFor();
  const out = path("../../public/revo/industry-2-poster.png");
  await page.screenshot({ path: out });
  console.log(`OK ${out}`);
} finally {
  await browser?.close();
  await server.close();
}
