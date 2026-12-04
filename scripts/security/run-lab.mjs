import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
const config = Object.fromEntries(readFileSync(".env.security.local", "utf8").split("\n").filter(Boolean).map(line => { const at = line.indexOf("="); return [line.slice(0, at), line.slice(at + 1)]; }));
const env = { ...process.env, ...config };
const idp = spawn(process.execPath, ["scripts/security/idp.mjs"], { env, stdio: "inherit" });
const next = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "--hostname", "127.0.0.1", "--port", "3001", "--experimental-https", "--experimental-https-key", path.resolve(".local/uts2/server.key"), "--experimental-https-cert", path.resolve(".local/uts2/server.pem"), "--experimental-https-ca", path.resolve(".local/uts2/ca.pem")], { env, stdio: "inherit" });
function stop() { idp.kill("SIGTERM"); next.kill("SIGTERM"); }
process.on("SIGINT", stop); process.on("SIGTERM", stop);
idp.on("exit", () => next.kill("SIGTERM")); next.on("exit", () => idp.kill("SIGTERM"));
