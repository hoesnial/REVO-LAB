import { test, expect, type Page } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { PARTS, CONNECTIONS, CONCEPTS } from "../src/lib/revo/industry-3/content";
import { SCENARIOS } from "../src/lib/revo/industry-3/simulation";
import { AUTOMATION_PROGRESS_KEY, serializeProgress } from "../src/lib/revo/industry-3/progress";
import { REFLECTION_QUESTIONS } from "../src/lib/revo/industry-3/reflection-questions";
import { automationFixture } from "./helpers/automation-progress";
const root = "/revo-lab/industry-3";
test.use({ viewport: { width: 1920, height: 1080 }, video: { mode: "on", size: { width: 1280, height: 720 } } });
const shots = "test-results/industry-3/screenshots";
async function seed(page: Page, stage: Parameters<typeof automationFixture>[0]) {
  const raw = serializeProgress(automationFixture(stage));
  await page.goto("/revo-lab"); await page.evaluate(({ key, raw }) => localStorage.setItem(key, raw), { key: AUTOMATION_PROGRESS_KEY, raw });
}
async function screenshot(page: Page, name: string) { await mkdir(shots, { recursive: true }); await page.screenshot({ path: `${shots}/${name}.png` }); }
async function noOverflow(page: Page) { expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight)).toBe(true); }

