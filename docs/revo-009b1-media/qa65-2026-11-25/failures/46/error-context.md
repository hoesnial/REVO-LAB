# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: revo-polish.e2e.spec.ts >> audio is opt-in, uses one context, preserves Indonesian transcript and saved preference
- Location: tests\revo-polish.e2e.spec.ts:49:1

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator: getByRole('button', { name: 'Aktifkan suara', exact: true })
Expected: "false"
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toHaveAttribute" getByRole('button', { name: 'Aktifkan suara', exact: true }) with timeout 10000ms
  - waiting for getByRole('button', { name: 'Aktifkan suara', exact: true })

```

```yaml
- main:
  - link "Langsung ke daftar komponen":
    - /url: "#revo-explore-parts"
  - link "REVO — Menu utama":
    - /url: /revo-lab
    - img
    - strong:
      - text: REVO
      - superscript: ®
  - text: INDUSTRI 1.0 / EKSPLORASI
  - navigation "Navigasi layar REVO":
    - link "Kembali ke Menu":
      - /url: /revo-lab
      - text: Menu Utama
    - button "Tujuan Pembelajaran"
    - button "Panduan belajar"
    - button "Ulangi seluruh level": Reset
  - region "Laboratorium interaktif":
    - tablist "Tahap belajar":
      - tab "Eksplorasi" [selected]
      - tab "Perakitan" [disabled]
      - tab "Eksperimen" [disabled]
      - tab "Refleksi" [disabled]
    - tabpanel "Eksplorasi":
      - heading "Kenali Mesin Uap" [level=1]
      - paragraph: Pilih titik pada model untuk mempelajari komponen dan fungsinya.
      - text: 1/5 komponen dijelajahi
      - group "Penanda eksplorasi mesin":
        - button "Jelajahi Ketel uap" [pressed]: "01"
        - button "Jelajahi Roda gila": "02"
        - button "Jelajahi Piston": "03"
        - button "Jelajahi Pipa uap": "04"
        - button "Jelajahi Mesin tekstil": "05"
        - button "Informasi Transmisi Tenaga": T
      - img
      - text: Geser untuk memutar Gulir untuk mendekat
      - button "Perkecil tampilan":
        - img
      - button "Perbesar tampilan":
        - img
      - button "Reset kamera":
        - img
      - button "Perluas diorama":
        - img
      - button "Ketel uap" [pressed]:
        - img
        - text: Ketel uap
        - img
      - button "02 Roda gila":
        - text: 02 Roda gila
        - img
      - button "03 Piston":
        - text: 03 Piston
        - img
      - button "04 Pipa uap":
        - text: 04 Pipa uap
        - img
      - button "05 Mesin tekstil":
        - text: 05 Mesin tekstil
        - img
      - region "Informasi komponen":
        - text: Tempat energi bermula
        - heading "Ketel uap" [level=2]
        - paragraph: Pembakaran batu bara memanaskan air di dalam ketel hingga menghasilkan uap. Pada masa industrialisasi, pasokan bahan bakar dan air memungkinkan mesin bekerja tanpa bergantung langsung pada arus sungai.
        - text: PERAN DALAM MESIN
        - paragraph: Mengubah panas pembakaran menjadi energi pada uap bertekanan. Air dan tekanan perlu diawasi agar mesin aman.
        - button "Tutup informasi komponen"
        - button "Jelajahi komponen berikutnya"
    - paragraph: Jelajahi lima komponen mesin untuk membuka Perakitan.
