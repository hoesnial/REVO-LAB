# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: revo-polish.e2e.spec.ts >> audio is opt-in, uses one context, preserves Indonesian transcript and saved preference
- Location: tests\revo-polish.e2e.spec.ts:49:1

# Error details

```
TimeoutError: locator.click: Timeout 15000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Jelajahi Ketel uap', exact: true })
    - locator resolved to <button type="button" title="Ketel uap" aria-pressed="false" class="revo-scene-hotspot" aria-label="Jelajahi Ketel uap">01</button>
  - attempting click action
    - waiting for element to be visible, enabled and stable
    - element is visible, enabled and stable
    - scrolling into view if needed
    - done scrolling

```

# Page snapshot

```yaml
- generic [ref=f1e1]:
  - main [ref=f1e4]:
    - link "Langsung ke kendali mesin" [ref=f1e5] [cursor=pointer]:
      - /url: "#revo-controls"
    - generic [ref=f1e6]:
      - link "REVO — Menu utama" [ref=f1e7] [cursor=pointer]:
        - /url: /revo-lab
        - strong [ref=f1e24]:
          - text: REVO
          - superscript [ref=f1e25]: ®
      - generic [ref=f1e26]:
        - generic [ref=f1e27]: 01 / INDUSTRI 1.0
        - heading "THE AGE OF STEAM." [active] [level=1] [ref=f1e28]:
          - text: THE AGE OF
          - generic [ref=f1e29]: STEAM.
      - navigation "Navigasi layar REVO" [ref=f1e30]:
        - link "Kembali ke Menu" [ref=f1e31] [cursor=pointer]:
          - /url: /revo-lab
          - generic [ref=f1e35]: Menu Utama
        - button "Tujuan Pembelajaran" [ref=f1e36] [cursor=pointer]
        - button "Panduan belajar" [ref=f1e40] [cursor=pointer]
        - button "Ulangi seluruh level" [ref=f1e45] [cursor=pointer]:
          - generic [ref=f1e49]: Reset
    - region "Laboratorium interaktif" [ref=f1e50]:
      - generic [ref=f1e51]:
        - tablist "Tahap belajar" [ref=f1e52]:
          - tab "Eksplorasi" [ref=f1e53] [cursor=pointer]
          - tab "Perakitan" [ref=f1e58] [cursor=pointer]
          - tab "Eksperimen" [selected] [ref=f1e63] [cursor=pointer]:
            - generic [aria-hidden] [ref=f1e64]: "03"
          - tab "Refleksi" [disabled] [ref=f1e66]:
            - generic [aria-hidden] [ref=f1e67]: "04"
        - generic [ref=f1e73]:
          - status [ref=f1e74]: TERSIMPAN DI PERANGKAT
          - generic [ref=f1e75]:
            - generic [ref=f1e76]:
              - text: ERA 01
              - generic [ref=f1e78]: /
              - text: 1760–1840
            - button "Aktifkan suara" [ref=f1e79] [cursor=pointer]
            - button "Jeda simulasi" [ref=f1e84] [cursor=pointer]
            - button "Reset mesin" [ref=f1e88] [cursor=pointer]
      - tabpanel "Eksperimen" [ref=f1e93]:
        - generic [ref=f1e94]:
          - generic:
            - generic:
              - generic: ENERGI MENJADI GERAK
              - heading "Bengkel yang mengubah dunia" [level=2]
            - generic: INGGRIS, MODEL ±1800
          - generic "Diorama pabrik mesin uap 3D. Gunakan tombol komponen untuk menjelajah dengan keyboard." [ref=f1e95]:
            - generic [ref=f1e96]:
              - group "Penanda eksplorasi mesin":
                - button "Jelajahi Ketel uap" [ref=f1e100] [cursor=pointer]: "01"
                - button "Jelajahi Roda gila" [ref=f1e101] [cursor=pointer]: "02"
                - button "Jelajahi Piston" [ref=f1e102] [cursor=pointer]: "03"
                - button "Jelajahi Pipa uap" [ref=f1e103] [cursor=pointer]: "04"
                - button "Jelajahi Mesin tekstil" [ref=f1e104] [cursor=pointer]: "05"
                - button "Informasi Transmisi Tenaga" [ref=f1e105] [cursor=pointer]: T
              - group "Sumber daya pabrik":
                - button "Pilih batu bara" [ref=f1e106] [cursor=pointer]: B
                - button "Pilih pompa air" [ref=f1e107] [cursor=pointer]: A
          - generic:
            - generic: Geser untuk memutarGulir untuk mendekat
            - generic [ref=f1e108]:
              - button "Perkecil tampilan" [ref=f1e109] [cursor=pointer]
              - button "Perbesar tampilan" [ref=f1e111] [cursor=pointer]
              - button "Reset kamera" [ref=f1e114] [cursor=pointer]
              - button "Perluas diorama" [ref=f1e118] [cursor=pointer]
          - generic "Pilih komponen mesin" [ref=f1e124]:
            - button [ref=f1e125] [cursor=pointer]
            - button [ref=f1e132] [cursor=pointer]
            - button [ref=f1e139] [cursor=pointer]
            - button [ref=f1e146] [cursor=pointer]
            - button [ref=f1e153] [cursor=pointer]
        - generic [ref=f1e161]:
          - generic [ref=f1e162]:
            - complementary "Kontrol mesin uap" [ref=f1e163]:
              - generic [ref=f1e165]:
                - generic [ref=f1e166]: DI TANGANMU
                - heading "Kendali mesin" [level=2] [ref=f1e167]
              - generic [ref=f1e171]:
                - text: Mesin siap
                - generic [ref=f1e173]: MESIN 01
              - generic [ref=f1e174]:
                - generic [ref=f1e187]:
                  - generic [ref=f1e188]: TEKANAN UAP
                  - strong [ref=f1e189]: 10/100
                  - generic [ref=f1e190]: Dalam batas aman
                - generic [ref=f1e191]:
                  - generic [ref=f1e192]: "0"
                  - generic [ref=f1e193]: Batas aman ≤ 75
                  - generic [ref=f1e194]: "100"
              - generic [ref=f1e195]:
                - generic [ref=f1e196]:
                  - generic [ref=f1e197]:
                    - generic [ref=f1e198]:
                      - generic [ref=f1e199]: Bahan bakar
                      - strong [ref=f1e202]: 35%
                    - meter "Bahan bakar" [ref=f1e203]
                  - generic [ref=f1e205]:
                    - button "Tambah bahan bakar" [ref=f1e206] [cursor=pointer]
                    - button "Kurangi bahan bakar" [ref=f1e209] [cursor=pointer]
                - generic [ref=f1e211]:
                  - generic [ref=f1e212]:
                    - generic [ref=f1e213]:
                      - generic [ref=f1e214]: Persediaan air
                      - strong [ref=f1e218]: 65%
                    - meter "Persediaan air" [ref=f1e219]
                  - button "Tambah air" [ref=f1e222] [cursor=pointer]
              - paragraph [ref=f1e226]: Ketel siap. Nyalakan mesin, lalu amati hubungan panas, tekanan, dan produksi.
              - generic [ref=f1e227]:
                - generic [ref=f1e228]:
                  - generic [ref=f1e229]:
                    - generic [ref=f1e230]: Panas
                    - strong [ref=f1e233]: 20%
                  - meter "Panas" [ref=f1e234]
                - generic [ref=f1e236]:
                  - generic [ref=f1e237]:
                    - generic [ref=f1e238]: Kecepatan
                    - strong [ref=f1e242]: 0%
                  - meter "Kecepatan" [ref=f1e243]
              - button "Nyalakan mesin" [ref=f1e244] [cursor=pointer]
              - button "Lepaskan tekanan" [ref=f1e247] [cursor=pointer]
              - paragraph [ref=f1e252]:
                - generic [ref=f1e255]: Model edukasi sederhana. Skala 0–100, bukan ukuran termodinamika nyata.
            - group [ref=f1e256]:
              - generic "Konteks sejarah" [ref=f1e257] [cursor=pointer]
          - region "Progres Pembelajaran" [ref=f1e262]:
            - generic [ref=f1e263]:
              - heading "Progres Pembelajaran" [level=2] [ref=f1e264]
              - paragraph [ref=f1e265]: 5/5 komponen dijelajahi · Perakitan lengkap
              - generic [ref=f1e266]:
                - generic [ref=f1e267]: Produksi kain — hasil pengamatan
                - strong [ref=f1e268]: 0 unit
              - group [ref=f1e269]:
                - generic "Panduan Eksperimen" [ref=f1e270] [cursor=pointer]
              - button "Pelajari transmisi tenaga (T)" [ref=f1e271] [cursor=pointer]
              - button "Ulangi eksperimen" [ref=f1e272] [cursor=pointer]
            - button "Lanjut ke Refleksi" [disabled] [ref=f1e274]
      - generic [ref=f1e278]:
        - generic [ref=f1e282]:
          - text: CATATAN PENJELAJAH
          - paragraph [ref=f1e283]: Nyalakan mesin, lalu amati tekanan, gerak, dan produksi kain.
          - status [ref=f1e284]: Ketel siap. Nyalakan mesin, lalu amati hubungan panas, tekanan, dan produksi.
        - button "Buka bantuan" [ref=f1e285] [cursor=pointer]
  - alert [ref=f1e289]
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
  65  |   // Audio controls and the history transcript belong to the Experiment HUD.
  66  |   // Seed only the prerequisite learning progress; audio still starts muted.
  67  |   await page.goto("/revo-lab");
  68  |   await page.evaluate(({ key, value }) => localStorage.setItem(key, JSON.stringify(value)), { key: storageKey, value: progress({ stage: 2 }) });
  69  |   await page.goto("/revo-lab/industry-1");
> 70  |   await page.getByRole("button", { name: "Jelajahi Ketel uap", exact: true }).click();
      |                                                                               ^ TimeoutError: locator.click: Timeout 15000ms exceeded.
  71  |   await page.getByRole("button", { name: "Tutup informasi komponen", exact: true }).click();
  72  |   await expect(page.getByRole("button", { name: "Aktifkan suara", exact: true })).toHaveAttribute("aria-pressed", "false");
  73  |   expect(await page.evaluate(() => (window as Window & { __revoAudioContexts?: number }).__revoAudioContexts)).toBe(0);
  74  | 
  75  |   await page.getByRole("button", { name: "Aktifkan suara", exact: true }).click();
  76  |   await expect(page.getByRole("button", { name: "Matikan suara", exact: true })).toHaveAttribute("aria-pressed", "true");
  77  |   expect(await page.evaluate(() => (window as Window & { __revoAudioContexts?: number }).__revoAudioContexts)).toBe(1);
  78  |   await page.getByRole("button", { name: "Matikan suara", exact: true }).click();
  79  |   await expect(page.getByRole("button", { name: "Aktifkan suara", exact: true })).toHaveAttribute("aria-pressed", "false");
  80  | 
  81  |   await page.locator(".revo-hud-history summary").click();
  82  |   await page.getByRole("button", { name: "Baca cerita di baliknya", exact: true }).click();
  83  |   const story = page.getByRole("dialog", { name: "Cerita tenaga uap", exact: true });
  84  |   await expect(story.locator(".revo-transcript")).toBeVisible();
  85  |   await expect(page.locator(".revo-transcript")).toContainText("akhir abad kedelapan belas");
  86  |   await page.getByRole("button", { name: "Putar / ulangi", exact: true }).click();
  87  |   await expect(page.locator(".revo-narration-status")).toContainText("Aktifkan suara");
  88  |   await story.getByRole("button", { name: "Aktifkan suara", exact: true }).click();
  89  |   await page.getByRole("button", { name: "Putar / ulangi", exact: true }).click();
  90  |   const pauseNarration = page.getByRole("button", { name: "Jeda narasi", exact: true });
  91  |   if (await pauseNarration.isVisible().catch(() => false)) {
  92  |     await pauseNarration.click();
  93  |     await expect(page.getByRole("button", { name: "Lanjutkan narasi", exact: true })).toBeVisible();
  94  |     await page.getByRole("button", { name: "Lanjutkan narasi", exact: true }).click();
  95  |     await expect(page.locator(".revo-narration-status")).toContainText("Narasi dilanjutkan.");
  96  |     await page.getByRole("button", { name: "Hentikan", exact: true }).click();
  97  |   } else {
  98  |     await expect(page.locator(".revo-narration-status")).toContainText(/suara bahasa Indonesia belum tersedia|tidak dapat diputar|tidak didukung/i);
  99  |   }
  100 |   await expect(page.locator(".revo-transcript")).toBeVisible();
  101 |   await expect(story.getByRole("button", { name: "Matikan suara", exact: true })).toBeVisible();
  102 |   expect(await page.evaluate(() => (window as Window & { __revoAudioContexts?: number }).__revoAudioContexts)).toBe(1);
  103 |   await page.getByRole("button", { name: "Tutup dialog", exact: true }).click();
  104 |   await expect.poll(() => page.evaluate(key => JSON.parse(localStorage.getItem(key) ?? "null")?.preferences?.soundEnabled, storageKey)).toBe(true);
  105 |   await page.reload();
  106 |   await expect(page.getByRole("button", { name: "Aktifkan suara tersimpan", exact: true })).toHaveAttribute("aria-pressed", "false");
  107 |   expect(await page.evaluate(() => (window as Window & { __revoAudioContexts?: number }).__revoAudioContexts)).toBe(0);
  108 | });
  109 | 
  110 | test("engine sound follows simulation pause and stops on menu navigation", async ({ page }) => {
  111 |   await page.addInitScript(value => {
  112 |     localStorage.setItem("revo:industry-1:progress", JSON.stringify(value));
  113 |     const observed = window as Window & { __revoGainTargets?: number[] };
  114 |     observed.__revoGainTargets = [];
  115 |     const original = AudioParam.prototype.setTargetAtTime;
  116 |     AudioParam.prototype.setTargetAtTime = function (target, startTime, timeConstant) {
  117 |       observed.__revoGainTargets?.push(target);
  118 |       return original.call(this, target, startTime, timeConstant);
  119 |     };
  120 |   }, progress({ stage: 2, soundEnabled: false }));
  121 |   await page.goto("/revo-lab/industry-1");
  122 |   await page.getByRole("button", { name: "Aktifkan suara", exact: true }).click();
  123 |   await page.getByRole("button", { name: "Nyalakan mesin", exact: true }).click();
  124 |   await expect.poll(async () => Number(await page.getByRole("meter", { name: "Kecepatan", exact: true }).getAttribute("aria-valuenow"))).toBeGreaterThan(5);
  125 |   expect(await page.evaluate(() => (window as Window & { __revoGainTargets?: number[] }).__revoGainTargets?.some(target => target > 0))).toBe(true);
  126 |   await page.getByRole("button", { name: "Jeda simulasi", exact: true }).click();
  127 |   await expect(page.getByRole("button", { name: "Lanjutkan simulasi", exact: true })).toBeVisible();
  128 |   await expect.poll(() => page.evaluate(() => (window as Window & { __revoGainTargets?: number[] }).__revoGainTargets?.slice(-4))).toEqual([0, 0, 0, 0]);
  129 |   await page.getByRole("button", { name: "Lanjutkan simulasi", exact: true }).click();
  130 |   await expect.poll(() => page.evaluate(() => (window as Window & { __revoGainTargets?: number[] }).__revoGainTargets?.slice(-4)?.some(target => target > 0))).toBe(true);
  131 |   await page.getByRole("link", { name: "Kembali ke Menu", exact: true }).click();
  132 |   await expect(page.locator(".revo-experience")).toHaveAttribute("data-revo-screen", "main-menu");
  133 |   await expect.poll(() => page.evaluate(() => (window as Window & { __revoGainTargets?: number[] }).__revoGainTargets?.slice(-4))).toEqual([0, 0, 0, 0]);
  134 | });
  135 | 
  136 | // Record with a dedicated worker and explicit page error checks.
  137 | // Video finalization remains inside the original 120-second case deadline.
  138 | const recordingTest = base.extend({
  139 |   trace: "off",
  140 |   // Recording full-resolution video competes with software WebGL for CPU.
  141 |   // Exercise the real Intel/D3D11 renderer here; other cases retain SwiftShader.
  142 |   launchOptions: async ({ launchOptions }, provide) => {
  143 |     await provide({ ...launchOptions, args: [
  144 |       ...(launchOptions.args ?? []).filter(argument => !argument.startsWith("--use-angle=") && !argument.startsWith("--use-gl=")),
  145 |       "--use-gl=angle", "--use-angle=d3d11",
  146 |     ] });
  147 |   },
  148 | });
  149 | recordingTest("captures REVO-007 screens and a short interactive demo recording", async ({ browser }) => {
  150 |   test.setTimeout(120_000);
  151 |   await mkdir(screenshots, { recursive: true });
  152 |   await mkdir(demoVideos, { recursive: true });
  153 |   const context = await browser.newContext({
  154 |     viewport: { width: 1440, height: 900 },
  155 |     reducedMotion: "no-preference",
  156 |     recordVideo: { dir: demoVideos, size: { width: 1440, height: 900 } },
  157 |   });
  158 |   const page = await context.newPage();
  159 |   const video = page.video();
  160 |   try {
  161 |     const errors: string[] = [];
  162 |     page.on("pageerror", error => errors.push(error.message));
  163 |     page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  164 |     await page.goto(`${baseURL}/revo-lab`);
  165 |     await expect(page.getByRole("heading", { name: "REVO — Jelajah Revolusi Industri" })).toBeFocused();
  166 |     await page.waitForLoadState("networkidle");
  167 |     await page.evaluate(async () => {
  168 |       await document.fonts.ready;
  169 |       await Promise.all(Array.from(document.images, image => image.decode().catch(() => undefined)));
  170 |     });
```