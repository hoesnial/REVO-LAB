import { expect, test as base, type Locator, type Page } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { PARTS } from "../src/lib/revo/industry-2/content";
import { CONNECTIONS, CONCEPTS } from "../src/lib/revo/industry-2/assembly";
import { ELECTRIC_PROGRESS_KEY, ELECTRIC_LEGACY_KEY, serializeElectricProgress } from "../src/lib/revo/industry-2/progress-v4";
import { normalizeElectricProgress as normalizeLegacy } from "../src/lib/revo/industry-2/progress";
import { REFLECTION_QUESTIONS } from "../src/lib/revo/industry-2/reflection-questions";
import { initialObservations } from "../src/lib/revo/experiment";
import { electricExperimentReady, submitElectricReflection } from "./helpers/electric-progress-v4";

const era = "/revo-lab/industry-2", reflection = era + "/reflection", completed = era + "/completed";
const steamKey = "revo:industry-1:progress";
const steamSave = JSON.stringify({ version: 2, selectedEra: "industry-1", checkpoint: 0, explored: ["boiler"],
  assembly: { placed: [], checks: [] }, observations: initialObservations(), completedStages: [], experimentComplete: false, levelComplete: false,
  reflection: { answers: [], draftAnswer: null, checked: false, resultAnswers: null, retaking: false }, preferences: { soundEnabled: false } });
const ready = () => serializeElectricProgress(electricExperimentReady());
const finished = (correct = 4) => serializeElectricProgress(submitElectricReflection(electricExperimentReady(), correct));
const read = (page: Page, key = ELECTRIC_PROGRESS_KEY) => page.evaluate(name => localStorage.getItem(name), key);
const saved = async (page: Page) => JSON.parse((await read(page))!);
const test = base.extend<{ browserErrors: string[] }>({ browserErrors: [async ({ page }, use) => {
  const errors: string[] = []; page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  await use(errors); expect(errors).toEqual([]);
}, { auto: true }] });

async function seed(page: Page, raw: string | null = ready(), legacy: string | null = null) {
  await page.goto("/revo-lab");
  await page.evaluate(({ key, old, steamKey, raw, legacy, steam }) => {
    localStorage.removeItem(key); localStorage.removeItem(old);
    if (raw !== null) localStorage.setItem(key, raw);
    if (legacy !== null) localStorage.setItem(old, legacy);
    localStorage.setItem(steamKey, steam);
  }, { key: ELECTRIC_PROGRESS_KEY, old: ELECTRIC_LEGACY_KEY, steamKey, raw, legacy, steam: steamSave });
}
async function answerAll(page: Page, correctCount = 4, captureFirstFeedback?: () => Promise<void>) {
  for (const [index, question] of REFLECTION_QUESTIONS.entries()) {
    const option = question.options.find(item => index < correctCount ? item.id === question.correct : item.id !== question.correct)!;
    await page.getByRole("radio", { name: option.text, exact: true }).check();
    await page.getByRole("button", { name: "Periksa jawaban", exact: true }).click();
    if (index === 0) await captureFirstFeedback?.();
    if (index < REFLECTION_QUESTIONS.length - 1) await page.getByRole("button", { name: "Pertanyaan berikutnya" }).click();
  }
  await page.getByRole("button", { name: "Kirim refleksi dan lihat hasil" }).click();
  await expect(page).toHaveURL(completed);
}
async function fits(page: Page) {
  expect(await page.evaluate(() => ({ x: document.documentElement.scrollWidth - innerWidth, y: document.documentElement.scrollHeight - innerHeight, scroll: scrollY }))).toEqual({ x: 0, y: 0, scroll: 0 });
}

async function readable(locator: Locator) {
  const skin = await locator.evaluate(element => {
    const style = getComputedStyle(element);
    let background = style.backgroundColor, parent = element.parentElement, opacity = Number(style.opacity);
    while (parent) {
      const current = getComputedStyle(parent);
      if (background === "rgba(0, 0, 0, 0)" || background === "transparent") background = current.backgroundColor;
      opacity *= Number(current.opacity); parent = parent.parentElement;
    }
    return { color: style.color, background, size: parseFloat(style.fontSize), opacity };
  });
  const luminance = (color: string) => {
    const values = color.match(/[\d.]+/g)!.slice(0, 3).map(Number).map(value => value / 255 <= .04045 ? value / 255 / 12.92 : ((value / 255 + .055) / 1.055) ** 2.4);
    return .2126 * values[0] + .7152 * values[1] + .0722 * values[2];
  };
  const a = luminance(skin.color), b = luminance(skin.background);
  expect((Math.max(a, b) + .05) / (Math.min(a, b) + .05), JSON.stringify(skin)).toBeGreaterThanOrEqual(4.5);
  expect(skin.opacity).toBeGreaterThanOrEqual(.99);
  return skin;
}

