# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: revo-journey.e2e.spec.ts >> keyboard navigation activates each available transition and scrolls the era list
- Location: tests\revo-journey.e2e.spec.ts:91:1

# Error details

```
TimeoutError: locator.focus: Timeout 15000ms exceeded.
Call log:
  - waiting for getByRole('link', { name: 'Jelajahi Era', exact: true })

```

# Page snapshot

```yaml
- generic [ref=e1]:
  - main "Menu utama REVO" [ref=e3]:
    - generic [ref=e4]:
      - heading "REVO — Jelajah Revolusi Industri" [level=1] [ref=e5]: Jelajah Revolusi Industri
      - paragraph [ref=e6]: Pelajari perubahan teknologi melalui simulasi interaktif.
    - generic [ref=e7]:
      - generic "REVO" [ref=e8]:
        - strong [ref=e25]: REVO
      - navigation "Navigasi menu" [ref=e26]:
        - button "Progres Saya" [ref=e27] [cursor=pointer]
        - button "Cara Bermain" [ref=e30] [cursor=pointer]
        - button "Pengaturan" [ref=e35] [cursor=pointer]
    - region "Empat era revolusi industri" [ref=e41]:
      - article [ref=e42]:
        - generic [ref=e43]: Tersedia
        - 'img "Diorama pabrik Revolusi Industri pertama: ketel uap, roda gila, dan mesin tenun." [ref=e48]'
        - generic [ref=e49]:
          - heading "Industri 1.0" [level=2] [ref=e50]
          - paragraph [ref=e51]: Mesin Uap & Mekanisasi
        - link "Jelajahi Industri 1.0" [ref=e52] [cursor=pointer]:
          - /url: /revo-lab/industry-1/briefing
          - text: Jelajahi
      - article [ref=e55]:
        - generic [ref=e56]: Tersedia
        - 'img "Diorama pabrik Revolusi Industri kedua: motor listrik, transmisi, dan konveyor." [ref=e61]'
        - generic [ref=e62]:
          - heading "Industri 2.0" [level=2] [ref=e63]
          - paragraph [ref=e64]: Listrik & Produksi Massal
        - link "Jelajahi Industri 2.0" [ref=e65] [cursor=pointer]:
          - /url: /revo-lab/industry-2/briefing
          - text: Jelajahi
      - article [ref=e68]:
        - generic [ref=e69]: Belum tersedia
        - img "Pratinjau konsep lengan robot, pengendali elektronik, dan konveyor otomatis." [ref=e75]
        - generic [ref=e101]:
          - heading "Industri 3.0" [level=2] [ref=e102]
          - paragraph [ref=e103]: Otomasi
        - paragraph [ref=e104]: Pratinjau konsep
      - article [ref=e105]:
        - generic [ref=e106]: Belum tersedia
        - img "Pratinjau konsep pabrik cerdas, sensor terhubung, dan grafik data industri." [ref=e112]
        - generic [ref=e145]:
          - heading "Industri 4.0" [level=2] [ref=e146]
          - paragraph [ref=e147]: Sistem Cerdas
        - paragraph [ref=e148]: Pratinjau konsep
    - button "Tentang REVO" [ref=e150] [cursor=pointer]
    - dialog "Progres Saya" [ref=e153]:
      - button "Tutup dialog" [ref=e154] [cursor=pointer]
      - heading "Progres Saya" [level=2] [ref=e158]
      - paragraph [ref=e159]: Belum ada progres tersimpan. Pilih kartu era untuk mulai belajar.
      - list [ref=e160]:
        - listitem [ref=e161]:
          - strong [ref=e162]: Industri 1.0
          - generic [ref=e163]: Belum dimulai · 0/5 komponen
        - listitem [ref=e164]:
          - strong [ref=e165]: Industri 2.0
          - generic [ref=e166]: Belum dimulai · 0/7 komponen
      - link "Pilih Era" [active] [ref=e167] [cursor=pointer]:
        - /url: /revo-lab
  - alert [ref=e170]
```

# Test source

