import { DatabaseSync } from "node:sqlite";
import { chmodSync, mkdirSync } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { securityConfig } from "./config";
import { digest, equal, mac, opaque, seal, unseal } from "./crypto";
import { attributesSchema, principalSchema, type Principal } from "./policy";

export type Note = { id: string; owner: string; cohort: string; industry: number; body: string; review: string; created: string };
export type AuditEvent = { actor: string; role: string; action: string; resource: string; timestamp: string; outcome: "allowed" | "denied" | "failed"; correlationId: string; cohort: string };
export type Session = { principal: Principal; csrf: string; expires: number; touched: number };
type DbNote = Omit<Note, "body" | "review"> & { content: string };
const noteAad = (note: Pick<Note, "id" | "owner" | "cohort" | "industry">) => JSON.stringify(["note", note.id, note.owner, note.cohort, note.industry]);
let cached: { filename: string; db: DatabaseSync } | undefined;

export function database() {
  const config = securityConfig();
  const filename = path.join(config.directory, "security.sqlite");
  if (cached?.filename === filename) return cached.db;
  cached?.db.close();
  mkdirSync(config.directory, { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(filename);
  chmodSync(filename, 0o600);
  db.exec(`PRAGMA journal_mode=DELETE; PRAGMA busy_timeout=5000;
    CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, content TEXT NOT NULL, expires INTEGER NOT NULL, touched INTEGER NOT NULL, subject TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS transactions (id TEXT PRIMARY KEY, content TEXT NOT NULL, expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS access (subject TEXT PRIMARY KEY, content TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS notes (id TEXT PRIMARY KEY, owner TEXT NOT NULL, cohort TEXT NOT NULL, industry INTEGER NOT NULL, content TEXT NOT NULL, created TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS audit (seq INTEGER PRIMARY KEY, event TEXT NOT NULL, previous TEXT NOT NULL, hash TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS limits (id TEXT PRIMARY KEY, hits INTEGER NOT NULL, expires INTEGER NOT NULL);`);
  cached = { filename, db };
  return db;
}
export function atomic<T>(callback: () => T): T {
  const db = database(); db.exec("BEGIN IMMEDIATE");
  try { const value = callback(); db.exec("COMMIT"); return value; }
  catch (error) { db.exec("ROLLBACK"); throw error; }
}
export function audit(event: AuditEvent) {
  const db = database();
  const previous = (db.prepare("SELECT hash FROM audit ORDER BY seq DESC LIMIT 1").get()?.hash as string) || "GENESIS";
  const content = JSON.stringify(event);
  db.prepare("INSERT INTO audit(event,previous,hash) VALUES(?,?,?)").run(content, previous, mac(previous + content, securityConfig().auditKey));
}
export function auditView() {
  const rows = database().prepare("SELECT seq,event,previous,hash FROM audit ORDER BY seq").all() as { seq: number; event: string; previous: string; hash: string }[];
  let previous = "GENESIS";
  for (const row of rows) {
    if (row.previous !== previous || !equal(row.hash, mac(previous + row.event, securityConfig().auditKey))) throw new Error("Audit integrity violation");
    previous = row.hash;
  }
  return { verified: true, count: rows.length, head: previous, events: rows.slice(-200).reverse().map(row => ({ seq: row.seq, ...JSON.parse(row.event) as AuditEvent })) };
}
export function event(actor: Principal | undefined, action: string, resource: string, outcome: AuditEvent["outcome"], correlationId: string): AuditEvent {
  return { actor: actor?.sub || "anonymous", role: actor?.role || "anonymous", cohort: actor?.cohort || "none", action, resource, outcome, timestamp: new Date().toISOString(), correlationId };
}
export function effectivePrincipal(identity: Principal): Principal {
  const row = database().prepare("SELECT content FROM access WHERE subject=?").get(identity.sub);
  return row ? principalSchema.parse({ sub: identity.sub, ...attributesSchema.parse(unseal(row.content as string, securityConfig().encryptionKey, `access:${identity.sub}`)) }) : identity;
}
export function changeAccess(subject: string, attributes: unknown, actor: Principal, correlation: string) {
  const parsed = attributesSchema.parse(attributes);
  atomic(() => {
    database().prepare("INSERT INTO access(subject,content) VALUES(?,?) ON CONFLICT(subject) DO UPDATE SET content=excluded.content").run(subject, seal(parsed, securityConfig().encryptionKey, `access:${subject}`));
    database().prepare("DELETE FROM sessions WHERE subject=?").run(subject);
    audit(event(actor, "access:change", subject, "allowed", correlation));
  });
}
export function createSession(principal: Principal, tokenExpiry: number) {
  const id = opaque(); const now = Date.now();
  const session: Session = { principal, csrf: opaque(), expires: Math.min(now + 8 * 3600_000, tokenExpiry), touched: now };
  database().prepare("DELETE FROM sessions WHERE expires < ? OR touched < ?").run(now, now - 30 * 60_000);
  database().prepare("INSERT INTO sessions VALUES(?,?,?,?,?)").run(digest(id), seal(session, securityConfig().encryptionKey, `session:${digest(id)}`), session.expires, now, principal.sub);
  return { id, ...session };
}
export function readSession(id?: string): Session | undefined {
  if (!id || !/^[\w-]{43}$/.test(id)) return;
  const hash = digest(id);
  const row = database().prepare("SELECT content,expires,touched FROM sessions WHERE id=?").get(hash);
  if (!row) return;
  if (Number(row.expires) <= Date.now() || Number(row.touched) < Date.now() - 30 * 60_000) { revoke(id); return; }
  const session = unseal<Session>(row.content as string, securityConfig().encryptionKey, `session:${hash}`);
  if (session.expires <= Date.now()) { revoke(id); return; }
  session.principal = effectivePrincipal(principalSchema.parse(session.principal));
  if (!session.principal.active) { revoke(id); return; }
  database().prepare("UPDATE sessions SET touched=? WHERE id=?").run(Date.now(), hash);
  return session;
}
export function revoke(id: string) { database().prepare("DELETE FROM sessions WHERE id=?").run(digest(id)); }
export function saveTransaction(value: unknown) {
  const id = opaque(); const now = Date.now();
  database().prepare("DELETE FROM transactions WHERE expires < ?").run(now);
  database().prepare("INSERT INTO transactions VALUES(?,?,?)").run(digest(id), seal(value, securityConfig().encryptionKey, `transaction:${digest(id)}`), now + 300_000);
  return id;
}
export function takeTransaction<T>(id: string): T | undefined {
  return atomic(() => {
    const row = database().prepare("DELETE FROM transactions WHERE id=? RETURNING content,expires").get(digest(id));
    return row && Number(row.expires) > Date.now() ? unseal<T>(row.content as string, securityConfig().encryptionKey, `transaction:${digest(id)}`) : undefined;
  });
}
export function rateLimit(key: string, max: number, windowMs = 60_000) {
  const now = Date.now(); const db = database();
  db.prepare("DELETE FROM limits WHERE expires < ?").run(now);
  const row = db.prepare("INSERT INTO limits VALUES(?,1,?) ON CONFLICT(id) DO UPDATE SET hits=hits+1 RETURNING hits").get(digest(key), now + windowMs);
  return Number(row?.hits) <= max;
}
function decodeNote(row: DbNote): Note {
  return { id: row.id, owner: row.owner, cohort: row.cohort, industry: row.industry, created: row.created, ...unseal<{ body: string; review: string }>(row.content, securityConfig().encryptionKey, noteAad(row)) };
}
export function getNote(id: string): Note | undefined {
  const row = database().prepare("SELECT * FROM notes WHERE id=?").get(id) as DbNote | undefined;
  return row ? decodeNote(row) : undefined;
}
export function listNotes(actor: Principal) {
  // SQL limits exposure before decryption; policy is still checked by the handler.
  const rows = actor.role === "teacher"
    ? database().prepare("SELECT * FROM notes WHERE cohort=? ORDER BY created DESC LIMIT 100").all(actor.cohort)
    : database().prepare("SELECT * FROM notes WHERE owner=? AND cohort=? ORDER BY created DESC LIMIT 100").all(actor.sub, actor.cohort);
  return (rows as DbNote[]).filter(row => actor.industries.includes(row.industry)).map(decodeNote);
}
export function addNote(actor: Principal, industry: number, body: string, correlation: string) {
  return atomic(() => {
    const id = randomUUID();
    database().prepare("INSERT INTO notes VALUES(?,?,?,?,?,?)").run(id, actor.sub, actor.cohort, industry, seal({ body, review: "" }, securityConfig().encryptionKey, noteAad({ id, owner: actor.sub, cohort: actor.cohort, industry })), new Date().toISOString());
    audit(event(actor, "note:create", id, "allowed", correlation));
    return getNote(id)!;
  });
}
export function reviewNote(note: Note, review: string, actor: Principal, correlation: string) {
  atomic(() => {
    database().prepare("UPDATE notes SET content=? WHERE id=?").run(seal({ body: note.body, review }, securityConfig().encryptionKey, noteAad(note)), note.id);
    audit(event(actor, "note:review", note.id, "allowed", correlation));
  });
}
