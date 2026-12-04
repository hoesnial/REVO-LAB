# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: revo-menu.e2e.spec.ts >> journey navigation pauses the machine and preserves exploration, resources, production and sound preference
- Location: tests\revo-menu.e2e.spec.ts:87:1

# Error details

```
Error: expect(received).toBeGreaterThan(expected)

Expected: > 1
Received:   1

Call Log:
- Timeout 30000ms exceeded while waiting on the predicate
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - main [ref=e4]:
    - link "Langsung ke kendali mesin" [ref=e5] [cursor=pointer]:
      - /url: "#revo-controls"
    - generic [ref=e6]:
      - link "REVO — Menu utama" [ref=e7] [cursor=pointer]:
        - /url: /revo-lab
        - strong [ref=e24]:
          - text: REVO
          - superscript [ref=e25]: ®
      - generic [ref=e26]:
        - generic [ref=e27]: 01 / INDUSTRI 1.0
        - heading "THE AGE OF STEAM." [level=1] [ref=e28]:
          - text: THE AGE OF
          - generic [ref=e29]: STEAM.
      - navigation "Navigasi layar REVO" [ref=e30]:
        - link "Kembali ke Menu" [ref=e31] [cursor=pointer]:
          - /url: /revo-lab
          - generic [ref=e35]: Menu Utama
        - button "Tujuan Pembelajaran" [ref=e36] [cursor=pointer]
        - button "Panduan belajar" [ref=e40] [cursor=pointer]
        - button "Ulangi seluruh level" [ref=e45] [cursor=pointer]:
          - generic [ref=e49]: Reset
    - region "Laboratorium interaktif" [ref=e50]:
      - generic [ref=e51]:
        - tablist "Tahap belajar" [ref=e52]:
          - tab "Eksplorasi" [ref=e53] [cursor=pointer]
          - tab "Perakitan" [ref=e58] [cursor=pointer]
          - tab "Eksperimen" [selected] [ref=e63] [cursor=pointer]:
            - generic [aria-hidden] [ref=e64]: "03"
          - tab "Refleksi" [disabled] [ref=e66]:
            - generic [aria-hidden] [ref=e67]: "04"
        - generic [ref=e73]:
          - status [ref=e74]: TERSIMPAN DI PERANGKAT
          - generic [ref=e75]:
            - generic [ref=e76]:
              - text: ERA 01
              - generic [ref=e78]: /
              - text: 1760–1840
            - button "Matikan suara" [pressed] [ref=e79] [cursor=pointer]
            - button "Jeda simulasi" [ref=e84] [cursor=pointer]
            - button "Reset mesin" [ref=e88] [cursor=pointer]
      - tabpanel "Eksperimen" [ref=e93]:
        - generic [ref=e94]:
          - generic:
            - generic:
              - generic: ENERGI MENJADI GERAK
              - heading "Bengkel yang mengubah dunia" [level=2]
            - generic: INGGRIS, MODEL ±1800
          - generic "Diorama pabrik mesin uap 3D. Gunakan tombol komponen untuk menjelajah dengan keyboard." [ref=e95]:
            - generic [ref=e96]:
              - group "Penanda eksplorasi mesin":
                - button "Jelajahi Ketel uap" [pressed] [ref=e100] [cursor=pointer]: "01"
                - button "Jelajahi Roda gila" [ref=e101] [cursor=pointer]: "02"
                - button "Jelajahi Piston" [ref=e102] [cursor=pointer]: "03"
                - button "Jelajahi Pipa uap" [ref=e103] [cursor=pointer]: "04"
                - button "Jelajahi Mesin tekstil" [ref=e104] [cursor=pointer]: "05"
                - button "Informasi Transmisi Tenaga" [ref=e105] [cursor=pointer]: T
              - group "Sumber daya pabrik":
                - button "Pilih batu bara" [ref=e106] [cursor=pointer]: B
                - button "Pilih pompa air" [ref=e107] [cursor=pointer]: A
          - generic:
            - generic: Geser untuk memutarGulir untuk mendekat
            - generic [ref=e108]:
              - button "Perkecil tampilan" [ref=e109] [cursor=pointer]
              - button "Perbesar tampilan" [ref=e111] [cursor=pointer]
              - button "Reset kamera" [ref=e114] [cursor=pointer]
              - button "Perluas diorama" [ref=e118] [cursor=pointer]
          - generic "Pilih komponen mesin" [ref=e124]:
            - button [pressed] [ref=e125] [cursor=pointer]
            - button [ref=e132] [cursor=pointer]
            - button [ref=e139] [cursor=pointer]
            - button [ref=e146] [cursor=pointer]
            - button [ref=e153] [cursor=pointer]
        - generic [ref=e160]:
          - region "Informasi komponen" [ref=e161]:
            - generic [aria-hidden] [ref=e162]: "01"
            - generic [ref=e163]:
              - generic [ref=e164]: Tempat energi bermula
              - heading "Ketel uap" [level=2] [ref=e165]
            - paragraph [ref=e166]: Pembakaran batu bara memanaskan air di dalam ketel hingga menghasilkan uap. Pada masa industrialisasi, pasokan bahan bakar dan air memungkinkan mesin bekerja tanpa bergantung langsung pada arus sungai.
            - generic [ref=e167]:
              - text: PERAN DALAM MESIN
              - paragraph [ref=e168]: Mengubah panas pembakaran menjadi energi pada uap bertekanan. Air dan tekanan perlu diawasi agar mesin aman.
            - generic [ref=e169]:
              - button "Tutup informasi komponen" [ref=e170] [cursor=pointer]:
                - generic [aria-hidden] [ref=e171]: ×
              - button "Jelajahi komponen berikutnya" [ref=e172] [cursor=pointer]
          - generic [ref=e175]:
            - generic [ref=e176]:
              - complementary "Kontrol mesin uap" [ref=e177]:
                - generic [ref=e179]:
                  - generic [ref=e180]: DI TANGANMU
                  - heading "Kendali mesin" [level=2] [ref=e181]
                - generic [ref=e185]:
                  - text: Mesin beroperasi
                  - generic [ref=e187]: MESIN 01
                - generic [ref=e188]:
                  - generic [ref=e201]:
                    - generic [ref=e202]: TEKANAN UAP
                    - strong [ref=e203]: 24/100
                    - generic [ref=e204]: Dalam batas aman
                  - generic [ref=e205]:
                    - generic [ref=e206]: "0"
                    - generic [ref=e207]: Batas aman ≤ 75
                    - generic [ref=e208]: "100"
                - generic [ref=e209]:
                  - generic [ref=e210]:
                    - generic [ref=e211]:
                      - generic [ref=e212]:
                        - generic [ref=e213]: Bahan bakar
                        - strong [ref=e216]: 34%
                      - meter "Bahan bakar" [ref=e217]
                    - generic [ref=e219]:
                      - button "Tambah bahan bakar" [ref=e220] [cursor=pointer]
                      - button "Kurangi bahan bakar" [ref=e223] [cursor=pointer]
                  - generic [ref=e225]:
                    - generic [ref=e226]:
                      - generic [ref=e227]:
                        - generic [ref=e228]: Persediaan air
                        - strong [ref=e232]: 79%
                      - meter "Persediaan air" [ref=e233]
                    - button "Tambah air" [ref=e236] [cursor=pointer]
                - paragraph [ref=e240]: Air ditambahkan ke ketel melalui pompa pengisi dan katup satu arah. Air dipanaskan menjadi uap; dalam model sederhana ini, air baru juga sedikit menurunkan panas.
                - generic [ref=e241]:
                  - generic [ref=e242]:
                    - generic [ref=e243]:
                      - generic [ref=e244]: Panas
                      - strong [ref=e247]: 42%
                    - meter "Panas" [ref=e248]
                  - generic [ref=e250]:
                    - generic [ref=e251]:
                      - generic [ref=e252]: Kecepatan
                      - strong [ref=e256]: 25%
                    - meter "Kecepatan" [ref=e257]
                - button "Hentikan mesin" [active] [ref=e259] [cursor=pointer]
                - button "Lepaskan tekanan" [ref=e262] [cursor=pointer]
                - paragraph [ref=e267]:
                  - generic [ref=e270]: Model edukasi sederhana. Skala 0–100, bukan ukuran termodinamika nyata.
              - group [ref=e271]:
                - generic "Konteks sejarah" [ref=e272] [cursor=pointer]
            - region "Progres Pembelajaran" [ref=e277]:
              - generic [ref=e278]:
                - heading "Progres Pembelajaran" [level=2] [ref=e279]
                - paragraph [ref=e280]: 5/5 komponen dijelajahi · Perakitan lengkap
                - generic [ref=e281]:
                  - generic [ref=e282]: Produksi kain — hasil pengamatan
                  - strong [ref=e283]: 3 unit
                - group [ref=e284]:
                  - generic "Panduan Eksperimen" [ref=e285] [cursor=pointer]
                - button "Pelajari transmisi tenaga (T)" [ref=e286] [cursor=pointer]
                - button "Ulangi eksperimen" [ref=e287] [cursor=pointer]
              - button "Lanjut ke Refleksi" [disabled] [ref=e289]
      - generic [ref=e293]:
        - generic [ref=e297]:
          - text: CATATAN PENJELAJAH
          - paragraph [ref=e298]: "Perhatikan roda dan piston: uap berubah menjadi gerak dan kain."
          - status [ref=e299]: Air ditambahkan ke ketel melalui pompa pengisi dan katup satu arah. Air dipanaskan menjadi uap; dalam model sederhana ini, air baru juga sedikit menurunkan panas.
        - button "Buka bantuan" [ref=e300] [cursor=pointer]
  - alert [ref=e304]
```

