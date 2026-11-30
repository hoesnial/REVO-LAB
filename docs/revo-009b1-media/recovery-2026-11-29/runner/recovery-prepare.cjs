const fs = require('node:fs');
const path = require('node:path');
const config = require('./recovery-current.json');
const verified = JSON.parse(fs.readFileSync(path.join(config.out, 'package-verification.json'), 'utf8'));
if (verified.overlayMismatches.length || verified.verifiedPayloadFiles !== 691) throw new Error('Recovery verification incomplete');
const source = fs.readFileSync(path.join(__dirname, 'run-qa19-batches.cjs'), 'utf8')
  .replace("'qa19-batch-state.json'", "'recovery-batch-state.json'")
  .replace('`full-b${', '`recovery-1129-b${');
const runner = path.join(__dirname, 'recovery-batches.cjs');
if (fs.existsSync(runner)) throw new Error('New recovery runner already exists');
fs.writeFileSync(runner, source);
const mediaRoot = path.join(config.repo, 'test-results/revo');
const copied = [];
for (const entry of fs.readdirSync(mediaRoot, { withFileTypes: true })) {
  if (!entry.isDirectory() || entry.name.includes('artifacts') || entry.name.startsWith('qa19-')) continue;
  const target = path.join(config.out, 'preserved-generated-media', entry.name);
  fs.cpSync(path.join(mediaRoot, entry.name), target, { recursive: true, errorOnExist: true, force: false });
  copied.push(entry.name);
}
fs.writeFileSync(path.join(config.out, 'preserved-generated-media.json'), JSON.stringify({ copied, reason: 'Preserve existing shared screenshot/video output before fresh tests overwrite their fixed filenames; unique historical trace/artifact directories remain untouched.' }, null, 2));
console.log(JSON.stringify({ recoveryReady: true, overlayReapplied: false, preservedMediaDirectories: copied }));
