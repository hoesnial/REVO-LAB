# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: revo-exploration.e2e.spec.ts >> era 1: real orbit, zoom and reset preserve image composition
- Location: tests\revo-exploration.e2e.spec.ts:103:3

# Error details

```
Error: Timeout 10000ms exceeded while waiting on the predicate
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - main [ref=e4]:
    - link "Langsung ke daftar komponen" [ref=e5] [cursor=pointer]:
      - /url: "#revo-explore-parts"
    - generic [ref=e6]:
      - link "REVO — Menu utama" [ref=e7] [cursor=pointer]:
        - /url: /revo-lab
        - strong [ref=e24]:
          - text: REVO
          - superscript [ref=e25]: ®
      - generic [ref=e26]: INDUSTRI 1.0 / EKSPLORASI
      - navigation "Navigasi layar REVO" [ref=e27]:
        - link "Kembali ke Menu" [ref=e28] [cursor=pointer]:
          - /url: /revo-lab
          - generic [ref=e32]: Menu Utama
        - button "Tujuan Pembelajaran" [ref=e33] [cursor=pointer]
        - button "Panduan belajar" [ref=e37] [cursor=pointer]
        - button "Ulangi seluruh level" [ref=e42] [cursor=pointer]:
          - generic [ref=e46]: Reset
    - region "Laboratorium interaktif" [ref=e47]:
      - tablist "Tahap belajar" [ref=e49]:
        - tab "Eksplorasi" [selected] [ref=e50] [cursor=pointer]:
          - generic [aria-hidden] [ref=e51]: "01"
        - tab "Perakitan" [disabled] [ref=e53]:
          - generic [aria-hidden] [ref=e54]: "02"
        - tab "Eksperimen" [disabled] [ref=e60]:
          - generic [aria-hidden] [ref=e61]: "03"
        - tab "Refleksi" [disabled] [ref=e67]:
          - generic [aria-hidden] [ref=e68]: "04"
      - tabpanel "Eksplorasi" [ref=e74]:
        - generic [ref=e75]:
          - generic:
            - generic:
              - heading "Kenali Mesin Uap" [active] [level=1]
              - paragraph: Pilih titik pada model untuk mempelajari komponen dan fungsinya.
            - generic: 0/5 komponen dijelajahi
          - generic "Diorama pabrik mesin uap 3D. Gunakan tombol komponen untuk menjelajah dengan keyboard." [ref=e76]:
            - generic [ref=e77]:
              - group "Penanda eksplorasi mesin":
                - button "Jelajahi Ketel uap" [ref=e81] [cursor=pointer]: "01"
                - button "Jelajahi Roda gila" [ref=e82] [cursor=pointer]: "02"
                - button "Jelajahi Piston" [ref=e83] [cursor=pointer]: "03"
                - button "Jelajahi Pipa uap" [ref=e84] [cursor=pointer]: "04"
                - button "Jelajahi Mesin tekstil" [ref=e85] [cursor=pointer]: "05"
                - button "Informasi Transmisi Tenaga" [ref=e86] [cursor=pointer]: T
          - generic:
            - generic: Geser untuk memutarGulir untuk mendekat
            - generic [ref=e87]:
              - button "Perkecil tampilan" [ref=e88] [cursor=pointer]
              - button "Perbesar tampilan" [ref=e90] [cursor=pointer]
              - button "Reset kamera" [ref=e93] [cursor=pointer]
              - button "Perluas diorama" [ref=e97] [cursor=pointer]
          - generic "Pilih komponen mesin" [ref=e103]:
            - button "01 Ketel uap" [ref=e104] [cursor=pointer]:
              - generic [ref=e105]: "01"
              - text: Ketel uap
            - button "02 Roda gila" [ref=e109] [cursor=pointer]:
              - generic [ref=e110]: "02"
              - text: Roda gila
            - button "03 Piston" [ref=e114] [cursor=pointer]:
              - generic [ref=e115]: "03"
              - text: Piston
            - button "04 Pipa uap" [ref=e119] [cursor=pointer]:
              - generic [ref=e120]: "04"
              - text: Pipa uap
            - button "05 Mesin tekstil" [ref=e124] [cursor=pointer]:
              - generic [ref=e125]: "05"
              - text: Mesin tekstil
      - paragraph [ref=e131]: Jelajahi lima komponen mesin untuk membuka Perakitan.
  - alert [ref=e132]
```

# Test source

