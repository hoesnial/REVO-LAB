# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: revo.e2e.spec.ts >> the 3D transmission hotspot explains the real drive path and belts follow the paused engine
- Location: tests\revo.e2e.spec.ts:76:1

# Error details

```
Test timeout of 180000ms exceeded.
```

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByRole('meter', { name: 'Kecepatan', exact: true })
Expected: "0"
Received: "1"
Timeout:  15000ms

Call log:
  - Expect "toHaveAttribute" getByRole('meter', { name: 'Kecepatan', exact: true }) with timeout 15000ms
  - waiting for getByRole('meter', { name: 'Kecepatan', exact: true })
    3 × locator resolved to <div role="meter" aria-valuemin="0" aria-valuenow="11" aria-valuemax="100" aria-label="Kecepatan" class="revo-meter-track">…</div>
      - unexpected value "11"
    2 × locator resolved to <div role="meter" aria-valuemin="0" aria-valuenow="9" aria-valuemax="100" aria-label="Kecepatan" class="revo-meter-track">…</div>
      - unexpected value "9"
    - locator resolved to <div role="meter" aria-valuemin="0" aria-valuenow="8" aria-valuemax="100" aria-label="Kecepatan" class="revo-meter-track">…</div>
    - unexpected value "8"
    - locator resolved to <div role="meter" aria-valuemin="0" aria-valuenow="6" aria-valuemax="100" aria-label="Kecepatan" class="revo-meter-track">…</div>
    - unexpected value "6"
    2 × locator resolved to <div role="meter" aria-valuemin="0" aria-valuenow="5" aria-valuemax="100" aria-label="Kecepatan" class="revo-meter-track">…</div>
      - unexpected value "5"
    - locator resolved to <div role="meter" aria-valuemin="0" aria-valuenow="4" aria-valuemax="100" aria-label="Kecepatan" class="revo-meter-track">…</div>
    - unexpected value "4"
    2 × locator resolved to <div role="meter" aria-valuemin="0" aria-valuenow="3" aria-valuemax="100" aria-label="Kecepatan" class="revo-meter-track">…</div>
      - unexpected value "3"
    3 × locator resolved to <div role="meter" aria-valuemin="0" aria-valuenow="2" aria-valuemax="100" aria-label="Kecepatan" class="revo-meter-track">…</div>
      - unexpected value "2"
    - locator resolved to <div role="meter" aria-valuemin="0" aria-valuenow="1" aria-valuemax="100" aria-label="Kecepatan" class="revo-meter-track">…</div>
    - unexpected value "1"

```

```yaml
- meter "Kecepatan"
```

# Test source

```ts
  27  |   await expect(page.getByText("Tampilan 3D belum tersedia")).not.toBeVisible();
  28  |   await expect(page.getByTestId("production")).toBeHidden();
  29  | }
  30  | 
  31  | async function resetLab(page: Page) {
  32  |   const completedScreen = page.getByRole("heading", { name: "PEMBELAJARAN SELESAI", exact: true });
  33  |   if (await completedScreen.isVisible().catch(() => false)) await page.getByRole("button", { name: "Ulangi Level", exact: true }).click();
  34  |   else await page.getByRole("button", { name: "Ulangi seluruh level", exact: true }).click();
  35  |   const dialog = page.getByRole("dialog", { name: /Ulangi .*Industry 1\.0/ });
  36  |   await expect(dialog).toBeVisible();
  37  |   await dialog.getByRole("button", { name: "Ulangi Level", exact: true }).click();
  38  |   await expect(dialog).toHaveCount(0);
  39  |   await expect(page.getByTestId("production")).toBeHidden();
  40  |   await expect(page.getByText("0/5 komponen dijelajahi", { exact: true })).toBeVisible();
  41  |   await expect(page.getByRole("tab", { name: /Refleksi/ })).toBeDisabled();
  42  | }
  43  | 
  44  | async function pressure(page: Page) {
  45  |   return Number.parseInt(await page.getByTestId("pressure").innerText(), 10);
  46  | }
  47  | 
  48  | async function inspectFiveComponents(page: Page) {
  49  |   const componentList = page.getByLabel("Pilih komponen mesin", { exact: true });
  50  |   for (const name of ["Ketel uap", "Roda gila", "Piston", "Pipa uap", "Mesin tekstil"]) {
  51  |     await componentList.getByRole("button", { name: new RegExp(name) }).click();
  52  |   }
  53  |   await expect(page.getByText("Eksplorasi selesai · 5/5 komponen", { exact: true })).toBeVisible();
  54  | }
  55  | 
  56  | async function machineSnapshot(page: Page) {
  57  |   return page.evaluate(() => ({
  58  |     production: document.querySelector<HTMLElement>('[data-testid="production"]')?.textContent,
  59  |     fuel: document.querySelector<HTMLElement>('[role="meter"][aria-label="Bahan bakar"] i')?.style.width,
  60  |     water: document.querySelector<HTMLElement>('[role="meter"][aria-label="Persediaan air"] i')?.style.width,
  61  |     pressure: document.querySelector<SVGPathElement>(".revo-pressure svg path:nth-of-type(2)")?.getAttribute("stroke-dasharray"),
  62  |   }));
  63  | }
  64  | 
  65  | async function imageDifference(left: Buffer, right: Buffer) {
  66  |   const [first, second] = await Promise.all([
  67  |     sharp(left).removeAlpha().raw().toBuffer({ resolveWithObject: true }),
  68  |     sharp(right).removeAlpha().raw().toBuffer({ resolveWithObject: true }),
  69  |   ]);
  70  |   if (first.info.width !== second.info.width || first.info.height !== second.info.height) return 1;
  71  |   let total = 0;
  72  |   for (let index = 0; index < first.data.length; index += 1) total += Math.abs(first.data[index] - second.data[index]);
  73  |   return total / (first.data.length * 255);
  74  | }
  75  | 
  76  | test("the 3D transmission hotspot explains the real drive path and belts follow the paused engine", async ({ page }) => {
  77  |   await openLab(page);
  78  |   await mkdir(screenshots, { recursive: true });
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
> 127 |   await expect(page.getByRole("meter", { name: "Kecepatan", exact: true })).toHaveAttribute("aria-valuenow", "0", { timeout: 15_000 });
      |                                                                             ^ Error: expect(locator).toHaveAttribute(expected) failed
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
```