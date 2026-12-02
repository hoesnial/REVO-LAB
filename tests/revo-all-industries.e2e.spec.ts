import { expect, test } from "@playwright/test";
import { initialObservations } from "../src/lib/revo/experiment";
import { REVO_PROGRESS_KEY, createRevoProgress, initialReflectionProgress } from "../src/lib/revo/progress";
import { ELECTRIC_PROGRESS_KEY, serializeElectricProgress } from "../src/lib/revo/industry-2/progress-v4";
import { AUTOMATION_PROGRESS_KEY, serializeProgress as serializeAutomation } from "../src/lib/revo/industry-3/progress";
import { SMART_PROGRESS_KEY, serializeProgress as serializeSmart } from "../src/lib/revo/industry-4/progress";
import { electricExperimentReady } from "./helpers/electric-progress-v4";
import { automationFixture } from "./helpers/automation-progress";
import { smartFixture } from "./helpers/smart-progress";

test("four saves coexist on the 320 px menu and resetting Smart Factory preserves the other eras", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const steam = createRevoProgress({
    checkpoint: 0, explored: ["boiler"], placed: [], checks: [],
    observations: initialObservations(), experimentComplete: false,
    reflection: initialReflectionProgress(), soundEnabled: false,
  });
  const saves = {
    [REVO_PROGRESS_KEY]: JSON.stringify(steam),
    [ELECTRIC_PROGRESS_KEY]: serializeElectricProgress(electricExperimentReady()),
    [AUTOMATION_PROGRESS_KEY]: serializeAutomation(automationFixture("experiment")),
    [SMART_PROGRESS_KEY]: serializeSmart(smartFixture("completed", 0)),
  };
  await page.goto("/revo-lab");
  await page.evaluate(data => { for (const [key, raw] of Object.entries(data)) localStorage.setItem(key, raw); }, saves);
  await page.reload();
  const resume = page.getByRole("navigation", { name: "Lanjutkan progres per era" });
  await expect(resume.getByRole("link")).toHaveCount(4);
  for (const link of await resume.getByRole("link").all()) await expect(link).toBeInViewport({ ratio: 1 });
  await page.getByRole("button", { name: "Era berikutnya" }).press("Enter");
  await expect(page.getByRole("link", { name: "Jelajahi Industri 1.0" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Jelajahi Industri 4.0" })).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await testInfo.attach("320-menu-empat-progres-fixture", { body: await page.screenshot(), contentType: "image/png" });
  await page.getByRole("button", { name: "Progres Saya", exact: true }).click();
  const progressDialog = page.getByRole("dialog", { name: "Progres Saya" });
  await expect(progressDialog.getByRole("listitem")).toHaveCount(4);
  await expect(progressDialog.getByRole("listitem").filter({ hasText: "Industri 4.0" })).toContainText("Selesai · 10/10");
  await testInfo.attach("320-panel-progres-empat-era-fixture", { body: await page.screenshot(), contentType: "image/png" });
  await progressDialog.getByRole("button", { name: "Tutup dialog", exact: true }).click();
  await expect(progressDialog).toBeHidden();
  await resume.getByRole("link", { name: "Industry 4.0 Lihat Hasil" }).click();
  await expect(page).toHaveURL("/revo-lab/industry-4/completed");
  await page.getByRole("button", { name: "Ulangi Refleksi" }).click();
  await page.getByRole("link", { name: "Menu Utama", exact: true }).click();
  await expect(resume.getByRole("link", { name: "Industry 4.0 Lanjutkan" })).toHaveAttribute("href", "/revo-lab/industry-4/reflection");
  await resume.getByRole("link", { name: "Industry 4.0 Lanjutkan" }).click();
  await page.getByRole("button", { name: "Reset progres 4.0" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Hapus progres 4.0", exact: true }).click();
  await expect(page).toHaveURL("/revo-lab/industry-4/briefing");
  await expect(page.getByRole("link", { name: "Mulai Eksplorasi" })).toBeVisible();
  const sameBytes = await page.evaluate(keys => keys.map(key => localStorage.getItem(key)), [REVO_PROGRESS_KEY, ELECTRIC_PROGRESS_KEY, AUTOMATION_PROGRESS_KEY]);
  expect(sameBytes).toEqual([saves[REVO_PROGRESS_KEY], saves[ELECTRIC_PROGRESS_KEY], saves[AUTOMATION_PROGRESS_KEY]]);
});

test("direct production routes offer no shortcut that creates learning progress", async ({ page }) => {
  for (const [route, heading, key] of [
    ["/revo-lab/industry-2/experiment", "Eksperimen terkunci", ELECTRIC_PROGRESS_KEY],
    ["/revo-lab/industry-2/reflection", "Refleksi terkunci", ELECTRIC_PROGRESS_KEY],
    ["/revo-lab/industry-2/completed", "Hasil belum tersedia", ELECTRIC_PROGRESS_KEY],
    ["/revo-lab/industry-3/completed", "Selesaikan tahap sebelumnya", AUTOMATION_PROGRESS_KEY],
    ["/revo-lab/industry-4/completed", "Selesaikan tahap sebelumnya", SMART_PROGRESS_KEY],
  ]) {
    await page.goto(route);
    await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: /Buka .*\(demo\)/ })).toHaveCount(0);
    expect(await page.evaluate(storageKey => localStorage.getItem(storageKey), key)).toBeNull();
  }
});