```ts
  6   |   await page.getByRole("link", { name: "Mulai Eksplorasi", exact: true }).click();
  7   | }
  8   | const factory = (page: Page) => page.locator(".revo-exploration");
  9   | const canvas = (page: Page) => factory(page).locator("canvas");
  10  | const parts = (page: Page, era: number) => page.locator(era === 1 ? ".revo-component-list" : ".electric-parts").getByRole("button");
  11  | const card = (page: Page) => factory(page).getByRole("region", { name: "Informasi komponen" });
  12  | async function completeExploration(page: Page, era: number) {
  13  |   const total = era === 1 ? 5 : 7;
  14  |   await expect(parts(page, era)).toHaveCount(total);
  15  |   for (let index = 0; index < total; index += 1) await parts(page, era).nth(index).click();
  16  | }
  17  | async function fits(page: Page) {
  18  |   expect(await page.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight])).toEqual([0, 0]);
  19  | }
  20  | async function separated(page: Page, mobile: boolean) {
  21  |   await expect(async () => {
  22  |     const scene = (await canvas(page).boundingBox())!;
  23  |     const host = (await factory(page).locator(".revo-scene, .electric-canvas").boundingBox())!;
  24  |     expect(Math.abs(scene.width - host.width)).toBeLessThan(1);
  25  |     expect(Math.abs(scene.height - host.height)).toBeLessThan(1);
  26  |     const inspector = (await card(page).boundingBox())!;
  27  |     if (mobile) expect(scene.y + scene.height).toBeLessThanOrEqual(inspector.y + 1);
  28  |     else expect(scene.x + scene.width).toBeLessThanOrEqual(inspector.x + 1);
  29  |     expect(scene.height).toBeGreaterThan(80);
  30  |   }).toPass();
  31  | 
  32  | }
  33  | for (const era of [1, 2]) {
  34  |   test(`era ${era}: floating card, responsive sheet, progress, resize and keyboard`, async ({ page }) => {
  35  |     const errors: string[] = [];
  36  |     page.on("pageerror", error => errors.push(error.message));
  37  |     await enter(page, era);
  38  |     await expect(canvas(page)).toBeVisible();
  39  |     await page.getByRole("link", { name: "Langsung ke daftar komponen" }).press("Enter");
  40  |     await expect(page.locator(era === 1 ? "#revo-explore-parts" : "#electric-controls")).toBeFocused();
  41  |     await expect(page.getByRole("heading", { name: "Kendali Mesin", exact: true })).not.toBeVisible();
  42  |     for (const [width, height] of [[1440,900], [1280,720], [390,844], [320,568]]) {
  43  |       await page.setViewportSize({ width, height });
  44  |       await parts(page, era).first().press("Enter");
  45  |       await expect(card(page)).toBeVisible();
  46  |       await separated(page, width < 721);
  47  |       if (width === 1280 && height === 720) {
  48  |         const controls = page.locator(era === 1 ? ".revo-camera-tools" : ".electric-camera-controls");
  49  |         const cardBounds = (await card(page).boundingBox())!;
  50  |         const controlBounds = (await controls.boundingBox())!;
  51  |         const overlaps = controlBounds.x < cardBounds.x + cardBounds.width && controlBounds.x + controlBounds.width > cardBounds.x && controlBounds.y < cardBounds.y + cardBounds.height && controlBounds.y + controlBounds.height > cardBounds.y;
  52  |         expect(overlaps).toBe(false);
  53  |       }
  54  |       if (era === 2) {
  55  |         for (const name of ["Listrik", "Mekanis", "Material"]) {
  56  |           const path = page.getByRole("button", { name, exact: true });
  57  |           await path.click();
  58  |           await expect(path).toHaveAttribute("aria-pressed", "true");
  59  |           await expect(page.locator(".electric-flow-caption")).toBeVisible();
  60  |           await separated(page, width < 721);
  61  |           await expect(page.getByRole("button", { name: "Atur ulang kamera" })).toBeInViewport();
  62  |         }
  63  |         await page.getByRole("button", { name: "Material", exact: true }).click();
  64  |       }
  65  |       await expect(page.getByRole("button", { name: "Reset kamera", exact: true }).or(page.getByRole("button", { name: "Atur ulang kamera", exact: true }))).toBeInViewport();
  66  |       if (width < 721) {
  67  |         await page.getByRole("button", { name: "Perluas informasi komponen" }).click();
  68  |         if (width <= 360 && height <= 620) {
  69  |           await expect(canvas(page)).toBeHidden();
  70  |           await expect(page.getByRole("button", { name: "Ringkas informasi komponen" })).toContainText("Kembali ke model");
  71  |         } else {
  72  |           await separated(page, true);
  73  |         }
  74  |         await card(page).evaluate(el => el.scrollTop = el.scrollHeight);
  75  |         await parts(page, era).first().click();
  76  |         await expect.poll(() => card(page).evaluate(el => el.scrollTop)).toBe(0);
  77  |         await expect(card(page).getByRole("heading")).toBeInViewport();
  78  |         if (width <= 360 && height <= 620) {
  79  |           await expect(canvas(page)).toBeVisible();
  80  |           const minimumSceneHeight = era === 2 ? 150 : 110;
  81  |           await expect(async () => expect((await canvas(page).boundingBox())!.height).toBeGreaterThan(minimumSceneHeight)).toPass();
  82  |         }
  83  |         await page.getByRole("button", { name: "Perluas informasi komponen" }).click();
  84  |         await page.getByRole("button", { name: "Ringkas informasi komponen" }).click();
  85  |       }
  86  |       await page.getByRole("button", { name: "Jelajahi komponen berikutnya" }).click();
  87  |       await expect(parts(page, era).nth(1)).toHaveAttribute("aria-pressed", "true");
  88  |       await card(page).focus(); await page.keyboard.press("Escape");
  89  |       await expect(card(page)).toHaveCount(0);
  90  |       await expect(parts(page, era).nth(1)).toBeFocused();
  91  |       await fits(page);
  92  |     }
  93  |     for (const button of await parts(page, era).all()) await button.click();
  94  |     if (era === 1) await expect(page.getByRole("tab", { name: /Perakitan/ })).toBeEnabled();
  95  |     else await expect(page.getByRole("link", { name: "Mulai Perakitan" })).toBeVisible();
  96  |     const key = `revo:industry-${era}:progress`;
  97  |     await expect.poll(() => page.evaluate(key => JSON.parse(localStorage.getItem(key) ?? "{}").explored?.length, key)).toBe(era === 1 ? 5 : 7);
  98  |     await page.getByRole("link", { name: "Kembali ke Menu", exact: true }).click();
  99  |     await expect(page).toHaveURL("/revo-lab");
  100 |     expect(errors).toEqual([]);
  101 |   });
  102 | 
  103 |   test(`era ${era}: real orbit, zoom and reset preserve image composition`, async ({ page }) => {
  104 |     await enter(page, era); await expect(canvas(page)).toBeVisible();
  105 |     const image = async () => sharp(await canvas(page).screenshot()).resize(160,100).removeAlpha().raw().toBuffer();
> 106 |     await expect.poll(async () => { const stats = await sharp(await canvas(page).screenshot()).stats(); return Math.max(...stats.channels.map(channel => channel.stdev)); }).toBeGreaterThan(15);
      |                                                                                                                                                                              ^ Error: Timeout 10000ms exceeded while waiting on the predicate
  107 |     await page.getByRole("button", { name: era === 1 ? "Reset kamera" : "Atur ulang kamera", exact: true }).click();
  108 |     await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  109 |     const original = await image();
  110 |     const diff = async () => (await image()).reduce((total, c, i) => total + Math.abs(c-original[i]), 0) / original.length;
  111 |     const box = (await canvas(page).boundingBox())!;
  112 |     await page.mouse.move(box.x+box.width*.7, box.y+box.height*.7); await page.mouse.down();
  113 |     await page.mouse.move(box.x+box.width*.7+70, box.y+box.height*.7, {steps:6}); await page.mouse.up();
  114 |     await expect.poll(diff).toBeGreaterThan(1);
  115 |     await parts(page, era).first().click();
  116 |     await page.getByRole("button", { name: "Tutup informasi komponen" }).click();
  117 |     await expect.poll(diff).toBeGreaterThan(1); // closing the card preserves orbit
  118 |     await page.getByRole("button", { name: era === 1 ? "Reset kamera" : "Atur ulang kamera", exact: true }).click();
  119 |     await expect.poll(diff).toBeLessThan(.5);
  120 |     await page.getByRole("button", { name: "Perkecil tampilan" }).click();
  121 |     await expect.poll(diff).toBeGreaterThan(1);
  122 |   });
  123 | 
  124 |   for (const [width, height] of [[1440,900], [1280,720], [390,844], [320,568]]) {
  125 |     test(`era ${era}: completion dock and Assembly navigation fit ${width}×${height}`, async ({ page }) => {
  126 |       await page.setViewportSize({ width, height });
  127 |       await enter(page, era);
  128 |       await expect(page.getByRole("heading", { name: era === 1 ? "Kenali Mesin Uap" : "Kenali Pabrik Listrik", exact: true })).toBeVisible();
  129 |       await expect(page.getByText("Pilih titik pada model untuk mempelajari komponen dan fungsinya.", { exact: true })).toBeVisible();
  130 |       await expect(page.locator(era === 1 ? ".revo-location" : ".revo-explore-count")).toContainText(`0/${era === 1 ? 5 : 7}`);
  131 | 
  132 |       await completeExploration(page, era);
  133 |       const total = era === 1 ? 5 : 7;
  134 |       const label = `Eksplorasi selesai · ${total}/${total} komponen`;
  135 |       const dock = page.getByRole("region", { name: label, exact: true });
  136 |       await expect(page.locator(era === 1 ? ".revo-location" : ".revo-explore-count")).toHaveCount(0);
  137 |       await expect(dock).toBeVisible();
  138 |       await expect(dock).toBeInViewport({ ratio: 1 });
  139 |       await expect(dock.getByText(label, { exact: true })).toHaveCount(1);
  140 |       const action = dock.getByRole(era === 1 ? "button" : "link", { name: "Lanjut ke Perakitan", exact: true });
  141 |       await expect(action).toBeVisible();
  142 |       await expect(action).toBeInViewport({ ratio: 1 });
  143 | 
  144 |       if (width < 721) {
  145 |         await page.getByRole("button", { name: "Perluas informasi komponen" }).click();
  146 |         await expect(action).toBeInViewport({ ratio: 1 });
  147 |         if (width <= 360 && height <= 620) {
  148 |           await expect(canvas(page)).toBeHidden();
  149 |           await page.getByRole("button", { name: "Ringkas informasi komponen" }).click();
  150 |           await expect(canvas(page)).toBeVisible();
  151 |         }
  152 |       }
  153 |       await expect(async () => {
  154 |         const dockBox = (await dock.boundingBox())!;
  155 |         const protectedUi = era === 1
  156 |           ? page.locator(".revo-scene-bottom, .revo-component-list, .revo-component-info")
  157 |           : page.locator(".electric-scene-tools, .electric-parts, .electric-detail");
  158 |         for (let index = 0; index < await protectedUi.count(); index += 1) {
  159 |           const item = protectedUi.nth(index);
  160 |           if (!await item.isVisible()) continue;
  161 |           const box = await item.boundingBox();
  162 |           if (box) expect(box.y + box.height).toBeLessThanOrEqual(dockBox.y + 1);
  163 |         }
  164 |       }).toPass();
  165 |       await fits(page);
  166 | 
  167 |       await action.click();
  168 |       if (era === 1) {
  169 |         await expect(page).toHaveURL("/revo-lab/industry-1");
  170 |         await expect(page.getByRole("tab", { name: /Perakitan/ })).toHaveAttribute("aria-selected", "true");
  171 |       } else {
  172 |         await expect(page).toHaveURL("/revo-lab/industry-2/assembly");
  173 |         await expect(page.getByRole("heading", { name: "Rakit penggerak konveyor" })).toBeVisible();
  174 |       }
  175 |     });
  176 |   }
  177 | }
  178 | test.describe("touch and WebGL fallback", () => {
  179 |  test.use({ viewport: {width:320,height:568}, hasTouch:true, isMobile:true });
  180 |  test("both eras retain touch sheet controls and keyboard content without WebGL", async ({ page }) => {
  181 |   await page.addInitScript(() => {
  182 |     const getContext = HTMLCanvasElement.prototype.getContext;
  183 |     HTMLCanvasElement.prototype.getContext = function(this: HTMLCanvasElement, type: string, ...args: unknown[]) {
  184 |       return type.startsWith("webgl") ? null : Reflect.apply(getContext, this, [type,...args]);
  185 |     } as typeof getContext;
  186 |   });
  187 |   for (const era of [1,2]) {
  188 |     await enter(page, era);
  189 |     await parts(page, era).first().tap();
  190 |     await expect(card(page)).toBeVisible();
  191 |     await page.getByRole("button", {name:"Perluas informasi komponen"}).tap();
  192 |     await page.getByRole("button", {name:"Tutup informasi komponen"}).tap();
  193 |     await expect(card(page)).toHaveCount(0);
  194 |     await fits(page);
  195 |   }
  196 |  });
  197 | });
  198 | 
  199 | test.describe("real touch picking", () => {
  200 |  test.use({ viewport:{width:390,height:844}, hasTouch:true, isMobile:true });
  201 |  test("uap: hotspot tap opens information; hovering alone does not inspect", async ({ page }) => {
  202 |    await enter(page,1);
  203 |    const hotspot = page.getByRole("button",{name:"Jelajahi Ketel uap",exact:true});
  204 |    await hotspot.hover();
  205 |    await expect(card(page)).toHaveCount(0);
  206 |    await hotspot.tap();
```