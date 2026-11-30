# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: revo.e2e.spec.ts >> desktop: explore five components, control the camera, observe a real safe experiment, and score the quiz
- Location: tests\revo.e2e.spec.ts:207:1

# Error details

```
Test timeout of 180000ms exceeded.
```

```
Error: locator.click: Test timeout of 180000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Informasi Transmisi Tenaga', exact: true })
    - locator resolved to <button type="button" title="Transmisi Tenaga" aria-label="Informasi Transmisi Tenaga" class="revo-scene-hotspot revo-transmission-hotspot">T</button>
  - attempting click action
    - waiting for element to be visible, enabled and stable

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
                  - strong [ref=e189]: 28/100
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
                      - strong [ref=e218]: 64%
                    - meter "Persediaan air" [ref=e219]
                  - button "Tambah air" [ref=e222] [cursor=pointer]
              - paragraph [ref=e226]: Bagus! Mesin dinyalakan. Panas membentuk uap; tekanan akan menggerakkan roda dan meningkatkan produksi.
              - generic [ref=e227]:
                - generic [ref=e228]:
                  - generic [ref=e229]:
                    - generic [ref=e230]: Panas
                    - strong [ref=e233]: 44%
                  - meter "Panas" [ref=e234]
                - generic [ref=e236]:
                  - generic [ref=e237]:
                    - generic [ref=e238]: Kecepatan
                    - strong [ref=e242]: 30%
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
                - strong [ref=e269]: 3 unit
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
  - alert [ref=e290]: THE AGE OF STEAM.
```

# Test source

