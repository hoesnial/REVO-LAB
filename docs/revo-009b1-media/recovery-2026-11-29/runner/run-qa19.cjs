const fs = require('node:fs');
const path = require('node:path');
const { spawn, execFileSync } = require('node:child_process');
const crypto = require('node:crypto');
const qaBrowser = require('./qa19-browser.cjs');
const root = path.resolve(__dirname, '..');
const cwd = path.join(root, 'REVO-LAB');
const validation = path.join(root, 'outputs/validation');
const label = process.argv[2] ?? 'targeted';
const mode = process.argv[3] ?? 'targeted';
if (!/^[a-z0-9-]+$/.test(label)) throw new Error('Invalid run label');
const prior = JSON.parse(fs.readFileSync(path.join(validation, 'qa65-summary.json'), 'utf8'));
const failed = prior.cases.filter(x => ['failed', 'timedOut'].includes(x.status));
const escape = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const selection = ['full', 'list-full'].includes(mode) ? [] : mode === 'file' ? process.argv.slice(4) : ['--grep', failed.map(x => escape(x.title)).join('|')];
const env = { ...process.env, ...(qaBrowser.executablePath ? { REVO_BROWSER_EXECUTABLE: qaBrowser.executablePath } : {}), PLAYWRIGHT_BROWSERS_PATH: path.join(__dirname, 'playwright-browsers'),
  PLAYWRIGHT_JSON_OUTPUT_NAME: path.join(validation, `qa19-${label}.json`), REVO_QA_LABEL: label, NEXT_TELEMETRY_DISABLED: '1' };
const cli = ['node_modules/@playwright/test/cli.js', 'test', '--config', 'playwright.revo.config.ts', ...selection, ...(mode === 'file' ? ['--max-failures', '1'] : [])];
if (mode.startsWith('list')) {
  const output = execFileSync(process.execPath, [...cli, '--list'], { cwd, encoding: 'utf8', env });
  fs.writeFileSync(path.join(validation, `qa19-${label}-tests.log`), output); console.log(output); process.exit(0);
}
const before = JSON.parse(fs.readFileSync(path.join(__dirname, 'qa19-before.json'), 'utf8'));
const helperPaths = fs.readdirSync(path.join(cwd, 'tests/helpers')).filter(x => x.endsWith('.ts')).map(x => 'tests/helpers/' + x);
const paths = [...new Set([...before.files.map(x => x.path), 'src/lib/simulation/clock.ts', 'tests/revo-clock.test.ts', 'eslint.config.mjs', ...helperPaths])];
const source = paths.map(p => ({ path: p, sha256: crypto.createHash('sha256').update(fs.readFileSync(path.join(cwd, p))).digest('hex') }));
const digest = rows => crypto.createHash('sha256').update(JSON.stringify(rows)).digest('hex');
fs.writeFileSync(path.join(validation, `qa19-${label}-source.json`), JSON.stringify({ browser: qaBrowser.identity, buildId: fs.readFileSync(path.join(cwd, '.next/BUILD_ID'), 'utf8').trim(), sourceDigest: digest(source), applicationDigest: digest(source.filter(x => !x.path.startsWith('tests/'))), supportDigest: digest(source.filter(x => x.path.startsWith('tests/helpers/'))), files: source }, null, 2) + '\n');
const log = fs.createWriteStream(path.join(validation, `qa19-${label}.log`));
const serverLog = fs.createWriteStream(path.join(validation, `qa19-${label}-server.log`));
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', '3001'], { cwd, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], env });
server.stdout.pipe(serverLog, { end: false }); server.stderr.pipe(serverLog, { end: false });
let serverClosed = false, tester;
server.on('exit', () => { serverClosed = true; });
function cleanup() { if (tester && tester.exitCode === null) tester.kill(); if (!serverClosed) server.kill(); }
process.on('SIGINT', () => { cleanup(); process.exit(130); });
process.on('SIGTERM', () => { cleanup(); process.exit(143); });
(async () => {
  let ready = false;
  for (let i = 0; i < 60; i++) {
    if (serverClosed) throw new Error('Owned production server exited before readiness');
    try { ready = (await fetch('http://127.0.0.1:3001/revo-lab', { signal: AbortSignal.timeout(1000) })).ok; } catch {}
    if (ready) break;
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  if (!ready) throw new Error('Server not ready');
  tester = spawn(process.execPath, [...cli, '--output', `test-results/revo/qa19-${label}-artifacts`, '--reporter', `list,json,${path.join(__dirname, 'qa19-reporter.cjs')}`], { cwd, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], env });
  for (const stream of [tester.stdout, tester.stderr]) stream.on('data', chunk => { process.stdout.write(chunk); log.write(chunk); });
  process.exitCode = await new Promise((resolve, reject) => { tester.on('error', reject); tester.on('exit', code => resolve(code ?? 1)); });
})().catch(error => { console.error(error); log.write(error.stack + '\n'); process.exitCode = 1; }).finally(() => { cleanup(); log.end(); serverLog.end(); });
