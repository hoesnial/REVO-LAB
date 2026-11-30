const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const root = path.resolve(__dirname, '..'), cwd = path.join(root, 'REVO-LAB');
const out = path.join(root, 'outputs/validation');
const commands = [
  ['typecheck', ['node_modules/typescript/bin/tsc', '--noEmit']],
  ['lint', ['node_modules/eslint/bin/eslint.js', '.']],
  ['vitest', ['node_modules/vitest/vitest.mjs', 'run', '--reporter=json', '--outputFile=../outputs/validation/qa19-vitest-final.json']],
  ['build', ['node_modules/next/dist/bin/next', 'build']],
];
const requested = process.argv.slice(2);
const reportPath = path.join(out, 'qa19-checks.json');
const results = requested.length && fs.existsSync(reportPath) ? JSON.parse(fs.readFileSync(reportPath, 'utf8')).filter(x => !requested.includes(x.name)) : [];
(async () => {
  for (const [name, args] of commands) {
    if (requested.length && !requested.includes(name)) continue;
    console.log(`Starting ${name}`);
    const log = fs.createWriteStream(path.join(out, `qa19-${name}.log`));
    const start = Date.now();
    const child = spawn(process.execPath, args, { cwd, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' } });
    for (const stream of [child.stdout, child.stderr]) stream.on('data', data => { log.write(data); if (name !== 'vitest') process.stdout.write(data); });
    const code = await new Promise((resolve, reject) => { child.on('error', reject); child.on('exit', resolve); });
    log.end(); results.push({ name, args, code, durationMs: Date.now() - start });
    fs.writeFileSync(path.join(out, 'qa19-checks.json'), JSON.stringify(results, null, 2) + '\n');
    console.log(`${name}: ${code === 0 ? 'PASS' : 'FAIL'}`);
    if (code !== 0) { process.exitCode = 1; break; }
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
