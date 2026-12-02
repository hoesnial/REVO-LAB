import { test, expect, type Page, type TestInfo } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { PARTS, CONNECTIONS, CONCEPTS } from "../src/lib/revo/industry-4/content";
import { SCENARIOS, type ScenarioId } from "../src/lib/revo/industry-4/simulation";
import { SMART_PROGRESS_KEY, serializeProgress, MAX_SAVE_BYTES } from "../src/lib/revo/industry-4/progress";
import { REFLECTION_QUESTIONS } from "../src/lib/revo/industry-4/reflection-questions";
import { smartFixture, type SmartFixtureStage } from "./helpers/smart-progress";
import { normalizeProgress as normalizeSteam, REVO_PROGRESS_KEY } from "../src/lib/revo/progress";
import { initialObservations } from "../src/lib/revo/experiment";
import { electricExperimentReady } from "./helpers/electric-progress-v4";
import { ELECTRIC_PROGRESS_KEY, ELECTRIC_LEGACY_KEY, serializeElectricProgress } from "../src/lib/revo/industry-2/progress-v4";
import { automationFixture } from "./helpers/automation-progress";
import { AUTOMATION_PROGRESS_KEY, serializeProgress as serializeAutomation } from "../src/lib/revo/industry-3/progress";

const smart = "/revo-lab/industry-4";
const runRoot = resolve("test-results", "industry-4", `${(process.env.REVO_SMART_RUN_ID ?? "local").replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 80)}-${process.env.REVO_SMART_INVOCATION_ID}`);

async function capture(page: Page, testInfo: TestInfo, name: string, provenance: string) {
  const folder = resolve(runRoot, "screenshots", testInfo.title.replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 100));
  await mkdir(folder, { recursive: true });
  const file = resolve(folder, name + ".png");
  await page.screenshot({ path: file });
  await testInfo.attach(name, { path: file, contentType: "image/png" });
  testInfo.annotations.push({ type: "media-provenance", description: `${name}: ${provenance}` });
}
async function seed(page: Page, stage: SmartFixtureStage, correctCount: number = REFLECTION_QUESTIONS.length) {
  await page.goto(smart + "/briefing");
  await page.evaluate(({ key, value }) => localStorage.setItem(key, value), { key: SMART_PROGRESS_KEY, value: serializeProgress(smartFixture(stage, correctCount)) });
}
async function noDocumentOverflow(page: Page) {
  const dimensions = await page.evaluate(() => ({ width: innerWidth, height: innerHeight, docWidth: document.documentElement.scrollWidth, docHeight: document.documentElement.scrollHeight }));
  expect(dimensions.docWidth).toBeLessThanOrEqual(dimensions.width);
  expect(dimensions.docHeight).toBeLessThanOrEqual(dimensions.height);
}
async function finalDashboard(page: Page, id: ScenarioId) {
  const dashboard = page.getByRole("region", { name: "Dashboard Smart Factory", exact: true });
  await expect(dashboard).toBeVisible();
  if (id === "network-off" || id === "invalid-data") {
    await expect(dashboard).toHaveAttribute("data-stale", "true");
    expect(Number(await dashboard.getAttribute("data-physical-produced"))).toBeGreaterThan(Number(await dashboard.getAttribute("data-digital-produced")));
    await expect(dashboard).toHaveAttribute("data-physical-running", "true");
    await expect(dashboard).toHaveAttribute("data-snapshot-tick", "20");
  } else await expect(dashboard).toHaveAttribute("data-stale", "false");
  if (id === "invalid-data") { await expect(dashboard).toHaveAttribute("data-quality", "invalid"); expect(Number(await dashboard.getAttribute("data-rejected-packets"))).toBeGreaterThan(0); }
  if (id === "network-off") expect(Number(await dashboard.getAttribute("data-dropped-packets"))).toBeGreaterThan(0);
  if (id === "machine-fault") { await expect(dashboard).toHaveAttribute("data-physical-running", "false"); await expect(dashboard).toHaveAttribute("data-digital-running", "false"); }
  if (id === "maintenance") await expect(dashboard).toHaveAttribute("data-maintenance", "true");
  if (id === "normal" || id === "recovery") { await expect(dashboard).toHaveAttribute("data-quality", "valid"); expect(Number(await dashboard.getAttribute("data-valid-packets"))).toBeGreaterThan(0); }
}

