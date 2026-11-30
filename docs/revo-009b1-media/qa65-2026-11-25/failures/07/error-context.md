# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: revo-design.e2e.spec.ts >> canonical visual reference captures information and the three laboratory stages
- Location: tests\revo-design.e2e.spec.ts:58:1

# Error details

```
Test timeout of 240000ms exceeded.
```

```
Error: page.evaluate: Test timeout of 240000ms exceeded.
```

# Page snapshot

```yaml
- generic [ref=f8e1]:
  - main [ref=f8e3]:
    - link "Langsung ke kendali" [ref=f8e4] [cursor=pointer]:
      - /url: "#electric-controls"
    - generic [ref=f8e5]:
      - link "REVO — Menu utama" [ref=f8e6] [cursor=pointer]:
        - /url: /revo-lab
        - strong [ref=f8e23]:
          - text: REVO
          - superscript [ref=f8e24]: ®
      - generic [ref=f8e25]: 02 / EKSPERIMEN
      - navigation "Navigasi layar REVO" [ref=f8e26]:
        - link "Kembali ke Menu" [ref=f8e27] [cursor=pointer]:
          - /url: /revo-lab
          - generic [ref=f8e31]: Menu Utama
        - button "Tujuan Pembelajaran" [ref=f8e32] [cursor=pointer]
        - button "Reset progres 2.0" [ref=f8e36] [cursor=pointer]:
          - generic [ref=f8e40]: Reset
    - navigation "Tahap belajar" [ref=f8e41]:
      - link "Eksplorasi" [ref=f8e42] [cursor=pointer]:
        - /url: /revo-lab/industry-2
      - link "Lanjutkan Perakitan" [ref=f8e47] [cursor=pointer]:
        - /url: /revo-lab/industry-2/assembly
        - generic [ref=f8e51]: Perakitan
      - generic [ref=f8e52]:
        - generic [aria-hidden] [ref=f8e53]: "03"
        - generic [ref=f8e54]: Eksperimen
      - button "Refleksi belum tersedia" [disabled] [ref=f8e55]:
        - generic [aria-hidden] [ref=f8e56]: "04"
        - generic [ref=f8e57]:
          - text: Refleksi
          - generic [ref=f8e58]: Belum tersedia
    - generic [ref=f8e63]:
      - region "Diorama percobaan listrik" [ref=f8e64]:
        - generic [ref=f8e65]:
          - paragraph [ref=f8e66]: LABORATORIUM INTERAKTIF / 02
          - heading "Uji penggerak konveyor" [level=1] [ref=f8e67]
          - paragraph [ref=f8e68]: Listrik → Motor → Transmisi → Konveyor → Produksi
        - generic [ref=f8e73]:
          - generic "Status mesin" [ref=f8e74]:
            - generic [ref=f8e75]:
              - term [ref=f8e76]: Listrik
              - definition [ref=f8e79]: Tersedia
            - generic [ref=f8e80]:
              - term [ref=f8e81]: Motor
              - definition [ref=f8e93]: Berputar
            - generic [ref=f8e94]:
              - term [ref=f8e95]: Transmisi
              - definition [ref=f8e99]: Tersambung
            - generic [ref=f8e100]:
              - term [ref=f8e101]: Konveyor
              - definition [ref=f8e105]: Bergerak
            - generic [ref=f8e106]:
              - term [ref=f8e107]: Produksi
              - definition [ref=f8e112]: Mengalir
          - generic [ref=f8e113]:
            - button "Pilih sudut pandang" [ref=f8e114] [cursor=pointer]
            - button "Atur ulang kamera" [ref=f8e121] [cursor=pointer]
      - region "Kendali dan catatan eksperimen" [ref=f8e125]:
        - generic [ref=f8e126]:
          - generic [ref=f8e127]:
            - status [ref=f8e128]: 0/4 observasi
            - generic [ref=f8e129]: Gulir panel ↓
          - progressbar "Progres observasi" [ref=f8e130]
        - generic "Panel eksperimen yang dapat digulir" [ref=f8e131]:
          - heading "Kendali mesin" [level=2] [ref=f8e132]
          - group "Kondisi percobaan" [ref=f8e133]:
            - switch "Listrik" [checked] [ref=f8e134] [cursor=pointer]:
              - strong [ref=f8e138]: "ON"
            - switch "Transmisi" [checked] [ref=f8e139] [cursor=pointer]:
              - strong [ref=f8e144]: Sambung
            - switch "Penghalang" [ref=f8e145] [cursor=pointer]:
              - strong [ref=f8e149]: Tidak ada
          - article [ref=f8e150]:
            - paragraph [ref=f8e151]: KONDISI A
            - heading "Operasi normal" [level=3] [ref=f8e152]
            - paragraph [ref=f8e153]:
              - strong [ref=f8e154]: "Ubah:"
              - text: Nyalakan listrik, sambungkan transmisi, dan pastikan konveyor bebas.
            - paragraph [ref=f8e155]:
              - strong [ref=f8e156]: "Amati:"
              - text: Motor berputar, konveyor bergerak, dan aliran produksi berjalan.
            - paragraph [ref=f8e157]:
              - strong [ref=f8e158]: "Mengapa:"
              - text: Motor mengubah energi listrik menjadi putaran. Poros dan sabuk menyalurkan putaran ke rol, sehingga benda kerja bergerak antarestasiun.
          - generic [ref=f8e159]:
            - heading "Catatan pengamatan" [level=3] [ref=f8e160]
            - paragraph [ref=f8e161]: "Coba kondisi A: Operasi normal. Nyalakan listrik, sambungkan transmisi, dan pastikan konveyor bebas."
            - list [ref=f8e162]:
              - listitem [ref=f8e163]:
                - generic [ref=f8e166]: A. Operasi normal
                - strong [ref=f8e167]: Belum
              - listitem [ref=f8e168]:
                - generic [ref=f8e171]: B. Listrik terputus
                - strong [ref=f8e172]: Belum
              - listitem [ref=f8e173]:
                - generic [ref=f8e176]: C. Transmisi terputus
                - strong [ref=f8e177]: Belum
              - listitem [ref=f8e178]:
                - generic [ref=f8e181]: D. Konveyor terhalang
                - strong [ref=f8e182]: Belum
          - paragraph [ref=f8e183]: "Model kualitatif: aliran benda kerja menunjukkan produksi. Tidak ada angka laju historis atau target unit."
        - generic [ref=f8e184]:
          - button "Henti" [active] [ref=f8e185] [cursor=pointer]
          - button "Catat observasi" [ref=f8e189] [cursor=pointer]
          - button "Reset Eksperimen" [ref=f8e190] [cursor=pointer]
        - status [ref=f8e194]
  - alert [ref=f8e195]
```

