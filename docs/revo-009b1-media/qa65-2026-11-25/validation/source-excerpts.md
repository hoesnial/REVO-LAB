# Cuplikan sumber untuk triase

Cuplikan berasal dari checkout yang diuji, tanpa perubahan kode pada putaran QA ini.

## src/app/revo-lab/eras/page.tsx:1

```text
1: import { redirect } from "next/navigation";
2: import { REVO_ROUTES } from "@/lib/revo/routes";
3: 
4: export default function LegacyEraSelectionPage(): never {
5:   redirect(REVO_ROUTES.menu);
6: }
7: 
```

## tests/helpers/revo-menu.ts:1

```text
1: import { expect, type Page } from "@playwright/test";
2: 
3: export async function openEraSelection(page: Page) {
4:   await page.getByRole("button", { name: "Progres Saya", exact: true }).click();
5:   const dialog = page.getByRole("dialog", { name: "Progres Saya" });
6:   const selectEra = dialog.getByRole("link", { name: "Pilih Era", exact: true });
7:   await expect(selectEra).toHaveAttribute("href", "/revo-lab");
8:   await selectEra.click();
9:   await expect(page).toHaveURL(/\/revo-lab$/);
10:   // The canonical destination is the current page, so navigation retains the dialog.
11:   await dialog.getByRole("button", { name: "Tutup dialog" }).click();
12:   await expect(dialog).toHaveCount(0);
13: }
```

## src/app/revo-lab/exploration.css:1

```text
1: /* Exploration only: shared editorial workspace, floating inspector, no operation UI. */
2: .revo-experience .revo-exploration {
3:   --explore-inset: clamp(12px, 2.6vw, 40px);
4:   background: var(--revo-editorial-ivory); color: var(--revo-text-ink);
5: }
6: .revo-experience .revo-exploration .revo-game-header { background: transparent; padding-inline: var(--explore-inset); }
7: .revo-exploration .revo-game-header .revo-flow-back { display: none; }
8: .revo-exploration .revo-hud-title h1 { display: none; }
9: .revo-experience .revo-exploration .revo-stage-track { background: transparent; }
10: .revo-experience .revo-exploration .revo-hud-workspace { grid-template-rows: 52px minmax(0,1fr) 36px; background: transparent; }
11: .revo-experience .revo-exploration .revo-stage-bar { height: auto; padding-inline: var(--explore-inset); }
12: .revo-exploration .revo-lab-tools { display: none; }
13: .revo-experience .revo-exploration .revo-lab-grid {
```

## src/components/revo/RevoLab.tsx:306