test.describe("unseeded Smart Factory journey", () => {
  if (process.env.REVO_SMART_RECORD_VIDEO === "1") test.use({ video: "on" });

  for (const [device, width, height] of [["desktop", 1920, 1080], ["mobile", 320, 568]] as const)
  test(`${device} runs six real trials and completes with actual feedback`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height });
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
    await page.goto(smart);
    await expect(page).toHaveURL(smart + "/briefing");
    await expect(page.getByRole("link", { name: "Mulai Eksplorasi", exact: true })).toBeVisible();
    await capture(page, testInfo, `${device}-briefing`, "Actual application, empty local progress, no prerequisite fixture.");
    await page.getByRole("button", { name: "Aktifkan pratinjau 3D", exact: true }).click();
    await expect(page.locator(".smart-briefing-art canvas")).toBeVisible();
    await page.getByRole("link", { name: "Mulai Eksplorasi", exact: true }).click();
    await expect(page.locator(".smart-canvas canvas")).toBeVisible();
    await expect(page.getByRole("button", { name: "Pilih pada model: Catu daya", exact: true })).toBeVisible();
    await capture(page, testInfo, `${device}-explore-before`, "Actual WebGL scene before exploration interactions.");
    for (const part of PARTS) await page.locator(".smart-part-list").getByRole("button", { name: new RegExp(part.name) }).click();
    await expect(page.getByText("10/10 komponen dipelajari", { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: PARTS.at(-1)!.name, exact: true })).toBeInViewport();
    await capture(page, testInfo, `${device}-explore-after`, "Actual ten component selections in this unseeded journey.");
    await page.getByRole("link", { name: "Lanjut ke Perakitan", exact: true }).click();
    await expect(page).toHaveURL(smart + "/assembly");
    await expect(page.getByRole("button", { name: "Pilih pada model: Catu daya", exact: true })).toBeVisible();
    await capture(page, testInfo, `${device}-assembly-before`, "No assembly fixture.");
    const first = CONNECTIONS[0], wrong = PARTS.find(part => part.id !== first.part)!;
    await page.getByLabel("Pilih komponen perakitan", { exact: true }).selectOption(wrong.id);
    await page.getByLabel("Pilih sambungan tujuan", { exact: true }).selectOption(first.port);
    await page.getByRole("button", { name: "Pasang sambungan", exact: true }).click();
    await expect(page.getByRole("status").filter({ hasText: "Belum tepat" })).toBeVisible();
    await expect(page.getByText("0/8 sambungan · 0/3 cek konsep", { exact: true })).toBeVisible();
    for (const connection of CONNECTIONS) {
      await page.getByLabel("Pilih komponen perakitan", { exact: true }).selectOption(connection.part);
      await page.getByLabel("Pilih sambungan tujuan", { exact: true }).selectOption(connection.port);
      await page.getByRole("button", { name: "Pasang sambungan", exact: true }).click();
    }
    await expect(page.getByRole("button", { name: "Periksa konsep", exact: true })).toBeVisible();
    await capture(page, testInfo, `${device}-concept-check`, "Actual concept check after connecting eight components.");
    for (const concept of CONCEPTS) { await page.getByRole("radio", { name: concept.options[concept.correct], exact: true }).check(); await page.getByRole("button", { name: "Periksa konsep", exact: true }).click(); }
    await expect(page.getByText("8/8 sambungan · 3/3 cek konsep", { exact: true })).toBeVisible();
    await capture(page, testInfo, `${device}-assembly-after`, "Actual eight connections and three concept checks.");
    await page.getByRole("link", { name: "Mulai Eksperimen", exact: true }).click();
    await expect(page.getByRole("button", { name: "Catat observasi", exact: true })).toBeDisabled();
    await capture(page, testInfo, `${device}-experiment-before`, "Actual initial physical and digital simulation state.");
    for (const [index, scenario] of SCENARIOS.entries()) {
      await page.getByLabel("Kondisi percobaan", { exact: true }).selectOption(String(index));
      await page.getByRole("button", { name: "Jalankan simulasi", exact: true }).click();
      if (scenario.id === "recovery") {
        await expect(page.getByRole("button", { name: "Pulihkan jaringan", exact: true })).toBeEnabled({ timeout: 15_000 });
        await page.getByRole("button", { name: "Jeda simulasi", exact: true }).click();
        const dashboard = page.getByRole("region", { name: "Dashboard Smart Factory", exact: true });
        await expect(dashboard).toHaveAttribute("data-stale", "true");
        const oldSample = await dashboard.getAttribute("data-snapshot-tick");
        await capture(page, testInfo, `${device}-recovery-outage`, "Actual outage observed before an explicit recovery action.");
        await page.getByRole("button", { name: "Pulihkan jaringan", exact: true }).click();
        await expect(dashboard.getByText("Terhubung", { exact: true })).toBeVisible();
        await expect(dashboard).toHaveAttribute("data-stale", "true");
        await expect(dashboard).toHaveAttribute("data-snapshot-tick", oldSample!);
        await expect(dashboard.locator("[data-recovery=waiting]")).toBeVisible();
        await capture(page, testInfo, `${device}-recovery-link-restored`, "Link restored during a pause while the dashboard still retains the previous valid sample.");
        await page.getByRole("button", { name: "Lanjutkan simulasi", exact: true }).click();
        await expect(dashboard).toHaveAttribute("data-stale", "false");
        await expect(dashboard).not.toHaveAttribute("data-snapshot-tick", oldSample!);
        await expect(dashboard.locator("[data-recovery=received]")).toBeVisible();
        await expect(dashboard.locator("[data-recovery=waiting]")).toHaveCount(0);
      }
      await expect(page.locator(".smart-run-state")).toContainText("Percobaan selesai", { timeout: 30_000 });
      await finalDashboard(page, scenario.id);
      await capture(page, testInfo, `${device}-experiment-${scenario.id}`, "Actual terminal trial, not preseeded or randomly generated dashboard values.");
      if (scenario.id === "network-off") {
        const snapshot = page.getByRole("region", { name: "Snapshot telemetri terakhir", exact: true });
        const staleStatus = snapshot.getByText("Data stale — bukan kondisi terbaru", { exact: true });
        await staleStatus.scrollIntoViewIfNeeded();
        await expect(staleStatus).toBeInViewport();
        await capture(page, testInfo, `${device}-dashboard-stale`, "Actual stale snapshot after the network-outage trial.");
      }
      await page.getByRole("button", { name: "Catat observasi", exact: true }).click();
      await expect(page.getByRole("button", { name: "Kondisi sudah dicatat", exact: true })).toBeDisabled();
    }
    await page.getByRole("link", { name: "Lanjut ke Refleksi", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Refleksi Industri 4.0", exact: true })).toBeVisible();
    await capture(page, testInfo, `${device}-reflection-before`, "All six prerequisites earned by actual browser trials above.");
    for (const [index, question] of REFLECTION_QUESTIONS.entries()) {
      const option = question.options.find(item => index < 2 ? item.id !== question.correct : item.id === question.correct)!;
      await page.getByRole("radio", { name: option.text, exact: true }).check();
      await page.getByRole("button", { name: "Periksa jawaban", exact: true }).click();
      await capture(page, testInfo, `${device}-reflection-feedback-${index + 1}`, "Actual selected answer, check and feedback; not student research data.");
      if (index < REFLECTION_QUESTIONS.length - 1) await page.getByRole("button", { name: "Pertanyaan berikutnya", exact: true }).click();
    }
    await page.getByRole("button", { name: "Kirim refleksi dan lihat hasil", exact: true }).click();
    await expect(page).toHaveURL(smart + "/completed");
    await expect(page.getByText("4/6", { exact: false })).toBeVisible();
    await capture(page, testInfo, `${device}-completed`, "Actual score4/6 from four correct and two wrong answers in this walkthrough.");
    await noDocumentOverflow(page);
    await page.getByRole("link", { name: "Kembali ke Menu", exact: true }).click();
    await expect(page).toHaveURL("/revo-lab");
    const resultLink = page.getByRole("link", { name: "Industry 4.0 Lihat Hasil", exact: true });
    await expect(resultLink).toHaveAttribute("href", smart + "/completed");
    await resultLink.click();
    await expect(page).toHaveURL(smart + "/completed");
    await expect(page.getByText("4/6", { exact: false })).toBeVisible();
    expect(errors).toEqual([]);
  });
});

