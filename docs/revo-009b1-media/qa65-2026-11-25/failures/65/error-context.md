# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: revo.e2e.spec.ts >> fullscreen HUD keeps the scene and learning controls reachable at four viewport sizes
- Location: tests\revo.e2e.spec.ts:413:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('region', { name: 'Laboratorium interaktif' }).locator('.revo-workspace-actions').getByRole('button', { name: 'Ulangi seluruh level', exact: true })
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('region', { name: 'Laboratorium interaktif' }).locator('.revo-workspace-actions').getByRole('button', { name: 'Ulangi seluruh level', exact: true }) with timeout 10000ms
  - waiting for getByRole('region', { name: 'Laboratorium interaktif' }).locator('.revo-workspace-actions').getByRole('button', { name: 'Ulangi seluruh level', exact: true })

```

```yaml
- main:
  - link "Langsung ke kendali mesin":
    - /url: "#revo-controls"
  - link "REVO — Menu utama":
    - /url: /revo-lab
    - img
    - strong:
      - text: REVO
      - superscript: ®
  - text: 01 / INDUSTRI 1.0
  - heading "THE AGE OF STEAM." [level=1]
  - navigation "Navigasi layar REVO":
    - link "Kembali ke Menu":
      - /url: /revo-lab
      - text: Menu Utama
    - button "Tujuan Pembelajaran"
    - button "Panduan belajar"
    - button "Ulangi seluruh level": Reset
  - region "Laboratorium interaktif":
    - tablist "Tahap belajar":
      - tab "Eksplorasi"
      - tab "Perakitan"
      - tab "Eksperimen" [selected]
      - tab "Refleksi" [disabled]
    - status: TERSIMPAN DI PERANGKAT
    - text: ERA 01 / 1760–1840
    - button "Aktifkan suara":
      - img
    - button "Jeda simulasi":
      - img
    - button "Reset mesin":
      - img
      - text: Reset mesin
    - tabpanel "Eksperimen":
      - text: ENERGI MENJADI GERAK
      - heading "Bengkel yang mengubah dunia" [level=2]
      - text: INGGRIS, MODEL ±1800
      - group "Penanda eksplorasi mesin":
        - button "Jelajahi Ketel uap": "01"
        - button "Jelajahi Roda gila": "02"
        - button "Jelajahi Piston": "03"
        - button "Jelajahi Pipa uap": "04"
        - button "Jelajahi Mesin tekstil": "05"
        - button "Informasi Transmisi Tenaga": T
      - group "Sumber daya pabrik":
        - button "Pilih batu bara": B
        - button "Pilih pompa air": A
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
      - button "Ketel uap":
        - img
        - text: Ketel uap
        - img
      - button "Roda gila":
        - img
        - text: Roda gila
        - img
      - button "Piston":
        - img
        - text: Piston
        - img
      - button "Pipa uap":
        - img
        - text: Pipa uap
        - img
      - button "Mesin tekstil":
        - img
        - text: Mesin tekstil
        - img
      - complementary "Kontrol mesin uap":
        - text: DI TANGANMU
        - heading "Kendali mesin" [level=2]
        - img
        - text: Mesin siap MESIN 01 TEKANAN UAP
        - strong: 10/100
        - text: Dalam batas aman 0 Batas aman ≤ 75 100 Bahan bakar
        - strong: 35%
        - meter "Bahan bakar"
        - button "Tambah bahan bakar"
        - button "Kurangi bahan bakar"
        - text: Persediaan air
        - strong: 65%
        - meter "Persediaan air"
        - button "Tambah air"
        - paragraph: Ketel siap. Nyalakan mesin, lalu amati hubungan panas, tekanan, dan produksi.
        - img
        - text: Panas
        - strong: 20%
        - meter "Panas"
        - img
        - text: Kecepatan
        - strong: 0%
        - meter "Kecepatan"
        - button "Nyalakan mesin":
          - img
          - text: Nyalakan mesin
        - button "Lepaskan tekanan":
          - img
          - text: Lepaskan tekanan
        - paragraph:
          - img
          - text: Model edukasi sederhana. Skala 0–100, bukan ukuran termodinamika nyata.
      - group:
        - img
        - text: Konteks sejarah
        - img
      - region "Progres Pembelajaran":
        - heading "Progres Pembelajaran" [level=2]
        - paragraph: 5/5 komponen dijelajahi · Perakitan lengkap
        - text: Produksi kain — hasil pengamatan
        - strong: 0 unit
        - group: Panduan Eksperimen
        - button "Pelajari transmisi tenaga (T)"
        - button "Ulangi eksperimen"
        - button "Lanjut ke Refleksi" [disabled]:
          - text: Lanjut ke Refleksi
          - img
    - img
    - text: CATATAN PENJELAJAH
    - paragraph: Nyalakan mesin, lalu amati tekanan, gerak, dan produksi kain.
    - status: Ketel siap. Nyalakan mesin, lalu amati hubungan panas, tekanan, dan produksi.
    - button "Buka bantuan":
      - img