```text
306:     onReplay={resetLevel}
307:   />;
308: 
309:   const ExhibitHeading = stage === 0 ? "h1" : "h2";
310:   return <main className={`revo-app revo-hud ${stage === 0 ? "revo-exploration" : ""}`} data-mobile-task-view={mobileTaskView} data-sheet-expanded={sheetExpanded} data-inspector-open={Boolean(current)} data-exploration-complete={stage === 0 && explorationComplete || undefined} lang="id">
311:     <a className="revo-skip" href={stage === 0 ? "#revo-explore-parts" : "#revo-controls"}>{stage === 0 ? "Langsung ke daftar komponen" : "Langsung ke kendali mesin"}</a>
312:     <RevoScreenHeader gameplay step={stage === 0 ? "INDUSTRI 1.0 / EKSPLORASI" : "01 / INDUSTRI 1.0"} back={stage === 0 ? { href: REVO_ROUTES.menu, label: "Pilih Era" } : undefined}
313:       title={stage !== 0 ? <h1 ref={gameplayHeading} tabIndex={-1}>THE AGE OF <span>STEAM<span className="revo-title-dot">.</span></span></h1> : undefined}
314:       actions={<>
315:         <Link className="revo-game-action" href={REVO_ROUTES.menu} aria-label="Kembali ke Menu" title="Kembali ke Menu"><House size={17} aria-hidden="true" /><span>Menu Utama</span></Link>
316:         <button className="revo-game-action" onClick={() => setModal("objectives")} aria-label="Tujuan Pembelajaran" title="Tujuan Pembelajaran"><BookOpen size={17} aria-hidden="true" /><span>Tujuan Pembelajaran</span></button>
317:         <button className="revo-game-action" onClick={() => setModal("guide")} aria-label="Panduan belajar" title="Panduan belajar"><CircleHelp size={17} aria-hidden="true" /><span>Panduan belajar</span></button>
318:         <button className="revo-game-action" onClick={() => setModal("reset-level")} aria-label="Ulangi seluruh level" title="Ulangi seluruh Industry 1.0"><RotateCw size={17} aria-hidden="true" /><span>Reset</span></button>
319:       </>} />
320:     <section id="revo-workspace" className="revo-workspace revo-hud-workspace" aria-label="Laboratorium interaktif">
321:         <div className="revo-stage-bar">
322:           <div className="revo-stages revo-stage-track" role="tablist" aria-label="Tahap belajar">
323:             <span id="revo-stage-done" hidden>Selesai</span><span id="revo-stage-locked" hidden>Terkunci</span>
324:             {LEARNING_STAGES.map((item, index) => {
325:               const locked = !canEnterStage(index, visited.length, assembly, readyForReflection);
326:               const done = index === 0 && explorationComplete || index === 1 && assembled || index === 2 && experimentComplete || index === 3 && reflection.resultAnswers !== null;
327:               return <button key={item.id} id={`revo-stage-${index}`} className="revo-stage-entry" data-complete={done || undefined} role="tab" tabIndex={stage === index ? 0 : -1}
328:                 onKeyDown={event => {
329:                   const available = [0, 1, 2, 3].filter(next => canEnterStage(next, visited.length, assembly, readyForReflection));
330:                   let next: number;
331:                   if (event.key === "ArrowRight") next = available[(available.indexOf(index) + 1) % available.length];
332:                   else if (event.key === "ArrowLeft") next = available[(available.indexOf(index) + available.length - 1) % available.length];
333:                   else if (event.key === "Home") next = 0;
334:                   else if (event.key === "End") next = available[available.length - 1];
335:                   else return;
336:                   event.preventDefault();
337:                   document.getElementById(`revo-stage-${next}`)?.focus();
338:                   enterStage(next);
339:                 }}
340:                 aria-controls="revo-learning-panel" aria-selected={stage === index} aria-describedby={done ? "revo-stage-done" : locked ? "revo-stage-locked" : undefined} disabled={locked} onClick={() => enterStage(index)}>
341:                 <RevoStageBadge number={item.number} done={done} />
342:                 <span>{item.label}</span>{locked && <LockKeyhole size={12} aria-hidden="true" />}
343:               </button>;
344:             })}
345:           </div>
346:           <div className="revo-lab-tools"><span className="revo-session-label"><span />LABORATORIUM INTERAKTIF</span>{storageStatus === "unavailable" ? <span className="revo-save-status" role="status">PROGRES HANYA DI SESI INI</span> : savedProgress && <span className="revo-save-status" role="status">TERSIMPAN DI PERANGKAT</span>}
347:             <div className="revo-workspace-actions"><span className="revo-era-chip"><i />ERA 01 <span>/</span> 1760–1840</span>
348:               <button className="revo-icon-button" onClick={toggleAudio} aria-label={audio.enabled ? "Matikan suara" : soundPreference ? "Aktifkan suara tersimpan" : "Aktifkan suara"} aria-pressed={audio.enabled} title={audio.enabled ? "Matikan suara" : soundPreference ? "Aktifkan suara tersimpan setelah memuat ulang" : "Aktifkan suara"}>{audio.enabled ? <Volume2 size={18} /> : <VolumeX size={18} />}</button>
349:               <button className="revo-icon-button revo-pause-button" onClick={() => setPaused(value => !value)} disabled={stage !== 1 && stage !== 2 || stage === 2 && experimentComplete} aria-label={paused ? "Lanjutkan simulasi" : "Jeda simulasi"} data-paused={paused} title={paused ? "Lanjutkan simulasi" : "Jeda simulasi"}>{paused ? <Play size={17} /> : <Pause size={17} />}</button>
350:               <button className="revo-reset" aria-label="Reset mesin" title="Reset kondisi mesin; hasil pengamatan tetap tersimpan" disabled={!clockActive} onClick={() => action({ type: "machine-reset" })}><RotateCcw size={15} /><span>Reset mesin</span></button>
351:             </div>
352:           </div>
```

