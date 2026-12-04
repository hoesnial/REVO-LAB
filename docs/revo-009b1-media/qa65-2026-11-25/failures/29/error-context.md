# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: revo-filling.e2e.spec.ts >> rapid input, capacity limits and keyboard controls remain consistent
- Location: tests\revo-filling.e2e.spec.ts:94:1

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByRole('progressbar', { name: 'Pengisian bahan bakar', exact: true })
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" getByRole('progressbar', { name: 'Pengisian bahan bakar', exact: true }) with timeout 10000ms
  - waiting for getByRole('progressbar', { name: 'Pengisian bahan bakar', exact: true })
    19 × locator resolved to 1 element
       - unexpected value "1"

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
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
            - button "Aktifkan suara" [ref=e79] [cursor=pointer]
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
                - button "Jelajahi Ketel uap" [ref=e100] [cursor=pointer]: "01"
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
            - button [ref=e125] [cursor=pointer]
            - button [ref=e132] [cursor=pointer]
            - button [ref=e139] [cursor=pointer]
            - button [ref=e146] [cursor=pointer]
            - button [ref=e153] [cursor=pointer]
        - generic [ref=e161]:
          - generic [ref=e162]:
            - complementary "Kontrol mesin uap" [ref=e163]:
              - generic [ref=e165]:
                - generic [ref=e166]: DI TANGANMU
                - heading "Kendali mesin" [level=2] [ref=e167]
              - generic [ref=e171]:
                - text: Mesin siap
                - generic [ref=e173]: MESIN 01
              - generic [ref=e174]:
                - generic [ref=e187]:
                  - generic [ref=e188]: TEKANAN UAP
                  - strong [ref=e189]: 10/100
                  - generic [ref=e190]: Dalam batas aman
                - generic [ref=e191]:
                  - generic [ref=e192]: "0"
                  - generic [ref=e193]: Batas aman ≤ 75
                  - generic [ref=e194]: "100"
              - generic [ref=e195]:
                - generic [ref=e196]:
                  - generic [ref=e197]:
                    - generic [ref=e198]:
                      - generic [ref=e199]: Bahan bakar
                      - strong [ref=e202]: 50%
                    - meter "Bahan bakar" [ref=e203]
                  - generic [ref=e205]:
                    - button "Tambah bahan bakar" [ref=e206] [cursor=pointer]
                    - button "Kurangi bahan bakar" [ref=e209] [cursor=pointer]
                - generic [ref=e211]:
                  - generic [ref=e212]:
                    - generic [ref=e213]:
                      - generic [ref=e214]: Persediaan air
                      - strong [ref=e218]: 65%
                    - meter "Persediaan air" [ref=e219]
                  - button "Tambah air" [ref=e222] [cursor=pointer]
              - paragraph [ref=e226]: Bahan bakar ditambahkan. Batu bara memanaskan air untuk menghasilkan uap saat pembakaran aktif; awasi tekanan.
              - generic [ref=e227]:
                - generic [ref=e228]:
                  - generic [ref=e229]:
                    - generic [ref=e230]: Panas
                    - strong [ref=e233]: 20%
                  - meter "Panas" [ref=e234]
                - generic [ref=e236]:
                  - generic [ref=e237]:
                    - generic [ref=e238]: Kecepatan
                    - strong [ref=e242]: 0%
                  - meter "Kecepatan" [ref=e243]
              - button "Nyalakan mesin" [ref=e244] [cursor=pointer]
              - button "Lepaskan tekanan" [ref=e247] [cursor=pointer]
              - paragraph [ref=e252]:
                - generic [ref=e255]: Model edukasi sederhana. Skala 0–100, bukan ukuran termodinamika nyata.
            - group [ref=e256]:
              - generic "Konteks sejarah" [ref=e257] [cursor=pointer]
          - region "Progres Pembelajaran" [ref=e262]:
            - generic [ref=e263]:
              - heading "Progres Pembelajaran" [level=2] [ref=e264]
              - paragraph [ref=e265]: 5/5 komponen dijelajahi · Perakitan lengkap
              - generic [ref=e266]:
                - generic [ref=e267]: Produksi kain — hasil pengamatan
                - strong [ref=e268]: 0 unit
              - group [ref=e269]:
                - generic "Panduan Eksperimen" [ref=e270] [cursor=pointer]
              - button "Pelajari transmisi tenaga (T)" [ref=e271] [cursor=pointer]
              - button "Ulangi eksperimen" [ref=e272] [cursor=pointer]
            - button "Lanjut ke Refleksi" [disabled] [ref=e274]
      - generic [ref=e278]:
        - generic [ref=e282]:
          - text: CATATAN PENJELAJAH
          - paragraph [ref=e283]: Nyalakan mesin, lalu amati tekanan, gerak, dan produksi kain.
          - status [ref=e284]: Bahan bakar ditambahkan. Batu bara memanaskan air untuk menghasilkan uap saat pembakaran aktif; awasi tekanan.
        - button "Buka bantuan" [ref=e285] [cursor=pointer]
  - alert [ref=e289]
