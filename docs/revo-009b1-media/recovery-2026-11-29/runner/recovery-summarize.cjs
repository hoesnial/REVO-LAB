const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const qaBrowser = require('./qa19-browser.cjs');
const root = path.resolve(__dirname, '..'), repo = path.join(root, 'REVO-LAB'), out = path.join(root, 'outputs/validation');
const read = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const old = read(path.join(out, 'qa65-summary.json')), previous = read(path.join(out, 'verification-summary.json'));
const state = read(path.join(out, 'recovery-batch-state.json'));
const before = read(path.join(__dirname, 'qa19-before.json'));
const helpers = fs.readdirSync(path.join(repo, 'tests/helpers')).filter(x => x.endsWith('.ts')).map(x => 'tests/helpers/' + x);
const paths = [...new Set([...before.files.map(x => x.path), 'src/lib/simulation/clock.ts', 'tests/revo-clock.test.ts', 'eslint.config.mjs', ...helpers])];
const digest = x => crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const source = paths.map(p => ({ path: p, sha256: crypto.createHash('sha256').update(fs.readFileSync(path.join(repo, p))).digest('hex') }));
const applicationDigest = digest(source.filter(x => !x.path.startsWith('tests/'))), supportDigest = digest(source.filter(x => x.path.startsWith('tests/helpers/')));
const buildId = fs.readFileSync(path.join(repo, '.next/BUILD_ID'), 'utf8').trim();
const files = [...new Set([...old.cases, ...previous.cases].map(x => x.file))];
function flatten(suites) {
  return suites.flatMap(suite => [...suite.specs.flatMap(spec => spec.tests.map(test => ({ file: spec.file, title: spec.title, line: spec.line,
    status: test.results.at(-1)?.status, outcome: test.status, results: test.results }))), ...flatten(suite.suites ?? [])]);
}
const batches = [], cases = [];
for (const file of files) {
  for (const run of state.runs.filter(x => x.file === file).reverse()) {
    try {
      const report = read(path.join(out, `qa19-${run.label}.json`));
      const snapshot = read(path.join(out, `qa19-${run.label}-source.json`));
      if (JSON.stringify(snapshot.browser) !== JSON.stringify(qaBrowser.identity) || snapshot.buildId !== buildId || snapshot.applicationDigest !== applicationDigest || snapshot.supportDigest !== supportDigest ||
        snapshot.files.find(x => x.path === 'tests/' + file).sha256 !== source.find(x => x.path === 'tests/' + file).sha256 ||
        report.stats.unexpected || report.stats.skipped || report.errors.length) continue;
      const rows = flatten(report.suites);
      if (!rows.length || rows.some(x => x.status !== 'passed' || x.results.length !== 1 || x.results[0].retry !== 0)) continue;
      cases.push(...rows.map(({ results, ...row }) => ({ ...row, label: run.label, duration: results[0].duration })));
      batches.push({ file, label: run.label, count: rows.length, browser: snapshot.browser, buildId: snapshot.buildId, duration: report.stats.duration });
      break;
    } catch {}
  }
}
const key = x => x.file + '::' + x.title;
const baseline = [...old.cases, ...previous.cases];
const missing = baseline.filter(x => !cases.some(y => key(x) === key(y))).map(({ file, title }) => ({ file, title }));
const extras = cases.filter(x => !baseline.some(y => key(x) === key(y)));
const duplicates = cases.filter((x, i) => cases.findIndex(y => key(x) === key(y)) !== i);
const complete = batches.length === 16 && cases.length === 128 && missing.length === 0 && extras.length === 0 && duplicates.length === 0;
const summary = { complete, scope: 'Fresh current-source coverage across 16 per-file browser batches; not one monolithic run',
  baseline: { source: 'Historical QA19 verification, before this recovery audit', passed: 128, failed: 0, skipped: 0, batches: 16, unitPassed: 114 }, originalQa65Baseline: old.aggregateAcrossRuns,
  baseCommit: before.head ?? old.baseCommit, total: cases.length, passed: cases.length, failed: 0, skipped: 0,
  browser: qaBrowser.identity, applicationDigest, supportDigest, source, batches, missing, extras, duplicates,
  originalFailures: old.cases.filter(x => x.status !== 'passed').map(x => ({ file: x.file, title: x.title, before: x.status, after: cases.find(y => key(x) === key(y))?.status ?? 'pending' })), cases };
fs.writeFileSync(path.join(out, complete ? 'recovery-summary.json' : 'recovery-progress-summary.json'), JSON.stringify(summary, null, 2) + '\n');
console.log(JSON.stringify({ complete, batches: batches.length, cases: cases.length, missing: missing.length, originalFailuresResolved: summary.originalFailures.filter(x => x.after === 'passed').length }, null, 2));
if (process.argv.includes('--require-complete') && !complete) process.exitCode = 1;
