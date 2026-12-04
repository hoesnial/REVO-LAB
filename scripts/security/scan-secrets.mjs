import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, lstatSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
// Scan the exact tracked + unignored source set; never copy ignored local credentials.
const stage = mkdtempSync(path.join(tmpdir(), "revo-source-scan-"));
try {
  const files = [...new Set(execFileSync("git", ["ls-files", "-co", "--exclude-standard", "-z"], { encoding: "utf8" }).split("\0").filter(Boolean))];
  let count = 0;
  for (const file of files) {
    if (!/\.(?:[cm]?[jt]sx?|json|md|css|ya?ml|toml|txt)$/.test(file) && file !== ".env.example" && file !== ".gitignore") continue;
    if (!lstatSync(file).isFile()) continue;
    const target = path.join(stage, file); mkdirSync(path.dirname(target), { recursive: true }); copyFileSync(file, target); count++;
  }
  mkdirSync("docs/uts2/evidence", { recursive: true });
  const scan = spawnSync("gitleaks", ["dir", stage, "--redact", "--no-banner", "--report-format", "json", "--report-path", path.resolve("docs/uts2/evidence/gitleaks.json")], { stdio: "inherit" });
  console.log(`Source text files scanned: ${count}. Ignored runtime secrets excluded by Git.`);
  if (scan.error) throw scan.error;
  process.exitCode = scan.status ?? 1;
} finally { rmSync(stage, { recursive: true, force: true }); }