# Test source

```ts
  1   | import { test, expect, type Page } from "@playwright/test";
  2   | import { mkdir } from "node:fs/promises";
  3   | import { PARTS } from "../src/lib/revo/industry-2/content";
  4   | import { CONNECTIONS, CONCEPTS } from "../src/lib/revo/industry-2/assembly";
  5   | import { initialObservations } from "../src/lib/revo/experiment";
  6   | const root = "/revo-lab";
  7   | const sizes = [[1920,1080],[1440,900],[1366,768],[1280,720],[390,844],[320,568]];
  8   | const output = process.env.REVO_VISUAL_DIR || "test-results/revo/009b3r-after";
  9   | const steamParts = ["boiler","pipe","piston","flywheel","textile"];
  10  | const steamSave = (checkpoint: number) => ({version:2,selectedEra:"industry-1", checkpoint,
  11  |   explored: checkpoint ? steamParts : [], assembly:{placed:checkpoint===2?steamParts:[],checks:checkpoint===2?["steam","rotation","factory"]:[]},
  12  |   observations:initialObservations(),completedStages:[],experimentComplete:false,levelComplete:false,
  13  |   reflection:{answers:[],draftAnswer:null,checked:false,resultAnswers:null,retaking:false},preferences:{soundEnabled:false}});
  14  | const electricSave = {version:3,stage:"experiment",explored:PARTS.map(p=>p.id),selected:null,
  15  |   connections:CONNECTIONS.map(c=>c.id),conceptAnswers:Object.fromEntries(CONCEPTS.map(c=>[c.id,c.correct])),observations:{}};
  16  | async function seed(page:Page, checkpoint:number) {
  17  |   await page.goto(root);
  18  |   await page.evaluate(({steam,electric})=>{localStorage.setItem("revo:industry-1:progress",JSON.stringify(steam));localStorage.setItem("revo:industry-2:progress",JSON.stringify(electric));},{steam:steamSave(checkpoint),electric:electricSave});
  19  | }
  20  | async function shots(page:Page,name:string) {
  21  |   await mkdir(output,{recursive:true});
  22  |   for (const [width,height] of sizes) {
  23  |     await page.setViewportSize({width,height});
> 24  |     await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
      |                ^ Error: page.evaluate: Test timeout of 240000ms exceeded.
  25  |     expect(await page.evaluate(()=>[document.documentElement.scrollWidth<=innerWidth,document.documentElement.scrollHeight<=innerHeight,scrollY===0])).toEqual([true,true,true]);
  26  |     if (name === "explore-2") {
  27  |       const overlap = await page.locator(".electric-paths button").evaluateAll(buttons => {
  28  |         const camera = document.querySelector(".electric-camera-controls")?.getBoundingClientRect();
  29  |         return camera && buttons.some(button => {
  30  |           const path = button.getBoundingClientRect();
  31  |           return path.right > camera.left && path.left < camera.right && path.bottom > camera.top && path.top < camera.bottom;
  32  |         });
  33  |       });
  34  |       expect(overlap, `Path and camera controls overlap at ${width} × ${height}`).toBe(false);
  35  |     }
  36  |     if (name === "info-1") {
  37  |       const layout = await page.getByRole("region", { name: "Informasi komponen" }).evaluate(card => {
  38  |         const bounds = card.getBoundingClientRect();
  39  |         const scene = document.querySelector(".revo-scene")!.getBoundingClientRect();
  40  |         const camera = document.querySelector(".revo-camera-tools")!.getBoundingClientRect();
  41  |         const components = document.querySelector(".revo-component-list")!.getBoundingClientRect();
  42  |         return { position: getComputedStyle(card).position, top: bounds.top, right: bounds.right, scene, camera, components };
  43  |       });
  44  |       if (width <= 720) {
  45  |         expect(layout.position).toBe("absolute");
  46  |         expect(layout.top).toBeGreaterThanOrEqual(Math.max(layout.scene.bottom, layout.camera.bottom, layout.components.bottom));
  47  |         expect(layout.scene.height).toBeGreaterThan(95);
  48  |       } else {
  49  |         expect(layout.position).toBe("absolute");
  50  |         expect(layout.top).toBeLessThan(layout.scene.bottom);
  51  |         expect(layout.scene.right).toBeLessThanOrEqual(layout.right);
  52  |       }
  53  |     }
  54  |     if(name.startsWith("info-2")) await page.locator("#electric-detail").evaluate(el=>el.scrollIntoView({block:"start"}));
  55  |     await page.screenshot({path:`${output}/${width}-${name}.png`,animations:"disabled"});
  56  |   }
  57  | }
  58  | test("canonical visual reference captures information and the three laboratory stages", async ({page})=>{
  59  |   test.setTimeout(240000);
  60  |   await seed(page,0);
  61  |   for(const era of [1,2]) {
  62  |     await page.goto(`${root}/industry-${era}`);
  63  |     await expect(page.locator("canvas")).toBeVisible();
  64  |     await shots(page,`explore-${era}`);
  65  |     await page.setViewportSize({width:1440,height:900});
  66  |     await page.getByRole("button",{name:era===1?/^Jelajahi Ketel uap$/:/^Motor listrik/}).press("Enter");
  67  |     await expect(page.locator(era===1?".revo-component-info":"#electric-detail")).toBeVisible();
  68  |     await shots(page,`info-${era}`);
  69  |   }
  70  |   await seed(page,1); await page.goto(`${root}/industry-1`); await expect(page.locator("canvas")).toBeVisible(); await shots(page,"assembly-1");
  71  |   await page.goto(`${root}/industry-2/assembly`); await expect(page.locator("canvas")).toBeVisible(); await shots(page,"assembly-2");
  72  |   await seed(page,2); await page.goto(`${root}/industry-1`); await expect(page.getByRole("button",{name:"Nyalakan mesin",exact:true})).toBeEnabled(); await shots(page,"experiment-1");
  73  |   await page.goto(`${root}/industry-2/experiment`); await expect(page.locator("canvas")).toBeVisible(); await page.getByRole("button",{name:"Mulai",exact:true}).click(); await shots(page,"experiment-2");
  74  | });
  75  | test("camera focus is keyboard accessible, reversible, and never changes learning evidence", async ({page})=>{
  76  |   const errors:string[]=[]; page.on("pageerror",e=>errors.push(e.message));
  77  |   await seed(page,0); await page.goto(`${root}/industry-2/experiment`);
  78  |   const canvas=page.locator(".electric-canvas canvas");await expect(canvas).toBeVisible();
  79  |   const before=await page.evaluate(()=>localStorage.getItem("revo:industry-2:progress"));
  80  |   await page.getByRole("button",{name:"Pilih sudut pandang"}).press("Enter");
  81  |   const control=page.getByRole("combobox",{name:"Sudut pandang"});
  82  |   for(const [w,h] of [[1440,900],[390,844],[320,568]]){
  83  |     await page.setViewportSize({width:w,height:h});
  84  |     const initial=await canvas.screenshot();
  85  |     await control.focus();await expect(control).toBeFocused();await control.press("m");await control.press("Enter");
  86  |     await expect(control).toHaveValue("motor");
  87  |     expect((await canvas.screenshot()).equals(initial)).toBe(false);
  88  |     await expect(page.getByRole("button",{name:"Mulai",exact:true})).toBeVisible();
  89  |     await page.getByRole("button",{name:"Atur ulang kamera"}).press("Enter");await expect(control).toHaveValue("overview");
  90  |   }
  91  |   expect(await page.evaluate(()=>localStorage.getItem("revo:industry-2:progress"))).toBe(before);expect(errors).toEqual([]);
  92  | });
  93  | 
  94  | test.describe("compact component inspectors", () => {
  95  |   test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 568 } });
  96  | 
  97  |   test("touch and keyboard can read, navigate and close the inspector without covering the scene", async ({ page }) => {
  98  |     await page.goto(`${root}/industry-1`);
  99  |     const picker = page.getByLabel("Pilih komponen mesin", { exact: true });
  100 |     const boiler = picker.getByRole("button", { name: /Ketel uap/ });
  101 |     const wheel = picker.getByRole("button", { name: /Roda gila/ });
  102 |     const inspector = page.getByRole("region", { name: "Informasi komponen" });
  103 |     const scrollPanel = inspector;
  104 |     const next = inspector.getByRole("button", { name: "Jelajahi komponen berikutnya" });
  105 |     const close = inspector.getByRole("button", { name: "Tutup informasi komponen" });
  106 |     const saved = () => page.evaluate(() => localStorage.getItem("revo:industry-1:progress"));
  107 | 
  108 |     await boiler.tap();
  109 |     await expect(inspector).toBeFocused();
  110 |     await expect(inspector.getByRole("heading", { name: "Ketel uap" })).toBeInViewport();
  111 |     await expect(inspector.locator(".revo-component-description")).toHaveCSS("font-size", "15px");
  112 |     const initialProgress = await saved();
  113 | 
  114 |     await page.keyboard.press("PageDown");
  115 |     await expect.poll(() => scrollPanel.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
  116 |     await page.getByRole("button", { name: "Perluas informasi komponen" }).tap();
  117 |     await inspector.locator(".revo-component-role p").scrollIntoViewIfNeeded();
  118 |     await expect(inspector.locator(".revo-component-role p")).toBeInViewport({ ratio: 1 });
  119 |     await page.keyboard.press("Home");
  120 |     await expect.poll(() => scrollPanel.evaluate(el => el.scrollTop)).toBe(0);
  121 | 
  122 |     await page.getByRole("button", { name: "Ringkas informasi komponen" }).tap();
  123 |     await page.getByRole("button", { name: "Perkecil tampilan" }).tap();
  124 |     await expect(inspector).toBeVisible();
```