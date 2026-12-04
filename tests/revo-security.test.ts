import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { mkdtempSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { randomBytes, randomUUID } from "node:crypto";
import { permitted, type Principal } from "../src/lib/security/policy";
import { seal, unseal } from "../src/lib/security/crypto";
import { addNote, audit, auditView, changeAccess, createSession, database, event, getNote, readSession, rateLimit, takeTransaction, saveTransaction } from "../src/lib/security/store";
import { GET, PATCH, POST } from "../src/app/api/security/[...path]/route";
import { jsonBody, sessionCookie } from "../src/lib/security/http";
import { z } from "zod";

const directory = mkdtempSync(path.join(tmpdir(), "revo-security-"));
const key = randomBytes(32).toString("hex");
const student: Principal = { sub: "student-a", role: "student", cohort: "demo-a", industries: [1,2,3,4], active: true };
const actor = (role: Principal["role"], extra: Partial<Principal> = {}): Principal => ({ ...student, sub: role, role, ...extra });
const resource = { owner: student.sub, cohort: "demo-a", industry: 2 };
beforeAll(() => {
  Object.assign(process.env, { REVO_SECURITY_ORIGIN: "https://localhost:3001", REVO_OIDC_ISSUER: "https://localhost:3443", REVO_OIDC_CLIENT_ID: "test", REVO_OIDC_CLIENT_SECRET: randomBytes(32).toString("hex"), REVO_ENCRYPTION_KEY: key, REVO_AUDIT_KEY: randomBytes(32).toString("hex"), REVO_SECURITY_DIRECTORY: directory });
});
afterAll(() => { database().close(); rmSync(directory, { recursive: true, force: true }); });

describe("RBAC plus ABAC deny default", () => {
  for (const [role, action, allowed] of [
    ["student", "note:create", true], ["student", "note:read", true], ["student", "note:review", false], ["student", "access:manage", false], ["student", "audit:read", false],
    ["teacher", "note:create", false], ["teacher", "note:read", true], ["teacher", "note:review", true], ["teacher", "access:manage", false], ["teacher", "audit:read", false],
    ["admin", "note:create", false], ["admin", "note:read", false], ["admin", "note:review", false], ["admin", "access:manage", true], ["admin", "audit:read", false],
    ["auditor", "note:create", false], ["auditor", "note:read", false], ["auditor", "note:review", false], ["auditor", "access:manage", false], ["auditor", "audit:read", true],
  ] as const) it(`${role} ${action} = ${allowed}`, () => {
    expect(permitted(actor(role, role === "student" ? { sub: student.sub } : {}), action, resource)).toBe(allowed);
  });
  for (const [name, principal, target] of [
    ["foreign owner", actor("student"), resource],
    ["foreign cohort", actor("teacher", { cohort: "demo-b" }), resource],
    ["unassigned industry", actor("teacher", { industries: [1] }), resource],
    ["inactive", actor("teacher", { active: false }), resource],
    ["missing resource", actor("teacher"), undefined],
  ] as const) it(`denies ${name}`, () => expect(permitted(principal, "note:read", target)).toBe(false));
  it("rejects malformed identities and unknown actions", () => {
    expect(permitted({ ...student, role: "root" } as unknown as Principal, "note:read", resource)).toBe(false);
    expect(permitted(student, "unknown" as "note:read", resource)).toBe(false);
  });
});
describe("encryption and audit integrity", () => {
  it("uses random IVs and authenticated resource binding", () => {
    const first = seal({ body: "SYNTHETIC_PRIVATE_NOTE" }, key, "note:a");
    expect(first).not.toBe(seal({ body: "SYNTHETIC_PRIVATE_NOTE" }, key, "note:a"));
    expect(first).not.toContain("PRIVATE");
    expect(unseal(first, key, "note:a")).toEqual({ body: "SYNTHETIC_PRIVATE_NOTE" });
    expect(() => unseal(first, key, "note:b")).toThrow();
    expect(() => unseal(first.slice(0, -3) + "xxx", key, "note:a")).toThrow();
    expect(() => unseal(first, randomBytes(32).toString("hex"), "note:a")).toThrow();
  });
  it("keeps note content encrypted on disk and parameterizes attacker-controlled strings", () => {
    const note = addNote(student, 1, "SYNTHETIC_PRIVATE_NOTE '); DROP TABLE notes; --", randomUUID());
    expect(note.body).toContain("DROP TABLE");
    expect(readFileSync(path.join(directory, "security.sqlite")).includes(Buffer.from("SYNTHETIC_PRIVATE_NOTE"))).toBe(false);
    expect(database().prepare("SELECT count(*) AS count FROM notes").get()?.count).toBe(1);
  });
  it("detects edits to audit records and keeps required fields without note text", () => {
    audit(event(student, "test:integrity", "synthetic", "allowed", randomUUID()));
    const view = auditView(); expect(view.verified).toBe(true);
    expect(view.events[0]).toMatchObject({ actor: student.sub, role: "student", action: "test:integrity", outcome: "allowed" });
    expect(JSON.stringify(view)).not.toContain("SYNTHETIC_PRIVATE_NOTE");
    const last = database().prepare("SELECT seq,event FROM audit ORDER BY seq DESC LIMIT 1").get()!;
    database().prepare("UPDATE audit SET event=? WHERE seq=?").run("{}", last.seq);
    expect(() => auditView()).toThrow("integrity");
    database().prepare("UPDATE audit SET event=? WHERE seq=?").run(last.event, last.seq);
  });
  it("authenticates note ownership and cohort metadata as well as content", () => {
    const note = addNote(student, 2, "Synthetic resource metadata integrity", randomUUID());
    database().prepare("UPDATE notes SET cohort=? WHERE id=?").run("tampered-cohort", note.id);
    expect(() => getNote(note.id)).toThrow();
    database().prepare("UPDATE notes SET cohort=? WHERE id=?").run(student.cohort, note.id);
    expect(getNote(note.id)?.body).toBe(note.body);
  });
});
describe("session and request lifecycle", () => {
  it("expires idle and absolute sessions, revokes sessions after access changes", () => {
    const idle = createSession(student, Date.now() + 3_600_000);
    expect(readSession(idle.id)?.principal).toEqual(student);
    database().prepare("UPDATE sessions SET touched=0").run(); expect(readSession(idle.id)).toBeUndefined();
    const expired = createSession(student, Date.now() - 1);
    // Extending plaintext index metadata cannot extend the authenticated payload expiry.
    database().prepare("UPDATE sessions SET expires=?").run(Date.now() + 3_600_000);
    expect(readSession(expired.id)).toBeUndefined();
    const current = createSession(student, Date.now() + 3_600_000);
    changeAccess(student.sub, { role: "student", cohort: "demo-a", industries: [1], active: true }, actor("admin"), randomUUID());
    expect(readSession(current.id)).toBeUndefined();
    database().prepare("DELETE FROM access").run();
  });
  it("consumes login transactions once and rejects expired ones", () => {
    const id = saveTransaction({ nonce: "synthetic" }); expect(takeTransaction(id)).toEqual({ nonce: "synthetic" }); expect(takeTransaction(id)).toBeUndefined();
    const expired = saveTransaction({}); database().prepare("UPDATE transactions SET expires=0").run(); expect(takeTransaction(expired)).toBeUndefined();
  });
  it("enforces rate limits", () => { expect(rateLimit("unit", 1)).toBe(true); expect(rateLimit("unit", 1)).toBe(false); });
  it("rejects oversized request bodies even without Content-Length", async () => {
    await expect(jsonBody(new Request("https://localhost", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ body: "x".repeat(17_000) }) }), z.object({ body: z.string() }))).rejects.toMatchObject({ status: 413 });
  });
});