for (const stage of ["explore", "assembly", "experiment", "reflection", "completed"]) test(`direct canonical ${stage} cannot invent learning evidence`, async ({ page }) => {
  await page.goto(smart + "/" + stage);
  await expect(page.getByRole("heading", { name: "Selesaikan tahap sebelumnya", exact: true })).toBeVisible();
  expect(await page.evaluate(key => localStorage.getItem(key), SMART_PROGRESS_KEY)).toBeNull();
});

test("laptop framing, keyboard-accessible marker and 3D assembly keep the domain gate", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto(smart);
  await page.getByRole("link", { name: "Mulai Eksplorasi", exact: true }).click();
  const canvas = page.locator(".smart-canvas canvas");
  const source = page.getByRole("button", { name: "Pilih pada model: Catu daya", exact: true });
  await expect(source).toBeVisible();
  await expect(canvas).toBeVisible();

  const assertMarkersFit = async () => {
    const bounds = await canvas.boundingBox();
    expect(bounds).not.toBeNull();
    const markers = page.getByRole("button", { name: /^Pilih pada model:/ });
    await expect(markers).toHaveCount(PARTS.length);
    const placed: { x: number; y: number }[] = [];
    for (const marker of await markers.all()) {
      const box = await marker.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.x).toBeGreaterThanOrEqual(bounds!.x - 1);
      expect(box!.y).toBeGreaterThanOrEqual(bounds!.y - 1);
      expect(box!.x + box!.width).toBeLessThanOrEqual(bounds!.x + bounds!.width + 1);
      expect(box!.y + box!.height).toBeLessThanOrEqual(bounds!.y + bounds!.height + 1);
      const center = { x: box!.x + box!.width / 2, y: box!.y + box!.height / 2 };
      for (const other of placed) expect(Math.hypot(center.x - other.x, center.y - other.y)).toBeGreaterThanOrEqual(box!.width);
      placed.push(center);
    }
  };
  await assertMarkersFit();
  const initial = (await source.boundingBox())!;
  await source.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("article", { name: "Informasi komponen" })).toBeFocused();
  await expect(page.getByRole("heading", { name: "Catu daya", exact: true })).toBeInViewport();
  await expect.poll(async () => Math.abs((await source.boundingBox())!.x - initial.x)).toBeGreaterThan(10);
  await assertMarkersFit();
  const reset = page.getByRole("button", { name: "Reset kamera", exact: true });
  await reset.click();
  await expect.poll(async () => Math.abs((await source.boundingBox())!.x - initial.x)).toBeLessThan(3);

  for (const part of PARTS) await page.locator(".smart-part-list").getByRole("button", { name: new RegExp(part.name) }).click();
  await page.getByRole("link", { name: "Lanjut ke Perakitan", exact: true }).click();
  await expect(page).toHaveURL(smart + "/assembly");
  const sourceSelector = page.getByLabel("Pilih komponen perakitan", { exact: true });
  await expect(sourceSelector).toBeVisible();
  await page.getByRole("region", { name: "Diorama Smart Factory", exact: true }).getByRole("button", { name: "Pilih pada model: Catu daya", exact: true }).click();
  await expect(sourceSelector).toHaveValue("supply");
  const target = page.getByRole("button", { name: "Pilih pada model: Edge controller", exact: true });
  await expect(target).toHaveAttribute("data-target", "true");
  await target.click();
  await expect(page.getByLabel("Pilih komponen perakitan")).toHaveValue("supply");
  await expect(page.getByLabel("Pilih sambungan tujuan")).toHaveValue("production-power");
  await expect(page.getByText("0/8 sambungan · 0/3 cek konsep")).toBeVisible();
  await page.getByRole("button", { name: "Pasang sambungan", exact: true }).click();
  await expect(page.getByText("1/8 sambungan · 0/3 cek konsep")).toBeVisible();
  await expect(target).not.toHaveAttribute("data-target", "true");
  await noDocumentOverflow(page);
});

