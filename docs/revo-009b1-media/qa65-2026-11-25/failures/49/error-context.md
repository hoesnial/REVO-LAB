# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: revo-polish.e2e.spec.ts >> screen transitions move keyboard focus and reduced motion removes entrance animations
- Location: tests\revo-polish.e2e.spec.ts:217:1

# Error details

```
Error: expect(locator).toBeFocused() failed

Locator: getByRole('heading', { name: 'JELAJAHI EMPAT REVOLUSI INDUSTRI' })
Expected: focused
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeFocused" getByRole('heading', { name: 'JELAJAHI EMPAT REVOLUSI INDUSTRI' }) with timeout 10000ms
  - waiting for getByRole('heading', { name: 'JELAJAHI EMPAT REVOLUSI INDUSTRI' })

```

```yaml
- main "Menu utama REVO":
  - heading "REVO — Jelajah Revolusi Industri" [level=1]: Jelajah Revolusi Industri
  - paragraph: Pelajari perubahan teknologi melalui simulasi interaktif.
  - strong: REVO
  - navigation "Navigasi menu":
    - button "Progres Saya"
    - button "Cara Bermain"
    - button "Pengaturan"
  - region "Empat era revolusi industri":
    - article "Industri 1.0":
      - text: Tersedia
      - 'img "Diorama pabrik Revolusi Industri pertama: ketel uap, roda gila, dan mesin tenun."'
      - heading "Industri 1.0" [level=2]
      - paragraph: Mesin Uap & Mekanisasi
      - link "Jelajahi Industri 1.0":
        - /url: /revo-lab/industry-1/briefing
        - text: Jelajahi
    - article "Industri 2.0":
      - text: Tersedia
      - 'img "Diorama pabrik Revolusi Industri kedua: motor listrik, transmisi, dan konveyor."'
      - heading "Industri 2.0" [level=2]
      - paragraph: Listrik & Produksi Massal
      - link "Jelajahi Industri 2.0":
        - /url: /revo-lab/industry-2/briefing
        - text: Jelajahi
    - article "Industri 3.0":
      - text: Belum tersedia
      - img "Pratinjau konsep lengan robot, pengendali elektronik, dan konveyor otomatis."
      - heading "Industri 3.0" [level=2]
      - paragraph: Otomasi
      - paragraph: Pratinjau konsep
    - article "Industri 4.0":
      - text: Belum tersedia
      - img "Pratinjau konsep pabrik cerdas, sensor terhubung, dan grafik data industri."
      - heading "Industri 4.0" [level=2]
      - paragraph: Sistem Cerdas
      - paragraph: Pratinjau konsep
  - button "Tentang REVO"
- alert
```

# Test source

