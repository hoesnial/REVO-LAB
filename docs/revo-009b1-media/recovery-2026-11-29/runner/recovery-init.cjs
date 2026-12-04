const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..'), repo = path.join(root, 'REVO-LAB');
const configFile = path.join(__dirname, 'recovery-current.json');
if (fs.existsSync(configFile)) throw new Error('Recovery run already initialized; inspect its state before starting another');
const id = 'recovery-2026-11-29-01', out = path.join(root, 'outputs', id);
if (fs.existsSync(out)) throw new Error('Evidence directory already exists');
fs.mkdirSync(out, { recursive: true });
const git = args => execFileSync('git', ['-c', 'safe.directory=' + repo.replace(/\\/g, '/'), ...args], { cwd: repo, encoding: 'utf8' });
const config = { id, root, repo, out, startedAt: new Date().toISOString(), clientDate: '2026-11-29 Asia/Jakarta' };
fs.writeFileSync(configFile, JSON.stringify(config, null, 2) + '\n');
const hash = file => new Promise((resolve, reject) => {
  const digest = crypto.createHash('sha256'), stream = fs.createReadStream(file);
  stream.on('data', data => digest.update(data)); stream.on('error', reject); stream.on('end', () => resolve(digest.digest('hex')));
});
(async () => {
  const status = git(['status', '--porcelain=v1', '-uall']);
  const files = [...new Set(git(['ls-files', '-z', '--cached', '--others', '--exclude-standard']).split('\0').filter(Boolean))];
  const rows = [];
  for (const relative of files) {
    const file = path.join(repo, relative);
    if (fs.existsSync(file) && fs.statSync(file).isFile()) rows.push({ path: relative, bytes: fs.statSync(file).size, sha256: await hash(file) });
  }
  const snapshot = { ...config, branch: git(['branch', '--show-current']).trim(), head: git(['rev-parse', 'HEAD']).trim(),
    remotes: git(['remote', '-v']).trim(), remoteNow: git(['ls-remote', '--symref', 'origin', 'HEAD', 'refs/heads/main']).trim(),
    status, buildIdBefore: fs.readFileSync(path.join(repo, '.next/BUILD_ID'), 'utf8').trim(), files: rows };
  fs.writeFileSync(path.join(out, 'workspace-before.json'), JSON.stringify(snapshot, null, 2) + '\n');
  fs.writeFileSync(path.join(out, 'working-tree-before.patch'), git(['diff', '--binary', 'HEAD']));
  fs.writeFileSync(path.join(out, 'index-before.patch'), git(['diff', '--cached', '--binary', 'HEAD']));
  console.log(JSON.stringify({ id, branch: snapshot.branch, head: snapshot.head, files: rows.length, sourceFiles: rows.filter(x => x.path.startsWith('src/')).length, out }));
})().catch(error => { console.error(error); process.exitCode = 1; });
