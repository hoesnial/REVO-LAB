import { openEraSelection } from "./helpers/revo-menu";
import { test as base, expect, type Page, type Locator } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const test = base.extend<{ browserErrors: string[] }>({
  browserErrors: [async ({ page }, use) => {
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
    await use(errors);
    expect(errors).toEqual([]);
  }, { auto: true }],
});
const screenshots = path.resolve("test-results/revo/screenshots");

async function assertNoDocumentScroll(page: Page) {
  const dimensions = await page.evaluate(() => ({ width: innerWidth, height: innerHeight, contentWidth: document.documentElement.scrollWidth, contentHeight: document.documentElement.scrollHeight }));
  expect(dimensions.contentWidth).toBeLessThanOrEqual(dimensions.width);
  expect(dimensions.contentHeight).toBeLessThanOrEqual(dimensions.height);
}

async function assertFitsViewport(page: Page, locator: Locator) {
  await expect(locator).toBeVisible();
  const box = await locator.boundingBox();
  const viewport = page.viewportSize()!;
  expect(box).not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(-1);
  expect(box!.y).toBeGreaterThanOrEqual(-1);
  expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width + 1);
  expect(box!.y + box!.height).toBeLessThanOrEqual(viewport.height + 1);
  expect(box!.height).toBeGreaterThan(0);
}

test("main menu → era selection → briefing → existing factory, with both back routes", async ({ page }) => {
  await page.goto("/revo-lab");
  await openEraSelection(page);
  await expect(page).toHaveURL(/\/revo-lab$/);
  await expect(page.getByRole("heading", { name: "REVO — Jelajah Revolusi Industri" })).toBeVisible();
  await expect(page.locator(".revo-experience")).toHaveAttribute("data-revo-screen", "main-menu");
  await expect(page.getByRole("article")).toHaveCount(4);
  await expect(page.locator("canvas")).toHaveCount(0);
  await page.getByRole("link", { name: "Jelajahi Industri 1.0", exact: true }).click();
  await expect(page).toHaveURL(/\/revo-lab\/industry-1\/briefing$/);
  await expect(page.getByRole("heading", { name: "Era Mesin Uap", exact: true })).toBeVisible();
  await expect(page.locator(".revo-experience")).toHaveAttribute("data-revo-screen", "level-briefing");
  await page.getByRole("button", { name: "Lihat tujuan lengkap" }).click();
  const objectives = page.getByRole("dialog", { name: "Tujuan Pembelajaran" });
  await expect(objectives.locator(".revo-learning-objectives li")).toHaveCount(4);
  await expect(objectives).toContainText("Menganalisis");
  await expect(page.getByText("MISIMU DI ERA INI", { exact: true })).toHaveCount(0);
  await expect(objectives.getByText("Simulasi edukasi sederhana. Skala 0–100, bukan ukuran termodinamika nyata.")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("canvas")).toHaveCount(0);
  await page.getByRole("link", { name: "Kembali ke Menu Utama", exact: true }).click();
  await expect(page).toHaveURL(/\/revo-lab$/);
  await openEraSelection(page);
  await page.getByRole("link", { name: "Jelajahi Industri 1.0", exact: true }).click();
  await page.getByRole("link", { name: "Mulai Eksplorasi", exact: true }).click();
  await expect(page).toHaveURL(/\/revo-lab\/industry-1$/);
  await expect(page.locator(".revo-experience")).toHaveAttribute("data-revo-screen", "gameplay");
  await expect(page.locator(".revo-scene canvas")).toBeVisible();
  await expect(page.getByRole("button", { name: "Jelajahi Ketel uap", exact: true })).toBeVisible();
  await expect(page.getByText("Tampilan 3D belum tersedia")).not.toBeVisible();
  await page.getByRole("link", { name: "Kembali ke Menu", exact: true }).click();
  await expect(page).toHaveURL(/\/revo-lab$/);
});

test("unfinished eras explain their disabled state and have no playable route", async ({ page, request }) => {
  await page.goto("/revo-lab/eras");
  await expect(page).toHaveURL(/\/revo-lab$/);
  await expect(page.getByRole("link", { name: "Jelajahi Industri 1.0", exact: true })).toHaveCount(1);
  await expect(page.getByRole("article", { name: "Industri 2.0", exact: true }).getByRole("link", { name: "Jelajahi Industri 2.0" })).toHaveAttribute("href", "/revo-lab/industry-2/briefing");
  await expect(page.getByRole("article", { name: "Industri 3.0", exact: true }).getByRole("link", { name: "Jelajahi Industri 3.0" })).toHaveAttribute("href", "/revo-lab/industry-3/briefing");
  for (const [id, title] of [["industry-4", "Industri 4.0"]]) {
    const card = page.getByRole("article", { name: title, exact: true });
    await expect(card).toHaveAttribute("data-playable", "false");
    await expect(card.getByText("Belum tersedia", { exact: true })).toBeVisible();
    await expect(card.getByText("Pratinjau konsep", { exact: true })).toBeVisible();
    await expect(card.getByRole("button")).toHaveCount(0);
    await expect(card.getByRole("link")).toHaveCount(0);
    for (const suffix of ["", "/briefing"]) {
      const response = await request.get(`/revo-lab/${id}${suffix}`);
      expect(response.status()).toBe(404);
      const html = await response.text();
      expect(html).toContain("Era ini belum tersedia.");
      expect(html).not.toContain("Nyalakan mesin");
    }
  }
});

