import { chromium } from "@playwright/test";
import { createServer } from "vite";
import sharp from "sharp";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const path = value => fileURLToPath(new URL(value, import.meta.url));
const eraSelection = process.argv.find(argument => argument.startsWith("--era="))?.slice(6);
const eras = eraSelection ? [Number(eraSelection)] : [1, 2, 3, 4];
if (eras.some(era => ![1, 2, 3, 4].includes(era))) throw new Error("Use --era=1, --era=2, --era=3, or --era=4.");
const server = await createServer({
  root: path("../../"),
  configFile: false,
  esbuild: { jsx: "automatic" },
  resolve: { alias: { "@": path("../../src") } },
  server: { host: "127.0.0.1", port: 4193, strictPort: true, ...(eraSelection === "4" ? { watch: null } : {}) },
});
const chrome = [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ...[process.env.PROGRAMFILES, process.env["PROGRAMFILES(X86)"], process.env.LOCALAPPDATA]
    .filter(Boolean)
    .flatMap(root => [join(root, "Google/Chrome/Application/chrome.exe"), join(root, "Microsoft/Edge/Application/msedge.exe")]),
  "/usr/bin/google-chrome", "/usr/bin/chromium",
].find(existsSync);
let browser;
try {
  await server.listen();
  browser = await chromium.launch({
    executablePath: process.env.REVO_PREVIEW_CHROME || chrome,
    args: ["--use-angle=swiftshader", "--enable-webgl", "--enable-unsafe-swiftshader"],
  });
  const page = await browser.newPage({ viewport: { width: 1120, height: 850 } });
  page.on("pageerror", error => console.error(error));
  for (const era of eras) {
    await page.goto(`http://127.0.0.1:4193/scripts/revo-preview/index.html?era=${era}`);
    await page.locator('body[data-ready="true"]').waitFor();
    const encoded = await page.locator("canvas").evaluate(canvas => canvas.toDataURL().split(",")[1]);
    const source = Buffer.from(encoded, "base64");
    const trimmed = await sharp(source).trim({ background: "#00000000", threshold: 6 }).png().toBuffer({ resolveWithObject: true });
    const left = -(trimmed.info.trimOffsetLeft ?? 0);
    const top = -(trimmed.info.trimOffsetTop ?? 0);
    if (left < 8 || top < 8 || left + trimmed.info.width > 1112 || top + trimmed.info.height > 842) {
      throw new Error(`Model ${era} reaches the capture edge; reduce shared camera zoom.`);
    }
    const file = path(era === 4 ? "../../public/revo/industry-4/menu-card.webp" : `../../public/revo/industry-${era}-preview.webp`);
    // Equal projected scale, canvas and baseline. Transparent margins keep the platform intact.
    const { width, height } = trimmed.info;
    const artWidth = 1024;
    const artHeight = 806;
    const marginBottom = 40;
    const padding = { left: Math.floor((artWidth - width) / 2), top: artHeight - marginBottom - height };
    const framed = await sharp(trimmed.data).extend({
      ...padding, right: artWidth - width - padding.left, bottom: marginBottom, background: "#00000000",
    }).png().toBuffer();
    const image = await sharp(framed).resize({ width: 896 }).webp({ quality: 83, alphaQuality: 94 }).toFile(file);
    console.log(`${file}: ${image.width}×${image.height}, ${image.size} bytes`);
    if (era === 4) {
      await sharp(trimmed.data).resize({ width: 1120, withoutEnlargement: true }).webp({ quality: 91 }).toFile(path("../../public/revo/industry-4/smart-factory.webp"));
      const folder = path("../../test-results/industry-4/diorama");
      await mkdir(folder, { recursive: true });
      for (const angle of ["iso", "front", "left", "right", "top"]) {
        await page.goto(`http://127.0.0.1:4193/scripts/revo-preview/index.html?era=4&angle=${angle}`);
        await page.locator('body[data-ready="true"]').waitFor();
        const encoded = await page.locator("canvas").evaluate(canvas => canvas.toDataURL().split(",")[1]);
        await writeFile(join(folder, angle + ".png"), Buffer.from(encoded, "base64"));
      }
    }
    if (era === 3) {
      const out = path("../../test-results/industry-3/diorama-angles");
      await mkdir(out, { recursive: true });
      const boxes = await page.evaluate(() => window.__revoAudit__());
      await writeFile(path("../../test-results/industry-3/diorama-angles/audit-world-space.json"), JSON.stringify(boxes, null, 2));
      for (const angle of ["iso", "front", "back", "left", "right", "top"]) {
        await page.goto(`http://127.0.0.1:4193/scripts/revo-preview/index.html?era=3&angle=${angle}`);
        await page.locator('body[data-ready="true"]').waitFor();
        const encoded = await page.locator("canvas").evaluate(value => value.toDataURL().split(",")[1]);
        await writeFile(path(`../../test-results/industry-3/diorama-angles/${angle}.png`), Buffer.from(encoded, "base64"));
        console.log(`diorama-angles/${angle}.png saved`);
      }
      const wide = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
      await wide.goto("http://127.0.0.1:4193/scripts/revo-preview/index.html?era=3&angle=iso");
      await wide.locator('body[data-ready="true"]').waitFor();
      const wideData = await wide.locator("canvas").evaluate(value => value.toDataURL().split(",")[1]);
      await writeFile(path("../../test-results/industry-3/diorama-angles/iso-wide.png"), Buffer.from(wideData, "base64"));
      await wide.close();
      await page.goto("http://127.0.0.1:4193/scripts/revo-preview/index.html?era=3&angle=iso");
      await page.locator('body[data-ready="true"]').waitFor();
      const maskData = await page.evaluate(() => window.__revoIdRender__("all"));
      const names = Object.keys(boxes.colors);
      const unoccluded = {};
      for (const name of names) {
        const isolated = await page.evaluate(group => window.__revoIdRender__(group), name);
        const pixels = await sharp(Buffer.from(isolated, "base64")).ensureAlpha().raw().toBuffer();
        let count = 0;
        for (let i = 0; i < pixels.length; i += 4) if (pixels[i + 3] >= 250) count++;
        unoccluded[name] = count;
      }
      const { data: mask, info } = await sharp(Buffer.from(maskData, "base64")).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      const colorGroups = new Map(Object.entries(boxes.colors).map(([name, color]) => [Number.parseInt(color.slice(1), 16), name]));
      const visible = {};
      for (let i = 0; i < mask.length; i += 4) {
        if (mask[i + 3] < 250) continue;
        const name = colorGroups.get((mask[i] << 16) | (mask[i + 1] << 8) | mask[i + 2]);
        if (name) visible[name] = (visible[name] || 0) + 1;
      }
      const idPass = { width: info.width, height: info.height, unoccluded, visible, ratio: {} };
      for (const name of names) idPass.ratio[name] = +(((visible[name] || 0) / Math.max(1, unoccluded[name] || 0)) * 100).toFixed(1);
      const auditPath = path("../../test-results/industry-3/diorama-audit-final.json");
      const audit = existsSync(auditPath) ? JSON.parse(await readFile(auditPath, "utf8")) : {};
      audit.idPass = idPass;
      await writeFile(auditPath, JSON.stringify(audit, null, 2));
      console.log("idPass saved:", JSON.stringify(idPass.ratio));
    }
  }
} finally {
  await browser?.close();
  await server.close();
}
