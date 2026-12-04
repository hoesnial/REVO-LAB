import { writeFileSync, mkdirSync } from "node:fs";
const origin = process.env.REVO_DAST_ORIGIN || "https://localhost:3001";
const target = new URL(origin);
if (target.protocol !== "https:" || !["localhost", "127.0.0.1"].includes(target.hostname)) throw new Error("Only HTTPS loopback lab is authorized");
const checks = [];
const check = (name, passed, detail) => { checks.push({ name, passed, detail }); if (!passed) process.exitCode = 1; };
const page = await fetch(`${origin}/revo-lab/classroom`, { signal: AbortSignal.timeout(10_000) });
check("TLS certificate chain and hostname", page.ok, `HTTP ${page.status}; Node TLS validation enabled`);
for (const [name, expected] of [["x-content-type-options", "nosniff"], ["x-frame-options", "DENY"], ["referrer-policy", "no-referrer"]]) check(name, page.headers.get(name) === expected, page.headers.get(name));
check("CSP baseline", page.headers.get("content-security-policy")?.includes("object-src 'none'"), page.headers.get("content-security-policy"));
check("HSTS", !!page.headers.get("strict-transport-security"), page.headers.get("strict-transport-security"));
for (const endpoint of ["session", "notes", "audit"]) {
  const response = await fetch(`${origin}/api/security/${endpoint}`, { signal: AbortSignal.timeout(10_000) });
  const value = await response.json();
  check(`anonymous ${endpoint}`, response.status === 401 && value.error === "LOGIN_REQUIRED" && !value.stack, { status: response.status });
  check(`no-store ${endpoint}`, response.headers.get("cache-control") === "no-store", response.headers.get("cache-control"));
}
const method = await fetch(`${origin}/api/security/notes`, { method: "DELETE", signal: AbortSignal.timeout(10_000) });
check("unsupported method", method.status === 405, method.status);
mkdirSync("docs/uts2/evidence", { recursive: true });
writeFileSync("docs/uts2/evidence/passive-dast.json", JSON.stringify({ scope: "isolated HTTPS loopback only; bounded GET and unsupported DELETE; no user data or attack scanner", checks }, null, 2));
console.log(`${checks.filter(item => item.passed).length}/${checks.length} passive checks passed`);