```ts
  1   | import { openEraSelection } from "./helpers/revo-menu";
  2   | import { test as base, expect, type Page, type Locator } from "@playwright/test";
  3   | import { mkdir } from "node:fs/promises";
  4   | import path from "node:path";
  5   | 
  6   | const test = base.extend<{ browserErrors: string[] }>({
  7   |   browserErrors: [async ({ page }, use) => {
  8   |     const errors: string[] = [];
  9   |     page.on("pageerror", error => errors.push(error.message));
  10  |     page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  11  |     await use(errors);
  12  |     expect(errors).toEqual([]);
  13  |   }, { auto: true }],
  14  | });
  15  | const screenshots = path.resolve("test-results/revo/screenshots");
  16  | 
  17  | async function assertNoDocumentScroll(page: Page) {
  18  |   const dimensions = await page.evaluate(() => ({ width: innerWidth, height: innerHeight, contentWidth: document.documentElement.scrollWidth, contentHeight: document.documentElement.scrollHeight }));
  19  |   expect(dimensions.contentWidth).toBeLessThanOrEqual(dimensions.width);
  20  |   expect(dimensions.contentHeight).toBeLessThanOrEqual(dimensions.height);
  21  | }
  22  | 
  23  | async function assertFitsViewport(page: Page, locator: Locator) {
  24  |   await expect(locator).toBeVisible();
  25  |   const box = await locator.boundingBox();
  26  |   const viewport = page.viewportSize()!;
  27  |   expect(box).not.toBeNull();
  28  |   expect(box!.x).toBeGreaterThanOrEqual(-1);
  29  |   expect(box!.y).toBeGreaterThanOrEqual(-1);
  30  |   expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width + 1);
  31  |   expect(box!.y + box!.height).toBeLessThanOrEqual(viewport.height + 1);
  32  |   expect(box!.height).toBeGreaterThan(0);
  33  | }
  34  | 
  35  | test("main menu → era selection → briefing → existing factory, with both back routes", async ({ page }) => {
  36  |   await page.goto("/revo-lab");
  37  |   await openEraSelection(page);
  38  |   await expect(page).toHaveURL(/\/revo-lab\/eras$/);
  39  |   await expect(page.getByRole("heading", { name: "JELAJAHI EMPAT REVOLUSI INDUSTRI" })).toBeVisible();
  40  |   await expect(page.locator(".revo-experience")).toHaveAttribute("data-revo-screen", "era-select");
  41  |   await expect(page.getByRole("article")).toHaveCount(4);
  42  |   await expect(page.locator("canvas")).toHaveCount(0);
  43  |   await page.getByRole("link", { name: "Jelajahi Era", exact: true }).click();
  44  |   await expect(page).toHaveURL(/\/revo-lab\/industry-1\/briefing$/);
  45  |   await expect(page.getByRole("heading", { name: "Era Mesin Uap", exact: true })).toBeVisible();
  46  |   await expect(page.locator(".revo-experience")).toHaveAttribute("data-revo-screen", "level-briefing");
  47  |   await page.getByRole("button", { name: "Lihat tujuan lengkap" }).click();
  48  |   const objectives = page.getByRole("dialog", { name: "Tujuan Pembelajaran" });
  49  |   await expect(objectives.locator(".revo-learning-objectives li")).toHaveCount(4);
  50  |   await expect(objectives).toContainText("Menganalisis");
  51  |   await expect(page.getByText("MISIMU DI ERA INI", { exact: true })).toHaveCount(0);
  52  |   await expect(objectives.getByText("Simulasi edukasi sederhana. Skala 0–100, bukan ukuran termodinamika nyata.")).toBeVisible();
  53  |   await page.keyboard.press("Escape");
  54  |   await expect(page.locator("canvas")).toHaveCount(0);
  55  |   await page.getByRole("link", { name: "Kembali ke Pilih Era", exact: true }).click();
  56  |   await expect(page).toHaveURL(/\/revo-lab\/eras$/);
  57  |   await page.getByRole("link", { name: "Kembali ke Menu", exact: true }).click();
  58  |   await expect(page).toHaveURL(/\/revo-lab$/);
  59  |   await openEraSelection(page);
  60  |   await page.getByRole("link", { name: "Jelajahi Era", exact: true }).click();
  61  |   await page.getByRole("link", { name: "Mulai Eksplorasi", exact: true }).click();
  62  |   await expect(page).toHaveURL(/\/revo-lab\/industry-1$/);
  63  |   await expect(page.locator(".revo-experience")).toHaveAttribute("data-revo-screen", "gameplay");
  64  |   await expect(page.locator(".revo-scene canvas")).toBeVisible();
  65  |   await expect(page.getByRole("button", { name: "Jelajahi Ketel uap", exact: true })).toBeVisible();
  66  |   await expect(page.getByText("Tampilan 3D belum tersedia")).not.toBeVisible();
  67  |   await page.getByRole("link", { name: "Kembali ke Menu", exact: true }).click();
  68  |   await expect(page).toHaveURL(/\/revo-lab$/);
  69  | });
  70  | 
  71  | test("unfinished eras explain their disabled state and have no playable route", async ({ page, request }) => {
  72  |   await page.goto("/revo-lab/eras");
  73  |   await expect(page.getByRole("link", { name: "Jelajahi Era", exact: true })).toHaveCount(1);
  74  |   await expect(page.getByRole("article", { name: "THE AGE OF ELECTRICITY", exact: true }).getByRole("link", { name: "Buka Briefing 2.0" })).toHaveAttribute("href", "/revo-lab/industry-2/briefing");
  75  |   for (const [id, title] of [["industry-3", "THE AGE OF AUTOMATION"], ["industry-4", "THE AGE OF INTELLIGENCE"]]) {
  76  |     const card = page.getByRole("article", { name: title, exact: true });
  77  |     const button = card.getByRole("button", { name: "Dalam Pengembangan", exact: true });
  78  |     await expect(button).toBeDisabled();
  79  |     await expect(button).toHaveAccessibleDescription(/belum dapat dimainkan/);
  80  |     await expect(card.getByRole("link")).toHaveCount(0);
  81  |     for (const suffix of ["", "/briefing"]) {
  82  |       const response = await request.get(`/revo-lab/${id}${suffix}`);
  83  |       expect(response.status()).toBe(404);
  84  |       const html = await response.text();
  85  |       expect(html).toContain("Era ini belum tersedia.");
  86  |       expect(html).not.toContain("Nyalakan mesin");
  87  |     }
  88  |   }
  89  | });
  90  | 
  91  | test("keyboard navigation activates each available transition and scrolls the era list", async ({ page }) => {
  92  |   await page.goto("/revo-lab");
  93  |   await page.keyboard.press("Tab");
  94  |   await expect(page.getByRole("button", { name: "Progres Saya", exact: true })).toBeFocused();
  95  |   await page.keyboard.press("Enter");
  96  |   const choose = page.getByRole("dialog", { name: "Progres Saya" }).getByRole("link", { name: "Pilih Era" });
  97  |   await choose.focus();
  98  |   await page.keyboard.press("Enter");
  99  |   const enterEra = page.getByRole("link", { name: "Jelajahi Era", exact: true });
> 100 |   await enterEra.focus();
      |                  ^ TimeoutError: locator.focus: Timeout 15000ms exceeded.
  101 |   await page.keyboard.press("Enter");
  102 |   await expect(page).toHaveURL(/\/revo-lab\/industry-1\/briefing$/);
  103 |   await page.getByRole("link", { name: "Kembali ke Pilih Era", exact: true }).focus();
  104 |   await page.keyboard.press("Enter");
  105 |   await expect(page).toHaveURL(/\/revo-lab\/eras$/);
  106 |   await page.setViewportSize({ width: 390, height: 844 });
  107 |   await page.getByRole("region", { name: "Empat era revolusi industri", exact: true }).focus();
  108 |   await page.keyboard.press("End");
  109 |   await expect(page.getByRole("article", { name: "THE AGE OF INTELLIGENCE", exact: true })).toBeInViewport();
  110 |   await page.keyboard.press("Home");
  111 |   await expect(page.getByRole("article", { name: "THE AGE OF STEAM", exact: true })).toBeInViewport();
  112 |   await page.getByRole("link", { name: "Kembali ke Menu", exact: true }).focus();
  113 |   await page.keyboard.press("Enter");
  114 |   await expect(page).toHaveURL(/\/revo-lab$/);
  115 |   await assertNoDocumentScroll(page);
  116 | });
  117 | 
  118 | test("era selection and briefing fit target viewports with accessible internal scrolling", async ({ page }) => {
  119 |   await mkdir(screenshots, { recursive: true });
  120 |   for (const [width, height] of [[1920, 1080], [1440, 900], [1366, 768], [1280, 720], [390, 844], [768, 1024], [375, 667], [844, 390]]) {
  121 |     await page.setViewportSize({ width, height });
  122 |     await page.goto("/revo-lab/eras");
  123 |     await assertNoDocumentScroll(page);
  124 |     await assertFitsViewport(page, page.locator(".revo-flow-header"));
  125 |     await assertFitsViewport(page, page.locator(".revo-era-intro"));
  126 |     await assertFitsViewport(page, page.locator(".revo-era-grid"));
  127 |     // Every card's title, description and action must remain readable when
  128 |     // scrolled into the internal list, rather than being clipped by the page.
  129 |     for (const card of await page.getByRole("article").all()) {
  130 |       await card.scrollIntoViewIfNeeded();
  131 |       await assertFitsViewport(page, card);
  132 |       await assertFitsViewport(page, card.getByRole("heading"));
  133 |       await assertFitsViewport(page, card.locator(".revo-era-description"));
  134 |       await assertFitsViewport(page, card.locator(".revo-era-card-bottom"));
  135 |     }
  136 |     if (width >= 1280) {
  137 |       const grid = page.locator(".revo-era-grid");
  138 |       expect(await grid.evaluate(el => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(1);
  139 |       const cardTops = await page.getByRole("article").evaluateAll(els => els.map(el => el.getBoundingClientRect().top));
  140 |       expect(Math.max(...cardTops) - Math.min(...cardTops)).toBeLessThanOrEqual(1);
  141 |     }
  142 |     await page.getByRole("link", { name: "Jelajahi Era", exact: true }).scrollIntoViewIfNeeded();
  143 |     if (width === 1440 || width === 390) await page.screenshot({ path: path.join(screenshots, `era-selection-${width}.png`), style: "nextjs-portal {visibility:hidden}" });
  144 |     await page.getByRole("link", { name: "Jelajahi Era", exact: true }).click();
  145 |     await assertNoDocumentScroll(page);
  146 |     await assertFitsViewport(page, page.getByRole("link", { name: "Mulai Eksplorasi", exact: true }));
  147 |     await assertFitsViewport(page, page.getByRole("link", { name: "Kembali ke Pilih Era", exact: true }));
  148 |     const reading = page.getByRole("region", { name: "Ringkasan level dan tujuan pembelajaran", exact: true });
  149 |     await assertFitsViewport(page, reading);
  150 |     await page.getByRole("button", { name: "Lihat tujuan lengkap" }).click();
  151 |     // Enlarged educational text may scroll inside the reading panel, including
  152 |     // desktop. Preserve legibility and reachability rather than shrinking it.
  153 |     for (const item of await page.locator(".revo-learning-objectives li").all()) {
  154 |       expect(await item.evaluate(el => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(16);
  155 |     }
  156 |     for (const item of await page.locator(".revo-learning-objectives li").all()) {
  157 |       await item.scrollIntoViewIfNeeded();
  158 |       await assertFitsViewport(page, item);
  159 |     }
  160 |     await page.locator(".revo-briefing-path").scrollIntoViewIfNeeded();
  161 |     await assertFitsViewport(page, page.locator(".revo-briefing-path"));
  162 |     await page.keyboard.press("Escape");
  163 |     await page.getByRole("heading", { name: "Era Mesin Uap", exact: true }).scrollIntoViewIfNeeded();
  164 |     await assertFitsViewport(page, page.getByRole("heading", { name: "Era Mesin Uap", exact: true }));
  165 |     await assertNoDocumentScroll(page);
  166 |     if (width === 1440 || width === 390) await page.screenshot({ path: path.join(screenshots, `level-briefing-${width}.png`), style: "nextjs-portal {visibility:hidden}" });
  167 |   }
  168 | });
  169 | 
```