```

# Test source

```ts
  2   | import { mkdir } from "node:fs/promises";
  3   | import { finishAssembly } from "./helpers/revo-assembly";
  4   | 
  5   | const shots = "test-results/revo/screenshots/revo-005-1";
  6   | const test = base.extend<{ browserErrors: string[] }>({
  7   |   browserErrors: [async ({ page }, use) => {
  8   |     const errors: string[] = [];
  9   |     page.on("pageerror", error => errors.push(error.message));
  10  |     page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  11  |     await use(errors); expect(errors).toEqual([]);
  12  |   }, { auto: true }],
  13  | });
  14  | async function experiment(page: Page) {
  15  |   await page.goto("/revo-lab/industry-1");
  16  |   await expect(page.locator(".revo-scene canvas")).toBeVisible();
  17  |   for (const name of ["Ketel uap", "Roda gila", "Piston", "Pipa uap", "Mesin tekstil"])
  18  |     await page.getByLabel("Pilih komponen mesin", { exact: true }).getByRole("button", { name: new RegExp(name) }).click();
  19  |   await finishAssembly(page);
  20  |   await page.getByRole("button", { name: "Reset kamera", exact: true }).click();
  21  | }
  22  | const fuel = (page: Page) => page.getByRole("meter", { name: "Bahan bakar", exact: true });
  23  | const water = (page: Page) => page.getByRole("meter", { name: "Persediaan air", exact: true });
  24  | const progress = (page: Page, kind: "coal" | "water") => page.getByRole("progressbar", { name: kind === "coal" ? "Pengisian bahan bakar" : "Pengisian air", exact: true });
  25  | async function fill(page: Page, kind: "coal" | "water") {
  26  |   await page.getByRole("button", { name: kind === "coal" ? "Tambah bahan bakar" : "Tambah air", exact: true }).click();
  27  |   await expect(progress(page, kind)).toBeVisible();
  28  |   await expect(progress(page, kind)).toHaveCount(0);
  29  | }
  30  | async function orbit(page: Page, dx: number) {
  31  |   const box = await page.locator(".revo-scene canvas").boundingBox();
  32  |   if (!box) throw new Error("Canvas missing");
  33  |   await page.mouse.move(box.x + box.width * .65, box.y + box.height * .7); await page.mouse.down();
  34  |   await page.mouse.move(box.x + box.width * .65 + dx, box.y + box.height * .73, { steps: 18 }); await page.mouse.up();
  35  | }
  36  | 
  37  | test("mechanism and raised gauge render from multiple angles; pause freezes actual geometry", async ({ page }) => {
  38  |   await experiment(page); await mkdir(shots, { recursive: true });
  39  |   await page.getByLabel("Pilih komponen mesin", { exact: true }).getByRole("button", { name: /Piston/ }).click();
  40  |   await page.getByRole("button", { name: "Tutup informasi komponen", exact: true }).click();
  41  |   await page.locator(".revo-scene canvas").screenshot({ path: `${shots}/piston-connecting-rod.png` });
  42  |   await orbit(page, 135);
  43  |   await page.locator(".revo-scene canvas").screenshot({ path: `${shots}/mechanism-side.png` });
  44  |   await page.getByLabel("Pilih komponen mesin", { exact: true }).getByRole("button", { name: /Ketel uap/ }).click();
  45  |   await page.getByRole("button", { name: "Tutup informasi komponen", exact: true }).click();
  46  |   await page.locator(".revo-scene canvas").screenshot({ path: `${shots}/boiler-gauge.png` });
  47  |   await orbit(page, -85);
  48  |   await page.locator(".revo-scene canvas").screenshot({ path: `${shots}/gauge-side.png` });
  49  |   await page.getByRole("button", { name: "Reset kamera", exact: true }).click();
  50  |   await page.getByRole("button", { name: "Nyalakan mesin", exact: true }).click();
  51  |   await expect.poll(async () => Number(await page.getByRole("meter", { name: "Kecepatan", exact: true }).getAttribute("aria-valuenow"))).toBeGreaterThan(5);
  52  |   const canvas = page.locator(".revo-scene canvas"); const moving = await canvas.screenshot();
  53  |   await expect.poll(async () => (await canvas.screenshot()).equals(moving)).toBe(false);
  54  |   await page.getByRole("button", { name: "Jeda simulasi", exact: true }).click();
  55  |   const frozen = await canvas.screenshot(); await page.waitForTimeout(800);
  56  |   expect((await canvas.screenshot()).equals(frozen)).toBe(true);
  57  |   await page.getByRole("button", { name: "Lanjutkan simulasi", exact: true }).click();
  58  |   await expect.poll(async () => (await canvas.screenshot()).equals(frozen)).toBe(false);
  59  | });
  60  | 
  61  | test("coal pile mesh, shovel, firebox and water pump share exactly-once resource actions", async ({ page }) => {
  62  |   await page.emulateMedia({ reducedMotion: "no-preference" });
  63  |   await experiment(page); await mkdir(shots, { recursive: true });
  64  |   await page.waitForTimeout(1000); // Let the smooth camera finish its reset.
  65  |   const coalMarker = page.locator('[data-resource="coal"]');
  66  |   const marker = await coalMarker.boundingBox(); if (!marker) throw new Error("Missing coal marker");
  67  |   // Hit the rendered pile underneath its label, without invoking a DOM button.
  68  |   await page.addStyleTag({ content: ".revo-resource-markers button { pointer-events: none !important; }" });
  69  |   await page.mouse.click(marker.x + marker.width / 2, marker.y + marker.height / 2 + 12);
  70  |   await expect(page.getByRole("region", { name: "Pengisian batu bara", exact: true })).toBeVisible();
  71  |   await page.getByRole("button", { name: "Masukkan Batu Bara", exact: true }).click();
  72  |   await expect(fuel(page)).toHaveAttribute("aria-valuenow", "35");
  73  |   await page.waitForFunction(() => Number(document.querySelector('[role="progressbar"][aria-label="Pengisian bahan bakar"]')?.getAttribute("aria-valuenow")) >= 40);
  74  |   await page.getByRole("button", { name: "Jeda simulasi", exact: true }).click();
  75  |   await page.screenshot({ path: `${shots}/coal-filling.png` });
  76  |   await page.getByRole("button", { name: "Lanjutkan simulasi", exact: true }).click();
  77  |   await expect(progress(page, "coal")).toHaveCount(0); await expect(fuel(page)).toHaveAttribute("aria-valuenow", "50");
  78  |   await page.waitForTimeout(500); await expect(fuel(page)).toHaveAttribute("aria-valuenow", "50");
  79  |   await expect(page.locator(".revo-live-feedback")).toContainText("Bahan bakar ditambahkan");
  80  |   await page.getByRole("button", { name: "Tutup pengisian", exact: true }).click();
  81  |   const pump = await page.locator('[data-resource="water"]').boundingBox(); if (!pump) throw new Error("Missing pump marker");
  82  |   await page.mouse.click(pump.x + pump.width / 2, pump.y + pump.height / 2 + 18);
  83  |   await expect(page.getByRole("region", { name: "Pengisian air", exact: true })).toBeVisible();
  84  |   await page.getByRole("button", { name: "Isi Air", exact: true }).click();
  85  |   await expect(water(page)).toHaveAttribute("aria-valuenow", "65");
  86  |   await page.waitForFunction(() => Number(document.querySelector('[role="progressbar"][aria-label="Pengisian air"]')?.getAttribute("aria-valuenow")) >= 35);
  87  |   await page.getByRole("button", { name: "Jeda simulasi", exact: true }).click();
  88  |   await page.screenshot({ path: `${shots}/water-filling.png` });
  89  |   await page.getByRole("button", { name: "Lanjutkan simulasi", exact: true }).click();
  90  |   await expect(progress(page, "water")).toHaveCount(0); await expect(water(page)).toHaveAttribute("aria-valuenow", "80");
  91  |   await expect(page.locator(".revo-live-feedback")).toContainText("pompa pengisi");
  92  | });
  93  | 
  94  | test("rapid input, capacity limits and keyboard controls remain consistent", async ({ page }) => {
  95  |   await experiment(page);
  96  |   const add = page.getByRole("button", { name: "Tambah bahan bakar", exact: true });
  97  |   await add.focus(); await page.keyboard.press("Enter");
  98  |   await expect(add).toBeDisabled();
  99  |   await expect(page.getByRole("button", { name: "Tambah air", exact: true })).toBeDisabled();
  100 |   const box = await add.boundingBox(); if (!box) throw new Error("Missing fuel control");
  101 |   for (let i = 0; i < 8; i++) await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
> 102 |   await expect(progress(page, "coal")).toHaveCount(0); await expect(fuel(page)).toHaveAttribute("aria-valuenow", "50");
      |                                        ^ Error: expect(locator).toHaveCount(expected) failed
  103 |   for (let i = 0; i < 4; i++) await fill(page, "coal");
  104 |   await expect(fuel(page)).toHaveAttribute("aria-valuenow", "100");
  105 |   await add.click(); await expect(progress(page, "coal")).toHaveCount(0); await expect(page.locator(".revo-live-feedback")).toContainText("penuh");
  106 |   for (let i = 0; i < 3; i++) await fill(page, "water");
  107 |   await expect(water(page)).toHaveAttribute("aria-valuenow", "100");
  108 |   await page.getByRole("button", { name: "Tambah air", exact: true }).click();
  109 |   await expect(page.locator(".revo-live-feedback")).toContainText("penuh");
  110 | });
  111 | 
  112 | test("pause and help suspend filling; navigation cancels it without granting resources", async ({ page }) => {
  113 |   await experiment(page);
  114 |   await page.getByRole("button", { name: "Tambah bahan bakar", exact: true }).click();
  115 |   await expect.poll(async () => Number(await progress(page, "coal").getAttribute("aria-valuenow"))).toBeGreaterThan(15);
  116 |   await page.getByRole("button", { name: "Jeda simulasi", exact: true }).click();
  117 |   const frozen = await progress(page, "coal").getAttribute("aria-valuenow");
  118 |   const image = await page.locator(".revo-scene canvas").screenshot(); await page.waitForTimeout(1000);
  119 |   await expect(progress(page, "coal")).toHaveAttribute("aria-valuenow", frozen!);
  120 |   expect((await page.locator(".revo-scene canvas").screenshot()).equals(image)).toBe(true);
  121 |   await expect(fuel(page)).toHaveAttribute("aria-valuenow", "35");
  122 |   await page.getByRole("button", { name: "Lanjutkan simulasi", exact: true }).click();
  123 |   await expect(progress(page, "coal")).toHaveCount(0); await expect(fuel(page)).toHaveAttribute("aria-valuenow", "50");
  124 |   await page.getByRole("button", { name: "Tambah air", exact: true }).click();
  125 |   await page.getByRole("button", { name: "Panduan belajar", exact: true }).click();
  126 |   const waterFrozen = await progress(page, "water").getAttribute("aria-valuenow"); await page.waitForTimeout(500);
  127 |   await expect(progress(page, "water")).toHaveAttribute("aria-valuenow", waterFrozen!);
  128 |   await page.getByRole("dialog", { name: "Panduan belajar", exact: true }).getByRole("button", { name: "Tutup dialog", exact: true }).click();
  129 |   await expect(progress(page, "water")).toHaveCount(0); await expect(water(page)).toHaveAttribute("aria-valuenow", "80");
  130 |   await page.getByRole("button", { name: "Tambah bahan bakar", exact: true }).click();
  131 |   await page.getByRole("tab", { name: /Eksplorasi/ }).click();
  132 |   await page.getByRole("tab", { name: /Eksperimen/ }).click();
  133 |   await expect(progress(page, "coal")).toHaveCount(0); await expect(fuel(page)).toHaveAttribute("aria-valuenow", "50");
  134 |   await page.getByRole("button", { name: "Tambah air", exact: true }).click();
  135 |   await page.getByRole("link", { name: "Kembali ke Menu", exact: true }).click();
  136 |   await expect(page).toHaveURL(/\/revo-lab$/);
  137 |   await page.getByRole("link", { name: "Jelajahi Industri 1.0", exact: true }).click();
  138 |   await page.getByRole("link", { name: "Mulai Eksplorasi", exact: true }).click();
  139 |   await expect(water(page)).toHaveAttribute("aria-valuenow", "80"); await expect(progress(page, "water")).toHaveCount(0);
  140 | });
  141 | 
  142 | test("mobile taps and accessible controls fit compact viewports during filling", async ({ browser }) => {
  143 |   const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: "reduce" });
  144 |   const mobile = await context.newPage();
  145 |   const errors: string[] = [];
  146 |   mobile.on("pageerror", error => errors.push(error.message));
  147 |   mobile.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  148 |   try {
  149 |     await mkdir(shots, { recursive: true });
  150 |     await experiment(mobile);
  151 |     await mobile.getByRole("button", { name: "Pilih pompa air", exact: true }).tap();
  152 |     await mobile.getByRole("button", { name: "Isi Air", exact: true }).tap();
  153 |     await expect(progress(mobile, "water")).toHaveCount(0); await expect(water(mobile)).toHaveAttribute("aria-valuenow", "80");
  154 |     await mobile.screenshot({ path: `${shots}/mobile-filling-controls.png` });
  155 |     await mobile.getByRole("button", { name: "Tutup pengisian", exact: true }).tap();
  156 |     await fill(mobile, "coal"); await expect(fuel(mobile)).toHaveAttribute("aria-valuenow", "50");
  157 |     for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [844, 390], [1440, 900]]) {
  158 |       await mobile.setViewportSize({ width, height });
  159 |       const size = await mobile.evaluate(() => ({ w: innerWidth, h: innerHeight, sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight }));
  160 |       expect(size.sw).toBeLessThanOrEqual(size.w); expect(size.sh).toBeLessThanOrEqual(size.h);
  161 |     }
  162 |     expect(errors).toEqual([]);
  163 |   } finally { await context.close(); }
  164 | });
  165 | 
  166 | test("accessible filling remains playable on mobile when WebGL is unavailable", async ({ browser }) => {
  167 |   const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  168 |   // Exercise the supported graphics fallback; no gameplay state or clocks are mocked.
  169 |   await context.addInitScript(() => {
  170 |     const original = HTMLCanvasElement.prototype.getContext;
  171 |     HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...args: unknown[]) {
  172 |       if (type === "webgl" || type === "webgl2" || type === "experimental-webgl") return null;
  173 |       return Reflect.apply(original, this, [type, ...args]);
  174 |     } as typeof original;
  175 |   });
  176 |   const fallback = await context.newPage();
  177 |   try {
  178 |     await fallback.goto("/revo-lab/industry-1");
  179 |     await expect(fallback.getByText("Tampilan 3D belum tersedia", { exact: true })).toBeVisible();
  180 |     for (const name of ["Ketel uap", "Roda gila", "Piston", "Pipa uap", "Mesin tekstil"])
  181 |       await fallback.getByLabel("Pilih komponen mesin", { exact: true }).getByRole("button", { name: new RegExp(name) }).click();
  182 |     await finishAssembly(fallback);
  183 |     await fill(fallback, "coal"); await expect(fuel(fallback)).toHaveAttribute("aria-valuenow", "50");
  184 |     await fill(fallback, "water"); await expect(water(fallback)).toHaveAttribute("aria-valuenow", "80");
  185 |     await fallback.getByRole("button", { name: "Nyalakan mesin", exact: true }).click();
  186 |     await expect.poll(async () => Number(await fallback.getByRole("meter", { name: "Kecepatan", exact: true }).getAttribute("aria-valuenow"))).toBeGreaterThan(5);
  187 |     const size = await fallback.evaluate(() => ({ w: innerWidth, h: innerHeight, sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight }));
  188 |     expect(size.sw).toBeLessThanOrEqual(size.w); expect(size.sh).toBeLessThanOrEqual(size.h);
  189 |   } finally { await context.close(); }
  190 | });
  191 | 
```