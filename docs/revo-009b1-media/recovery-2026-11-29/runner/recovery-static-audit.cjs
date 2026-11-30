const fs = require('node:fs');
const path = require('node:path');
const config = require('./recovery-current.json');
const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]);
const relative = file => path.relative(config.repo, file).replace(/\\/g, '/');
const sources = walk(path.join(config.repo, 'src')).filter(x => /\.(tsx?|css)$/.test(x));
const routes = sources.filter(x => /src[\\/]app[\\/].*[\\/]page\.tsx$/.test(x)).map(file => ({ path: relative(file), source: fs.readFileSync(file, 'utf8') }));
const candidates = [...sources.filter(x => /\.tsx?$/.test(x)), path.join(config.repo, 'next.config.ts')];
const patterns = [ /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/, /\b(?:ghp_|github_pat_)[A-Za-z0-9_]{30,}/, /\bAKIA[A-Z0-9]{16}\b/ ];
const secretPatternFindings = [];
for (const file of candidates) fs.readFileSync(file, 'utf8').split(/\r?\n/).forEach((line, i) => {
  if (patterns.some(pattern => pattern.test(line))) secretPatternFindings.push({ file: relative(file), line: i + 1 });
});
const sizes = sources.filter(x => /\.tsx?$/.test(x)).map(file => ({ path: relative(file), lines: fs.readFileSync(file, 'utf8').split(/\r?\n/).length })).sort((a, b) => b.lines - a.lines);
const versions = Object.fromEntries(['next', 'react', 'react-dom', 'three', '@react-three/fiber', '@react-three/drei', '@playwright/test', 'vitest', 'typescript'].map(name => [name, JSON.parse(fs.readFileSync(path.join(config.repo, 'node_modules', name, 'package.json'), 'utf8')).version]));
const facts = { checkedAt: new Date().toISOString(), node: process.version, versions, sourceFiles: sources.length, routes, largestTypeScriptFiles: sizes.slice(0, 12),
  secretPatternReview: { scope: 'Private-key headers, GitHub access-token patterns and AWS access-key IDs in application TS/TSX + next.config.ts; content never printed. This is a limited pattern check, not a full secret-scanning or security certification.', files: candidates.length, findings: secretPatternFindings },
  boundaries: { steam: { schema: 2, key: 'revo:industry-1:progress', persistence: 'localStorage' }, electric: { schema: 3, key: 'revo:industry-2:progress', stages: ['briefing', 'explore', 'assembly', 'experiment'], persistence: 'localStorage' } } };
fs.writeFileSync(path.join(config.out, 'architecture-audit.json'), JSON.stringify(facts, null, 2) + '\n');
const summarySource = fs.readFileSync(path.join(__dirname, 'summarize-qa19.cjs'), 'utf8')
  .replace("'qa19-batch-state.json'", "'recovery-batch-state.json'")
  .replace("complete ? 'qa19-summary.json' : 'qa19-progress-summary.json'", "complete ? 'recovery-summary.json' : 'recovery-progress-summary.json'");
const summaryRunner = path.join(__dirname, 'recovery-summarize.cjs');
if (!fs.existsSync(summaryRunner)) fs.writeFileSync(summaryRunner, summarySource);
console.log(JSON.stringify({ routes: routes.map(x => x.path), versions, largestFiles: sizes.slice(0, 3), secretPatternFindings: secretPatternFindings.length }));
