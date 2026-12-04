import { mkdirSync, writeFileSync, existsSync, readFileSync, chmodSync } from "node:fs";
import { randomBytes, scryptSync, generateKeyPairSync } from "node:crypto";
import { execFileSync } from "node:child_process";
import path from "node:path";

const directory = path.resolve(".local/uts2");
if (existsSync(path.join(directory, "lab.json"))) {
  console.log("Lab sudah tersedia; konfigurasi dan kredensial lama dipertahankan.");
  process.exit(0);
}
mkdirSync(directory, { recursive: true, mode: 0o700 });
process.umask(0o077);
const secret = () => randomBytes(32).toString("hex");
const ca = path.join(directory, "ca.pem");
execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:3072", "-nodes", "-keyout", path.join(directory, "ca.key"), "-out", ca, "-days", "30", "-subj", "/CN=REVO isolated UTS2 lab CA"], { stdio: "ignore" });
const config = path.join(directory, "certificate.cnf");
writeFileSync(config, "[req]\ndistinguished_name=dn\nreq_extensions=ext\n[dn]\n[ext]\nsubjectAltName=DNS:localhost,IP:127.0.0.1\nbasicConstraints=CA:FALSE\nkeyUsage=digitalSignature,keyEncipherment\nextendedKeyUsage=serverAuth\n");
execFileSync("openssl", ["req", "-new", "-newkey", "rsa:3072", "-nodes", "-keyout", path.join(directory, "server.key"), "-out", path.join(directory, "server.csr"), "-subj", "/CN=localhost", "-config", config], { stdio: "ignore" });
execFileSync("openssl", ["x509", "-req", "-in", path.join(directory, "server.csr"), "-CA", ca, "-CAkey", path.join(directory, "ca.key"), "-CAcreateserial", "-out", path.join(directory, "server.pem"), "-days", "30", "-extfile", config, "-extensions", "ext"], { stdio: "ignore" });
const definitions = [
  ["student-a", "student", "demo-a", [1,2,3,4]],
  ["student-b", "student", "demo-a", [1,2,3,4]],
  ["student-other", "student", "demo-b", [1,2,3,4]],
  ["student-limited", "student", "demo-a", [1]],
  ["teacher-a", "teacher", "demo-a", [1,2,3,4]],
  ["teacher-other", "teacher", "demo-b", [1,2,3,4]],
  ["admin", "admin", "demo-admin", [1,2,3,4]],
  ["auditor", "auditor", "demo-a", [1,2,3,4]],
];
const credentials = [];
const accounts = definitions.map(([sub, role, cohort, industries]) => {
  const password = randomBytes(18).toString("base64url"); const salt = secret();
  credentials.push({ username: sub, password });
  return { sub, role, cohort, industries, active: true, salt, hash: scryptSync(password, salt, 64, { N: 32768, maxmem: 64 * 1024 * 1024 }).toString("hex") };
});
const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 3072 });
const jwk = privateKey.export({ format: "jwk" }); jwk.kid = secret(); jwk.use = "sig"; jwk.alg = "RS256";
const lab = { clientSecret: secret(), encryptionKey: secret(), auditKey: secret(), cookieKeys: [secret(), secret()], jwks: { keys: [jwk] }, accounts };
writeFileSync(path.join(directory, "lab.json"), JSON.stringify(lab, null, 2));
writeFileSync(path.join(directory, "credentials.json"), JSON.stringify(credentials, null, 2));
writeFileSync(path.resolve(".env.security.local"), [
  "REVO_SECURITY_ORIGIN=https://localhost:3001", "REVO_OIDC_ISSUER=https://localhost:3443", "REVO_OIDC_CLIENT_ID=revo-uts2",
  `REVO_OIDC_CLIENT_SECRET=${lab.clientSecret}`, `REVO_ENCRYPTION_KEY=${lab.encryptionKey}`, `REVO_AUDIT_KEY=${lab.auditKey}`,
  `REVO_SECURITY_DIRECTORY=${path.join(directory, "data")}`, `NODE_EXTRA_CA_CERTS=${ca}`, "",
].join("\n"));
chmodSync(path.resolve(".env.security.local"), 0o600);
console.log("Lab dibuat. Kredensial sintetis: .local/uts2/credentials.json (jangan commit). CA berlaku 30 hari; tidak dipasang ke trust store sistem.");
// Read back only to verify generated JSON; never print secrets.
JSON.parse(readFileSync(path.join(directory, "lab.json"), "utf8"));