## src/hooks/useSteamSimulation.ts:12

```text
12: 
13:   useEffect(() => {
14:     if (!active) return;
15:     let frame = 0;
16:     let previous: number | null = null;
17:     let accumulator = 0;
18:     let disposed = false;
19: 
20:     const animate = (now: number) => {
21:       if (disposed) return;
22:       if (document.hidden) {
23:         previous = null;
24:         accumulator = 0;
25:       } else {
26:         if (previous !== null) {
27:           accumulator += Math.min((now - previous) / 1000, SIMULATION.maxFrameTime);
28:           const steps = Math.floor((accumulator + 1e-9) / SIMULATION.fixedStep);
29:           if (steps > 0) {
30:             accumulator -= steps * SIMULATION.fixedStep;
31:             update({ type: "tick", steps });
32:           }
33:         }
34:         previous = now;
35:       }
36:       frame = window.requestAnimationFrame(animate);
37:     };
38: 
39:     // Discard the background interval on both transitions. There is no catch-up
40:     // burst, resource consumption, or accidental learning progression in hidden tabs.
41:     const visibilityChanged = () => { previous = null; accumulator = 0; };
42:     document.addEventListener("visibilitychange", visibilityChanged);
43:     frame = window.requestAnimationFrame(animate);
44:     return () => {
45:       disposed = true;
```

## src/lib/simulation/simulationConstants.ts:1

```text
1: /**
2:  * REVO's deliberately simplified, dimensionless teaching model.
3:  * Levels are percentages, time is seconds, and output is illustrative units.
4:  * These values are NOT boiler operating instructions or physical SI units.
5:  */
6: export const SIMULATION = {
7:   fixedStep: 0.05,
8:   maxFrameTime: 0.25,
9:   initial: { water: 65, fuel: 35, heat: 20, pressure: 10 },
10:   ambientHeat: 20,
11:   minimumWater: 8,
```

## tests/revo-exploration.e2e.spec.ts:103

```text
103:   test(`era ${era}: real orbit, zoom and reset preserve image composition`, async ({ page }) => {
104:     await enter(page, era); await expect(canvas(page)).toBeVisible();
105:     const image = async () => sharp(await canvas(page).screenshot()).resize(160,100).removeAlpha().raw().toBuffer();
106:     await expect.poll(async () => { const stats = await sharp(await canvas(page).screenshot()).stats(); return Math.max(...stats.channels.map(channel => channel.stdev)); }).toBeGreaterThan(15);
107:     await page.getByRole("button", { name: era === 1 ? "Reset kamera" : "Atur ulang kamera", exact: true }).click();
108:     await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
109:     const original = await image();
110:     const diff = async () => (await image()).reduce((total, c, i) => total + Math.abs(c-original[i]), 0) / original.length;
111:     const box = (await canvas(page).boundingBox())!;
112:     await page.mouse.move(box.x+box.width*.7, box.y+box.height*.7); await page.mouse.down();
113:     await page.mouse.move(box.x+box.width*.7+70, box.y+box.height*.7, {steps:6}); await page.mouse.up();
114:     await expect.poll(diff).toBeGreaterThan(1);
115:     await parts(page, era).first().click();
116:     await page.getByRole("button", { name: "Tutup informasi komponen" }).click();
117:     await expect.poll(diff).toBeGreaterThan(1); // closing the card preserves orbit
118:     await page.getByRole("button", { name: era === 1 ? "Reset kamera" : "Atur ulang kamera", exact: true }).click();
119:     await expect.poll(diff).toBeLessThan(.5);
120:     await page.getByRole("button", { name: "Perkecil tampilan" }).click();
121:     await expect.poll(diff).toBeGreaterThan(1);
```

