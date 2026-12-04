# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: revo.e2e.spec.ts >> manual pause, guidance and stage changes freeze the machine until Experiment resumes
- Location: tests\revo.e2e.spec.ts:174:1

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
                - text: Mesin beroperasi
                - generic [ref=e173]: MESIN 01
              - generic [ref=e174]:
                - generic [ref=e187]:
                  - generic [ref=e188]: TEKANAN UAP
                  - strong [ref=e189]: 33/100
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
                      - strong [ref=e202]: 34%
                    - meter "Bahan bakar" [ref=e203]
                  - generic [ref=e205]:
                    - button "Tambah bahan bakar" [ref=e206] [cursor=pointer]
                    - button "Kurangi bahan bakar" [ref=e209] [cursor=pointer]
                - generic [ref=e211]:
                  - generic [ref=e212]:
                    - generic [ref=e213]:
                      - generic [ref=e214]: Persediaan air
                      - strong [ref=e218]: 63%
                    - meter "Persediaan air" [ref=e219]
                  - button "Tambah air" [ref=e222] [cursor=pointer]
              - paragraph [ref=e226]: Bagus! Mesin dinyalakan. Panas membentuk uap; tekanan akan menggerakkan roda dan meningkatkan produksi.
              - generic [ref=e227]:
                - generic [ref=e228]:
                  - generic [ref=e229]:
                    - generic [ref=e230]: Panas
                    - strong [ref=e233]: 46%
                  - meter "Panas" [ref=e234]
                - generic [ref=e236]:
                  - generic [ref=e237]:
                    - generic [ref=e238]: Kecepatan
                    - strong [ref=e242]: 36%
                  - meter "Kecepatan" [ref=e243]
              - button "Hentikan mesin" [active] [ref=e245] [cursor=pointer]
              - button "Lepaskan tekanan" [ref=e248] [cursor=pointer]
              - paragraph [ref=e253]:
                - generic [ref=e256]: Model edukasi sederhana. Skala 0–100, bukan ukuran termodinamika nyata.
            - group [ref=e257]:
              - generic "Konteks sejarah" [ref=e258] [cursor=pointer]
          - region "Progres Pembelajaran" [ref=e263]:
            - generic [ref=e264]:
              - heading "Progres Pembelajaran" [level=2] [ref=e265]
              - paragraph [ref=e266]: 5/5 komponen dijelajahi · Perakitan lengkap
              - generic [ref=e267]:
                - generic [ref=e268]: Produksi kain — hasil pengamatan
                - strong [ref=e269]: 5 unit
              - group [ref=e270]:
                - generic "Panduan Eksperimen" [ref=e271] [cursor=pointer]
              - button "Pelajari transmisi tenaga (T)" [ref=e272] [cursor=pointer]
              - button "Ulangi eksperimen" [ref=e273] [cursor=pointer]
            - button "Lanjut ke Refleksi" [disabled] [ref=e275]
      - generic [ref=e279]:
        - generic [ref=e283]:
          - text: CATATAN PENJELAJAH
          - paragraph [ref=e284]: "Perhatikan roda dan piston: uap berubah menjadi gerak dan kain."
          - status [ref=e285]: Bagus! Mesin dinyalakan. Panas membentuk uap; tekanan akan menggerakkan roda dan meningkatkan produksi.
        - button "Buka bantuan" [ref=e286] [cursor=pointer]
  - alert [ref=e290]