test("answer selection, wrong feedback, focus and disabled states retain readable contrast", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 }); await seed(page); await page.goto(reflection);
  const labels = page.locator(".electric-reflection-option");
  for (const label of await labels.all()) {
    const text = label.locator(".revo-answer-copy"); expect((await readable(text)).size).toBeGreaterThanOrEqual(15);
    await readable(label.locator(".revo-answer-letter"));
    const box = (await label.boundingBox())!; expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  }
  await page.getByRole("radio").first().focus();
  expect(await labels.first().evaluate(element => getComputedStyle(element).outlineStyle)).toBe("solid");
  await page.keyboard.press("Space"); await readable(labels.first().locator(".revo-answer-copy"));
  await page.getByRole("button", { name: "Periksa jawaban" }).click();
  for (const label of await labels.all()) await readable(label.locator(".revo-answer-copy"));
  await readable(page.locator(".electric-reflection-feedback p").first()); await fits(page);
});

test("direct routes cannot create completion from visits, missing observations or forged flags", async ({ page }) => {
  await page.goto(reflection);
  await expect(page.getByRole("heading", { name: "Refleksi terkunci" })).toBeVisible();
  expect(await read(page)).toBeNull();
  await page.goto(completed);
  await expect(page.getByRole("heading", { name: "Hasil belum tersedia" })).toBeVisible();
  const raw = JSON.parse(ready()); delete raw.observations.blocked; raw.levelComplete = true; raw.score = 100;
  await seed(page, JSON.stringify(raw)); await page.goto(reflection);
  await expect(page.getByRole("heading", { name: "Tinjau pemulihan progres" })).toBeVisible();
  await page.getByRole("button", { name: "Gunakan progres yang dipulihkan" }).click();
  await expect(page.getByRole("heading", { name: "Refleksi terkunci" })).toBeVisible();
  expect((await saved(page)).reflection.result).toBeNull();
  await expect(page.locator("canvas")).toHaveCount(0);
});

test("selection, checked feedback, immutable answers and backward review remain distinct", async ({ page }) => {
  await seed(page); await page.goto(reflection);
  const first = REFLECTION_QUESTIONS[0], wrong = first.options.find(option => option.id !== first.correct)!;
  await expect(page.getByRole("button", { name: "Periksa jawaban" })).toBeDisabled();
  await page.getByRole("radio", { name: wrong.text, exact: true }).check();
  await expect(page.getByText("Dipilih · belum diperiksa", { exact: true })).toBeVisible();
  expect((await saved(page)).reflection.result).toBeNull();
  await expect(page.locator(".electric-reflection-feedback")).toBeEmpty();
  await page.getByRole("button", { name: "Periksa jawaban" }).click();
  await expect(page.locator(".electric-reflection-feedback")).toContainText(wrong.feedback);
  await expect(page.getByText("Jawabanmu · belum tepat", { exact: true })).toBeVisible();
  await expect(page.getByText("Jawaban benar", { exact: true })).toBeVisible();
  await expect(page.getByRole("radio", { name: wrong.text, exact: true })).toBeDisabled();
  await page.reload();
  await expect(page.locator(".electric-reflection-feedback")).toContainText(wrong.feedback);
  await page.getByRole("button", { name: "Pertanyaan berikutnya" }).click();
  await expect(page.getByRole("heading", { name: "Hubungkan pengamatanmu" })).toBeFocused();
  await page.getByRole("button", { name: "Sebelumnya" }).click();
  await expect(page.getByRole("radio", { name: wrong.text, exact: true })).toBeChecked();
  await expect(page.getByRole("radio", { name: wrong.text, exact: true })).toBeDisabled();
  expect((await saved(page)).reflection.result).toBeNull();
});