```ts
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
  168 |     await page.getByLabel("Sambungan tujuan", { exact: true }).selectOption("piston");
  169 |     await page.getByRole("button", { name: "Pasang komponen", exact: true }).click();
  170 |     await expect(page.locator(".revo-live-feedback")).toContainText("Belum cocok");
  171 |     await page.screenshot({ path: path.join(screenshots, "assembly-feedback-wrong-target.png") });
  172 |     await page.getByLabel("Sambungan tujuan", { exact: true }).selectOption("textile");
  173 |     await page.getByRole("button", { name: "Pasang komponen", exact: true }).click();
  174 |     await expect(page.getByText("4/5 terpasang", { exact: true })).toBeVisible();
  175 |     await placeAssemblyPart(page, "piston", "Mekanisme piston");
  176 |     await expect(page.getByText("5/5 terpasang", { exact: true })).toBeVisible();
  177 |     await page.getByRole("button", { name: "Batang penghubung meneruskan gerakan piston ke engkol yang mengubahnya menjadi gerak putar, sedangkan roda gila membantu menjaga kestabilan putaran.", exact: true }).click();
  178 |     await page.getByRole("button", { name: "Mesin dapat digerakkan tanpa bergantung sepenuhnya pada tenaga aliran sungai.", exact: true }).click();
  179 |     await expect(page.getByRole("heading", { name: "PERAKITAN SELESAI", exact: true })).toBeVisible();
  180 |     await page.waitForTimeout(340);
  181 |     await page.screenshot({ path: path.join(screenshots, "assembly-feedback-correct-snap.png") });
  182 |     await page.getByRole("button", { name: "UJI MESIN", exact: true }).click();
  183 |     await page.getByRole("button", { name: "Nyalakan mesin", exact: true }).click();
  184 |     await expect.poll(async () => Number(await page.getByTestId("production").textContent())).toBeGreaterThan(0);
  185 |     await page.waitForTimeout(700);
  186 |     await page.screenshot({ path: path.join(screenshots, "gameplay-hud-desktop.png") });
  187 |     await page.setViewportSize({ width: 390, height: 844 });
  188 |     await expectNoDocumentScroll(page);
  189 |     await page.screenshot({ path: path.join(screenshots, "gameplay-hud-mobile.png") });
  190 |     await page.setViewportSize({ width: 1440, height: 900 });
  191 | 
  192 |     // Stop the live observation writer before replacing storage with a QA
  193 |     // fixture. A running engine legitimately persists new samples every tick.
  194 |     await page.getByRole("link", { name: "Kembali ke Menu", exact: true }).click();
  195 |     await expect(page).toHaveURL(/\/revo-lab$/);
  196 |     await page.evaluate(({ key, data }) => localStorage.setItem(key, JSON.stringify(data)), {
  197 |       key: storageKey,
  198 |       data: progress({ experimentComplete: true, answers: [1, 0, 2], soundEnabled: true }),
  199 |     });
  200 |     await page.reload();
  201 |     await page.getByRole("link", { name: "Lihat Hasil", exact: true }).click();
  202 |     await expect(page.getByRole("heading", { name: "PEMBELAJARAN SELESAI", exact: true })).toBeVisible();
  203 |     await expect(page.getByText("3/3", { exact: true })).toBeVisible();
  204 |     await expect(page.getByRole("heading", { name: "PEMBELAJARAN SELESAI", exact: true })).toBeFocused();
  205 |     await page.waitForTimeout(350);
  206 |     await page.screenshot({ path: path.join(screenshots, "level-completed-desktop.png") });
  207 |     await page.setViewportSize({ width: 390, height: 844 });
  208 |     await expectNoDocumentScroll(page);
  209 |     await page.screenshot({ path: path.join(screenshots, "level-completed-mobile.png") });
  210 |     expect(errors).toEqual([]);
  211 |   } finally {
  212 |     await context.close();
  213 |     if (video) await video.saveAs(outputVideo);
  214 |   }
  215 | });
  216 | 
  217 | test("screen transitions move keyboard focus and reduced motion removes entrance animations", async ({ page }) => {
  218 |   await page.emulateMedia({ reducedMotion: "reduce" });
  219 |   await page.goto("/revo-lab");
  220 |   const menuTitle = page.getByRole("heading", { name: "REVO — Jelajah Revolusi Industri" });
  221 |   await expect(menuTitle).toBeFocused();
  222 |   expect(await page.locator(".revo-menu-era-intro").evaluate(element => getComputedStyle(element).animationName)).toBe("none");
  223 |   await openEraSelection(page);
> 224 |   await expect(page.getByRole("heading", { name: "JELAJAHI EMPAT REVOLUSI INDUSTRI" })).toBeFocused();
      |                                                                                         ^ Error: expect(locator).toBeFocused() failed
  225 |   expect(await page.locator(".revo-era-intro").evaluate(element => getComputedStyle(element).animationName)).toBe("none");
  226 |   await page.getByRole("link", { name: "Jelajahi Era", exact: true }).click();
  227 |   await expect(page.getByRole("heading", { name: "Era Mesin Uap", exact: true })).toBeFocused();
  228 |   await page.getByRole("link", { name: "Mulai Eksplorasi", exact: true }).click();
  229 |   await page.waitForURL(/\/revo-lab\/industry-1$/);
  230 |   await expect(page.locator(".revo-hud-title h1")).toBeFocused();
  231 |   expect(await page.locator(".revo-hud-workspace").evaluate(element => getComputedStyle(element).animationName)).toBe("none");
  232 |   await expectNoDocumentScroll(page);
  233 | });
  234 | 
```