for (const [width, height] of [[1920, 1080], [1600, 900], [1366, 768], [768, 1024], [390, 844], [320, 568]]) test(`independent Smart Factory screens fit ${width}x${height}`, async ({ page }, testInfo) => {
  await page.setViewportSize({ width, height });
  await page.goto(smart + "/briefing");
  await expect(page.getByRole("link", { name: "Mulai Eksplorasi", exact: true })).toBeVisible();
  await noDocumentOverflow(page);
  await capture(page, testInfo, `${width}-briefing`, "Actual initial briefing; no learning prerequisite fixture.");
  for (const stage of ["explore", "assembly", "experiment", "reflection", "completed"] as const) {
    await seed(page, stage); await page.goto(smart + "/" + stage);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    if (["explore", "assembly", "experiment"].includes(stage)) await expect(page.locator(".smart-canvas canvas")).toBeVisible();
    if (stage === "explore") { await page.locator(".smart-part-list button").first().click(); await expect(page.getByRole("article", { name: "Informasi komponen" })).toBeVisible(); }
    if (stage === "experiment") {
      await expect(page.getByRole("region", { name: "Dashboard Smart Factory", exact: true })).toBeVisible();
      if (width >= 1366) {
        await expect(page.getByRole("heading", { name: "Kondisi fisik aktual", exact: true })).toBeInViewport({ ratio: .9 });
        await expect(page.getByRole("heading", { name: "Rekaman dashboard", exact: true })).toBeInViewport({ ratio: .9 });
        await expect(page.getByRole("button", { name: "Jalankan simulasi", exact: true })).toBeInViewport({ ratio: .9 });
        await expect(page.getByRole("button", { name: "Catat observasi", exact: true })).toBeInViewport({ ratio: .9 });
      }
    }
    await noDocumentOverflow(page);
    await capture(page, testInfo, `${width}-${stage}-fixture`, "Actual application UI with canonical prerequisite fixture generated by the reducer. Not earned observations or student data.");
  }
});