```

# Test source

```ts
  79  |   const canvas = page.locator(".revo-scene canvas");
  80  |   await canvas.screenshot({ path: path.join(screenshots, "power-transmission-default.png") });
  81  | 
  82  |   const hotspot = page.getByRole("button", { name: "Informasi Transmisi Tenaga", exact: true });
  83  |   await expect(hotspot).toBeVisible();
  84  |   await hotspot.focus();
  85  |   await page.keyboard.press("Enter");
  86  |   const info = page.getByRole("dialog", { name: "Transmisi Tenaga", exact: true });
  87  |   await expect(info.getByLabel("Aliran energi: uap, piston, engkol, roda gila, sabuk, poros transmisi, roda gigi siku, mesin tenun")).toBeVisible();
  88  |   await expect(info).toContainText("sabuk, dan poros transmisi untuk menggerakkan mesin tenun");
  89  |   await info.screenshot({ path: path.join(screenshots, "power-transmission-learning.png") });
  90  |   await info.getByRole("button", { name: "Kembali ke mesin", exact: true }).click();
  91  | 
  92  |   await inspectFiveComponents(page);
  93  |   await finishAssembly(page);
  94  |   await page.getByRole("button", { name: "Nyalakan mesin", exact: true }).click();
  95  |   await expect.poll(async () => Number(await page.getByRole("meter", { name: "Kecepatan", exact: true }).getAttribute("aria-valuenow"))).toBeGreaterThan(8);
  96  |   await page.waitForTimeout(500);
  97  |   const moving = await canvas.screenshot();
  98  |   await page.waitForTimeout(900);
  99  |   expect((await canvas.screenshot()).equals(moving)).toBe(false);
  100 |   await canvas.screenshot({ path: path.join(screenshots, "power-transmission-moving.png") });
  101 | 
  102 |   const bounds = await canvas.boundingBox();
  103 |   if (!bounds) throw new Error("Transmission canvas has no bounding box");
  104 |   await page.mouse.move(bounds.x + bounds.width * 0.76, bounds.y + bounds.height * 0.7);
  105 |   await page.mouse.down();
  106 |   await page.mouse.move(bounds.x + bounds.width * 0.43, bounds.y + bounds.height * 0.68, { steps: 14 });
  107 |   await page.mouse.up();
  108 |   await page.waitForTimeout(400);
  109 |   await canvas.screenshot({ path: path.join(screenshots, "power-transmission-side.png") });
  110 | 
  111 |   await page.getByRole("button", { name: "Jeda simulasi", exact: true }).click();
  112 |   const paused = await canvas.screenshot();
  113 |   await page.waitForTimeout(900);
  114 |   expect((await canvas.screenshot()).equals(paused)).toBe(true);
  115 |   await expect(page.getByRole("button", { name: "Lanjutkan simulasi", exact: true })).toBeVisible();
  116 | 
  117 |   await page.getByRole("button", { name: "Lanjutkan simulasi", exact: true }).click();
  118 |   await page.getByRole("button", { name: "Reset kamera", exact: true }).click();
  119 |   await page.waitForTimeout(900);
  120 |   await page.getByRole("button", { name: "Hentikan mesin", exact: true }).click();
  121 |   const stoppedBounds = await canvas.boundingBox();
  122 |   if (!stoppedBounds) throw new Error("Transmission canvas disappeared after stopping the engine");
  123 |   const machinery = { x: stoppedBounds.x + stoppedBounds.width * 0.38, y: stoppedBounds.y + stoppedBounds.height * 0.2, width: stoppedBounds.width * 0.52, height: stoppedBounds.height * 0.5 };
  124 |   await page.waitForTimeout(4200);
  125 |   // Coasting follows the simulation clock, which caps long frames. Under a
  126 |   // loaded software renderer, wall time alone does not prove the engine rests.
  127 |   await expect(page.getByRole("meter", { name: "Kecepatan", exact: true })).toHaveAttribute("aria-valuenow", "0", { timeout: 15_000 });
  128 |   const settled = await page.screenshot({ clip: machinery });
  129 |   await page.screenshot({ clip: machinery, path: path.join(screenshots, "power-transmission-coast-a.png") });
  130 |   await page.waitForTimeout(900);
  131 |   const rest = await page.screenshot({ clip: machinery });
  132 |   await page.screenshot({ clip: machinery, path: path.join(screenshots, "power-transmission-coast-b.png") });
  133 |   expect(await imageDifference(rest, settled)).toBeLessThan(0.002);
  134 |   await page.screenshot({ clip: machinery, path: path.join(screenshots, "power-transmission-stopped.png") });
  135 | });
  136 | 
  137 | test("exploration counts unique inspections and unlocks Assembly after all five and Experiment after assembly", async ({ page }) => {
  138 |   await openLab(page);
  139 |   const experiment = page.getByRole("tab", { name: /Eksperimen/ });
  140 |   const reflection = page.getByRole("tab", { name: /Refleksi/ });
  141 |   const start = page.getByRole("button", { name: "Nyalakan mesin", exact: true });
  142 |   const componentList = page.getByLabel("Pilih komponen mesin", { exact: true });
  143 | 
  144 |   await expect(page.getByRole("tab", { name: /Eksplorasi/ })).toHaveAttribute("aria-selected", "true");
  145 |   await expect(page.getByText("0/5 komponen dijelajahi", { exact: true })).toBeVisible();
  146 |   await expect(experiment).toBeDisabled();
  147 |   await expect(reflection).toBeDisabled();
  148 |   await expect(start).toBeHidden();
  149 | 
  150 |   const boiler = componentList.getByRole("button", { name: /Ketel uap/ });
  151 |   await boiler.click();
  152 |   await expect(page.getByRole("heading", { name: "Ketel uap", exact: true })).toBeVisible();
  153 |   await expect(page.locator(".revo-component-role")).toContainText("Mengubah panas pembakaran");
  154 |   await expect(page.getByText("1/5 komponen dijelajahi", { exact: true })).toBeVisible();
  155 |   await boiler.click();
  156 |   await expect(page.getByText("1/5 komponen dijelajahi", { exact: true })).toBeVisible();
  157 |   await expect(experiment).toBeDisabled();
  158 | 
  159 |   for (const name of ["Roda gila", "Piston", "Pipa uap", "Mesin tekstil"]) {
  160 |     await componentList.getByRole("button", { name: new RegExp(name) }).click();
  161 |   }
  162 |   await expect(page.getByText("Eksplorasi selesai · 5/5 komponen", { exact: true })).toBeVisible();
  163 |   await expect(page.getByRole("region", { name: "Eksplorasi selesai · 5/5 komponen" })).toBeVisible();
  164 |   await expect(page.getByRole("tab", { name: /Perakitan/ })).toBeEnabled();
  165 |   await expect(experiment).toBeDisabled();
  166 |   await expect(reflection).toBeDisabled();
  167 |   await expect(start).toBeHidden();
  168 |   await finishAssembly(page);
  169 |   await expect(experiment).toHaveAttribute("aria-selected", "true");
  170 |   await expect(start).toBeEnabled();
  171 |   await expect(reflection).toBeDisabled();
  172 | });
  173 | 
  174 | test("manual pause, guidance and stage changes freeze the machine until Experiment resumes", async ({ page }) => {
  175 |   await openLab(page);
  176 |   await inspectFiveComponents(page);
  177 |   await finishAssembly(page);
  178 |   await page.getByRole("button", { name: "Nyalakan mesin", exact: true }).click();
> 179 |   await expect.poll(async () => Number(await page.getByTestId("production").textContent()), { timeout: 30_000 }).toBeGreaterThan(1);
      |                                                                                                                  ^ Error: expect(received).toBeGreaterThan(expected)
  180 | 
  181 |   await page.getByRole("button", { name: "Jeda simulasi", exact: true }).click();
  182 |   await expect(page.getByRole("button", { name: "Lanjutkan simulasi", exact: true })).toBeVisible();
  183 |   const manuallyPaused = await machineSnapshot(page);
  184 |   await page.waitForTimeout(1500);
  185 |   expect(await machineSnapshot(page)).toEqual(manuallyPaused);
  186 |   await page.getByRole("button", { name: "Lanjutkan simulasi", exact: true }).click();
  187 |   await expect.poll(async () => (await machineSnapshot(page)).production).not.toBe(manuallyPaused.production);
  188 | 
  189 |   await page.getByRole("button", { name: "Panduan belajar" }).click();
  190 |   const guide = page.getByRole("dialog", { name: "Panduan belajar" });
  191 |   await expect(guide).toBeVisible();
  192 |   const guidePaused = await machineSnapshot(page);
  193 |   await page.waitForTimeout(1500);
  194 |   expect(await machineSnapshot(page)).toEqual(guidePaused);
  195 |   await guide.getByRole("button", { name: "Tutup dialog" }).click();
  196 |   await expect.poll(async () => (await machineSnapshot(page)).production).not.toBe(guidePaused.production);
  197 | 
  198 |   await page.getByRole("tab", { name: /Eksplorasi/ }).click();
  199 |   const stagePaused = await machineSnapshot(page);
  200 |   await page.waitForTimeout(1500);
  201 |   expect(await machineSnapshot(page)).toEqual(stagePaused);
  202 |   await page.getByRole("tab", { name: /Eksperimen/ }).click();
  203 |   await expect.poll(async () => (await machineSnapshot(page)).production).not.toBe(stagePaused.production);
  204 |   await expect(page.getByRole("button", { name: "Hentikan mesin", exact: true })).toBeVisible();
  205 | });
  206 | 
  207 | test("desktop: explore five components, control the camera, observe a real safe experiment, and score the quiz", async ({ page }) => {
  208 |   await openLab(page);
  209 |   await mkdir(screenshots, { recursive: true });
  210 |   await page.screenshot({ path: path.join(screenshots, "desktop-initial.png"), fullPage: true });
  211 |   await expect(page.getByRole("tab", { name: /Refleksi/ })).toBeDisabled();
  212 | 
  213 |   await test.step("all five 3D hotspots open their learning content", async () => {
  214 |     const components = [
  215 |       ["Ketel uap", "Ketel uap"],
  216 |       ["Roda gila", "Roda gila"],
  217 |       ["Piston", "Piston & batang penghubung"],
  218 |       ["Pipa uap", "Pipa & katup uap"],
  219 |       ["Mesin tekstil", "Mesin tekstil"],
  220 |     ];
  221 |     for (const [hotspot, heading] of components) {
  222 |       await page.getByRole("button", { name: `Jelajahi ${hotspot}`, exact: true }).click();
  223 |       await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
  224 |       await expect(page.locator(".revo-component-role")).toContainText("PERAN DALAM MESIN");
  225 |     }
  226 |     await expect(page.getByText("Eksplorasi selesai · 5/5 komponen", { exact: true })).toBeVisible();
  227 |     await finishAssembly(page);
  228 |     await expect(page.getByRole("tab", { name: /Eksperimen/ })).toHaveAttribute("aria-selected", "true");
  229 |   });
  230 | 
  231 |   await test.step("zoom and pointer orbit visibly change the rendered diorama", async () => {
  232 |     await page.getByRole("button", { name: "Reset kamera", exact: true }).click();
  233 |     const canvas = page.locator(".revo-scene canvas");
  234 |     const initial = await canvas.screenshot();
  235 |     await page.getByRole("button", { name: "Perbesar tampilan", exact: true }).click();
  236 |     await expect.poll(async () => (await canvas.screenshot()).equals(initial), { message: "Zoom must change canvas pixels" }).toBe(false);
  237 |     const zoomed = await canvas.screenshot();
  238 |     const box = await canvas.boundingBox();
  239 |     if (!box) throw new Error("3D canvas has no bounding box");
  240 |     await page.mouse.move(box.x + box.width * 0.62, box.y + box.height * 0.72);
  241 |     await page.mouse.down();
  242 |     await page.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.78, { steps: 18 });
  243 |     await page.mouse.up();
  244 |     await expect.poll(async () => (await canvas.screenshot()).equals(zoomed), { message: "Orbit must change canvas pixels" }).toBe(false);
  245 |     await page.getByRole("button", { name: "Reset kamera", exact: true }).click();
  246 |   });
  247 | 
  248 |   await test.step("audio can be enabled and muted by the learner", async () => {
  249 |     await page.getByRole("button", { name: "Aktifkan suara", exact: true }).click();
  250 |     await expect(page.getByRole("button", { name: "Matikan suara", exact: true })).toHaveAttribute("aria-pressed", "true");
  251 |     await page.getByRole("button", { name: "Matikan suara", exact: true }).click();
  252 |     await expect(page.getByRole("button", { name: "Aktifkan suara", exact: true })).toHaveAttribute("aria-pressed", "false");
  253 |   });
  254 | 
  255 |   await test.step("a real running engine changes geometry and unlocks Reflection with observations", async () => {
  256 |     // Reenter through the full journey so browser Back during reflection has
  257 |     // a real briefing destination; all five explored components must survive.
  258 |     await page.getByRole("link", { name: "Kembali ke Menu", exact: true }).click();
  259 |     await openEraSelection(page);
  260 |     await page.getByRole("link", { name: "Jelajahi Industri 1.0" }).click();
  261 |     await page.getByRole("link", { name: "Mulai Eksplorasi", exact: true }).click();
  262 |     await expect(page.getByRole("tab", { name: /Eksplorasi/ })).toBeEnabled();
  263 |     await expect(page.getByRole("tab", { name: /Eksperimen/ })).toHaveAttribute("aria-selected", "true");
  264 |     await page.getByRole("button", { name: "Nyalakan mesin", exact: true }).click();
  265 |     await expect(page.getByRole("button", { name: "Hentikan mesin", exact: true })).toBeVisible();
  266 |     await expect.poll(async () => Number(await page.getByRole("meter", { name: "Kecepatan", exact: true }).getAttribute("aria-valuenow"))).toBeGreaterThan(5);
  267 |     const canvas = page.locator(".revo-scene canvas");
  268 |     await canvas.scrollIntoViewIfNeeded();
  269 |     const box = await canvas.boundingBox();
  270 |     if (!box) throw new Error("3D canvas disappeared after starting");
  271 |     // The lower central crop contains the flywheel/piston and excludes both
  272 |     // steam emitters and all live DOM metrics. No clock or state is mocked.
  273 |     const clip = { x: box.x + box.width * 0.2, y: box.y + box.height * 0.49, width: box.width * 0.55, height: box.height * 0.4 };
  274 |     const motionA = await page.screenshot({ clip, path: path.join(screenshots, "mechanism-frame-a.png") });
  275 |     await expect.poll(async () => (await page.screenshot({ clip })).equals(motionA), { message: "The running mechanical assembly must visibly move" }).toBe(false);
  276 |     await page.screenshot({ clip, path: path.join(screenshots, "mechanism-frame-b.png") });
  277 |     await expect(page.getByRole("button", { name: "Lanjut ke Refleksi", exact: true })).toBeDisabled();
  278 |     await page.getByRole("button", { name: "Informasi Transmisi Tenaga", exact: true }).click();
  279 |     await page.getByRole("button", { name: "Kembali ke mesin", exact: true }).click();
```