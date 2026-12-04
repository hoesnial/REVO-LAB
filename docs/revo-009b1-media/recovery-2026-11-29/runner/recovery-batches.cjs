const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawn } = require('node:child_process');
const qaBrowser = require('./qa19-browser.cjs');
const root = path.resolve(__dirname, '..'), repo = path.join(root, 'REVO-LAB');
const out = path.join(root, 'outputs/validation');
const statePath = path.join(out, 'recovery-batch-state.json');
const state = fs.existsSync(statePath) ? JSON.parse(fs.readFileSync(statePath, 'utf8')) : { runs: [] };
const old = JSON.parse(fs.readFileSync(path.join(out, 'qa65-summary.json'), 'utf8'));
const prior = JSON.parse(fs.readFileSync(path.join(out, 'verification-summary.json'), 'utf8'));
const priority = ['revo-filling.e2e.spec.ts', 'revo-journey.e2e.spec.ts', 'revo-polish.e2e.spec.ts', 'revo.e2e.spec.ts', 'revo-ui.e2e.spec.ts', 'revo-menu.e2e.spec.ts', 'revo-design.e2e.spec.ts', 'revo-exploration.e2e.spec.ts'];
const files = [...new Set([...priority, ...old.cases.map(x => x.file), ...prior.cases.map(x => x.file)])];
if (files.length !== 16) throw new Error('Unexpected full-suite file inventory');
const queue = files.map((file, index) => ({ file, index }));
const focus = process.argv.slice(2).find(x => !x.startsWith('--'));
if (focus && !files.includes(focus)) throw new Error('Unknown requested first file');
if (focus) queue.sort((a, b) => Number(b.file === focus) - Number(a.file === focus));
// Keep every original case queued, but allow media diagnostics to run last.
if (process.argv.includes('--defer-media')) queue.sort((a, b) => Number(a.file === 'revo-polish.e2e.spec.ts') - Number(b.file === 'revo-polish.e2e.spec.ts'));
const before = JSON.parse(fs.readFileSync(path.join(__dirname, 'qa19-before.json'), 'utf8'));
const helperPaths = fs.readdirSync(path.join(repo, 'tests/helpers')).filter(x => x.endsWith('.ts')).map(x => 'tests/helpers/' + x);
const paths = [...new Set([...before.files.map(x => x.path), 'src/lib/simulation/clock.ts', 'tests/revo-clock.test.ts', 'eslint.config.mjs', ...helperPaths])];
const source = paths.map(p => ({ path: p, sha256: crypto.createHash('sha256').update(fs.readFileSync(path.join(repo, p))).digest('hex') }));
const digest = rows => crypto.createHash('sha256').update(JSON.stringify(rows)).digest('hex');
const app = digest(source.filter(x => !x.path.startsWith('tests/'))), support = digest(source.filter(x => x.path.startsWith('tests/helpers/')));
const buildId = fs.readFileSync(path.join(repo, '.next/BUILD_ID'), 'utf8').trim();
function reusable(run, file) {
  try {
    const report = JSON.parse(fs.readFileSync(path.join(out, `qa19-${run.label}.json`), 'utf8'));
    const snapshot = JSON.parse(fs.readFileSync(path.join(out, `qa19-${run.label}-source.json`), 'utf8'));
    return report.stats.unexpected === 0 && report.stats.skipped === 0 && report.stats.expected > 0 && !report.errors.length
      && JSON.stringify(snapshot.browser) === JSON.stringify(qaBrowser.identity)
      && snapshot.buildId === buildId && snapshot.applicationDigest === app && snapshot.supportDigest === support
      && snapshot.files.find(x => x.path === 'tests/' + file).sha256 === source.find(x => x.path === 'tests/' + file).sha256;
  } catch { return false; }
}
(async () => {
  for (const { index, file } of queue) {
    const previous = state.runs.filter(x => x.file === file);
    const passed = previous.findLast(run => reusable(run, file));
    if (passed) { console.log(`Verified current source: ${file} (${passed.label})`); continue; }
    const label = `recovery-1129-b${String(index + 1).padStart(2, '0')}-r${String(previous.length + 1).padStart(2, '0')}`;
    const run = { file, label, startedAt: new Date().toISOString(), status: 'running' };
    state.runs.push(run); fs.writeFileSync(statePath, JSON.stringify(state, null, 2) + '\n');
    console.log(`Starting batch ${index + 1}/16: ${file} (${label})`);
    const child = spawn(process.execPath, [path.join(__dirname, 'run-qa19.cjs'), label, 'file', file], { cwd: root, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    for (const stream of [child.stdout, child.stderr]) stream.on('data', data => process.stdout.write(data));
    const code = await new Promise((resolve, reject) => { child.on('error', reject); child.on('exit', resolve); });
    run.status = code === 0 && reusable(run, file) ? 'passed' : 'failed-or-interrupted';
    run.finishedAt = new Date().toISOString(); fs.writeFileSync(statePath, JSON.stringify(state, null, 2) + '\n');
    if (run.status !== 'passed') { console.log(`Stopped for investigation: ${file}`); process.exitCode = 1; return; }
  }
  state.complete = true; state.completedAt = new Date().toISOString(); fs.writeFileSync(statePath, JSON.stringify(state, null, 2) + '\n');
  console.log('All 16 browser batches passed on the current application source.');
})().catch(error => { console.error(error); process.exitCode = 1; });