test("draft, checked feedback and cursor survive reload", async ({ page }) => {
  await seed(page, "reflection"); await page.goto(smart + "/reflection");
  const first = REFLECTION_QUESTIONS[0], wrong = first.options.find(option => option.id !== first.correct)!;
  const radio = page.getByRole("radio", { name: wrong.text, exact: true });
  await radio.check(); await page.reload(); await expect(radio).toBeChecked();
  await page.getByRole("button", { name: "Periksa jawaban", exact: true }).click();
  await expect(page.getByText("Belum tepat. Mari kita pelajari.", { exact: true })).toBeVisible();
  await page.reload(); await expect(page.getByText("Belum tepat. Mari kita pelajari.", { exact: true })).toBeVisible();
  await expect(radio).toBeDisabled();
  await page.getByRole("button", { name: "Pertanyaan berikutnya", exact: true }).click();
  await page.reload(); await expect(page.getByText("Pertanyaan 2 dari 6", { exact: false })).toBeVisible();
});

test("zero formative score still completes the activity and retry retains old results", async ({ page }) => {
  await seed(page, "completed", 0); await page.goto(smart + "/completed");
  await expect(page.locator(".smart-score")).toContainText("0/6");
  await page.getByRole("button", { name: "Ulangi Refleksi", exact: true }).click();
  await expect(page.getByText(/Hasil sebelumnya 0\/6/)).toBeVisible();
  await page.reload(); await expect(page.getByText(/Hasil sebelumnya 0\/6/)).toBeVisible();
  await page.goto(smart + "/completed"); await expect(page.getByText("Percobaan ulang masih berlangsung. Ini hasil sebelumnya.", { exact: true })).toBeVisible();
  await page.goto(smart + "/reflection"); await page.getByRole("button", { name: "Batalkan percobaan ulang", exact: true }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Ya, lanjutkan", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Tinjauan hasil refleksi", exact: true })).toBeVisible();
});

test("whole era reset preserves valid saved bytes from eras1 through3", async ({ page }) => {
  await seed(page, "completed");
  const steam = normalizeSteam({ version: 2, selectedEra: "industry-1", checkpoint: 0, explored: ["boiler"], assembly: { placed: [], checks: [] }, observations: initialObservations(), completedStages: [], experimentComplete: false, levelComplete: false, reflection: { answers: [], draftAnswer: null, checked: false, resultAnswers: null, retaking: false }, preferences: { soundEnabled: false } });
  expect(steam).not.toBeNull();
  const otherSaves = { [REVO_PROGRESS_KEY]: JSON.stringify(steam), [ELECTRIC_PROGRESS_KEY]: serializeElectricProgress(electricExperimentReady()), [ELECTRIC_LEGACY_KEY]: "legacy-byte-marker", [AUTOMATION_PROGRESS_KEY]: serializeAutomation(automationFixture("completed")) };
  await page.evaluate(saves => { for (const [key, value] of Object.entries(saves)) localStorage.setItem(key, value); }, otherSaves);
  await page.goto(smart + "/completed");
  await page.getByRole("button", { name: "Reset progres 4.0", exact: true }).click();
  await page.getByRole("button", { name: "Hapus progres 4.0", exact: true }).click();
  await expect(page).toHaveURL(smart + "/briefing"); await page.reload();
  await expect(page.getByRole("link", { name: "Mulai Eksplorasi", exact: true })).toBeVisible();
  expect(await page.evaluate(keys => Object.fromEntries(keys.map(key => [key, localStorage.getItem(key)])), Object.keys(otherSaves))).toEqual(otherSaves);
});

test("resetting experiment invalidates observations and reflection but retains assembly", async ({ page }) => {
  await seed(page, "completed"); await page.goto(smart + "/experiment");
  await page.getByRole("button", { name: "Reset Eksperimen", exact: true }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Hapus catatan 4.0", exact: true }).click();
  await expect(page.getByText("0/6 kondisi dicatat", { exact: true })).toBeVisible();
  await page.goto(smart + "/completed"); await expect(page.getByRole("heading", { name: "Selesaikan tahap sebelumnya", exact: true })).toBeVisible();
  const saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), SMART_PROGRESS_KEY);
  expect(saved.connections).toHaveLength(CONNECTIONS.length); expect(saved.concepts).toHaveLength(CONCEPTS.length); expect(saved.observations).toEqual([]); expect(saved.reflection.result).toBeNull();
});