test.describe("actual walkthrough", () => {
  test("complete unseeded industry 3 journey with actual simulation and feedback", async ({ page }) => {
    const errors: string[] = []; page.on("pageerror", error => errors.push(error.message));
    await page.goto("/revo-lab"); await page.getByRole("link", { name: "Jelajahi Industri 3.0", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Era Komputer & Otomasi" })).toBeVisible(); await screenshot(page, "desktop-briefing");
    await page.getByRole("link", { name: "Mulai Eksplorasi", exact: true }).click();
    await expect(page.locator(".automation-canvas canvas")).toBeVisible(); await screenshot(page, "desktop-explore-before");
    await page.getByRole("button", { name: "Sinyal", exact: true }).click();
    await expect(page.getByText(/I0 dan I2 masuk dari stasiun deteksi/)).toBeVisible();
    await screenshot(page, "desktop-explore-signals");
    await page.getByRole("button", { name: "Sinyal", exact: true }).click();
    for (const part of PARTS) await page.locator(".automation-part-list").getByRole("button", { name: new RegExp(part.name) }).click();
    await expect(page.getByText("9/9 komponen dipelajari")).toBeVisible(); await screenshot(page, "desktop-explore-after");
    await page.getByRole("link", { name: "Lanjut ke Perakitan" }).click(); await screenshot(page, "desktop-assembly-before");
    await page.getByLabel("Pilih komponen perakitan").selectOption("plc"); await page.getByLabel("Pilih sambungan tujuan").selectOption("plc-power"); await page.getByRole("button", { name: "Pasang sambungan" }).click(); await expect(page.getByRole("status").filter({ hasText: "Belum tepat" })).toBeVisible();
    for (const c of CONNECTIONS) { await page.getByLabel("Pilih komponen perakitan").selectOption(c.part); await page.getByLabel("Pilih sambungan tujuan").selectOption(c.port); await page.getByRole("button", { name: "Pasang sambungan" }).click(); }
    await expect(page.getByRole("button", { name: "Periksa konsep", exact: true })).toBeVisible();
    await screenshot(page, "desktop-concept-check");
    for (const concept of CONCEPTS) { await page.getByRole("radio", { name: concept.options[concept.correct], exact: true }).check(); await page.getByRole("button", { name: "Periksa konsep", exact: true }).click(); }
    await screenshot(page, "desktop-assembly-after"); await page.getByRole("link", { name: "Mulai Eksperimen", exact: true }).click();
    await expect(page.getByRole("button", { name: "Catat observasi", exact: true })).toBeDisabled(); await screenshot(page, "desktop-experiment-before");
    const outcomes = ["Objek masuk jalur sortir", "Objek lolos jalur lurus", "Output mati · objek berhenti", "Objek lolos jalur lurus", "Objek lolos jalur lurus"];
    for (let index = 0; index < SCENARIOS.length; index++) {
      await page.getByLabel("Kondisi percobaan", { exact: true }).selectOption(String(index)); await page.getByRole("button", { name: "Jalankan simulasi", exact: true }).click();
      await expect(page.getByText(/Percobaan selesai ·/)).toBeVisible({ timeout: 30_000 });
      await expect(page.getByRole("heading", { name: outcomes[index], exact: true })).toBeVisible();
      await screenshot(page, `desktop-experiment-${SCENARIOS[index].id}`); await page.getByRole("button", { name: "Catat observasi", exact: true }).click();
    }
    await page.getByRole("link", { name: "Lanjut ke Refleksi", exact: true }).click(); await screenshot(page, "desktop-reflection-before");
    for (const [index, question] of REFLECTION_QUESTIONS.entries()) {
      const option = index < 2 ? question.options.find(item => item.id !== question.correct)! : question.options.find(item => item.id === question.correct)!;
      await page.getByRole("radio", { name: option.text, exact: true }).check(); await page.getByRole("button", { name: "Periksa jawaban", exact: true }).click();
      await screenshot(page, `desktop-reflection-feedback-${index + 1}`);
      if (index < REFLECTION_QUESTIONS.length - 1) await page.getByRole("button", { name: "Pertanyaan berikutnya", exact: true }).click();
    }
    await page.getByRole("button", { name: "Kirim refleksi dan lihat hasil" }).click(); await expect(page).toHaveURL(root + "/completed");
    await expect(page.getByText("3/5", { exact: false })).toBeVisible(); await screenshot(page, "desktop-completed"); await noOverflow(page); expect(errors).toEqual([]);
  });
});
for (const suffix of ["", "/assembly", "/experiment", "/reflection", "/completed"]) test(`direct URL ${suffix || "explore"} cannot invent prerequisites`, async ({ page }) => {
  await page.goto(root + suffix);
  await expect(page.getByRole("heading", { name: "Selesaikan tahap sebelumnya" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Buka.*demo/i })).toHaveCount(0);
  expect(await page.evaluate(key => localStorage.getItem(key), AUTOMATION_PROGRESS_KEY)).toBeNull();
});
for (const [width, height] of [[1920, 1080], [1366, 768], [768, 1024], [390, 844], [320, 568]]) test(`all industry 3 screens fit ${width}x${height}`, async ({ page }) => {
  await page.setViewportSize({ width, height });
  for (const stage of ["explore", "assembly", "experiment", "reflection", "completed"] as const) {
    await seed(page, stage); await page.goto(root + (stage === "explore" ? "" : "/" + stage)); await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    if (stage === "explore") { await page.locator(".automation-part-list button").first().click(); await expect(page.getByRole("heading", { name: "Catu daya", exact: true })).toBeVisible(); }
    await noOverflow(page); await screenshot(page, `${width}-${stage}-fixture`);
  }
});
test("draft and checked feedback survive reload; menu resumes industry 3", async ({ page }) => {
  await seed(page, "reflection");
  await page.goto(root + "/reflection");
  const [normalQuestion, faultQuestion] = REFLECTION_QUESTIONS;
  const evidence = page.locator(".automation-question-evidence");
  const evidenceSummary = evidence.locator("summary");
  await evidenceSummary.press("Enter");
  await expect(evidence.getByRole("heading", { name: "Operasi normal", exact: true })).toBeVisible();
  await expect(evidence.getByText(/I0 keberadaan sempat aktif · I2 tanda sempat aktif/)).toBeVisible();

  const answer = page.getByRole("radio", { name: normalQuestion.options[1].text, exact: true });
  await answer.check();
  await page.reload();
  await expect(answer).toBeChecked();
  await page.getByRole("button", { name: "Periksa jawaban", exact: true }).press("Enter");
  const feedback = page.locator(".automation-reflection-feedback");
  await expect(feedback).toContainText("Belum tepat. Mari kita pelajari.");
  await expect(feedback).toBeFocused();
  await page.reload();
  await expect(feedback).toContainText("Belum tepat. Mari kita pelajari.");

  await page.getByRole("button", { name: "Pertanyaan berikutnya" }).press("Enter");
  const prompt = page.locator(".automation-reflection-options legend");
  await expect(prompt).toHaveText(faultQuestion.prompt);
  await expect(prompt).toBeFocused();
  await evidenceSummary.press("Enter");
  await expect(evidence.getByRole("heading", { name: "Sensor gagal", exact: true })).toBeVisible();
  await expect(evidence.getByText(/Q0 perintah motor sempat aktif · Q1 perintah pendorong tetap nonaktif/)).toBeVisible();

  await page.getByRole("link", { name: "Menu Utama", exact: true }).click();
  await page.getByRole("link", { name: "Industry 3.0 Lanjutkan", exact: true }).click();
  await expect(page.getByText("Pertanyaan 2 dari 5", { exact: false })).toBeVisible();
});
test("retry preserves old result until a new submit", async ({ page }) => {
  await seed(page, "completed"); await page.goto(root + "/completed"); await page.getByRole("button", { name: "Ulangi Refleksi" }).click(); await expect(page.getByText(/Hasil sebelumnya 5\/5/)).toBeVisible(); await page.reload(); await expect(page.getByText(/Hasil sebelumnya 5\/5/)).toBeVisible();
  await page.getByRole("button", { name: "Batalkan percobaan ulang" }).click(); await page.getByRole("dialog").getByRole("button", { name: "Ya, lanjutkan" }).click(); await expect(page.getByRole("heading", { name: "Tinjauan hasil refleksi" })).toBeVisible();
});
test("cross-era reset keeps industry 1 and 2 raw bytes", async ({ page }) => {
  await seed(page, "completed"); await page.evaluate(() => { localStorage.setItem("revo:industry-1:progress", "old-steam-fixture"); localStorage.setItem("revo:industry-2:progress:v4", "old-electric-fixture"); });
  await page.goto(root + "/completed"); await page.getByRole("button", { name: "Reset progres 3.0" }).click(); await page.getByRole("button", { name: "Hapus progres 3.0", exact: true }).click();
  await expect(page).toHaveURL(root + "/briefing"); await page.reload(); await expect(page.getByRole("link", { name: "Mulai Eksplorasi" })).toBeVisible();
  expect(await page.evaluate(() => [localStorage.getItem("revo:industry-1:progress"), localStorage.getItem("revo:industry-2:progress:v4")])).toEqual(["old-steam-fixture", "old-electric-fixture"]);
});
test("corrupted save stays raw until explicit reset", async ({ page }) => {
  await page.goto("/revo-lab"); await page.evaluate(key => localStorage.setItem(key, "{broken"), AUTOMATION_PROGRESS_KEY); await page.goto(root);
  await expect(page.getByText("Data simpanan rusak atau terlalu besar.", { exact: false })).toBeVisible(); expect(await page.evaluate(key => localStorage.getItem(key), AUTOMATION_PROGRESS_KEY)).toBe("{broken");
  await page.getByRole("button", { name: "Reset simpanan 3.0", exact: true }).click(); await page.getByRole("dialog").getByRole("button", { name: "Hapus simpanan 3.0", exact: true }).click(); await expect(page.getByRole("heading", { name: "Selesaikan tahap sebelumnya" })).toBeVisible();
});
test("noncanonical candidate needs consent before repair", async ({ page }) => {
  await seed(page, "experiment"); await page.evaluate(key => { const data = JSON.parse(localStorage.getItem(key)!); data.levelComplete = true; localStorage.setItem(key, JSON.stringify(data)); }, AUTOMATION_PROGRESS_KEY); await page.goto(root);
  await expect(page.getByRole("button", { name: "Setujui pemulihan" })).toBeVisible(); await page.getByRole("button", { name: "Setujui pemulihan" }).click(); await expect(page.getByRole("heading", { name: "Kenali Sistem Otomasi" })).toBeVisible();
  expect(await page.evaluate(key => Object.hasOwn(JSON.parse(localStorage.getItem(key)!), "levelComplete"), AUTOMATION_PROGRESS_KEY)).toBe(false);
});
test("another tab freezes writes and does not overwrite the new save", async ({ page, context }) => {
  await seed(page, "explore"); await page.goto(root); const second = await context.newPage(); await second.goto("/revo-lab");
  await second.evaluate(key => localStorage.setItem(key, "another-tab"), AUTOMATION_PROGRESS_KEY); await expect(page.getByText(/Progres berubah di tab lain/)).toBeVisible(); expect(await page.evaluate(key => localStorage.getItem(key), AUTOMATION_PROGRESS_KEY)).toBe("another-tab"); await second.close();
});
test("write failure warns while the current session remains usable", async ({ page }) => {
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw Error("QuotaExceededError"); }; }); await page.goto(root + "/briefing"); await page.getByRole("link", { name: "Mulai Eksplorasi" }).click(); await expect(page.getByText(/Penyimpanan tidak tersedia/)).toBeVisible(); await page.locator(".automation-part-list button").first().click(); await expect(page.getByText("1/9 komponen dipelajari")).toBeVisible();
});
test("WebGL fallback keeps exploration and progress usable", async ({ page }) => {
  await page.addInitScript(() => { const original = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...args: unknown[]) { return ["webgl", "webgl2"].includes(type) ? null : Reflect.apply(original, this, [type, ...args]); } as typeof original; });
  await seed(page, "explore"); await page.goto(root); await expect(page.getByText(/Tampilan 3D tidak tersedia/)).toBeVisible(); for (const part of PARTS) await page.locator(".automation-part-list").getByRole("button", { name: new RegExp(part.name) }).click(); await expect(page.getByRole("link", { name: "Lanjut ke Perakitan" })).toBeVisible();
});
test("keyboard component focus, Escape, camera and reset dialog work at 320", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 }); await seed(page, "explore"); await page.goto(root); const first = page.locator(".automation-part-list button").first(); await first.focus(); await page.keyboard.press("Enter"); await expect(page.getByRole("article", { name: "Informasi komponen" })).toBeFocused(); await page.keyboard.press("Escape"); await expect(first).toBeFocused();
  await page.getByRole("button", { name: "Perbesar kamera", exact: true }).focus(); await page.keyboard.press("Enter"); const reset = page.getByRole("button", { name: "Reset progres 3.0" }); await reset.click(); await expect(page.getByRole("dialog")).toBeVisible(); await page.keyboard.press("Escape"); await expect(reset).toBeFocused(); await noOverflow(page);
});
test("pause, hidden tab, page exit and changed program do not invent observations", async ({ page }) => {
  await seed(page, "experiment"); await page.goto(root + "/experiment"); await page.getByRole("button", { name: "Jalankan simulasi" }).click(); await expect(page.getByText(/Simulasi berjalan/)).toBeVisible(); await page.getByRole("button", { name: "Jeda simulasi" }).click();
  const runState = page.locator(".automation-run-state");
  await expect(runState).toHaveText(/^Simulasi dijeda/);
  const paused = await runState.textContent();
  await page.waitForTimeout(500);
  expect(await runState.textContent()).toBe(paused);
  await page.getByRole("button", { name: "Lanjutkan simulasi" }).click(); await page.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, value: true }); document.dispatchEvent(new Event("visibilitychange")); }); await expect(page.getByText(/Simulasi dijeda/)).toBeVisible();
  await page.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, value: false }); document.dispatchEvent(new Event("visibilitychange")); }); await expect(page.getByText(/Simulasi dijeda/)).toBeVisible();
  await page.getByRole("link", { name: "Menu Utama", exact: true }).click(); await page.getByRole("link", { name: "Industry 3.0 Lanjutkan", exact: true }).click(); await expect(page.getByText(/Simulasi dijeda · 0.00/)).toBeVisible(); await expect(page.getByRole("button", { name: "Catat observasi", exact: true })).toBeDisabled();
});
test("repeated scene navigation releases clock timers and produces no page error", async ({ page }) => {
  await page.addInitScript(() => {
    const timers = new Set<number>(), originalSet = window.setInterval.bind(window), originalClear = window.clearInterval.bind(window);
    Object.assign(window, { automationTestTimers: timers });
    window.setInterval = ((callback: TimerHandler, ms?: number, ...args: unknown[]) => { const id = originalSet(callback, ms, ...args); timers.add(id); return id; }) as typeof window.setInterval;
    window.clearInterval = ((id?: number) => { if (id !== undefined) timers.delete(id); originalClear(id); }) as typeof window.clearInterval;
  });
  const errors: string[] = []; page.on("pageerror", error => errors.push(error.message));
  await seed(page, "experiment"); await page.reload();
  const liveTimers = () => page.evaluate(() => (window as unknown as { automationTestTimers: Set<number> }).automationTestTimers.size);
  const baseline = await liveTimers();
  for (let i = 0; i < 3; i++) {
    await page.getByRole("link", { name: "Industry 3.0 Lanjutkan", exact: true }).click(); await expect(page.locator(".automation-canvas canvas")).toBeVisible();
    await page.getByRole("button", { name: "Jalankan simulasi", exact: true }).click(); await page.getByRole("link", { name: "Menu Utama", exact: true }).click();
    await expect(page.locator("canvas")).toHaveCount(0); await expect.poll(liveTimers).toBe(baseline);
  }
  expect(errors).toEqual([]);
});
test("changing the PLC rule changes sorting but cannot replace a required observation", async ({ page }) => {
  await seed(page, "experiment"); await page.goto(root + "/experiment"); await page.getByLabel("Kondisi percobaan", { exact: true }).selectOption("4");
  await page.getByText("Input dan aturan model", { exact: true }).click(); await page.getByLabel("Aturan PLC", { exact: true }).selectOption("all");
  await page.getByRole("button", { name: "Jalankan simulasi", exact: true }).click(); await expect(page.getByText(/Percobaan selesai/)).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole("heading", { name: "Objek masuk jalur sortir", exact: true })).toBeVisible(); await expect(page.getByRole("button", { name: "Catat observasi", exact: true })).toBeDisabled();
});
