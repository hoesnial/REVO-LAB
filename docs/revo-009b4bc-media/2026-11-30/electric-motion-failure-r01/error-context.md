# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: revo-electric-experiment.e2e.spec.ts >> real 3D motion respects Start, interruption, reduced motion, dialog, hidden page and route changes
- Location: tests\revo-electric-experiment.e2e.spec.ts:167:1

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
```

# Page snapshot

```yaml
- generic [ref=f1e1]:
  - main [ref=f1e3]:
    - link "Langsung ke kendali" [ref=f1e4] [cursor=pointer]:
      - /url: "#electric-controls"
    - generic [ref=f1e5]:
      - link "REVO — Menu utama" [ref=f1e6] [cursor=pointer]:
        - /url: /revo-lab
        - strong [ref=f1e23]:
          - text: REVO
          - superscript [ref=f1e24]: ®
      - generic [ref=f1e25]: 02 / EKSPERIMEN
      - navigation "Navigasi layar REVO" [ref=f1e26]:
        - link "Kembali ke Menu" [ref=f1e27] [cursor=pointer]:
          - /url: /revo-lab
          - generic [ref=f1e31]: Menu Utama
        - button "Tujuan Pembelajaran" [ref=f1e32] [cursor=pointer]
        - button "Reset progres 2.0" [ref=f1e36] [cursor=pointer]:
          - generic [ref=f1e40]: Reset
    - navigation "Tahap belajar" [ref=f1e41]:
      - link "Eksplorasi" [ref=f1e42] [cursor=pointer]:
        - /url: /revo-lab/industry-2
      - link "Lanjutkan Perakitan" [ref=f1e47] [cursor=pointer]:
        - /url: /revo-lab/industry-2/assembly
        - generic [ref=f1e51]: Perakitan
      - generic [ref=f1e52]:
        - generic [aria-hidden] [ref=f1e53]: "03"
        - generic [ref=f1e54]: Eksperimen
      - button "Refleksi terkunci" [disabled] [ref=f1e55]:
        - generic [aria-hidden] [ref=f1e56]: "04"
        - generic [ref=f1e57]: Refleksi
    - generic [ref=f1e62]:
      - region "Diorama percobaan listrik" [ref=f1e63]:
        - generic [ref=f1e64]:
          - paragraph [ref=f1e65]: LABORATORIUM INTERAKTIF / 02
          - heading "Uji penggerak konveyor" [level=1] [ref=f1e66]
          - paragraph [ref=f1e67]: Listrik → Motor → Transmisi → Konveyor → Produksi
        - generic [ref=f1e72]:
          - generic "Status mesin" [ref=f1e73]:
            - generic [ref=f1e74]:
              - term [ref=f1e75]: Listrik
              - definition [ref=f1e78]: Tersedia
            - generic [ref=f1e79]:
              - term [ref=f1e80]: Motor
              - definition [ref=f1e92]: Berputar
            - generic [ref=f1e93]:
              - term [ref=f1e94]: Transmisi
              - definition [ref=f1e98]: Tersambung
            - generic [ref=f1e99]:
              - term [ref=f1e100]: Konveyor
              - definition [ref=f1e104]: Bergerak
            - generic [ref=f1e105]:
              - term [ref=f1e106]: Produksi
              - definition [ref=f1e111]: Mengalir
          - generic [ref=f1e112]:
            - button "Pilih sudut pandang" [ref=f1e113] [cursor=pointer]
            - button "Atur ulang kamera" [ref=f1e120] [cursor=pointer]
      - region "Kendali dan catatan eksperimen" [ref=f1e124]:
        - generic [ref=f1e125]:
          - generic [ref=f1e126]:
            - status [ref=f1e127]: 0/4 observasi
            - generic [ref=f1e128]: Gulir panel ↓
          - progressbar "Progres observasi" [ref=f1e129]
        - generic "Panel eksperimen yang dapat digulir" [ref=f1e130]:
          - heading "Kendali mesin" [level=2] [ref=f1e131]
          - group "Kondisi percobaan" [ref=f1e132]:
            - switch "Listrik" [checked] [active] [ref=f1e133] [cursor=pointer]:
              - strong [ref=f1e137]: "ON"
            - switch "Transmisi" [checked] [ref=f1e138] [cursor=pointer]:
              - strong [ref=f1e143]: Sambung
            - switch "Penghalang" [ref=f1e144] [cursor=pointer]:
              - strong [ref=f1e148]: Tidak ada
          - article [ref=f1e149]:
            - paragraph [ref=f1e150]: KONDISI A
            - heading "Operasi normal" [level=3] [ref=f1e151]
            - paragraph [ref=f1e152]:
              - strong [ref=f1e153]: "Ubah:"
              - text: Nyalakan listrik, sambungkan transmisi, dan pastikan konveyor bebas.
            - paragraph [ref=f1e154]:
              - strong [ref=f1e155]: "Amati:"
              - text: Motor berputar, konveyor bergerak, dan aliran produksi berjalan.
            - paragraph [ref=f1e156]:
              - strong [ref=f1e157]: "Mengapa:"
              - text: Motor mengubah energi listrik menjadi putaran. Poros dan sabuk menyalurkan putaran ke rol, sehingga benda kerja bergerak antarestasiun.
          - generic [ref=f1e158]:
            - heading "Catatan pengamatan" [level=3] [ref=f1e159]
            - paragraph [ref=f1e160]: "Coba kondisi A: Operasi normal. Nyalakan listrik, sambungkan transmisi, dan pastikan konveyor bebas."
            - list [ref=f1e161]:
              - listitem [ref=f1e162]:
                - generic [ref=f1e165]: A. Operasi normal
                - strong [ref=f1e166]: Belum
              - listitem [ref=f1e167]:
                - generic [ref=f1e170]: B. Listrik terputus
                - strong [ref=f1e171]: Belum
              - listitem [ref=f1e172]:
                - generic [ref=f1e175]: C. Transmisi terputus
                - strong [ref=f1e176]: Belum
              - listitem [ref=f1e177]:
                - generic [ref=f1e180]: D. Konveyor terhalang
                - strong [ref=f1e181]: Belum
          - paragraph [ref=f1e182]: "Model kualitatif: aliran benda kerja menunjukkan produksi. Tidak ada angka laju historis atau target unit."
        - generic [ref=f1e183]:
          - button "Henti" [ref=f1e184] [cursor=pointer]
          - button "Catat observasi" [ref=f1e188] [cursor=pointer]
          - button "Reset Eksperimen" [ref=f1e189] [cursor=pointer]
        - status [ref=f1e193]
  - alert [ref=f1e194]