for (const [name, raw] of [["malformed", "{broken"], ["future", JSON.stringify({ version: 99 })], ["oversize", "x".repeat(MAX_SAVE_BYTES + 1)]]) test(`${name} storage remains unchanged until an explicit decision`, async ({ page }) => {
  await page.goto(smart + "/briefing"); await page.evaluate(({ key, raw }) => localStorage.setItem(key, raw), { key: SMART_PROGRESS_KEY, raw });
  await page.goto(smart + "/explore");
  await expect(page.getByRole("heading", { name: "Simpanan Industri 4.0 perlu ditinjau", exact: true })).toBeVisible();
  expect(await page.evaluate(key => localStorage.getItem(key), SMART_PROGRESS_KEY)).toBe(raw);
});

test("repair candidate needs consent and reset needs confirmation", async ({ page }) => {
  await seed(page, "experiment");
  await page.evaluate(key => { const raw = JSON.parse(localStorage.getItem(key)!); raw.levelComplete = true; localStorage.setItem(key, JSON.stringify(raw)); }, SMART_PROGRESS_KEY);
  await page.goto(smart + "/experiment"); await expect(page.getByRole("button", { name: "Setujui pemulihan", exact: true })).toBeVisible();
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)!).levelComplete, SMART_PROGRESS_KEY)).toBe(true);
  await page.getByRole("button", { name: "Setujui pemulihan", exact: true }).click(); await expect(page.getByRole("region", { name: "Dashboard Smart Factory", exact: true })).toBeVisible();
  expect(await page.evaluate(key => Object.hasOwn(JSON.parse(localStorage.getItem(key)!), "levelComplete"), SMART_PROGRESS_KEY)).toBe(false);
  await page.evaluate(key => localStorage.setItem(key, "{broken"), SMART_PROGRESS_KEY); await page.reload();
  await page.getByRole("button", { name: "Reset simpanan 4.0", exact: true }).click(); await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("dialog").getByRole("button", { name: "Hapus simpanan 4.0", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Selesaikan tahap sebelumnya", exact: true })).toBeVisible();
});

test("another tab freezes writes and confirmed reset cannot overwrite its newer save", async ({ page, context }) => {
  await seed(page, "explore"); await page.goto(smart + "/explore");
  const original = await page.evaluate(key => localStorage.getItem(key), SMART_PROGRESS_KEY);
  expect(original).not.toBeNull();
  const second = await context.newPage(); await second.goto(smart + "/briefing");
  await second.evaluate(key => localStorage.setItem(key, "newer-other-tab-save"), SMART_PROGRESS_KEY);
  await expect(page.getByText(/Progres berubah di tab lain/)).toBeVisible();
  await page.getByRole("button", { name: "Reset simpanan 4.0", exact: true }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Hapus simpanan 4.0", exact: true }).click();
  expect(await page.evaluate(key => localStorage.getItem(key), SMART_PROGRESS_KEY)).toBe("newer-other-tab-save");
  await expect(page.getByText(/Progres berubah di tab lain/)).toBeVisible();
  await second.evaluate(({ key, raw }) => localStorage.setItem(key, raw!), { key: SMART_PROGRESS_KEY, raw: original });
  await page.getByRole("button", { name: "Reset simpanan 4.0", exact: true }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Hapus simpanan 4.0", exact: true }).click();
  expect(await page.evaluate(key => localStorage.getItem(key), SMART_PROGRESS_KEY)).toBe(original);
  await expect(page.getByText(/Progres berubah di tab lain/)).toBeVisible();
  await second.close();
});

for (const failure of ["read", "write"] as const) test(`${failure} storage failure warns but leaves a usable session`, async ({ page }) => {
  await page.addInitScript(mode => {
    if (mode === "read") Storage.prototype.getItem = () => { throw Error("SecurityError"); };
    else Storage.prototype.setItem = () => { throw Error("QuotaExceededError"); };
  }, failure);
  await page.goto(smart + "/briefing"); await page.getByRole("link", { name: "Mulai Eksplorasi", exact: true }).click();
  await expect(page.getByText(/Penyimpanan tidak tersedia/)).toBeVisible();
  await page.locator(".smart-part-list button").first().click();
  await expect(page.getByText("1/10 komponen dipelajari", { exact: true })).toBeVisible();
  await noDocumentOverflow(page);
});

test("forged flags and result cannot bypass prerequisites after explicit repair", async ({ page }) => {
  await seed(page, "explore");
  const forgedReflection = smartFixture("completed").reflection;
  await page.evaluate(({ key, reflection }) => { const data = JSON.parse(localStorage.getItem(key)!); data.levelComplete = true; data.stage = "completed"; data.score = 999; data.reflection = reflection; localStorage.setItem(key, JSON.stringify(data)); }, { key: SMART_PROGRESS_KEY, reflection: forgedReflection });
  await page.goto(smart + "/completed"); await page.getByRole("button", { name: "Setujui pemulihan", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Selesaikan tahap sebelumnya", exact: true })).toBeVisible();
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)!).reflection.result, SMART_PROGRESS_KEY)).toBeNull();
});