test("keyboard navigation activates each available transition and scrolls the era list", async ({ page }) => {
  await page.goto("/revo-lab");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Progres Saya", exact: true })).toBeFocused();
  await page.keyboard.press("Enter");
  const choose = page.getByRole("dialog", { name: "Progres Saya" }).getByRole("link", { name: "Pilih Era" });
  await choose.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/revo-lab$/);
  await page.getByRole("dialog", { name: "Progres Saya" }).getByRole("button", { name: "Tutup dialog" }).press("Enter");
  const enterEra = page.getByRole("link", { name: "Jelajahi Industri 1.0", exact: true });
  await enterEra.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/revo-lab\/industry-1\/briefing$/);
  await page.getByRole("link", { name: "Kembali ke Menu Utama", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/revo-lab$/);
  await page.setViewportSize({ width: 390, height: 844 });
  const eras = page.getByRole("region", { name: "Empat era revolusi industri", exact: true });
  await page.getByRole("button", { name: "Era berikutnya", exact: true }).press("Enter");
  await expect(eras).toHaveAttribute("data-page", "1");
  await expect(page.getByRole("article", { name: "Industri 4.0", exact: true })).toBeInViewport();
  await page.getByRole("button", { name: "Era sebelumnya", exact: true }).press("Enter");
  await expect(eras).toHaveAttribute("data-page", "0");
  await expect(page.getByRole("article", { name: "Industri 1.0", exact: true })).toBeInViewport();
  await assertNoDocumentScroll(page);
});

test("era selection and briefing fit target viewports with accessible internal scrolling", async ({ page }) => {
  await mkdir(screenshots, { recursive: true });
  for (const [width, height] of [[1920, 1080], [1440, 900], [1366, 768], [1280, 720], [390, 844], [768, 1024], [375, 667], [844, 390]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/revo-lab/eras");
    await assertNoDocumentScroll(page);
    await expect(page).toHaveURL(/\/revo-lab$/);
    await assertFitsViewport(page, page.locator(".revo-menu-era-header"));
    await assertFitsViewport(page, page.locator(".revo-menu-era-intro"));
    await assertFitsViewport(page, page.locator(".revo-menu-era-grid"));
    // Every card's title, description and action must remain readable when
    // scrolled into the internal list, rather than being clipped by the page.
    // Compact menus page the same four cards instead of mounting a separate
    // era-selection screen. Check both pages, including unavailable eras.
    for (let cardPage = 0; cardPage < (width <= 700 ? 2 : 1); cardPage++) {
      if (cardPage === 1) await page.getByRole("button", { name: "Era berikutnya", exact: true }).click();
      for (const card of await page.locator(".revo-menu-era-card:visible").all()) {
        await card.scrollIntoViewIfNeeded();
        await assertFitsViewport(page, card);
        await assertFitsViewport(page, card.getByRole("heading"));
        await assertFitsViewport(page, card.locator(".revo-menu-era-copy p"));
        await assertFitsViewport(page, card.locator(".revo-primary-button,.revo-menu-era-concept"));
      }
    }
    if (width <= 700) await page.getByRole("button", { name: "Era sebelumnya", exact: true }).click();
    if (width >= 1280) {
      const grid = page.locator(".revo-menu-era-grid");
      expect(await grid.evaluate(el => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(1);
      const cardTops = await page.getByRole("article").evaluateAll(els => els.map(el => el.getBoundingClientRect().top));
      expect(Math.max(...cardTops) - Math.min(...cardTops)).toBeLessThanOrEqual(1);
    }
    await page.getByRole("link", { name: "Jelajahi Industri 1.0", exact: true }).scrollIntoViewIfNeeded();
    if (width === 1440 || width === 390) await page.screenshot({ path: path.join(screenshots, `era-selection-${width}.png`), style: "nextjs-portal {visibility:hidden}" });
    await page.getByRole("link", { name: "Jelajahi Industri 1.0", exact: true }).click();
    await assertNoDocumentScroll(page);
    await assertFitsViewport(page, page.getByRole("link", { name: "Mulai Eksplorasi", exact: true }));
    await assertFitsViewport(page, page.getByRole("link", { name: "Kembali ke Menu Utama", exact: true }));
    const reading = page.getByRole("region", { name: "Ringkasan level dan tujuan pembelajaran", exact: true });
    await assertFitsViewport(page, reading);
    await page.getByRole("button", { name: "Lihat tujuan lengkap" }).click();
    // Enlarged educational text may scroll inside the reading panel, including
    // desktop. Preserve legibility and reachability rather than shrinking it.
    for (const item of await page.locator(".revo-learning-objectives li").all()) {
      expect(await item.evaluate(el => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(16);
    }
    for (const item of await page.locator(".revo-learning-objectives li").all()) {
      await item.scrollIntoViewIfNeeded();
      await assertFitsViewport(page, item);
    }
    await page.locator(".revo-briefing-path").scrollIntoViewIfNeeded();
    await assertFitsViewport(page, page.locator(".revo-briefing-path"));
    await page.keyboard.press("Escape");
    await page.getByRole("heading", { name: "Era Mesin Uap", exact: true }).scrollIntoViewIfNeeded();
    await assertFitsViewport(page, page.getByRole("heading", { name: "Era Mesin Uap", exact: true }));
    await assertNoDocumentScroll(page);
    if (width === 1440 || width === 390) await page.screenshot({ path: path.join(screenshots, `level-briefing-${width}.png`), style: "nextjs-portal {visibility:hidden}" });
  }
});