async function api(route: string, principal?: Principal, method = "GET", body?: unknown, extra: Record<string,string> = {}) {
  const session = principal ? createSession(principal, Date.now() + 3_600_000) : undefined;
  const req = new Request(`https://localhost:3001/api/security/${route}`, { method, headers: { "Content-Type": "application/json", Origin: "https://localhost:3001", ...(session ? { cookie: `${sessionCookie}=${session.id}`, "x-csrf-token": session.csrf } : {}), ...extra }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  return (method === "POST" ? POST : method === "PATCH" ? PATCH : GET)(req, { params: Promise.resolve({ path: route.split("/") }) });
}
describe("real route handlers with SQLite", () => {
  it("fails closed when security configuration is missing", async () => {
    const original = process.env.REVO_ENCRYPTION_KEY;
    process.env.REVO_ENCRYPTION_KEY = "";
    try { const response = await api("notes"); expect(response.status).toBe(503); expect((await response.json()).error).toBe("SECURITY_NOT_CONFIGURED"); }
    finally { process.env.REVO_ENCRYPTION_KEY = original; }
  });
  it("rejects anonymous, CSRF, cross-origin, role escalation and forged owner input", async () => {
    expect((await api("notes")).status).toBe(401);
    expect((await api("notes", student, "POST", { industry: 1, body: "Synthetic observation" }, { "x-csrf-token": "bad" })).status).toBe(403);
    expect((await api("notes", student, "POST", { industry: 1, body: "Synthetic observation" }, { Origin: "https://foreign.invalid" })).status).toBe(403);
    expect((await api("access", student, "PATCH", {})).status).toBe(403);
    expect((await api("notes", student, "POST", { industry: 1, body: "Synthetic observation", owner: "victim" })).status).toBe(400);
    expect((await api("notes", actor("student", { industries: [1] }), "POST", { industry: 4, body: "Synthetic observation" })).status).toBe(403);
  });
  it("allows owner and assigned teacher, conceals foreign owners/cohorts; no role-only bypass", async () => {
    const created = await api("notes", student, "POST", { industry: 2, body: "Steam and electricity compare" });
    expect(created.status).toBe(201); const { note } = await created.json();
    expect((await api(`notes/${note.id}`, student)).status).toBe(200);
    expect((await api(`notes/${note.id}`, actor("student", { sub: "other" }))).status).toBe(404);
    expect((await api(`notes/${note.id}`, actor("teacher", { cohort: "demo-b" }))).status).toBe(404);
    expect((await api(`notes/${note.id}`, actor("teacher", { industries: [1] }))).status).toBe(404);
    expect((await api(`notes/${note.id}`, actor("admin"))).status).toBe(404);
    expect((await api(`notes/${note.id}`, student, "PATCH", { review: "Cannot self-grade" })).status).toBe(403);
    expect((await api(`notes/${note.id}`, actor("teacher"), "PATCH", { review: "Explain the energy transfer" })).status).toBe(200);
    const reviewed = await (await api(`notes/${note.id}`, student)).json(); expect(reviewed.note.review).toBe("Explain the energy transfer");
  });
  it("restricts audit and access administration; returns consistent sanitized failures", async () => {
    expect((await api("audit", student)).status).toBe(403);
    const result = await api("audit", actor("auditor")); expect(result.status).toBe(200); expect((await result.json()).verified).toBe(true);
    expect((await api("access", actor("admin"), "PATCH", { sub: "admin", role: "admin", cohort: "demo-a", industries: [1], active: true })).status).toBe(403);
    const denied = await api("notes", actor("admin")); expect(denied.headers.get("Cache-Control")).toBe("no-store");
    const value = await denied.json(); expect(value.correlationId).toMatch(/^[a-f0-9-]{36}$/); expect(Object.keys(value).sort()).toEqual(["correlationId", "error"]);
  });
});