test("WebGL fallback retains meaningful exploration and progress", async ({ page }, testInfo) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...args: unknown[]) { return ["webgl", "webgl2", "experimental-webgl"].includes(kind) ? null : Reflect.apply(original, this, [kind, ...args]); } as typeof original;
  });
  await seed(page, "explore"); await page.goto(smart + "/explore");
  await expect(page.getByText(/3D tidak tersedia/)).toBeVisible();
  for (const part of PARTS) await page.locator(".smart-part-list").getByRole("button", { name: new RegExp(part.name) }).click();
  await expect(page.getByRole("link", { name: "Lanjut ke Perakitan", exact: true })).toBeVisible();
  await expect(page.locator(".smart-canvas canvas")).toHaveCount(0);
  await capture(page, testInfo, "fallback-explore", "Actual DOM/SVG fallback with WebGL deliberately unavailable; not a 3D image.");
});

test("keyboard focus, information Escape, camera and reset dialog work at320", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto(smart + "/briefing");
  await expect(page.getByRole("link", { name: "Menu Utama", exact: true })).toBeVisible();
  // Navigation puts focus on the page heading. Tab backwards through the header to the skip link.
  await expect(page.getByRole("heading", { name: "Smart Factory: Mesin & Data", exact: true })).toBeFocused();
  for (let index = 0; index < 5; index++) await page.keyboard.press("Shift+Tab");
  await expect(page.getByRole("link", { name: "Langsung ke kendali", exact: true })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#smart-controls")).toBeFocused();

  await seed(page, "explore"); await page.goto(smart + "/explore");
  const first = page.locator(".smart-part-list button").first(); await first.focus(); await page.keyboard.press("Enter");
  await expect(page.getByRole("article", { name: "Informasi komponen" })).toBeFocused();
  await expect(page.getByRole("heading", { name: PARTS[0].name, exact: true })).toBeInViewport();
  await page.keyboard.press("Escape"); await expect(first).toBeFocused();
  await expect(first).toBeInViewport();
  await page.getByRole("button", { name: "Perbesar kamera", exact: true }).focus(); await page.keyboard.press("Enter");
  const reset = page.getByRole("button", { name: "Reset progres 4.0", exact: true }); await reset.click();
  await expect(page.getByRole("dialog")).toBeVisible(); await page.keyboard.press("Escape"); await expect(reset).toBeFocused();
  await noDocumentOverflow(page);
});

test("pause and hidden intervals do not advance the trial or earn an observation", async ({ page }) => {
  await seed(page, "experiment"); await page.goto(smart + "/experiment");
  await page.getByRole("button", { name: "Jalankan simulasi", exact: true }).click();
  await expect(page.locator(".smart-run-state")).toContainText("Simulasi berjalan");
  await page.getByRole("button", { name: "Jeda simulasi", exact: true }).click();
  const paused = await page.locator(".smart-run-state").textContent(); await page.waitForTimeout(500);
  expect(await page.locator(".smart-run-state").textContent()).toBe(paused);
  await page.getByRole("button", { name: "Lanjutkan simulasi", exact: true }).click();
  await page.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, value: true }); document.dispatchEvent(new Event("visibilitychange")); });
  await expect(page.locator(".smart-run-state")).toContainText("Simulasi dijeda");
  const hidden = await page.locator(".smart-run-state").textContent(); await page.waitForTimeout(500);
  expect(await page.locator(".smart-run-state").textContent()).toBe(hidden);
  await page.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, value: false }); document.dispatchEvent(new Event("visibilitychange")); });
  await expect(page.locator(".smart-run-state")).toContainText("Simulasi dijeda");
  await expect(page.getByRole("button", { name: "Catat observasi", exact: true })).toBeDisabled();
});

test("a real trial reaches the same terminal telemetry with 4 FPS scheduling", async ({ page }) => {
  await page.addInitScript(() => {
    window.requestAnimationFrame = callback => window.setTimeout(() => callback(performance.now()), 250);
    window.cancelAnimationFrame = window.clearTimeout.bind(window);
  });
  await seed(page, "experiment");
  await page.goto(smart + "/experiment");
  await expect(page.locator(".smart-canvas canvas")).toBeVisible();
  const frameDelay = await page.evaluate(() => new Promise<number>(resolve => {
    const start = performance.now();
    requestAnimationFrame(frame => resolve(frame - start));
  }));
  expect(frameDelay).toBeGreaterThanOrEqual(200);
  await page.getByRole("button", { name: "Jalankan simulasi", exact: true }).click();
  await expect(page.locator(".smart-run-state")).toHaveText("Percobaan selesai · 8.00 s", { timeout: 30_000 });
  const dashboard = page.getByRole("region", { name: "Dashboard Smart Factory", exact: true });
  await expect(dashboard).toHaveAttribute("data-physical-produced", "8");
  await expect(dashboard).toHaveAttribute("data-digital-produced", "8");
  await expect(dashboard).toHaveAttribute("data-snapshot-tick", "160");
  await expect(dashboard).toHaveAttribute("data-valid-packets", "8");
  await expect(page.getByRole("button", { name: "Catat observasi", exact: true })).toBeEnabled();
});