- alert
```

# Test source

```ts
  1   | import { openEraSelection } from "./helpers/revo-menu";
  2   | import { expect, test as base, type Page } from "@playwright/test";
  3   | import { mkdir } from "node:fs/promises";
  4   | import path from "node:path";
  5   | import { placeAssemblyPart } from "./helpers/revo-assembly";
  6   | 
  7   | const storageKey = "revo:industry-1:progress";
  8   | const parts = ["boiler", "pipe", "piston", "flywheel", "textile"];
  9   | const checkIds = ["steam", "rotation", "factory"];
  10  | const screenshots = path.resolve("test-results/revo/screenshots/revo-007");
  11  | const demoVideos = path.resolve("test-results/revo/videos/revo-007");
  12  | const baseURL = process.env.REVO_BASE_URL ?? "http://127.0.0.1:3001";
  13  | 
  14  | function progress(value: { stage?: number; placed?: string[]; checks?: string[]; experimentComplete?: boolean; answers?: number[]; soundEnabled?: boolean } = {}) {
  15  |   const placed = value.placed ?? parts;
  16  |   const checks = value.checks ?? checkIds;
  17  |   const experimentComplete = value.experimentComplete ?? false;
  18  |   const answers = value.answers ?? [];
  19  |   return {
  20  |     version: 1,
  21  |     selectedEra: "industry-1",
  22  |     explored: parts,
  23  |     assembly: { placed, checks },
  24  |     completedStages: experimentComplete ? ["exploration", "assembly", "experiment", "reflection", "level"] : ["exploration", "assembly"],
  25  |     experimentComplete,
  26  |     reflection: { answers: [], draftAnswer: null, checked: false, resultAnswers: experimentComplete ? answers : null, retaking: false },
  27  |     levelComplete: experimentComplete,
  28  |     checkpoint: experimentComplete ? 4 : (value.stage ?? 1),
  29  |     preferences: { soundEnabled: value.soundEnabled ?? false },
  30  |   };
  31  | }
  32  | 
  33  | async function expectNoDocumentScroll(page: Page) {
  34  |   const bounds = await page.evaluate(() => ({ width: innerWidth, height: innerHeight, scrollWidth: document.documentElement.scrollWidth, scrollHeight: document.documentElement.scrollHeight }));
  35  |   expect(bounds.scrollWidth).toBeLessThanOrEqual(bounds.width);
  36  |   expect(bounds.scrollHeight).toBeLessThanOrEqual(bounds.height);
  37  | }
  38  | 
  39  | const test = base.extend<{ browserErrors: string[] }>({
  40  |   browserErrors: [async ({ page }, use) => {
  41  |     const errors: string[] = [];
  42  |     page.on("pageerror", error => errors.push(error.message));
  43  |     page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  44  |     await use(errors);
  45  |     expect(errors).toEqual([]);
  46  |   }, { auto: true }],
  47  | });
  48  | 
  49  | test("audio is opt-in, uses one context, preserves Indonesian transcript and saved preference", async ({ page }) => {
  50  |   await page.addInitScript(() => {
  51  |     const observed = window as Window & { __revoAudioContexts?: number };
  52  |     observed.__revoAudioContexts = 0;
  53  |     const NativeContext = window.AudioContext;
  54  |     if (!NativeContext) return;
  55  |     Object.defineProperty(window, "AudioContext", {
  56  |       configurable: true,
  57  |       value: new Proxy(NativeContext, {
  58  |         construct(target, args) {
  59  |           observed.__revoAudioContexts = (observed.__revoAudioContexts ?? 0) + 1;
  60  |           return Reflect.construct(target, args);
  61  |         },
  62  |       }),
  63  |     });
  64  |   });
  65  |   await page.goto("/revo-lab/industry-1");
  66  |   await page.getByRole("button", { name: "Jelajahi Ketel uap", exact: true }).click();
> 67  |   await expect(page.getByRole("button", { name: "Aktifkan suara", exact: true })).toHaveAttribute("aria-pressed", "false");
      |                                                                                   ^ Error: expect(locator).toHaveAttribute(expected) failed
  68  |   expect(await page.evaluate(() => (window as Window & { __revoAudioContexts?: number }).__revoAudioContexts)).toBe(0);
  69  | 
  70  |   await page.getByRole("button", { name: "Aktifkan suara", exact: true }).click();
  71  |   await expect(page.getByRole("button", { name: "Matikan suara", exact: true })).toHaveAttribute("aria-pressed", "true");
  72  |   expect(await page.evaluate(() => (window as Window & { __revoAudioContexts?: number }).__revoAudioContexts)).toBe(1);
  73  |   await page.getByRole("button", { name: "Matikan suara", exact: true }).click();
  74  |   await expect(page.getByRole("button", { name: "Aktifkan suara", exact: true })).toHaveAttribute("aria-pressed", "false");
  75  | 
  76  |   await page.locator(".revo-hud-history summary").click();
  77  |   await page.getByRole("button", { name: "Baca cerita di baliknya", exact: true }).click();
  78  |   const story = page.getByRole("dialog", { name: "Cerita tenaga uap", exact: true });
  79  |   await expect(story.locator(".revo-transcript")).toBeVisible();
  80  |   await expect(page.locator(".revo-transcript")).toContainText("akhir abad kedelapan belas");
  81  |   await page.getByRole("button", { name: "Putar / ulangi", exact: true }).click();
  82  |   await expect(page.locator(".revo-narration-status")).toContainText("Aktifkan suara");
  83  |   await story.getByRole("button", { name: "Aktifkan suara", exact: true }).click();
  84  |   await page.getByRole("button", { name: "Putar / ulangi", exact: true }).click();
  85  |   const pauseNarration = page.getByRole("button", { name: "Jeda narasi", exact: true });
  86  |   if (await pauseNarration.isVisible().catch(() => false)) {
  87  |     await pauseNarration.click();
  88  |     await expect(page.getByRole("button", { name: "Lanjutkan narasi", exact: true })).toBeVisible();
  89  |     await page.getByRole("button", { name: "Lanjutkan narasi", exact: true }).click();
  90  |     await expect(page.locator(".revo-narration-status")).toContainText("Narasi dilanjutkan.");
  91  |     await page.getByRole("button", { name: "Hentikan", exact: true }).click();
  92  |   } else {
  93  |     await expect(page.locator(".revo-narration-status")).toContainText(/suara bahasa Indonesia belum tersedia|tidak dapat diputar|tidak didukung/i);
  94  |   }
  95  |   await expect(page.locator(".revo-transcript")).toBeVisible();
  96  |   await expect(story.getByRole("button", { name: "Matikan suara", exact: true })).toBeVisible();
  97  |   expect(await page.evaluate(() => (window as Window & { __revoAudioContexts?: number }).__revoAudioContexts)).toBe(1);
  98  |   await page.getByRole("button", { name: "Tutup dialog", exact: true }).click();
  99  |   await expect.poll(() => page.evaluate(key => JSON.parse(localStorage.getItem(key) ?? "null")?.preferences?.soundEnabled, storageKey)).toBe(true);
  100 |   await page.reload();
  101 |   await expect(page.getByRole("button", { name: "Aktifkan suara tersimpan", exact: true })).toHaveAttribute("aria-pressed", "false");
  102 |   expect(await page.evaluate(() => (window as Window & { __revoAudioContexts?: number }).__revoAudioContexts)).toBe(0);
  103 | });
  104 | 
  105 | test("engine sound follows simulation pause and stops on menu navigation", async ({ page }) => {
  106 |   await page.addInitScript(value => {
  107 |     localStorage.setItem("revo:industry-1:progress", JSON.stringify(value));
  108 |     const observed = window as Window & { __revoGainTargets?: number[] };
  109 |     observed.__revoGainTargets = [];
  110 |     const original = AudioParam.prototype.setTargetAtTime;
  111 |     AudioParam.prototype.setTargetAtTime = function (target, startTime, timeConstant) {
  112 |       observed.__revoGainTargets?.push(target);
  113 |       return original.call(this, target, startTime, timeConstant);
  114 |     };
  115 |   }, progress({ stage: 2, soundEnabled: false }));
  116 |   await page.goto("/revo-lab/industry-1");
  117 |   await page.getByRole("button", { name: "Aktifkan suara", exact: true }).click();
  118 |   await page.getByRole("button", { name: "Nyalakan mesin", exact: true }).click();
  119 |   await expect.poll(async () => Number(await page.getByRole("meter", { name: "Kecepatan", exact: true }).getAttribute("aria-valuenow"))).toBeGreaterThan(5);
  120 |   expect(await page.evaluate(() => (window as Window & { __revoGainTargets?: number[] }).__revoGainTargets?.some(target => target > 0))).toBe(true);
  121 |   await page.getByRole("button", { name: "Jeda simulasi", exact: true }).click();
  122 |   await expect(page.getByRole("button", { name: "Lanjutkan simulasi", exact: true })).toBeVisible();
  123 |   await expect.poll(() => page.evaluate(() => (window as Window & { __revoGainTargets?: number[] }).__revoGainTargets?.slice(-4))).toEqual([0, 0, 0, 0]);
  124 |   await page.getByRole("button", { name: "Lanjutkan simulasi", exact: true }).click();
  125 |   await expect.poll(() => page.evaluate(() => (window as Window & { __revoGainTargets?: number[] }).__revoGainTargets?.slice(-4)?.some(target => target > 0))).toBe(true);
  126 |   await page.getByRole("link", { name: "Kembali ke Menu", exact: true }).click();
  127 |   await expect(page.locator(".revo-experience")).toHaveAttribute("data-revo-screen", "main-menu");
  128 |   await expect.poll(() => page.evaluate(() => (window as Window & { __revoGainTargets?: number[] }).__revoGainTargets?.slice(-4))).toEqual([0, 0, 0, 0]);
  129 | });
  130 | 
  131 | test("captures REVO-007 screens and a short interactive demo recording", async ({ browser }) => {
  132 |   test.setTimeout(120_000);
  133 |   await mkdir(screenshots, { recursive: true });
  134 |   await mkdir(demoVideos, { recursive: true });
  135 |   const context = await browser.newContext({
  136 |     viewport: { width: 1440, height: 900 },
  137 |     reducedMotion: "no-preference",
  138 |     recordVideo: { dir: demoVideos, size: { width: 1440, height: 900 } },
  139 |   });
  140 |   const page = await context.newPage();
  141 |   const errors: string[] = [];
  142 |   page.on("pageerror", error => errors.push(error.message));
  143 |   page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  144 |   const video = page.video();
  145 |   const outputVideo = path.join(demoVideos, "revo-007-interactive-demo.webm");
  146 | 
  147 |   try {
  148 |     await page.goto(`${baseURL}/revo-lab`);
  149 |     await expect(page.getByRole("heading", { name: "REVO — Jelajah Revolusi Industri" })).toBeFocused();
  150 |     await page.waitForLoadState("networkidle");
  151 |     await page.evaluate(async () => {
  152 |       await document.fonts.ready;
  153 |       await Promise.all(Array.from(document.images, image => image.decode().catch(() => undefined)));
  154 |     });
  155 |     await page.waitForTimeout(350);
  156 |     await page.screenshot({ path: path.join(screenshots, "main-menu-desktop.png"), animations: "disabled" });
  157 |     await page.setViewportSize({ width: 390, height: 844 });
  158 |     await page.screenshot({ path: path.join(screenshots, "main-menu-mobile.png") });
  159 |     await page.setViewportSize({ width: 1440, height: 900 });
  160 | 
  161 |     await page.evaluate(({ key, data }) => localStorage.setItem(key, JSON.stringify(data)), { key: storageKey, data: progress({ stage: 1, placed: ["boiler", "pipe", "flywheel"], checks: ["steam"], soundEnabled: true }) });
  162 |     await page.reload();
  163 |     await expect(page.getByRole("link", { name: "Lanjutkan", exact: true })).toBeVisible();
  164 |     await page.getByRole("link", { name: "Lanjutkan", exact: true }).click();
  165 |     await expect(page.getByText("3/5 terpasang", { exact: true })).toBeVisible();
  166 |     await page.getByRole("button", { name: "Aktifkan suara tersimpan", exact: true }).click();
  167 |     await page.getByRole("button", { name: "Pilih Mesin tekstil", exact: true }).click();
```