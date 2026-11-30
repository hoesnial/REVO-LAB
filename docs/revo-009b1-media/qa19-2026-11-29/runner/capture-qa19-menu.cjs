const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const qaBrowser = require('./qa19-browser.cjs');
const root = path.resolve(__dirname, '..'), repo = path.join(root, 'REVO-LAB');
const { chromium, expect } = require(path.join(repo, 'node_modules/@playwright/test'));
const shotDir = path.join(repo, 'test-results/revo/screenshots');
const executablePath = qaBrowser.executablePath || [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean)
  .flatMap(p => [path.join(p, 'Google/Chrome/Application/chrome.exe'), path.join(p, 'Microsoft/Edge/Application/msedge.exe')]).find(fs.existsSync);
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', '3001'], { cwd: repo, windowsHide: true, stdio: 'ignore' });
let browser;
(async () => {
  let ready = false;
  for (let i = 0; i < 60; i++) {
    if (server.exitCode !== null) throw new Error('Owned menu capture server exited');
    try { ready = (await fetch('http://127.0.0.1:3001/revo-lab', { signal: AbortSignal.timeout(1000) })).ok; } catch {}
    if (ready) break;
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  if (!ready) throw new Error('Capture server not ready');
  browser = await chromium.launch({ executablePath, args: ['--use-angle=swiftshader', '--enable-webgl', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const results = [];
  for (const [width, height] of [[1366, 768], [844, 390]]) {
    await page.setViewportSize({ width, height });
    await page.goto('http://127.0.0.1:3001/revo-lab');
    await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(image => image.decode().catch(() => {}))); });
    const layout = await page.evaluate(() => {
      const grid = document.querySelector('.revo-menu-era-grid');
      return { width: innerWidth, height: innerHeight, sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight,
        gridOverflow: grid.scrollHeight - grid.clientHeight, gridOverflowY: getComputedStyle(grid).overflowY, cards: [...document.querySelectorAll('.revo-menu-era-card')].filter(x => x.getClientRects().length).map(card => {
          const r = card.getBoundingClientRect(); return { x: r.x, y: r.y, right: r.right, bottom: r.bottom };
        }) };
    });
    const file = path.join(shotDir, `menu-${width}x${height}-qa19.png`);
    await page.screenshot({ path: file, animations: 'disabled' });
    results.push({ file, ...layout });
    fs.writeFileSync(path.join(root, 'outputs/validation/qa19-menu-visual-diagnostic.json'), JSON.stringify({ results, errors }, null, 2));
    assert(layout.sw <= width && layout.sh <= height);
    // The existing journey contract requires no desktop grid overflow, while
    // short landscape screens explicitly support an accessible internal list.
    if (width >= 1280) assert(layout.gridOverflow <= 1);
    else if (layout.gridOverflow > 1) assert(['auto', 'scroll'].includes(layout.gridOverflowY));
    assert.equal(layout.cards.length, 4);
    assert(layout.cards.every(r => r.x >= 0 && r.y >= 0 && r.right <= width + 1 && r.bottom <= height + 1));
    if (layout.gridOverflow > 1) {
      const scrollTop = await page.locator('.revo-menu-era-grid').evaluate(grid => { grid.scrollTop = grid.scrollHeight; return grid.scrollTop; });
      assert(scrollTop > 0);
      results.at(-1).scrollTop = scrollTop;
    }
    let readableTargets = 0;
    for (const card of await page.locator('.revo-menu-era-card').all()) {
      for (const target of [card.getByRole('heading'), card.locator('.revo-menu-era-copy p'), card.locator('.revo-primary-button,.revo-menu-era-concept')]) {
        await target.scrollIntoViewIfNeeded();
        await expect(target).toBeInViewport({ ratio: 1 });
        readableTargets++;
      }
    }
    results.at(-1).readableTargets = readableTargets;
    if (layout.gridOverflow > 1) {
      const scrolledFile = path.join(shotDir, `menu-${width}x${height}-qa19-scrolled.png`);
      await page.screenshot({ path: scrolledFile, animations: 'disabled' });
      results.at(-1).scrolledFile = scrolledFile;
    }
  }
  assert.deepEqual(errors, []);
  fs.writeFileSync(path.join(root, 'outputs/validation/qa19-menu-visual.json'), JSON.stringify({ buildId: fs.readFileSync(path.join(repo, '.next/BUILD_ID'), 'utf8').trim(),
    runtime: { browser: browser.version(), executablePath, node: process.version, platform: process.platform }, results, errors }, null, 2) + '\n');
  console.log(JSON.stringify(results, null, 2));
})().catch(e => { console.error(e); process.exitCode = 1; }).finally(async () => { if (browser) await browser.close(); server.kill(); });
