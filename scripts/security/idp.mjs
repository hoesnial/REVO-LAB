// Isolated loopback identity provider. Not a production IdP.
import https from "node:https";
import { readFileSync } from "node:fs";
import { scryptSync, timingSafeEqual, randomBytes } from "node:crypto";
import Provider from "oidc-provider";
const root = new URL("../../.local/uts2/", import.meta.url);
const lab = JSON.parse(readFileSync(new URL("lab.json", root), "utf8"));
const issuer = "https://localhost:3443";
const provider = new Provider(issuer, {
  clients: [{ client_id: "revo-uts2", client_secret: lab.clientSecret, redirect_uris: ["https://localhost:3001/api/security/auth/callback"], response_types: ["code"], grant_types: ["authorization_code"], token_endpoint_auth_method: "client_secret_post" }],
  jwks: lab.jwks,
  cookies: { keys: lab.cookieKeys },
  claims: { openid: ["sub"], revo: ["role", "cohort", "industries", "active"] },
  scopes: ["openid", "revo"],
  pkce: { required: () => true },
  features: { devInteractions: { enabled: false }, claimsParameter: { enabled: true } },
  ttl: { IdToken: 3600, AccessToken: 300, AuthorizationCode: 60, Interaction: 300, Session: 3600, Grant: 3600 },
  interactions: { url: (_ctx, interaction) => `/interaction/${interaction.uid}` },
  async findAccount(_ctx, sub) {
    const account = lab.accounts.find(item => item.sub === sub);
    if (!account) return undefined;
    return { accountId: sub, async claims() { return { sub, role: account.role, cohort: account.cohort, industries: account.industries, active: account.active }; } };
  },
});
const forms = new Map();
let attempts = 0; let reset = Date.now() + 60_000;
const callback = provider.callback();
const server = https.createServer({ key: readFileSync(new URL("server.key", root)), cert: readFileSync(new URL("server.pem", root)) }, async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  // Keep a concrete Origin on same-origin HTML form POSTs; never allow Origin:null.
  res.setHeader("Referrer-Policy", "strict-origin");
  res.setHeader("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; form-action 'self' https://localhost:3001; frame-ancestors 'none'; base-uri 'none'");
  try {
    const url = new URL(req.url, issuer);
    if (!/^\/interaction\/[\w-]+$/.test(url.pathname)) return callback(req, res);
    const details = await provider.interactionDetails(req, res);
    for (const [key, entry] of forms) if (entry.expires < Date.now()) forms.delete(key);
    if (details.prompt.name === "consent") {
      const grant = details.grantId ? await provider.Grant.find(details.grantId) : new provider.Grant({ accountId: details.session.accountId, clientId: details.params.client_id });
      grant.addOIDCScope("openid revo"); grant.addOIDCClaims(["sub", "role", "cohort", "industries", "active"]);
      const grantId = await grant.save();
      return provider.interactionFinished(req, res, { consent: { grantId } }, { mergeWithLastSubmission: true });
    }
    if (req.method === "GET") {
      const csrf = randomBytes(32).toString("hex"); forms.set(details.uid, { csrf, expires: Date.now() + 300_000 });
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.end(`<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>REVO Lab OIDC</title><style>body{font:18px system-ui;background:#f7f3e8;color:#163c2e;max-width:440px;padding:24px;margin:8vh auto}label{display:grid;gap:8px;margin:20px 0}input,button{font:inherit;padding:12px;max-width:100%;box-sizing:border-box}button{background:#ffdc00;border:1px solid #163c2e;border-radius:8px}</style><h1>REVO Lab OIDC</h1><p>Identitas sintetis · Lab lokal terisolasi</p><form method="post"><input type="hidden" name="csrf" value="${csrf}"><label>Username<input name="username" required autocomplete="username" maxlength="100"></label><label>Password<input name="password" type="password" required autocomplete="current-password" maxlength="100"></label><button>Masuk ke REVO</button></form></html>`);
      return;
    }
    if (req.method !== "POST" || req.headers.origin !== issuer || !req.headers["content-type"]?.startsWith("application/x-www-form-urlencoded")) { res.writeHead(403); res.end("Permintaan ditolak"); return; }
    if (Date.now() > reset) { attempts = 0; reset = Date.now() + 60_000; }
    if (++attempts > 30) { res.writeHead(429); res.end("Coba lagi nanti"); return; }
    let raw = "";
    for await (const chunk of req) { raw += chunk.toString(); if (Buffer.byteLength(raw) > 4096) { res.writeHead(413); res.end(); return; } }
    const body = new URLSearchParams(raw); const form = forms.get(details.uid); forms.delete(details.uid);
    if (!form || body.get("csrf") !== form.csrf) { res.writeHead(403); res.end("Permintaan ditolak"); return; }
    const account = lab.accounts.find(item => item.sub === body.get("username"));
    const candidate = scryptSync(body.get("password") || "", account?.salt || "invalid-account", 64, { N: 32768, maxmem: 64 * 1024 * 1024 });
    if (!account || !timingSafeEqual(candidate, Buffer.from(account.hash, "hex"))) {
      // A standard OIDC error return lets the relying party audit failed authentication
      // without disclosing the attempted username or credential.
      return provider.interactionFinished(req, res, { error: "access_denied", error_description: "Authentication failed" }, { mergeWithLastSubmission: false });
    }
    return provider.interactionFinished(req, res, { login: { accountId: account.sub } }, { mergeWithLastSubmission: false });
  } catch { if (!res.headersSent) res.writeHead(400); res.end("Permintaan identitas gagal"); }
});
server.requestTimeout = 10_000;
server.headersTimeout = 10_000;
server.listen(3443, "127.0.0.1", () => console.log("IdP lab: https://localhost:3443 (akun sintetis; memori sementara)"));
