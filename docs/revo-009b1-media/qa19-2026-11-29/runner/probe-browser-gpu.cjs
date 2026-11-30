const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('../REVO-LAB/node_modules/playwright');
const qa = require('./qa19-browser.cjs');
(async () => {
  const args = process.argv.slice(2);
  const browser = await chromium.launch({ executablePath: qa.executablePath, headless: true, args });
  try {
    const page = await browser.newPage();
    const graphics = await page.evaluate(() => {
      const context = document.createElement('canvas').getContext('webgl2');
      if (!context) return { available: false };
      const debug = context.getExtension('WEBGL_debug_renderer_info');
      return { available: true, renderer: debug ? context.getParameter(debug.UNMASKED_RENDERER_WEBGL) : context.getParameter(context.RENDERER), version: context.getParameter(context.VERSION) };
    });
    const result = { browser: qa.identity, args, graphics };
    fs.writeFileSync(path.resolve(__dirname, '../outputs/validation/qa19-gpu-probe.json'), JSON.stringify(result, null, 2));
    console.log(JSON.stringify(result));
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