# Test source

```ts
  4   | import { mkdir } from "node:fs/promises";
  5   | import path from "node:path";
  6   | 
  7   | const test = base.extend<{ browserErrors: string[] }>({
  8   |   browserErrors: [async ({ page }, use) => {
  9   |     const errors: string[] = [];
  10  |     page.on("pageerror", error => errors.push(error.message));
  11  |     page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  12  |     await use(errors);
  13  |     expect(errors).toEqual([]);
  14  |   }, { auto: true }],
  15  | });
  16  | const screenshots = "test-results/revo/screenshots";
  17  | 
  18  | async function enterLabFromMenu(page: Page) {
  19  |   await openEraSelection(page);
  20  |   await expect(page).toHaveURL(/\/revo-lab$/);
  21  |   await expect(page.getByRole("heading", { name: "REVO — Jelajah Revolusi Industri" })).toBeVisible();
  22  |   await page.getByRole("link", { name: "Jelajahi Industri 1.0" }).click();
  23  |   await expect(page).toHaveURL(/\/revo-lab\/industry-1\/briefing$/);
  24  |   await page.getByRole("link", { name: "Mulai Eksplorasi", exact: true }).click();
  25  |   await expect(page).toHaveURL(/\/revo-lab\/industry-1$/);
  26  | }
  27  | 
  28  | async function assertMenuFits(page: Page) {
  29  |   const dimensions = await page.evaluate(() => ({
  30  |     width: innerWidth, height: innerHeight,
  31  |     contentWidth: document.documentElement.scrollWidth,
  32  |     contentHeight: document.documentElement.scrollHeight,
  33  |   }));
  34  |   expect(dimensions.contentWidth).toBeLessThanOrEqual(dimensions.width);
  35  |   expect(dimensions.contentHeight).toBeLessThanOrEqual(dimensions.height);
  36  |   // Check the content, too: overflow:hidden alone could conceal clipped controls.
  37  |   for (const locator of [page.getByRole("heading", { level: 1 }), page.getByRole("button", { name: "Progres Saya", exact: true }), page.getByRole("button", { name: "Cara Bermain" }), page.locator(".revo-menu-footer"), page.locator('[data-era="industry-1"] .revo-menu-era-art')]) {
  38  |     const box = await locator.boundingBox();
  39  |     expect(box).not.toBeNull();
  40  |     expect(box!.y).toBeGreaterThanOrEqual(0);
  41  |     expect(box!.y + box!.height).toBeLessThanOrEqual(dimensions.height + 1);
  42  |     expect(box!.x).toBeGreaterThanOrEqual(0);
  43  |     expect(box!.x + box!.width).toBeLessThanOrEqual(dimensions.width + 1);
  44  |     expect(box!.height).toBeGreaterThan(0);
  45  |   }
  46  | }
  47  | 
  48  | test("main menu fills desktop, tablet, mobile and short viewports without scrolling", async ({ page }) => {
  49  |   await page.goto("/revo-lab");
  50  |   await expect(page.getByRole("heading", { name: "REVO — Jelajah Revolusi Industri" })).toBeVisible();
  51  |   await expect(page.locator("canvas")).toHaveCount(0);
  52  |   const image = page.getByRole("img", { name: /Diorama pabrik Revolusi Industri pertama/ });
  53  |   await expect(image).toBeVisible();
  54  |   await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true);
  55  |   await mkdir(screenshots, { recursive: true });
  56  |   for (const [width, height] of [[1440, 900], [1366, 768], [1024, 768], [768, 1024], [390, 844], [375, 667], [320, 568], [844, 390]]) {
  57  |     await page.setViewportSize({ width, height });
  58  |     await assertMenuFits(page);
  59  |     if (width === 1440 || width === 390) await page.screenshot({ path: path.join(screenshots, `main-menu-${width === 1440 ? "desktop" : "mobile"}.png`) });
  60  |   }
  61  | });
  62  | 
  63  | test("help supports keyboard opening, focus containment, Escape and focus restoration", async ({ page }) => {
  64  |   await page.goto("/revo-lab");
  65  |   await page.keyboard.press("Tab");
  66  |   await expect(page.getByRole("button", { name: "Progres Saya", exact: true })).toBeFocused();
  67  |   await page.keyboard.press("Tab");
  68  |   const help = page.getByRole("button", { name: "Cara Bermain", exact: true });
  69  |   await expect(help).toBeFocused();
  70  |   await page.keyboard.press("Enter");
  71  |   const dialog = page.getByRole("dialog", { name: "Cara Bermain", exact: true });
  72  |   await expect(dialog).toBeVisible();
  73  |   for (const name of ["Putar sudut pandang", "Lihat lebih dekat", "Kenali setiap komponen", "Hidupkan mesin uap", "Amati dan refleksikan"]) await expect(dialog.getByRole("heading", { name })).toBeVisible();
  74  |   await page.keyboard.press("Shift+Tab");
  75  |   await expect(dialog.getByRole("button", { name: "Siap menjelajah" })).toBeFocused();
  76  |   await page.keyboard.press("Tab");
  77  |   await expect(dialog.getByRole("button", { name: "Tutup dialog" })).toBeFocused();
  78  |   await page.keyboard.press("Escape");
  79  |   await expect(dialog).toHaveCount(0);
  80  |   await expect(help).toBeFocused();
  81  |   await help.click();
  82  |   await dialog.getByRole("button", { name: "Siap menjelajah" }).click();
  83  |   await expect(dialog).toHaveCount(0);
  84  |   await assertMenuFits(page);
  85  | });
  86  | 
  87  | test("journey navigation pauses the machine and preserves exploration, resources, production and sound preference", async ({ page }) => {
  88  |   await page.goto("/revo-lab");
  89  |   await enterLabFromMenu(page);
  90  |   await expect(page.getByRole("button", { name: "Jelajahi Ketel uap", exact: true })).toBeVisible();
  91  |   const componentList = page.getByLabel("Pilih komponen mesin", { exact: true });
  92  |   for (const name of ["Ketel uap", "Roda gila", "Piston", "Pipa uap", "Mesin tekstil", "Ketel uap"]) {
  93  |     await componentList.getByRole("button", { name: new RegExp(name) }).click();
  94  |   }
  95  |   await expect(page.getByText("Eksplorasi selesai · 5/5 komponen", { exact: true })).toBeVisible();
  96  |   await finishAssembly(page);
  97  |   // Entering Experiment intentionally clears the old exploration selection.
  98  |   // Select a component here so the return assertion checks an actual retained panel.
  99  |   await componentList.getByRole("button", { name: /Ketel uap/ }).click();
  100 |   await expect(page.getByRole("heading", { name: "Ketel uap", exact: true })).toBeVisible();
  101 |   await page.getByRole("button", { name: "Tambah air", exact: true }).click();
  102 |   await page.getByRole("button", { name: "Aktifkan suara", exact: true }).click();
  103 |   await page.getByRole("button", { name: "Nyalakan mesin", exact: true }).click();
> 104 |   await expect.poll(async () => Number(await page.getByTestId("production").textContent()), { timeout: 30_000 }).toBeGreaterThan(1);
      |                                                                                                                  ^ Error: expect(received).toBeGreaterThan(expected)
  105 |   await page.getByRole("link", { name: "Kembali ke Menu", exact: true }).click();
  106 |   await expect(page).toHaveURL(/\/revo-lab$/);
  107 |   await expect(page.getByRole("button", { name: "Progres Saya", exact: true })).toBeVisible();
  108 |   await expect(page.locator("canvas")).toHaveCount(0);
  109 |   await expect(page.locator(".revo-session")).toHaveAttribute("inert", "");
  110 |   const snapshot = async () => ({
  111 |     pressure: await page.getByTestId("pressure").textContent(),
  112 |     production: await page.getByTestId("production").textContent(),
  113 |     water: await page.locator('[role="meter"][aria-label="Persediaan air"]').getAttribute("aria-valuenow"),
  114 |     fuel: await page.locator('[role="meter"][aria-label="Bahan bakar"]').getAttribute("aria-valuenow"),
  115 |   });
  116 |   const paused = await snapshot();
  117 |   // A real pause interval proves the hidden lab isn't consuming resources.
  118 |   await page.waitForTimeout(2500);
  119 |   expect(await snapshot()).toEqual(paused);
  120 |   await assertMenuFits(page);
  121 |   await openEraSelection(page);
  122 |   await expect(page).toHaveURL(/\/revo-lab$/);
  123 |   await expect(page.locator("canvas")).toHaveCount(0);
  124 |   await page.waitForTimeout(1000);
  125 |   expect(await snapshot()).toEqual(paused);
  126 |   await page.getByRole("link", { name: "Jelajahi Industri 1.0" }).click();
  127 |   await expect(page).toHaveURL(/\/revo-lab\/industry-1\/briefing$/);
  128 |   await expect(page.locator("canvas")).toHaveCount(0);
  129 |   await page.waitForTimeout(1000);
  130 |   expect(await snapshot()).toEqual(paused);
  131 |   await page.getByRole("link", { name: "Mulai Eksplorasi", exact: true }).click();
  132 |   await expect(page.getByRole("tab", { name: /Eksplorasi/ })).toBeEnabled();
  133 |   await expect(page.getByRole("tab", { name: /Eksperimen/ })).toHaveAttribute("aria-selected", "true");
  134 |   await expect(page.getByRole("heading", { name: "Ketel uap", exact: true })).toBeVisible();
  135 |   await expect(page.getByRole("button", { name: "Matikan suara", exact: true })).toHaveAttribute("aria-pressed", "true");
  136 |   await expect(page.getByRole("button", { name: "Hentikan mesin", exact: true })).toBeVisible();
  137 |   await expect.poll(async () => Number(await page.getByTestId("production").textContent())).toBeGreaterThan(Number(paused.production));
  138 |   // Browser history also pauses the retained lab and closes native dialogs.
  139 |   await page.getByRole("button", { name: "Panduan belajar" }).click();
  140 |   await expect(page.getByRole("dialog")).toBeVisible();
  141 |   await page.goBack();
  142 |   await expect(page).toHaveURL(/\/revo-lab\/industry-1\/briefing$/);
  143 |   await expect(page.getByRole("dialog")).toHaveCount(0);
  144 |   await expect(page.locator("canvas")).toHaveCount(0);
  145 |   await page.goForward();
  146 |   await expect(page.getByRole("dialog", { name: "Panduan belajar" })).toBeVisible();
  147 |   await page.getByRole("button", { name: "Tutup dialog" }).click();
  148 |   await expect(page.getByRole("button", { name: "Jelajahi Ketel uap", exact: true })).toBeVisible();
  149 |   await page.getByRole("button", { name: "Hentikan mesin", exact: true }).click();
  150 | });
  151 | 
  152 | test("era cards show static scene previews and only available eras can be opened", async ({ page }) => {
  153 |   await page.addInitScript(() => {
  154 |     const original = HTMLCanvasElement.prototype.getContext;
  155 |     HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...args: unknown[]) {
  156 |       if (["webgl", "webgl2", "experimental-webgl"].includes(type)) throw new Error("WebGL should not initialize in the menu");
  157 |       return Reflect.apply(original, this, [type, ...args]);
  158 |     } as typeof original;
  159 |   });
  160 |   for (const [width, height] of [[1440, 900], [390, 844], [320, 568]]) {
  161 |     await page.setViewportSize({ width, height });
  162 |     await page.goto("/revo-lab");
  163 |     const cards = page.locator(".revo-menu-era-card");
  164 |     await expect(cards).toHaveCount(4);
  165 |     const photos = cards.locator("img");
  166 |     await expect(photos).toHaveCount(2);
  167 |     for (const [index, era] of ["industry-1", "industry-2"].entries()) {
  168 |       const image = photos.nth(index);
  169 |       await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0 && el.currentSrc.includes(".webp"))).toBe(true);
  170 |       await expect(image).toHaveAttribute("src", new RegExp(`${era}-preview\\.webp`));
  171 |       await expect(image).toHaveCSS("object-fit", "contain");
  172 |       await expect(cards.nth(index).getByRole("link")).toHaveAttribute("href", `/revo-lab/${era}/briefing`);
  173 |     }
  174 |     for (const index of [2, 3]) {
  175 |       await expect(cards.nth(index).getByText("Pratinjau konsep", { exact: true })).toHaveCount(1);
  176 |       await expect(cards.nth(index).getByRole("img", { name: /Pratinjau konsep/, includeHidden: true })).toHaveCount(1);
  177 |       await expect(cards.nth(index).getByRole("link")).toHaveCount(0);
  178 |     }
  179 |     await expect(page.locator("canvas")).toHaveCount(0);
  180 |     await expect(page.getByRole("link", { name: "Jelajahi Industri 1.0" })).toBeInViewport();
  181 |     await expect(page.getByRole("link", { name: "Jelajahi Industri 2.0" })).toBeInViewport();
  182 |     await mkdir("test-results/revo/010a-menu", { recursive: true });
  183 |     await page.screenshot({ path: `test-results/revo/010a-menu/${width}.png` });
  184 |   }
  185 |   const next = page.getByRole("button", { name: "Era berikutnya" });
  186 |   await next.focus();
  187 |   await page.keyboard.press("Enter");
  188 |   await expect(next).toBeFocused();
  189 |   await expect(page.getByRole("article", { name: "Industri 4.0" })).toBeInViewport({ ratio: 1 });
  190 |   await expect(page.getByRole("article", { name: "Industri 3.0" }).getByText("Pratinjau konsep")).toBeInViewport({ ratio: 1 });
  191 |   await expect(page.getByRole("link", { name: "Jelajahi Industri 1.0" })).toHaveCount(0);
  192 |   await page.getByRole("button", { name: "Era sebelumnya" }).click();
  193 |   await expect(page.getByRole("article", { name: "Industri 2.0" })).toBeInViewport({ ratio: 1 });
  194 |   await page.getByRole("link", { name: "Jelajahi Industri 2.0" }).click();
  195 |   await expect(page).toHaveURL("/revo-lab/industry-2/briefing");
  196 |   await expect(page.locator("canvas")).toHaveCount(0);
  197 | });
  198 | 
  199 | 
  200 | test("menu progress, display setting and about use working accessible dialogs", async ({ page }) => {
  201 |   await page.emulateMedia({ reducedMotion: "no-preference" });
  202 |   await page.goto("/revo-lab");
  203 |   await expect(page.getByText("Lanjutkan Belajar")).toHaveCount(0);
  204 |   await expect(page.getByText("Informatika Terapan — SMAN 16 Bandung")).toHaveCount(0);
```