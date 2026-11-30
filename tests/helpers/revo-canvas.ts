import { expect, type Locator, type Page } from "@playwright/test";
import { writeFile } from "node:fs/promises";

type CaptureArea = { clip: { x: number; y: number; width: number; height: number }; ratio: number; visible: boolean };

/** Capture the complete, visible canvas. Hide the HTML camera toolbar while
 * capturing geometry: its compositor shadow can change between paints even
 * when every WebGL pixel is frozen. Full UI captures test the toolbar itself. */
export async function captureCanvas(page: Page, canvas: Locator, options: { path?: string } = {}) {
  const area = await canvas.evaluate(element => new Promise<CaptureArea>(resolve => {
    const observer = new IntersectionObserver(([entry]) => {
      observer.disconnect();
      const { x, y, width, height } = entry.boundingClientRect;
      const style = getComputedStyle(element);
      resolve({ clip: { x, y, width, height }, ratio: entry.intersectionRatio,
        visible: style.visibility === "visible" && style.display !== "none" && width > 0 && height > 0 });
    });
    observer.observe(element);
  }));
  expect(area.visible, "Canvas capture must be visible").toBe(true);
  expect(area.ratio, "The complete canvas must be inside the viewport and its scroll containers").toBe(1);
  return page.screenshot({ ...options, clip: area.clip, timeout: 15_000,
    style: ".revo-camera-tools { visibility: hidden !important; }" });
}

export async function waitForCanvasFrames(page: Page) {
  await page.evaluate(() => new Promise<void>(resolve => {
    requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  }));
}

/** Let the final GPU frame settle after pause, then require two pixel-identical
 * real captures. A moving canvas cannot satisfy the 900 ms stability window. */
export async function captureStableCanvas(page: Page, canvas: Locator, options: { path?: string } = {}) {
  const deadline = Date.now() + 10_000;
  let previous = await captureCanvas(page, canvas);
  do {
    await page.waitForTimeout(900);
    const current = await captureCanvas(page, canvas);
    if (current.equals(previous)) {
      if (options.path) await writeFile(options.path, current);
      return current;
    }
    previous = current;
  } while (Date.now() < deadline);
  throw new Error("The paused WebGL canvas did not produce identical frames within ten seconds");
}