```ts
  178 |   await page.getByRole("button", { name: "Nyalakan mesin", exact: true }).click();
  179 |   await expect.poll(async () => Number(await page.getByTestId("production").textContent()), { timeout: 30_000 }).toBeGreaterThan(1);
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
> 278 |     await page.getByRole("button", { name: "Informasi Transmisi Tenaga", exact: true }).click();
      |                                                                                         ^ Error: locator.click: Test timeout of 180000ms exceeded.
  279 |     await page.getByRole("button", { name: "Kembali ke mesin", exact: true }).click();
  280 |     await expect(page.getByRole("button", { name: "Lanjut ke Refleksi", exact: true })).toBeEnabled();
  281 |     expect(Number(await page.getByTestId("production").textContent())).toBeLessThan(100);
  282 |     await expect(page.getByText("Batas aman terlewati — ulangi eksperimen")).toHaveCount(0);
  283 |     expect(await pressure(page)).toBeLessThanOrEqual(75);
  284 |     await page.screenshot({ path: path.join(screenshots, "observations-complete.png") });
  285 |   });
  286 | 
  287 |   await test.step("submit all three conceptual answers and display the score", async () => {
  288 |     await page.getByRole("button", { name: "Lanjut ke Refleksi", exact: true }).click();
  289 |     const dialog = page.getByRole("dialog", { name: "Refleksi dan evaluasi", exact: true });
  290 |     const answers = [
  291 |       "Pabrik lebih sedikit bergantung pada arus sungai sebagai sumber tenaga.",
  292 |       "Energi kimia bahan bakar → panas → energi pada uap → gerak mekanis.",
  293 |       "Produksi meningkat, tetapi ritme kerja, risiko bagi buruh, dan lingkungan juga berubah.",
  294 |     ];
  295 |     for (let i = 0; i < answers.length; i += 1) {
  296 |       await expect(dialog.getByText(`Pertanyaan ${i + 1} dari 3`, { exact: true })).toBeVisible();
  297 |       await expect(dialog.getByRole("button", { name: "Periksa jawaban", exact: true })).toBeDisabled();
  298 |       await dialog.getByRole("radio", { name: answers[i], exact: true }).check();
  299 |       await dialog.getByRole("button", { name: "Periksa jawaban", exact: true }).click();
  300 |       await expect(dialog.getByText("Tepat!", { exact: true })).toBeVisible();
  301 |       await expect(dialog.locator(".revo-quiz-feedback p")).not.toBeEmpty();
  302 |       if (i === 0) {
  303 |         // Returning through menu/era/briefing must keep the open quiz's own
  304 |         // step, selected answer, feedback and score, not just the lab reducer.
  305 |         await page.goBack();
  306 |         await expect(page).toHaveURL(/\/revo-lab\/industry-1\/briefing$/);
  307 |         await expect(dialog).toHaveCount(0);
  308 |         await page.getByRole("link", { name: "Kembali ke Menu Utama", exact: true }).click();
  309 |         await openEraSelection(page);
  310 |         await page.getByRole("link", { name: "Jelajahi Industri 1.0" }).click();
  311 |         await page.getByRole("link", { name: "Mulai Eksplorasi", exact: true }).click();
  312 |         await expect(dialog).toBeVisible();
  313 |         await expect(dialog.getByText("Pertanyaan 1 dari 3", { exact: true })).toBeVisible();
  314 |         // After submission, the correct-answer icon joins the accessible name.
  315 |         await expect(dialog.getByRole("radio", { name: answers[0] })).toBeChecked();
  316 |         await expect(dialog.getByText("Tepat!", { exact: true })).toBeVisible();
  317 |         expect(Number(await page.getByTestId("production").textContent())).toBeLessThan(100);
  318 |       }
  319 |       await dialog.getByRole("button", { name: i === 2 ? "Lihat hasil" : "Pertanyaan berikutnya", exact: true }).click();
  320 |     }
  321 |     await expect(dialog.locator(".revo-quiz-score")).toHaveText("3 / 3");
  322 |     await page.screenshot({ path: path.join(screenshots, "quiz-complete.png") });
  323 |     await dialog.getByRole("button", { name: "Kembali ke laboratorium", exact: true }).click();
  324 |     await resetLab(page);
  325 |     await expect(page.getByText("0/5 komponen dijelajahi", { exact: true })).toBeVisible();
  326 |   });
  327 | });
  328 | 
  329 | test("resource controls, depleted fuel, and excessive pressure produce honest safety feedback", async ({ page }) => {
  330 |   await openLab(page);
  331 |   await inspectFiveComponents(page);
  332 |   await finishAssembly(page);
  333 |   const fuel = page.getByRole("meter", { name: "Bahan bakar", exact: true });
  334 |   const water = page.getByRole("meter", { name: "Persediaan air", exact: true });
  335 |   await page.getByRole("button", { name: "Tambah bahan bakar", exact: true }).click();
  336 |   await expect(fuel).toHaveAttribute("aria-valuenow", "50");
  337 |   await page.getByRole("button", { name: "Kurangi bahan bakar", exact: true }).click();
  338 |   await expect(fuel).toHaveAttribute("aria-valuenow", "40");
  339 |   await page.getByRole("button", { name: "Tambah air", exact: true }).click();
  340 |   await expect(water).toHaveAttribute("aria-valuenow", "80");
  341 |   for (let i = 0; i < 4; i += 1) await page.getByRole("button", { name: "Kurangi bahan bakar", exact: true }).click();
  342 |   await expect(fuel).toHaveAttribute("aria-valuenow", "0");
  343 |   await page.getByRole("button", { name: "Nyalakan mesin", exact: true }).click();
  344 |   await expect(page.locator(".revo-live-feedback")).toContainText("Bahan bakar tidak cukup");
  345 |   await expect(page.getByRole("button", { name: "Nyalakan mesin", exact: true })).toBeVisible();
  346 |   await expect(page.getByTestId("production")).toHaveText("0");
  347 | 
  348 |   for (let i = 0; i < 7; i += 1) await page.getByRole("button", { name: "Tambah bahan bakar", exact: true }).click();
  349 |   await expect(fuel).toHaveAttribute("aria-valuenow", "100");
  350 |   await page.getByRole("button", { name: "Nyalakan mesin", exact: true }).click();
  351 |   await expect(page.locator(".revo-engine-status")).toContainText("Tekanan tinggi", { timeout: 60_000 });
  352 |   await expect(page.getByText("Batas aman terlewati — ulangi eksperimen")).toBeVisible();
  353 |   await page.getByRole("button", { name: "Tambah air", exact: true }).click();
  354 |   await expect(page.locator(".revo-live-feedback")).toContainText("Pengisian tidak aman");
  355 |   await expect(page.getByRole("progressbar", { name: "Pengisian air", exact: true })).toHaveCount(0);
  356 |   await page.getByRole("button", { name: "Tambah bahan bakar", exact: true }).click();
  357 |   await expect(page.locator(".revo-live-feedback")).toContainText("Pengisian tidak aman");
  358 |   await expect(page.getByRole("progressbar", { name: "Pengisian bahan bakar", exact: true })).toHaveCount(0);
  359 |   await expect(page.locator(".revo-engine-status")).toContainText("Berhenti darurat", { timeout: 45_000 });
  360 |   expect(await pressure(page)).toBeGreaterThanOrEqual(90);
  361 |   await expect(page.locator(".revo-live-feedback")).toContainText("Mesin berhenti darurat");
  362 |   await expect(page.getByRole("tab", { name: /Refleksi/ })).toBeDisabled();
  363 |   await page.getByRole("button", { name: "Nyalakan mesin", exact: true }).click();
  364 |   await expect(page.locator(".revo-live-feedback")).toContainText("Pengaman aktif");
  365 |   const beforeVenting = await pressure(page);
  366 |   await page.getByRole("button", { name: "Lepaskan tekanan", exact: true }).click();
  367 |   expect(await pressure(page)).toBeLessThan(beforeVenting - 15);
  368 |   await expect(page.locator(".revo-live-feedback")).toContainText("Uap dilepaskan");
  369 |   await page.getByRole("button", { name: "Ulangi eksperimen", exact: true }).click();
  370 |   await expect(page.getByTestId("production")).toHaveText("0");
  371 |   await expect(page.getByTestId("pressure")).toHaveText("10/100");
  372 |   await expect(fuel).toHaveAttribute("aria-valuenow", "35");
  373 |   await expect(water).toHaveAttribute("aria-valuenow", "65");
  374 |   await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("revo:industry-1:progress")!).explored.length)).toBe(5);
  375 |   await expect(page.getByRole("tab", { name: /Eksperimen/ })).toHaveAttribute("aria-selected", "true");
  376 |   await expect(page.getByRole("tab", { name: /Refleksi/ })).toBeDisabled();
  377 |   await page.getByRole("button", { name: "Nyalakan mesin", exact: true }).click();
  378 |   await expect.poll(async () => Number(await page.getByTestId("production").textContent()), { timeout: 30_000 }).toBeGreaterThan(0);
```