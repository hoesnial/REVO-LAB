const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const cfg = require('./recovery-current.json');
const before = JSON.parse(fs.readFileSync(path.join(cfg.out, 'workspace-before.json'), 'utf8'));
const git = args => execFileSync('git', ['-c', 'safe.directory=' + cfg.repo.replace(/\\/g, '/'), ...args], { cwd: cfg.repo, encoding: 'utf8' });
const hash = file => new Promise((resolve, reject) => { const digest = crypto.createHash('sha256'); const stream = fs.createReadStream(file); stream.on('data', value => digest.update(value)); stream.on('error', reject); stream.on('end', () => resolve(digest.digest('hex'))); });
(async () => {
  const changedOriginalFiles = [];
  for (const old of before.files) {
    const file = path.join(cfg.repo, old.path);
    if (!fs.existsSync(file) || await hash(file) !== old.sha256) changedOriginalFiles.push(old.path);
  }
  const originalSet = new Set(before.files.map(x => x.path));
  const added = [...new Set(git(['ls-files', '-z', '--cached', '--others', '--exclude-standard']).split('\0').filter(Boolean))].filter(x => !originalSet.has(x));
  const documents = ['REVO-PROJECT-STATUS.md', 'REVO-009B1-RECOVERY-REPORT.md', 'REVO-REGRESSION-TEST-REPORT.md', 'REVO-NEXT-DEVELOPMENT-PLAN.md'];
  const allowed = added.every(file => documents.some(name => file === 'docs/' + name) || file.startsWith('docs/revo-009b1-media/recovery-2026-11-29/'));
  const packageRecord = JSON.parse(fs.readFileSync(path.join(cfg.out, 'package-verification.json'), 'utf8'));
  const packageUnchanged = await hash(packageRecord.package) === packageRecord.sha256;
  const head = git(['rev-parse', 'HEAD']).trim(), branch = git(['branch', '--show-current']).trim();
  const indexUnchanged = git(['diff', '--cached', '--binary', 'HEAD']) === fs.readFileSync(path.join(cfg.out, 'index-before.patch'), 'utf8');
  git(['diff', '--check', 'HEAD']);
  const linkErrors = [], whitespaceErrors = [];
  for (const name of documents) {
    const file = path.join(cfg.repo, 'docs', name), text = fs.readFileSync(file, 'utf8');
    if (/[ \t]+$/m.test(text)) whitespaceErrors.push(name);
    for (const match of text.matchAll(/\]\(([^)]+)\)/g)) if (!/^(?:https?:|#)/.test(match[1]) && !fs.existsSync(path.resolve(path.dirname(file), match[1].split('#')[0]))) linkErrors.push({ name, href: match[1] });
  }
  const allowedSourceChanges = ['src/components/revo/industry-2/ElectricScene.tsx', 'playwright.revo.config.ts'];
  const unrelatedOriginalChanges = changedOriginalFiles.filter(file => !allowedSourceChanges.includes(file));
  const result = { checkedAt: new Date().toISOString(), originalFiles: before.files.length, changedOriginalFiles, allowedSourceChanges, unrelatedOriginalChanges, addedFiles: added.length, onlyApprovedDocumentationAdded: allowed, originalPackageUnchanged: packageUnchanged,
    head, branch, indexUnchanged, gitDiffCheck: 'PASS', reportLinkErrors: linkErrors, whitespaceErrors, committed: false, pushed: false, merged: false, deployed: false };
  fs.writeFileSync(path.join(cfg.out, 'final-preservation-verification.json'), JSON.stringify(result, null, 2) + '\n');
  if (unrelatedOriginalChanges.length || !allowed || !packageUnchanged || !indexUnchanged || head !== before.head || branch !== before.branch || linkErrors.length || whitespaceErrors.length) throw new Error('Final preservation check failed: ' + JSON.stringify(result));
  console.log(JSON.stringify(result));
})().catch(error => { console.error(error); process.exitCode = 1; });