```

# Test source

```ts
  95  | });
  96  | 
  97  | test("records four exact causal observations, restores them stopped, and resets without touching other learning", async ({ page }) => {
  98  |   await directReady(page);
  99  |   const originalSteam = await key(page, steamKey);
  100 |   await expect(note(page)).toBeDisabled();
  101 |   await start(page).click();
  102 |   await status(page, normal);
  103 |   await expect(meter(page)).toHaveJSProperty("value", 0);
  104 |   await note(page).click();
  105 |   await expect(page.getByRole("button", { name: "Sudah dicatat" })).toBeDisabled();
  106 |   await control(page, "Listrik").click();
  107 |   await status(page, noPower);
  108 |   await control(page, "Transmisi").click();
  109 |   await expect(page.getByRole("heading", { name: "Lebih dari satu gangguan" })).toBeVisible();
  110 |   await expect(note(page)).toBeDisabled();
  111 |   await expect(meter(page)).toHaveJSProperty("value", 1);
  112 |   await control(page, "Transmisi").click();
  113 |   await note(page).click();
  114 |   await control(page, "Listrik").click();
  115 |   await control(page, "Transmisi").click();
  116 |   await status(page, noDrive);
  117 |   await note(page).click();
  118 |   await expect(meter(page)).toHaveJSProperty("value", 3);
  119 |   await expect(page.getByText(/Eksperimen selesai/)).toHaveCount(0);
  120 |   await control(page, "Transmisi").click();
  121 |   await control(page, "Penghalang").click();
  122 |   await status(page, blocked);
  123 |   await note(page).click();
  124 |   await expect(page.getByText("Eksperimen selesai · 4/4 observasi")).toBeVisible();
  125 |   await expect(page.getByRole("link", { name: "Refleksi", exact: true })).toHaveAttribute("href", era + "/reflection");
  126 |   await expect(page.getByRole("link", { name: "Lanjutkan ke Refleksi" })).toBeVisible();
  127 |   const complete = await save(page);
  128 |   expect(complete).toMatchObject({
  129 |     version: 4, stage: "experiment", reflection: { result: null, active: null },
  130 |     observations: {
  131 |       normal: { inputs: { running: true, power: true }, outcome: { motor: "turning", conveyor: "moving", production: "flowing" } },
  132 |       "no-power": { inputs: { running: true, power: false }, outcome: { motor: "off", conveyor: "stopped", production: "interrupted" } },
  133 |       "no-drive": { inputs: { running: true, transmission: false }, outcome: { motor: "turning", conveyor: "stopped", production: "interrupted" } },
  134 |       blocked: { inputs: { running: true, obstruction: true }, outcome: { motor: "stalled", conveyor: "blocked", production: "interrupted" } },
  135 |     },
  136 |   });
  137 |   expect(complete).not.toHaveProperty("levelComplete");
  138 |   await page.reload();
  139 |   await status(page, standby);
  140 |   await expect(meter(page)).toHaveJSProperty("value", 4);
  141 |   await page.getByRole("link", { name: "Lanjutkan Perakitan" }).click();
  142 |   await expect(page.getByRole("heading", { name: "Perakitan selesai" })).toBeVisible();
  143 |   await page.getByRole("link", { name: "Kembali ke Menu", exact: true }).click();
  144 |   await page.getByRole("link", { name: /Industry 2.0 Tinjau Eksperimen/ }).click();
  145 |   await expect(meter(page)).toHaveJSProperty("value", 4);
  146 |   const reset = page.getByRole("button", { name: "Reset Eksperimen" });
  147 |   await reset.click();
  148 |   const dialog = page.getByRole("dialog", { name: "Reset Eksperimen" });
  149 |   await dialog.getByRole("button", { name: "Batal" }).click();
  150 |   await expect(reset).toBeFocused();
  151 |   expect(await save(page)).toEqual(complete);
  152 |   await reset.click();
  153 |   await dialog.getByRole("button", { name: "Hapus catatan eksperimen" }).click();
  154 |   await expect(meter(page)).toHaveJSProperty("value", 0);
  155 |   await status(page, standby);
  156 |   expect(await save(page)).toEqual({ ...complete, observations: {}, evidenceRevision: complete.evidenceRevision + 1 });
  157 |   await expect(page.getByRole("button", { name: "Refleksi terkunci" })).toBeDisabled();
  158 |   expect(await key(page, steamKey)).toBe(originalSteam);
  159 |   await page.getByRole("button", { name: "Reset progres 2.0" }).click();
  160 |   await page.getByRole("button", { name: "Hapus progres 2.0" }).click();
  161 |   await expect(page).toHaveURL(era + "/briefing");
  162 |   expect(await key(page, electricKey)).toBeNull();
  163 |   expect(JSON.parse((await key(page, activeElectricKey))!).stage).toBe("briefing");
  164 |   expect(await key(page, steamKey)).toBe(originalSteam);
  165 | });
  166 | 
  167 | test("real 3D motion respects Start, interruption, reduced motion, dialog, hidden page and route changes", async ({ page }) => {
  168 |   await page.emulateMedia({ reducedMotion: "no-preference" });
  169 |   await directReady(page);
  170 |   await expect(canvas(page)).toBeVisible();
  171 |   await start(page).press("Enter");
  172 |   await status(page, normal);
  173 |   await expect(page.locator(".electric-canvas")).toHaveAttribute("data-motion", "active");
  174 |   const pixel = () => captureCanvas(page, canvas(page));
  175 |   await waitForCanvasFrames(page);
  176 |   const moving = await pixel();
  177 |   await waitForCanvasFrames(page);
  178 |   expect((await pixel()).equals(moving)).toBe(false);
  179 |   await control(page, "Listrik").press("Space");
  180 |   await status(page, noPower);
  181 |   await expect(page.locator(".electric-canvas")).toHaveAttribute("data-motion", "still");
  182 |   await waitForCanvasFrames(page);
  183 |   const stopped = await captureStableCanvas(page, canvas(page));
  184 |   await page.waitForTimeout(900);
  185 |   expect((await pixel()).equals(stopped)).toBe(true);
  186 |   await control(page, "Listrik").press("Space");
  187 |   await status(page, normal);
  188 |   // Wait for the restored motion frame so "still" cannot match the preceding outage.
  189 |   await expect(page.locator(".electric-canvas")).toHaveAttribute("data-motion", "active");
  190 |   await page.emulateMedia({ reducedMotion: "reduce" });
  191 |   await expect(page.locator(".electric-canvas")).toHaveAttribute("data-motion", "still");
  192 |   await waitForCanvasFrames(page);
  193 |   const reduced = await captureStableCanvas(page, canvas(page));
  194 |   await page.waitForTimeout(900);
> 195 |   expect((await pixel()).equals(reduced)).toBe(true);
      |                                           ^ Error: expect(received).toBe(expected) // Object.is equality
  196 |   await page.getByRole("button", { name: "Tujuan Pembelajaran" }).press("Enter");
  197 |   await expect(page.getByRole("dialog", { name: "Tujuan Pembelajaran" })).toBeVisible();
  198 |   await page.keyboard.press("Escape");
  199 |   await status(page, standby);
  200 |   await start(page).press("Enter");
  201 |   await page.evaluate(() => {
  202 |     Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true });
  203 |     document.dispatchEvent(new Event("visibilitychange"));
  204 |   });
  205 |   await status(page, standby);
  206 |   await page.evaluate(() => Reflect.deleteProperty(document, "visibilityState"));
  207 |   await start(page).press("Enter");
  208 |   await expect(stop(page)).toBeVisible();
  209 |   await page.getByRole("link", { name: "Kembali ke Menu", exact: true }).click();
  210 |   await expect(canvas(page)).toHaveCount(0);
  211 |   await page.getByRole("link", { name: /Industry 2.0 Lanjutkan Eksperimen/ }).click();
  212 |   await status(page, standby);
  213 | });
  214 | 
  215 | test.describe("experiment touch fallback", () => {
  216 |   test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 568 } });
  217 |   test("records all observations on the SVG and status controls without WebGL", async ({ page }) => {
  218 |     await page.addInitScript(() => {
  219 |       const get = HTMLCanvasElement.prototype.getContext;
  220 |       HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...args: unknown[]) {
  221 |         if (kind.startsWith("webgl")) return null;
  222 |         return Reflect.apply(get, this, [kind, ...args]);
  223 |       } as typeof get;
  224 |     });
  225 |     await directReady(page);
  226 |     await expect(page.getByRole("img", { name: /Skema percobaan penggerak konveyor/ })).toBeVisible();
  227 |     await expect(canvas(page)).toHaveCount(0);
  228 |     await start(page).tap();
  229 |     await status(page, normal);
  230 |     await note(page).tap();
  231 |     await control(page, "Listrik").tap();
  232 |     await status(page, noPower);
  233 |     await note(page).tap();
  234 |     await control(page, "Listrik").tap();
  235 |     await control(page, "Transmisi").tap();
  236 |     await status(page, noDrive);
  237 |     await note(page).tap();
  238 |     await control(page, "Transmisi").tap();
  239 |     await control(page, "Penghalang").tap();
  240 |     await status(page, blocked);
  241 |     await note(page).tap();
  242 |     await expect(page.getByText("Eksperimen selesai · 4/4 observasi")).toBeVisible();
  243 |     await expect(page.getByRole("link", { name: "Refleksi", exact: true })).toHaveAttribute("href", era + "/reflection");
  244 |     await expectFullscreen(page);
  245 |     await shot(page, "320-fallback");
  246 |   });
  247 | });
  248 | 
  249 | const screenshots = "test-results/revo/009b3-visual";
  250 | async function expectFullscreen(page: Page) {
  251 |   const size = await page.evaluate(() => ({
  252 |     viewport: [innerWidth, innerHeight], doc: [document.documentElement.scrollWidth, document.documentElement.scrollHeight], scroll: scrollY,
  253 |   }));
  254 |   expect(size.doc[0]).toBeLessThanOrEqual(size.viewport[0]);
  255 |   expect(size.doc[1]).toBeLessThanOrEqual(size.viewport[1]);
  256 |   expect(size.scroll).toBe(0);
  257 | }
  258 | async function shot(page: Page, name: string) {
  259 |   await mkdir(screenshots, { recursive: true });
  260 |   await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  261 |   await page.screenshot({ path: `${screenshots}/${name}.png`, animations: "disabled" });
  262 | }
  263 | 
  264 | test("captures all four conditions and completion at six full-screen viewports", async ({ page }) => {
  265 |   test.setTimeout(240_000);
  266 |   await directReady(page);
  267 |   await expect(canvas(page)).toBeVisible();
  268 |   await start(page).click();
  269 |   const sizes = [[1920, 1080], [1440, 900], [1366, 768], [1280, 720], [390, 844], [320, 568]];
  270 |   async function compare(name: string, states: string[]) {
  271 |     await status(page, states);
  272 |     for (const [width, height] of sizes) {
  273 |       await page.setViewportSize({ width, height });
  274 |       await expectFullscreen(page);
  275 |       for (const target of [note(page), stop(page), control(page, "Listrik"), control(page, "Transmisi"), control(page, "Penghalang"),
  276 |         page.getByRole("button", { name: "Reset Eksperimen" })]) {
  277 |         await expect(target).toBeInViewport({ ratio: 1 });
  278 |         const box = (await target.boundingBox())!;
  279 |         expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  280 |       }
  281 |       await expect(page.getByRole("button", { name: "Refleksi terkunci" })).toBeInViewport({ ratio: 1 });
  282 |       const clipped = await page.locator(".electric-run-status dd").evaluateAll(nodes => nodes.filter(el => el.scrollWidth > el.clientWidth).map(el => el.textContent));
  283 |       expect(clipped, `${width} × ${height} — ${name}`).toEqual([]);
  284 |       const cameraOverlap = await page.locator(".electric-run-status dd").evaluateAll(labels => {
  285 |         const camera = document.querySelector(".electric-camera-controls")?.getBoundingClientRect();
  286 |         if (!camera) return [];
  287 |         return labels.filter(label => {
  288 |           const status = label.getBoundingClientRect();
  289 |           return status.x < camera.right && status.right > camera.x && status.y < camera.bottom && status.bottom > camera.y;
  290 |         }).map(label => label.textContent);
  291 |       });
  292 |       expect(cameraOverlap, `${width} × ${height} — status obscured by camera controls`).toEqual([]);
  293 |       await shot(page, `${width}-${name}`);
  294 |     }
  295 |     await note(page).click();
```