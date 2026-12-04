# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: revo-ui.e2e.spec.ts >> resource colors, focus, disabled states and feedback remain readable through real filling
- Location: tests\revo-ui.e2e.spec.ts:66:1

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByRole('meter', { name: 'Persediaan air', exact: true })
Expected: "80"
Received: "65"
Timeout:  10000ms

Call log:
  - Expect "toHaveAttribute" getByRole('meter', { name: 'Persediaan air', exact: true }) with timeout 10000ms
  - waiting for getByRole('meter', { name: 'Persediaan air', exact: true })
    17 × locator resolved to <div role="meter" aria-valuemin="0" aria-valuenow="65" aria-valuemax="100" class="revo-meter-track" aria-label="Persediaan air">…</div>
       - unexpected value "65"

```

```yaml
- meter "Persediaan air"
```

# Test source

```ts
  1   | import { expect, test as base, type Locator, type Page } from "@playwright/test";
  2   | import { mkdir, writeFile } from "node:fs/promises";
  3   | 
  4   | const parts = ["boiler", "pipe", "piston", "flywheel", "textile"];
  5   | const baseSave = {
  6   |   version: 2, selectedEra: "industry-1", explored: parts,
  7   |   assembly: { placed: parts, checks: ["steam", "rotation", "factory"] }, completedStages: [],
  8   |   experimentComplete: false, levelComplete: false, checkpoint: 2, preferences: { soundEnabled: false },
  9   |   observations: { operated: false, motionObserved: false, transmissionInspected: false, production: 0, peakPressure: 0, unsafeCount: 0, elapsed: 0, legacyCompleted: false },
  10  |   reflection: { answers: [], draftAnswer: null, checked: false, resultAnswers: null, retaking: false },
  11  | };
  12  | const readySave = { ...baseSave, experimentComplete: true, checkpoint: 3,
  13  |   observations: { ...baseSave.observations, operated: true, motionObserved: true, transmissionInspected: true, production: 12, peakPressure: 35, elapsed: 25 } };
  14  | const summarySave = { ...readySave, checkpoint: 4, levelComplete: true, reflection: { ...baseSave.reflection, resultAnswers: [0, 0, 2] } };
  15  | async function seed(page: Page, save: unknown) {
  16  |   await page.goto("/revo-lab");
  17  |   await page.evaluate(save => localStorage.setItem("revo:industry-1:progress", JSON.stringify(save)), save);
  18  |   await page.goto("/revo-lab/industry-1");
  19  | }
  20  | function ratio(a: string, b: string) {
  21  |   const lum = (s: string) => {
  22  |     const v = s.match(/[\d.]+/g)!.slice(0, 3).map(Number).map(n => n / 255 <= .04045 ? n / 255 / 12.92 : ((n / 255 + .055) / 1.055) ** 2.4);
  23  |     return .2126 * v[0] + .7152 * v[1] + .0722 * v[2];
  24  |   };
  25  |   return (Math.max(lum(a), lum(b)) + .05) / (Math.min(lum(a), lum(b)) + .05);
  26  | }
  27  | async function colors(locator: Locator) {
  28  |   return locator.evaluate(el => {
  29  |     const cs = getComputedStyle(el);
  30  |     let background = cs.backgroundColor;
  31  |     let parent = el.parentElement;
  32  |     while (parent && (background === "rgba(0, 0, 0, 0)" || background === "transparent")) {
  33  |       background = getComputedStyle(parent).backgroundColor; parent = parent.parentElement;
  34  |     }
  35  |     return { text: cs.color, background, border: cs.borderTopColor, size: parseFloat(cs.fontSize), outline: cs.outlineStyle };
  36  |   });
  37  | }
  38  | async function readable(locator: Locator) {
  39  |   const skin = await colors(locator);
  40  |   expect(ratio(skin.text, skin.background), JSON.stringify(skin)).toBeGreaterThanOrEqual(4.5);
  41  |   return skin;
  42  | }
  43  | async function target(locator: Locator) {
  44  |   const box = await locator.boundingBox(); expect(box).not.toBeNull();
  45  |   expect(box!.width).toBeGreaterThanOrEqual(44); expect(box!.height).toBeGreaterThanOrEqual(44);
  46  | }
  47  | async function fits(page: Page) {
  48  |   const overflow = await page.evaluate(() => ({ w: innerWidth, h: innerHeight, sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight,
  49  |     panels: [...document.querySelectorAll<HTMLElement>("dialog[open],.revo-hud-sidebar,.revo-assembly-panel,.revo-component-info,.revo-lab-grid,.revo-learning-note,.revo-briefing-actions")].filter(el => el.getClientRects().length).map(el => ({ name: el.className, extra: el.scrollWidth - el.clientWidth, left: el.getBoundingClientRect().left, right: el.getBoundingClientRect().right })) }));
  50  |   expect(overflow.sw).toBeLessThanOrEqual(overflow.w); expect(overflow.sh).toBeLessThanOrEqual(overflow.h);
  51  |   for (const panel of overflow.panels) {
  52  |     expect(panel.extra, panel.name).toBeLessThanOrEqual(1);
  53  |     expect(panel.left, panel.name).toBeGreaterThanOrEqual(-1);
  54  |     expect(panel.right, panel.name).toBeLessThanOrEqual(overflow.w + 1);
  55  |   }
  56  | }
  57  | const test = base.extend<{ browserErrors: string[] }>({
  58  |   browserErrors: [async ({ page }, use) => {
  59  |     const errors: string[] = [];
  60  |     page.on("pageerror", e => errors.push(e.message));
  61  |     page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  62  |     await use(errors); expect(errors).toEqual([]);
  63  |   }, { auto: true }],
  64  | });
  65  | 
  66  | test("resource colors, focus, disabled states and feedback remain readable through real filling", async ({ page }) => {
  67  |   await seed(page, baseSave);
  68  |   const fuel = page.getByRole("button", { name: "Tambah bahan bakar", exact: true });
  69  |   const water = page.getByRole("button", { name: "Tambah air", exact: true });
  70  |   const reduce = page.getByRole("button", { name: "Kurangi bahan bakar", exact: true });
  71  |   const skins = [];
  72  |   for (const button of [fuel, water, reduce]) {
  73  |     await button.scrollIntoViewIfNeeded(); await target(button); skins.push(await readable(button));
  74  |     await button.hover(); await readable(button);
  75  |     await button.focus(); expect((await colors(button)).outline).toBe("solid");
  76  |   }
  77  |   expect(new Set(skins.map(s => s.background)).size).toBe(3);
  78  |   await water.focus(); await page.keyboard.press("Enter");
  79  |   await expect(page.getByRole("progressbar", { name: "Pengisian air", exact: true })).toBeVisible();
  80  |   await expect(fuel).toBeDisabled(); await readable(fuel);
> 81  |   await expect(page.getByRole("meter", { name: "Persediaan air", exact: true })).toHaveAttribute("aria-valuenow", "80");
      |                                                                                  ^ Error: expect(locator).toHaveAttribute(expected) failed
  82  |   await expect(water).toBeEnabled();
  83  |   await expect(page.locator(".revo-control-feedback")).toContainText("Air ditambahkan");
  84  |   await fuel.click(); await expect(page.getByRole("meter", { name: "Bahan bakar", exact: true })).toHaveAttribute("aria-valuenow", "50");
  85  |   await reduce.click(); await expect(page.getByRole("meter", { name: "Bahan bakar", exact: true })).toHaveAttribute("aria-valuenow", "40");
  86  |   await fits(page);
  87  | });
  88  | 
  89  | test("reflection distinguishes selection from evaluation, retains contrast and preserves scoring", async ({ page }) => {
  90  |   await seed(page, readySave);
  91  |   const cards = page.locator(".revo-quiz-option");
  92  |   await expect(cards).toHaveCount(3);
  93  |   for (const card of await cards.all()) { await readable(card); await readable(card.locator('.revo-quiz-letter')); }
  94  |   await expect(page.locator(".is-correct,.is-incorrect")).toHaveCount(0);
  95  |   await page.getByRole("radio").first().focus(); await page.keyboard.press("Space");
  96  |   await expect(cards.first()).toContainText("Dipilih · belum diperiksa");
  97  |   const selected = await readable(cards.first()); expect(ratio(selected.border, selected.background)).toBeGreaterThanOrEqual(3);
  98  |   await expect(page.locator(".revo-quiz-feedback")).toBeEmpty();
  99  |   await page.getByRole("button", { name: "Periksa jawaban", exact: true }).click();
  100 |   await expect(cards.first()).toContainText("Jawabanmu · belum tepat");
  101 |   await expect(cards.nth(1)).toContainText("Jawaban benar");
  102 |   for (const card of await cards.all()) { await readable(card); await readable(card.locator('.revo-quiz-letter')); }
  103 |   await readable(page.locator('.revo-quiz-feedback'));
  104 |   await expect(page.getByRole("radio").first()).toBeDisabled();
  105 |   for (let i = 1; i < 3; i++) {
  106 |     await page.getByRole("button", { name: "Pertanyaan berikutnya", exact: true }).click();
  107 |     await page.getByRole("radio").nth(i === 1 ? 0 : 2).check();
  108 |     await page.getByRole("button", { name: "Periksa jawaban", exact: true }).click();
  109 |     await expect(page.locator(".revo-answer-state").filter({ hasText: "Jawabanmu · benar" })).toHaveCount(1);
  110 |     await readable(page.locator(".revo-quiz-option.is-correct"));
  111 |   }
  112 |   await page.getByRole("button", { name: "Lihat hasil", exact: true }).click();
  113 |   await expect(page.locator(".revo-quiz-score")).toHaveText("2 / 3");
  114 |   await page.getByRole("button", { name: "Ulangi evaluasi", exact: true }).click();
  115 |   await expect(page.locator(".is-selected,.is-correct,.is-incorrect")).toHaveCount(0);
  116 |   await fits(page);
  117 | });
  118 | 
  119 | test("assembly immediate checks explain mistakes, keep readable cards and move keyboard focus on success", async ({ page }) => {
  120 |   await seed(page, { ...baseSave, checkpoint: 1, assembly: { placed: parts, checks: [] } });
  121 |   const region = page.getByRole("region", { name: "Cek pemahaman perakitan", exact: true });
  122 |   for (const button of await region.locator("button").all()) { await readable(button); await target(button); }
  123 |   const wrong = region.getByRole("button", { name: "Pipa menghasilkan uap saat roda berputar.", exact: true });
  124 |   await wrong.focus(); await page.keyboard.press("Enter");
  125 |   await expect(wrong).toContainText("Jawabanmu · belum tepat"); await readable(wrong);
  126 |   await expect(region.getByRole("status")).toContainText("Pipa menyalurkan uap");
  127 |   await region.getByRole("button", { name: "Ketel memanaskan air dengan panas pembakaran.", exact: true }).press("Enter");
  128 |   await expect(region.locator("h3")).toBeFocused();
  129 |   await expect(page.locator(".revo-check-confirmation")).toContainText("1/3 cek pemahaman benar");
  130 |   await expect(page.getByRole("progressbar", { name: "Progres perakitan", exact: true })).toHaveAttribute("aria-valuenow", "75");
  131 |   await fits(page);
  132 | });
  133 | 
  134 | for (const [width, height] of [[1920,1080],[1440,900],[1366,768],[1280,720],[390,844],[320,568]]) {
  135 |   test(`complete interface remains reachable at ${width}x${height}`, async ({ page }) => {
  136 |     test.setTimeout(180_000); await page.setViewportSize({ width, height });
  137 |     const folder = `test-results/revo/revo-008r1-1/${width}`; await mkdir(folder, { recursive: true });
  138 |     const measurements: unknown[] = [];
  139 |     async function shot(name: string) { await fits(page); await page.screenshot({ path: `${folder}/${name}.png` }); }
  140 |     await page.goto('/revo-lab'); await target(page.getByRole('link',{name:'Jelajahi Industri 1.0',exact:true}));
  141 |     const menuImage = page.locator('[data-era="industry-1"] .revo-menu-era-art img');
  142 |     await expect(menuImage).toBeVisible();
  143 |     await expect.poll(() => menuImage.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  144 |     expect((await menuImage.boundingBox())!.height).toBeGreaterThan(40);await shot('menu');
  145 |     await page.getByRole('button',{name:'Cara Bermain',exact:true}).click();await shot('help');
  146 |     await page.getByRole('button',{name:'Siap menjelajah',exact:true}).scrollIntoViewIfNeeded(); await expect(page.getByRole('button',{name:'Siap menjelajah',exact:true})).toBeInViewport(); await page.keyboard.press('Escape');
  147 |     await page.goto('/revo-lab/eras');await shot('eras');
  148 |     await page.goto('/revo-lab/industry-1/briefing');await shot('briefing');
  149 |     await seed(page,{...baseSave,explored:[],assembly:{placed:[],checks:[]},checkpoint:0});
  150 |     await page.getByLabel('Pilih komponen mesin',{exact:true}).getByRole('button',{name:/Ketel uap/}).click();
  151 |     await expect(page.locator('.revo-component-info')).toBeVisible();
  152 |     await target(page.getByRole('button',{name:'Tutup informasi komponen',exact:true}));
  153 |     await target(page.getByRole('button',{name:'Jelajahi komponen berikutnya',exact:true}));await shot('exploration');
  154 |     await page.getByRole('button',{name:'Tutup informasi komponen',exact:true}).click();
  155 |     await seed(page,baseSave);await expect(page.locator('.revo-scene canvas')).toBeVisible();
  156 |     expect((await page.locator('.revo-scene canvas').boundingBox())!.height).toBeGreaterThan(110);await shot('experiment');
  157 |     for(const name of ['Tambah bahan bakar','Kurangi bahan bakar','Tambah air','Nyalakan mesin','Lepaskan tekanan','Reset kamera']) {
  158 |       const button=page.getByRole('button',{name,exact:true});await button.scrollIntoViewIfNeeded();await expect(button).toBeInViewport();await target(button);measurements.push({name,...await colors(button)});
  159 |     }
  160 |     await page.getByRole('button',{name:'Tambah air',exact:true}).scrollIntoViewIfNeeded();await shot('controls');
  161 |     await page.getByRole('button',{name:'Tujuan Pembelajaran',exact:true}).click();await shot('objectives');await page.keyboard.press('Escape');
  162 |     await page.getByRole('button',{name:'Panduan belajar',exact:true}).click();await shot('guide');await page.keyboard.press('Escape');
  163 |     await seed(page,{...baseSave,checkpoint:1,assembly:{placed:parts,checks:[]}});
  164 |     const answer=page.getByRole('button',{name:'Ketel memanaskan air dengan panas pembakaran.',exact:true});await answer.scrollIntoViewIfNeeded();await shot('assembly');await readable(answer);
  165 |     await seed(page,readySave);await expect(page.getByRole('dialog')).toBeVisible();await shot('quiz-unselected');
  166 |     await page.getByRole('radio').first().check();await shot('quiz-selected');
  167 |     await page.getByRole('button',{name:'Periksa jawaban',exact:true}).click();await shot('quiz-incorrect');
  168 |     await page.getByRole('button',{name:'Pertanyaan berikutnya',exact:true}).click();await page.getByRole('radio').first().check();await page.getByRole('button',{name:'Periksa jawaban',exact:true}).click();await shot('quiz-correct');
  169 |     await seed(page,summarySave);await expect(page.getByRole('heading',{name:'PEMBELAJARAN SELESAI',exact:true})).toBeVisible();await shot('summary');
  170 |     const replay=page.getByRole('button',{name:'Ulangi Level',exact:true});await replay.scrollIntoViewIfNeeded();await replay.click();await shot('reset-confirmation');
  171 |     await target(page.getByRole('button',{name:'Tutup dialog',exact:true}));await page.keyboard.press('Escape');await expect(replay).toBeFocused();
  172 |     await page.goto('/revo-lab');
  173 |     await target(page.getByRole('link',{name:'Lihat Hasil',exact:true}));
  174 |     await target(page.getByRole('button',{name:'Cara Bermain',exact:true}));
  175 |     await expect(menuImage).toBeVisible();
  176 |     expect((await menuImage.boundingBox())!.height).toBeGreaterThan(40);await shot('menu-resume');
  177 |     await writeFile(`${folder}/controls.json`,JSON.stringify(measurements,null,2));
  178 |   });
  179 | }
  180 | 
```