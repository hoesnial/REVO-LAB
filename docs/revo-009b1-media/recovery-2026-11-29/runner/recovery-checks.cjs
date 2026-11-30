const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const config = require('./recovery-current.json');
const label = process.argv[2] || 'initial';
if (!/^[a-z0-9-]+$/.test(label)) throw new Error('Invalid check label');
const report = path.join(config.out, label + '-checks.json');
if (fs.existsSync(report)) throw new Error('Keep prior results; use a new check label');
const commands = [
  ['typecheck', ['node_modules/typescript/bin/tsc', '--noEmit']],
  ['lint', ['node_modules/eslint/bin/eslint.js', '.']],
  ['vitest', ['node_modules/vitest/vitest.mjs', 'run', '--reporter=json', '--outputFile=' + path.join(config.out, label + '-vitest.json')]],
  ['build', ['node_modules/next/dist/bin/next', 'build']],
  ['audit-production', [path.join(path.dirname(process.execPath), 'node_modules/npm/bin/npm-cli.js'), 'audit', '--omit=dev', '--json']],
];
(async () => {
  const rows = [];
  for (const [name, args] of commands) {
    console.log('Starting fresh ' + name);
    const log = fs.createWriteStream(path.join(config.out, label + '-' + name + '.log'));
    const startedAt = new Date().toISOString(), started = Date.now();
    const child = spawn(process.execPath, args, { cwd: config.repo, windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' } });
    for (const stream of [child.stdout, child.stderr]) stream.on('data', chunk => { log.write(chunk); if (name !== 'vitest' && name !== 'audit-production') process.stdout.write(chunk); });
    const code = await new Promise((resolve, reject) => { child.on('error', reject); child.on('exit', resolve); });
    await new Promise(resolve => log.end(resolve));
    rows.push({ name, args, code, startedAt, durationMs: Date.now() - started });
    fs.writeFileSync(report, JSON.stringify(rows, null, 2) + '\n');
    console.log(name + ': ' + (code === 0 ? 'PASS' : 'FAIL'));
    if (code !== 0) { process.exitCode = 1; break; }
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