test("leaving and reentering the simulation releases timers and visibility listeners", async ({ page }) => {
  await page.addInitScript(() => {
    const intervals = new Set<number>(), listeners = new Set<EventListenerOrEventListenerObject>();
    const set = window.setInterval.bind(window), clear = window.clearInterval.bind(window);
    window.setInterval = ((callback: TimerHandler, delay?: number, ...args: unknown[]) => { const id = set(callback, delay, ...args); intervals.add(id); return id; }) as typeof window.setInterval;
    window.clearInterval = ((id?: number) => { if (id !== undefined) intervals.delete(id); clear(id); }) as typeof window.clearInterval;
    const add = document.addEventListener.bind(document), remove = document.removeEventListener.bind(document);
    document.addEventListener = ((type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions) => { if (type === "visibilitychange") listeners.add(listener); add(type, listener, options); }) as typeof document.addEventListener;
    document.removeEventListener = ((type: string, listener: EventListenerOrEventListenerObject, options?: boolean | EventListenerOptions) => { if (type === "visibilitychange") listeners.delete(listener); remove(type, listener, options); }) as typeof document.removeEventListener;
    Object.assign(window, { smartTestResources: { intervals, listeners } });
  });
  const errors: string[] = []; page.on("pageerror", error => errors.push(error.message));
  const resources = () => page.evaluate(() => {
    const value = (window as unknown as { smartTestResources: { intervals: Set<number>; listeners: Set<unknown> } }).smartTestResources;
    return { intervals: value.intervals.size, listeners: value.listeners.size, documentStart: performance.timeOrigin };
  });
  const openMenu = async () => {
    await page.getByRole("link", { name: "Menu Utama", exact: true }).click();
    await expect(page).toHaveURL("/revo-lab");
    await expect(page.locator("canvas")).toHaveCount(0);
  };

  await seed(page, "experiment");
  await page.goto(smart + "/experiment");
  await expect(page.locator(".smart-canvas canvas")).toBeVisible();
  await openMenu();
  const baseline = await resources();
  for (let index = 0; index < 3; index++) {
    await page.goBack();
    await expect(page).toHaveURL(smart + "/experiment");
    await expect(page.locator(".smart-canvas canvas")).toBeVisible();
    await expect(page.locator(".smart-run-state")).toContainText("0.00 s");
    await page.getByRole("button", { name: "Jalankan simulasi", exact: true }).click();
    await expect.poll(async () => (await resources()).intervals).toBeGreaterThan(baseline.intervals);
    await expect.poll(async () => (await resources()).listeners).toBeGreaterThan(baseline.listeners);
    await openMenu();
    await expect.poll(resources).toEqual(baseline);
  }
  expect(errors).toEqual([]);
});

test("official Industry 4.0 entry and legacy bookmarks share the canonical learning gates", async ({ page, request }) => {
  await page.goto("/revo-lab");
  const fourth = page.getByRole("article", { name: "Industri 4.0", exact: true });
  await expect(fourth).toHaveAttribute("data-playable", "true");
  await fourth.getByRole("link", { name: "Jelajahi Industri 4.0" }).click();
  await expect(page).toHaveURL(smart + "/briefing");
  await expect(page.getByRole("link", { name: "Mulai Eksplorasi", exact: true })).toBeVisible();
  await expect(page.getByText(/Demo mandiri|Demo terisolasi/i)).toHaveCount(0);
  for (const stage of ["briefing", "explore", "assembly", "experiment", "reflection", "completed"]) {
    const response = await request.get("/revo-lab/industry-4-demo/" + stage, { maxRedirects: 0 });
    expect(response.status()).toBe(307);
    expect(response.headers().location).toBe(smart + "/" + stage);
  }
  await page.goto("/revo-lab/industry-4-demo/completed");
  await expect(page).toHaveURL(smart + "/completed");
  await expect(page.getByRole("heading", { name: "Selesaikan tahap sebelumnya" })).toBeVisible();
  expect(await page.evaluate(key => localStorage.getItem(key), SMART_PROGRESS_KEY)).toBeNull();
});