test("unchecked draft survives reload and menu resume without submitting itself", async ({ page }) => {
  await seed(page); await page.goto(reflection);
  const first = REFLECTION_QUESTIONS[0];
  await page.getByRole("radio", { name: first.options[1].text, exact: true }).check();
  await page.reload();
  await expect(page.getByText("Dipilih · belum diperiksa", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Kembali ke Menu", exact: true }).click();
  await page.getByRole("link", { name: "Industry 2.0 Lanjutkan Refleksi", exact: true }).click();
  await expect(page).toHaveURL(reflection);
  await expect(page.getByRole("radio", { name: first.options[1].text, exact: true })).toBeChecked();
  await expect(page.locator(".electric-reflection-feedback")).toBeEmpty();
  expect((await saved(page)).reflection.result).toBeNull();
});

for (const correct of [0, 1, 4]) {
  test(`submitted ${correct}/4 restores the actual result without a mastery threshold`, async ({ page }) => {
    await seed(page); await page.goto(reflection); await answerAll(page, correct);
    await expect(page.getByRole("heading", { name: "Latihan Industri 2.0 selesai" })).toBeFocused();
    await expect(page.locator(".electric-completed-metrics dd")).toHaveText(["7/7", "5/5", "4/4", `${correct}/4`]);
    await expect(page.getByText("Draf — menunggu validasi guru", { exact: false })).toBeVisible();
    const raw = await saved(page);
    expect(Object.keys(raw.reflection.result.answers)).toHaveLength(4);
    for (const field of ["score", "levelComplete", "reflectionComplete", "experimentComplete"]) expect(raw).not.toHaveProperty(field);
    await page.reload();
    await expect(page.locator(".electric-completed-metrics dd").last()).toHaveText(`${correct}/4`);
    expect(await read(page, steamKey)).toBe(steamSave);
  });
}

test("retry keeps the old result, resumes its draft and accepts a lower latest score", async ({ page }) => {
  await seed(page, finished()); await page.goto(completed);
  await page.getByRole("button", { name: "Ulangi Refleksi", exact: true }).click();
  await expect(page).toHaveURL(reflection);
  await expect(page.getByText(/Hasil sebelumnya 4\/4/)).toBeVisible();
  expect((await saved(page)).reflection.result.attemptNumber).toBe(1);
  await page.goto(completed);
  await expect(page.getByText(/Hasil sebelumnya. Percobaan ulang belum dikirim/)).toBeVisible();
  await page.getByRole("link", { name: "Menu Utama", exact: true }).click();
  await page.getByRole("link", { name: "Industry 2.0 Lanjutkan Refleksi", exact: true }).click();
  await answerAll(page, 1);
  await expect(page.locator(".electric-completed-metrics dd").last()).toHaveText("1/4");
  expect((await saved(page)).reflection.result.attemptNumber).toBe(2);
});

test("cancel retry and reset reflection use confirmation and preserve upstream evidence", async ({ page }) => {
  await seed(page, finished(3)); await page.goto(completed);
  const before = await saved(page);
  await page.getByRole("button", { name: "Ulangi Refleksi", exact: true }).click();
  const cancel = page.getByRole("button", { name: "Batalkan percobaan ulang" });
  await cancel.click(); await page.keyboard.press("Escape"); await expect(cancel).toBeFocused();
  expect((await saved(page)).reflection.active).not.toBeNull();
  await cancel.click(); await page.getByRole("dialog").getByRole("button", { name: "Ya, lanjutkan" }).click();
  expect((await saved(page)).reflection.result).toEqual(before.reflection.result);
  await page.getByRole("button", { name: "Hapus hasil refleksi" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Ya, lanjutkan" }).click();
  await expect(page.getByRole("button", { name: "Periksa jawaban" })).toBeDisabled();
  const reset = await saved(page);
  expect(reset.reflection.result).toBeNull(); expect(reset.observations).toEqual(before.observations);
  expect(reset.evidenceRevision).toBe(before.evidenceRevision);
  await page.goto(completed); await expect(page.getByRole("heading", { name: "Hasil belum tersedia" })).toBeVisible();
});

test("experiment and assembly resets revoke reflection and retain the independent steam save", async ({ page }) => {
  await seed(page, finished()); await page.goto(completed);
  await page.getByRole("link", { name: "Eksperimen", exact: true }).click();
  await expect(page.getByRole("button", { name: "Mulai", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Reset Eksperimen" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Hapus catatan eksperimen" }).click();
  const reset = await saved(page);
  expect(reset.observations).toEqual({}); expect(reset.reflection.result).toBeNull(); expect(reset.evidenceRevision).toBe(1);
  await page.getByRole("link", { name: "Lanjutkan Perakitan", exact: true }).click();
  await page.getByRole("button", { name: "Ulangi Perakitan" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Hapus hasil perakitan" }).click();
  const assembly = await saved(page);
  expect(assembly.connections).toEqual([]); expect(assembly.conceptAnswers).toEqual({}); expect(assembly.explored).toHaveLength(7);
  expect(assembly.reflection.result).toBeNull(); expect(await read(page, steamKey)).toBe(steamSave);
});

test("whole-era reset persists a tombstone, removes legacy and never resurrects it on reload", async ({ page }) => {
  const legacy = JSON.stringify(normalizeLegacy({ ...electricExperimentReady(), version: 3 }));
  await seed(page, finished(), legacy); await page.goto(completed);
  const original = await read(page);
  await page.getByRole("button", { name: "Ulangi Industri 2.0" }).click();
  await page.getByRole("button", { name: "Pertahankan hasil" }).click(); expect(await read(page)).toBe(original);
  await page.getByRole("button", { name: "Ulangi Industri 2.0" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Hapus progres 2.0" }).click();
  await expect(page).toHaveURL(era + "/briefing");
  expect((await saved(page)).stage).toBe("briefing"); expect(await read(page, ELECTRIC_LEGACY_KEY)).toBeNull();
  await page.reload(); await expect(page.getByRole("link", { name: "Mulai Eksplorasi", exact: true })).toBeVisible();
  expect((await saved(page)).observations).toEqual({}); expect(await read(page, steamKey)).toBe(steamSave);
});

for (const version of [1, 2, 3]) {
  test(`legacy V${version} migration preserves bytes and does not invent later evidence`, async ({ page }) => {
    const legacy = JSON.stringify({ ...normalizeLegacy({ ...electricExperimentReady(), version: 3 }), version,
      stage: version === 1 ? "explore" : version === 2 ? "assembly" : "experiment" });
    await seed(page, null, legacy); await page.goto(reflection);
    if (version < 3) await expect(page.getByRole("heading", { name: "Refleksi terkunci" })).toBeVisible();
    else await expect(page.getByRole("heading", { name: "Refleksi Industri 2.0", exact: true })).toBeVisible();
    const raw = await saved(page); expect(raw.version).toBe(4); expect(raw.reflection.result).toBeNull();
    if (version < 3) expect(raw.observations).toEqual({});
    if (version === 1) expect(raw.connections).toEqual([]);
    expect(await read(page, ELECTRIC_LEGACY_KEY)).toBe(legacy); expect(await read(page, steamKey)).toBe(steamSave);
  });
}

for (const raw of ["broken JSON", JSON.stringify({ version: 999 })]) {
  test(`unsupported or corrupt V4 is preserved without a stale legacy fallback: ${raw}`, async ({ page }) => {
    const legacy = JSON.stringify(normalizeLegacy({ ...electricExperimentReady(), version: 3 }));
    await seed(page, raw, legacy); await page.goto(completed);
    await expect(page.getByRole("heading", { name: raw === "broken JSON" ? "Simpanan tidak dapat dibuka" : "Versi simpanan belum didukung" })).toBeVisible();
    expect(await read(page)).toBe(raw); expect(await read(page, ELECTRIC_LEGACY_KEY)).toBe(legacy);
    await page.getByRole("button", { name: "Mulai ulang Industri 2.0" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Batal" }).click();
    expect(await read(page)).toBe(raw); await expect(page.locator(".electric-completed-metrics")).toHaveCount(0);
  });
}

test("supported V4 repairs require consent and discard a forged result while keeping real observations", async ({ page }) => {
  const raw = JSON.parse(finished()); raw.reflection.result.answers["R2-Q01"] = "foreign";
  const original = JSON.stringify(raw); await seed(page, original); await page.goto(reflection);
  await expect(page.getByRole("heading", { name: "Tinjau pemulihan progres" })).toBeVisible(); expect(await read(page)).toBe(original);
  await page.getByRole("button", { name: "Gunakan progres yang dipulihkan" }).click();
  await expect(page.getByRole("heading", { name: "Refleksi Industri 2.0", exact: true })).toBeVisible();
  const repaired = await saved(page); expect(repaired.reflection.result).toBeNull(); expect(Object.keys(repaired.observations)).toHaveLength(4);
  expect(await read(page, steamKey)).toBe(steamSave);
});

test("failed writes preserve a visible session result without promising reload persistence", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 }); await seed(page); await page.goto(reflection);
  await page.evaluate(key => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, value) { if (name === key) throw new DOMException("Full", "QuotaExceededError"); return original.call(this, name, value); };
  }, ELECTRIC_PROGRESS_KEY);
  await answerAll(page, 1);
  await expect(page.getByText("Penyimpanan tidak tersedia. Progres sesi dapat hilang saat halaman dimuat ulang.", { exact: true })).toBeVisible();
  await expect(page.locator(".electric-completed-metrics dd").last()).toHaveText("1/4");
  await expect(page.locator(".electric-assessment-save")).toContainText("belum dijamin tersimpan"); await fits(page);
  expect((await saved(page)).reflection.result).toBeNull();
  await page.reload(); await expect(page.getByRole("heading", { name: "Hasil belum tersedia" })).toBeVisible();
});

test("real cross-tab changes freeze mutations until the stale tab reloads", async ({ page, context }) => {
  await seed(page); await page.goto(reflection);
  await expect(page.getByRole("heading", { name: "Refleksi Industri 2.0", exact: true })).toBeVisible();
  const other = await context.newPage();
  try {
    await other.goto(reflection);
    const option = REFLECTION_QUESTIONS[0].options[1]; await other.getByRole("radio", { name: option.text, exact: true }).check();
    await expect(page.getByRole("heading", { name: "Progres berubah di tab lain" })).toBeVisible();
    expect((await saved(page)).reflection.active.responses["R2-Q01"].selectedOptionId).toBe(option.id);
    await page.getByRole("button", { name: "Muat ulang progres" }).click();
    await expect(page.getByRole("radio", { name: option.text, exact: true })).toBeChecked();
  } finally { await other.close(); }
});

test("a failed legacy cleanup keeps the reset tombstone authoritative and warns clearly", async ({ page }) => {
  const legacy = JSON.stringify(normalizeLegacy({ ...electricExperimentReady(), version: 3 }));
  await seed(page, finished(), legacy); await page.goto(completed);
  await page.evaluate(key => { const original = Storage.prototype.removeItem; Storage.prototype.removeItem = function (name) { if (name === key) throw new Error("blocked"); return original.call(this, name); }; }, ELECTRIC_LEGACY_KEY);
  await page.getByRole("button", { name: "Ulangi Industri 2.0" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Hapus progres 2.0" }).click();
  await expect(page).toHaveURL(era + "/briefing");
  await expect(page.getByText(/sebagian simpanan lama belum berhasil dihapus/)).toBeVisible();
  expect((await saved(page)).stage).toBe("briefing"); expect(await read(page, ELECTRIC_LEGACY_KEY)).toBe(legacy);
  await page.reload(); await expect(page.getByRole("link", { name: "Mulai Eksplorasi", exact: true })).toBeVisible();
  expect((await saved(page)).reflection.result).toBeNull(); expect(await read(page, steamKey)).toBe(steamSave);
});

test("keyboard, focus and reduced-motion flow need no WebGL canvas", async ({ page }) => {
  await page.addInitScript(() => { const original = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...args: unknown[]) { if (/webgl/.test(kind)) return null; return Reflect.apply(original, this, [kind, ...args]); } as typeof original; });
  await seed(page); await page.goto(reflection);
  await expect(page.getByRole("heading", { name: "Refleksi Industri 2.0", exact: true })).toBeFocused();
  await expect(page.locator("canvas")).toHaveCount(0);
  const objectives = page.getByRole("button", { name: "Tujuan Pembelajaran" });
  await objectives.press("Enter"); await expect(page.getByRole("dialog")).toBeVisible(); await page.keyboard.press("Escape"); await expect(objectives).toBeFocused();
  for (const [index, question] of REFLECTION_QUESTIONS.entries()) {
    const radio = page.getByRole("radio", { name: question.options.find(option => option.id === question.correct)!.text, exact: true });
    await radio.focus(); await page.keyboard.press("Space");
    await page.getByRole("button", { name: "Periksa jawaban" }).press("Enter");
    if (index < 3) { await page.getByRole("button", { name: "Pertanyaan berikutnya" }).press("Enter"); await expect(page.getByRole("heading", { name: "Hubungkan pengamatanmu" })).toBeFocused(); }
  }
  await page.getByRole("button", { name: "Kirim refleksi dan lihat hasil" }).press("Enter");
  await expect(page).toHaveURL(completed); await expect(page.locator(".electric-completed-metrics dd").last()).toHaveText("4/4");
});

for (const [width, height] of [[1920, 1080], [1440, 900], [1366, 768], [1280, 720], [768, 1024], [390, 844], [320, 568], [844, 390]]) {
  test(`reflection and completed fit ${width}x${height} with separate scrolling and reachable actions`, async ({ page }) => {
    await page.setViewportSize({ width, height }); await seed(page); await page.goto(reflection);
    const wrong = REFLECTION_QUESTIONS[0].options[0];
    await page.getByRole("radio", { name: wrong.text, exact: true }).check(); await page.getByRole("button", { name: "Periksa jawaban" }).click();
    await fits(page);
    for (const button of await page.locator(".electric-assessment-actions").getByRole("button").all()) {
      await expect(button).toBeInViewport({ ratio: 1 }); const box = (await button.boundingBox())!; expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
    }
    await mkdir("test-results/revo/009b4bc", { recursive: true });
    await page.screenshot({ path: `test-results/revo/009b4bc/${width}x${height}-reflection.png`, animations: "disabled" });
    await seed(page, finished(1)); await page.goto(completed); await fits(page);
    for (const button of await page.locator(".electric-assessment-actions").locator("button, a").all()) await expect(button).toBeInViewport({ ratio: 1 });
    await page.screenshot({ path: `test-results/revo/009b4bc/${width}x${height}-completed.png`, animations: "disabled" });
    await page.locator(".electric-completed-body").evaluate(element => { element.scrollTop = element.scrollHeight; });
    await expect(page.locator(".electric-assessment-save")).toBeInViewport({ ratio: 1 }); await fits(page);
  });
}

test("an unseeded journey completes actual exploration, assembly, observations and reflection", async ({ page }, testInfo) => {
  const capture = async (name: string) => { await testInfo.attach(name, { body: await page.screenshot(), contentType: "image/png" }); };
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto("/revo-lab");
  await page.getByRole("link", { name: "Jelajahi Industri 2.0", exact: true }).click();
  const start = page.getByRole("link", { name: "Mulai Eksplorasi", exact: true });
  await expect(start).toBeVisible();
  await capture("2-briefing");
  await start.click();
  for (const part of PARTS) await page.locator(".electric-parts").getByRole("button", { name: new RegExp("^" + part.name) }).click();
  await capture("2-explore");
  await page.getByRole("link", { name: "Lanjut ke Perakitan", exact: true }).click();
  for (const link of CONNECTIONS) {
    await page.getByRole("combobox", { name: "Sumber" }).selectOption(link.from); await page.getByRole("combobox", { name: "Tujuan" }).selectOption(link.to); await page.getByRole("button", { name: "Hubungkan", exact: true }).click();
  }
  await capture("2-assembly");
  await page.getByRole("button", { name: "Mulai Cek Konsep" }).click();
  await expect(page.getByRole("radio").first()).toBeVisible();
  await capture("2-concept");
  for (const [index, concept] of CONCEPTS.entries()) {
    await page.getByRole("radio", { name: concept.options.find(option => option.id === concept.correct)!.text, exact: true }).check();
    await page.getByRole("button", { name: "Periksa jawaban" }).click();
    if (index < 2) await page.getByRole("button", { name: "Cek berikutnya" }).click();
  }
  await page.getByRole("link", { name: "Uji Penggerak" }).click(); await page.getByRole("button", { name: "Mulai", exact: true }).click();
  const note = page.getByRole("button", { name: "Catat observasi", exact: true });
  await note.click(); await capture("2-experiment"); await page.getByRole("switch", { name: "Listrik", exact: true }).click(); await note.click();
  await page.getByRole("switch", { name: "Listrik", exact: true }).click(); await page.getByRole("switch", { name: "Transmisi", exact: true }).click(); await note.click();
  await page.getByRole("switch", { name: "Transmisi", exact: true }).click(); await page.getByRole("switch", { name: "Penghalang", exact: true }).click(); await note.click();
  await page.getByRole("link", { name: "Lanjutkan ke Refleksi", exact: true }).click();
  await expect(page.getByRole("button", { name: "Periksa jawaban" })).toBeVisible();
  await capture("2-reflection");
  await answerAll(page, 4, async () => {
    await expect(page.getByText("Tepat!", { exact: true })).toBeVisible();
    await capture("2-reflection-feedback");
  });
  expect((await saved(page)).reflection.result.answers).toEqual(Object.fromEntries(REFLECTION_QUESTIONS.map(question => [question.id, question.correct])));
  await expect(page.locator(".electric-completed-metrics dd")).toHaveText(["7/7", "5/5", "4/4", "4/4"]);
  await capture("2-completed");
});
