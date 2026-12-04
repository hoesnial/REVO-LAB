const fs = require('node:fs');
const path = require('node:path');
const { spawn, execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const repo = path.join(root, 'REVO-LAB');
const label = process.argv[2] || 'before';
const { chromium } = require(path.join(repo, 'node_modules/playwright'));
const parts = ['boiler', 'pipe', 'piston', 'flywheel', 'textile'];
const save = { version: 2, selectedEra: 'industry-1', explored: parts, assembly: { placed: parts, checks: ['steam', 'rotation', 'factory'] },
  completedStages: [], experimentComplete: false, levelComplete: false, checkpoint: 2, preferences: { soundEnabled: false },
  observations: { operated: false, motionObserved: false, transmissionInspected: false, production: 0, peakPressure: 0, unsafeCount: 0, elapsed: 0, legacyCompleted: false },
  reflection: { answers: [], draftAnswer: null, checked: false, resultAnswers: null, retaking: false } };
const output = { label, buildId: fs.readFileSync(path.join(repo, '.next/BUILD_ID'), 'utf8').trim(), samples: [] };
const serverLog = fs.createWriteStream(path.join(root, 'outputs/validation', `qa19-probe-${label}-server.log`));
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', '3001'], { cwd: repo, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
server.stdout.pipe(serverLog, { end: false }); server.stderr.pipe(serverLog, { end: false });
server.on('exit', (code, signal) => { output.serverExit = { code, signal }; });
let browser, page;
(async () => {
  let ready = false;
  for (let i = 0; i < 160; i++) { try { if ((await fetch('http://127.0.0.1:3001/revo-lab', { signal: AbortSignal.timeout(2000) })).ok) { ready = true; break; } } catch {} await new Promise(r => setTimeout(r, 250)); }
  if (!ready) throw new Error('Probe production server did not become ready');
  browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true, args: ['--use-angle=swiftshader', '--enable-webgl', '--enable-unsafe-swiftshader'] });
  page = await browser.newPage({ viewport: { width: 1440, height: 1100 }, reducedMotion: 'reduce' });
  page.setDefaultTimeout(20000);
  page.setDefaultNavigationTimeout(60000);
  await page.goto('http://127.0.0.1:3001/revo-lab', { waitUntil: 'domcontentloaded' });
  if (label.startsWith('menu')) {
    output.menu = [];
    for (const [width, height] of [[1920,1080],[1440,900],[1366,768],[1280,720]]) {
      await page.setViewportSize({ width, height });
      output.menu.push(await page.evaluate(() => {
        const grid = document.querySelector('.revo-menu-era-grid');
        const art = document.querySelector('.revo-menu-era-art');
        const card = document.querySelector('.revo-menu-era-card');
        const box = el => ({ height: el.clientHeight, scrollHeight: el.scrollHeight, top: el.getBoundingClientRect().top, bottom: el.getBoundingClientRect().bottom });
        return { viewport: [innerWidth, innerHeight], grid: box(grid), art: box(art), card: box(card) };
      }));
    }
    console.log(JSON.stringify(output.menu));
    return;
  }
  await page.evaluate(save => localStorage.setItem('revo:industry-1:progress', JSON.stringify(save)), save);
  await page.goto('http://127.0.0.1:3001/revo-lab/industry-1');
  await page.getByRole('button', { name: 'Tambah bahan bakar', exact: true }).waitFor();
  await page.locator('.revo-scene canvas').waitFor({ state: 'visible' });
  await page.getByRole('button', { name: 'Informasi Transmisi Tenaga', exact: true }).waitFor();
  await page.evaluate(() => { const frames = []; window.__qaFrames = frames; let last = performance.now(); function frame(now) { frames.push(now - last); last = now; requestAnimationFrame(frame); } requestAnimationFrame(frame); });
  const start = Date.now();
  await page.getByRole('button', { name: 'Tambah bahan bakar', exact: true }).click();
  for (let i = 0; i < 15; i++) {
    await new Promise(r => setTimeout(r, 1000));
    const sample = await page.evaluate(() => ({ fuel: document.querySelector('[role="meter"][aria-label="Bahan bakar"]')?.getAttribute('aria-valuenow'),
      fill: document.querySelector('[role="progressbar"][aria-label="Pengisian bahan bakar"]')?.getAttribute('aria-valuenow'), visibility: document.visibilityState, frames: window.__qaFrames.length }));
    output.samples.push({ wallMs: Date.now() - start, ...sample }); console.log(JSON.stringify(output.samples.at(-1)));
    if (sample.fuel === '50' && sample.fill === undefined) break;
  }
  output.frameStats = await page.evaluate(() => { const f = window.__qaFrames; return { count: f.length, meanMs: f.reduce((a, b) => a + b, 0) / f.length, maxMs: Math.max(...f), over250ms: f.filter(x => x > 250).length }; });
  output.graphics = await page.evaluate(() => {
    const canvas = document.querySelector('.revo-scene canvas'); const gl = canvas?.getContext('webgl2');
    const debug = gl?.getExtension('WEBGL_debug_renderer_info');
    return { renderer: debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : null, intrinsic: canvas && [canvas.width, canvas.height], css: canvas && [canvas.clientWidth, canvas.clientHeight] };
  });
})().catch(error => { output.error = error.stack; console.error(error.message); process.exitCode = 1; }).finally(async () => {
  if (browser) await browser.close(); server.kill(); serverLog.end();
  fs.writeFileSync(path.join(root, 'outputs/validation', `qa19-clock-${label}.json`), JSON.stringify(output, null, 2) + '\n');
});