- alert
```

# Test source

```ts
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
  437 |           viewportHeight: window.innerHeight,
  438 |           documentWidth: scroller?.scrollWidth ?? 0,
  439 |           documentHeight: scroller?.scrollHeight ?? 0,
  440 |           documentScrollY: window.scrollY,
  441 |           app: app && { top: app.top, bottom: app.bottom },
  442 |           scene: scene && { width: scene.width, height: scene.height },
  443 |         };
  444 |       });
  445 |       expect(geometry.documentWidth, `${viewport.name}: document must not scroll horizontally`).toBeLessThanOrEqual(geometry.viewportWidth + 1);
  446 |       expect(geometry.documentHeight, `${viewport.name}: HUD must fit the viewport without page scrolling`).toBeLessThanOrEqual(geometry.viewportHeight + 1);
  447 |       expect(geometry.app?.top, `${viewport.name}: HUD starts at the viewport top`).toBeGreaterThanOrEqual(-1);
  448 |       expect(geometry.app?.bottom, `${viewport.name}: HUD fills the viewport`).toBeGreaterThanOrEqual(geometry.viewportHeight - 2);
  449 |       expect(geometry.app?.bottom, `${viewport.name}: HUD remains inside the viewport`).toBeLessThanOrEqual(geometry.viewportHeight + 2);
  450 |       expect(geometry.scene?.width, `${viewport.name}: 3D scene has useful width`).toBeGreaterThan(180);
  451 |       expect(geometry.scene?.height, `${viewport.name}: 3D scene has useful height`).toBeGreaterThan(110);
  452 | 
  453 |       const tools = lab.locator(".revo-workspace-actions");
  454 |       await expect(tools).toContainText("ERA 01");
  455 |       await expect(tools.getByRole("button", { name: "Aktifkan suara", exact: true })).toBeVisible();
  456 |       await expect(tools.getByRole("button", { name: "Reset mesin", exact: true })).toBeVisible();
> 457 |       await expect(tools.getByRole("button", { name: "Ulangi seluruh level", exact: true })).toBeVisible();
      |                                                                                              ^ Error: expect(locator).toBeVisible() failed
  458 |       await expect(tools.getByRole("button", { name: "Jeda simulasi", exact: true })).toBeVisible();
  459 |       await page.getByRole("button", { name: "Nyalakan mesin", exact: true }).click();
  460 |       await expect(page.getByRole("button", { name: "Hentikan mesin", exact: true })).toBeVisible();
  461 |       await page.getByRole("button", { name: "Hentikan mesin", exact: true }).click();
  462 |       await expect(page.getByRole("button", { name: "Nyalakan mesin", exact: true })).toBeVisible();
  463 |       expect(await page.evaluate(() => window.scrollY), `${viewport.name}: using controls must not scroll the document`).toBe(0);
  464 |     });
  465 |   }
  466 | 
  467 |   await page.setViewportSize({ width: 390, height: 844 });
  468 |   await lab.locator(".revo-workspace-actions").getByRole("button", { name: "Aktifkan suara", exact: true }).click();
  469 |   await expect(lab.getByRole("button", { name: "Matikan suara", exact: true })).toHaveAttribute("aria-pressed", "true");
  470 |   await lab.getByRole("button", { name: "Ulangi seluruh level", exact: true }).click();
  471 |   const reset = page.getByRole("dialog", { name: "Ulangi seluruh Industry 1.0", exact: true });
  472 |   await expect(reset).toBeVisible();
  473 |   await reset.getByRole("button", { name: "Pertahankan progres", exact: true }).click();
  474 | 
  475 |   await page.getByRole("tab", { name: /Eksplorasi/ }).click();
  476 |   await page.getByRole("tab", { name: /Eksplorasi/ }).focus();
  477 |   await page.keyboard.press("ArrowRight");
  478 |   await expect(page.getByRole("tab", { name: /Perakitan/ })).toHaveAttribute("aria-selected", "true");
  479 |   await page.keyboard.press("ArrowRight");
  480 |   await expect(page.getByRole("tab", { name: /Eksperimen/ })).toHaveAttribute("aria-selected", "true");
  481 |   await page.getByLabel("Pilih komponen mesin", { exact: true }).getByRole("button", { name: /Ketel uap/ }).click();
  482 |   await expect(page.getByRole("heading", { name: "Ketel uap", exact: true })).toBeVisible();
  483 | 
  484 |   const history = page.locator("details").filter({ hasText: "Konteks sejarah" });
  485 |   await history.locator("summary").click();
  486 |   await expect(history).toHaveAttribute("open", "");
  487 |   await expect(history.getByText("Dari sungai ke pabrik", { exact: true })).toBeVisible();
  488 |   expect(await page.evaluate(() => window.scrollY), "Exploration and history must remain inside the HUD").toBe(0);
  489 | });
  490 | 
```