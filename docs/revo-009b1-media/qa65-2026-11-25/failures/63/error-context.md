# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: revo.e2e.spec.ts >> resource controls, depleted fuel, and excessive pressure produce honest safety feedback
- Location: tests\revo.e2e.spec.ts:329:1

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByRole('meter', { name: 'Bahan bakar', exact: true })
Expected: "50"
Received: "35"
Timeout:  10000ms

Call log:
  - Expect "toHaveAttribute" getByRole('meter', { name: 'Bahan bakar', exact: true }) with timeout 10000ms
  - waiting for getByRole('meter', { name: 'Bahan bakar', exact: true })
    17 × locator resolved to <div role="meter" aria-valuemin="0" aria-valuenow="35" aria-valuemax="100" class="revo-meter-track" aria-label="Bahan bakar">…</div>
       - unexpected value "35"

```

```yaml
- meter "Bahan bakar"
```

# Test source

```ts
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
> 336 |   await expect(fuel).toHaveAttribute("aria-valuenow", "50");
      |                      ^ Error: expect(locator).toHaveAttribute(expected) failed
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
  379 |   await page.getByRole("button", { name: "Hentikan mesin", exact: true }).click();
  380 |   await resetLab(page);
  381 |   await expect(page.getByTestId("pressure")).toHaveText("10/100");
  382 |   await expect(page.getByText("0/5 komponen dijelajahi", { exact: true })).toBeVisible();
  383 | });
  384 | 
  385 | test("mobile: the 390px layout, component inspection, and machine controls remain usable", async ({ page }) => {
  386 |   await page.setViewportSize({ width: 390, height: 844 });
  387 |   await openLab(page);
  388 |   await mkdir(screenshots, { recursive: true });
  389 |   await page.screenshot({ path: path.join(screenshots, "mobile-initial.png"), fullPage: true });
  390 |   const assertNoOverflow = async () => {
  391 |     const dimensions = await page.evaluate(() => ({ width: window.innerWidth, content: document.documentElement.scrollWidth }));
  392 |     expect(dimensions.content).toBeLessThanOrEqual(dimensions.width + 1);
  393 |   };
  394 |   await assertNoOverflow();
  395 |   const keyboardComponents = page.getByLabel("Pilih komponen mesin", { exact: true });
  396 |   await keyboardComponents.getByRole("button", { name: /Ketel uap/ }).click();
  397 |   await expect(page.getByRole("heading", { name: "Ketel uap", exact: true })).toBeVisible();
  398 |   await assertNoOverflow();
  399 |   for (const name of ["Roda gila", "Piston", "Pipa uap", "Mesin tekstil"]) {
  400 |     await keyboardComponents.getByRole("button", { name: new RegExp(name) }).click();
  401 |   }
  402 |   await finishAssembly(page);
  403 |   await page.getByRole("button", { name: "Tambah air", exact: true }).click();
  404 |   await expect(page.getByRole("meter", { name: "Persediaan air", exact: true })).toHaveAttribute("aria-valuenow", "80");
  405 |   await page.getByRole("button", { name: "Nyalakan mesin", exact: true }).click();
  406 |   await expect.poll(async () => Number(await page.getByRole("meter", { name: "Kecepatan", exact: true }).getAttribute("aria-valuenow"))).toBeGreaterThan(5);
  407 |   await page.getByRole("button", { name: "Hentikan mesin", exact: true }).click();
  408 |   await expect(page.getByRole("button", { name: "Nyalakan mesin", exact: true })).toBeVisible();
  409 |   await assertNoOverflow();
  410 |   await page.screenshot({ path: path.join(screenshots, "mobile-controls.png"), fullPage: true });
  411 | });
  412 | 
  413 | test("fullscreen HUD keeps the scene and learning controls reachable at four viewport sizes", async ({ page }) => {
  414 |   await page.goto("/revo-lab/industry-1");
  415 |   const canvas = page.locator(".revo-scene canvas");
  416 |   const lab = page.getByRole("region", { name: "Laboratorium interaktif" });
  417 |   await expect(canvas).toBeVisible();
  418 |   await expect(lab.getByTestId("production")).toBeHidden();
  419 |   await inspectFiveComponents(page);
  420 |   await finishAssembly(page);
  421 |   await expect(lab.getByTestId("production")).toBeVisible();
  422 | 
  423 |   for (const viewport of [
  424 |     { name: "desktop", width: 1440, height: 900 },
  425 |     { name: "tablet", width: 768, height: 1024 },
  426 |     { name: "mobile", width: 390, height: 844 },
  427 |     { name: "short landscape", width: 844, height: 390 },
  428 |   ]) {
  429 |     await test.step(viewport.name, async () => {
  430 |       await page.setViewportSize({ width: viewport.width, height: viewport.height });
  431 |       const geometry = await page.evaluate(() => {
  432 |         const app = document.querySelector(".revo-app")?.getBoundingClientRect();
  433 |         const scene = document.querySelector(".revo-scene canvas")?.getBoundingClientRect();
  434 |         const scroller = document.scrollingElement;
  435 |         return {
  436 |           viewportWidth: window.innerWidth,
```