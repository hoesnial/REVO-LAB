const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const cwd = path.join(root, 'REVO-LAB');
const validation = path.join(root, 'outputs/validation');
const logPath = path.join(validation, 'playwright-remaining-65.log');
if (fs.existsSync(logPath)) fs.copyFileSync(logPath, path.join(__dirname, 'remaining-65-first-interrupted.log'));
const log = fs.createWriteStream(logPath);
const serverLog = fs.createWriteStream(path.join(validation, 'remaining-65-server.log'));
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', '3001'], {
  cwd, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' },
});
server.stdout.pipe(serverLog, { end: false });
server.stderr.pipe(serverLog, { end: false });
let tester;
let serverClosed = false;
server.on('exit', () => { serverClosed = true; });
const cleanup = () => {
  if (tester && tester.exitCode === null) tester.kill();
  if (!serverClosed) server.kill();
};
process.on('SIGINT', () => { cleanup(); process.exit(130); });
process.on('SIGTERM', () => { cleanup(); process.exit(143); });
(async () => {
  let ready = false;
  for (let attempt = 0; attempt < 60; attempt++) {
    if (serverClosed) throw new Error('Production server exited before readiness; inspect remaining-65-server.log');
    try { const response = await fetch('http://127.0.0.1:3001/revo-lab', { signal: AbortSignal.timeout(1000) }); ready = response.ok; } catch {}
    if (ready) break;
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  if (!ready) throw new Error('Production server did not become ready');
  console.log('Production server ready; starting all 65 remaining tests.');
  const files = JSON.parse(fs.readFileSync(path.join(__dirname, 'remaining-65-files.json'), 'utf8'));
  tester = spawn(process.execPath, [
    'node_modules/@playwright/test/cli.js', 'test', '--config', 'playwright.revo.config.ts', ...files,
    '--output', 'test-results/revo/remaining-65-artifacts',
    '--reporter', `list,json,${path.join(__dirname, 'remaining-65-reporter.cjs')}`,
  ], {
    cwd, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'],
    env: {
      ...process.env,
      PLAYWRIGHT_BROWSERS_PATH: path.join(__dirname, 'playwright-browsers'),
      PLAYWRIGHT_JSON_OUTPUT_NAME: path.join(validation, 'playwright-remaining-65.json'),
    },
  });
  for (const stream of [tester.stdout, tester.stderr]) stream.on('data', chunk => { process.stdout.write(chunk); log.write(chunk); });
  const result = await new Promise((resolve, reject) => { tester.on('error', reject); tester.on('exit', code => resolve(code ?? 1)); });
  log.end();
  cleanup();
  serverLog.end();
  process.exitCode = result;
})().catch(error => { console.error(error); cleanup(); log.end(); serverLog.end(); process.exitCode = 1; });
