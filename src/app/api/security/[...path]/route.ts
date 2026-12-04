import { randomUUID } from "node:crypto";
import { z } from "zod";
import { securityConfig } from "@/lib/security/config";
import { attributesSchema, industrySchema, permitted, type Action, type Resource } from "@/lib/security/policy";
import { addNote, audit, auditView, changeAccess, createSession, effectivePrincipal, event, getNote, listNotes, rateLimit, readSession, reviewNote, revoke } from "@/lib/security/store";
import { beginLogin, finishLogin } from "@/lib/security/oidc";
import { cookie, cookieValue, HttpError, jsonBody, protectMutation, sessionCookie, transactionCookie } from "@/lib/security/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const noteInput = z.object({ industry: industrySchema, body: z.string().trim().min(10).max(4000) }).strict();
const reviewInput = z.object({ review: z.string().trim().min(3).max(2000) }).strict();
const accessInput = attributesSchema.extend({ sub: z.string().min(1).max(200) }).strict();

async function handle(request: Request, context: { params: Promise<{ path: string[] }> }) {
  const correlation = randomUUID();
  const headers = new Headers({ "Cache-Control": "no-store", "X-Correlation-ID": correlation, "Pragma": "no-cache" });
  const reply = (value: unknown, status = 200) => Response.json(value, { status, headers });
  const redirect = (url: string) => { headers.set("Location", url); return new Response(null, { status: 303, headers }); };
  let session: ReturnType<typeof readSession>;
  let configured = false;
  try {
    const config = securityConfig(); configured = true;
    const route = (await context.params).path.join("/");
    const method = request.method;
    if (!rateLimit("api:global", 1000)) throw new HttpError(429, "RATE_LIMITED");
    if (route === "auth/login" && method === "GET") {
      if (!rateLimit("oidc:global", 30)) throw new HttpError(429, "RATE_LIMITED");
      const login = await beginLogin();
      headers.append("Set-Cookie", cookieValue(transactionCookie, login.transaction, 300));
      return redirect(login.url.href);
    }
    if (route === "auth/callback" && method === "GET") {
      headers.append("Set-Cookie", cookieValue(transactionCookie, "", 0));
      try {
        const current = new URL(request.url);
        const callback = new URL(`/api/security/auth/callback${current.search}`, config.origin);
        const identity = await finishLogin(cookie(request, transactionCookie) || "", callback);
        const actor = effectivePrincipal(identity.principal);
        if (!actor.active) throw new Error("Inactive account");
        const existing = cookie(request, sessionCookie); if (existing) revoke(existing);
        const created = createSession(actor, identity.expires);
        audit(event(actor, "auth:login", "session", "allowed", correlation));
        headers.append("Set-Cookie", cookieValue(sessionCookie, created.id, (created.expires - Date.now()) / 1000));
        return redirect(`${config.origin}/revo-lab/classroom`);
      } catch (error) {
        console.warn(JSON.stringify({ action: "oidc:callback", outcome: "failed", correlationId: correlation, category: error instanceof z.ZodError ? "identity_mapping" : "protocol_validation" }));
        audit(event(undefined, "auth:login", "session", "failed", correlation));
        throw new HttpError(401, "LOGIN_FAILED");
      }
    }
    session = readSession(cookie(request, sessionCookie));
    if (!session) throw new HttpError(401, "LOGIN_REQUIRED");
    const actor = session.principal;
    if (!rateLimit(`actor:${actor.sub}`, 120)) throw new HttpError(429, "RATE_LIMITED");
    if (method !== "GET") protectMutation(request, session);
    const authorize = (action: Action, resource?: Resource) => {
      if (!permitted(actor, action, resource)) throw new HttpError(403, "ACCESS_DENIED");
    };
    if (route === "session" && method === "GET") return reply({ actor, csrf: session.csrf, expires: session.expires });
    if (route === "auth/logout" && method === "POST") {
      revoke(cookie(request, sessionCookie)!);
      audit(event(actor, "auth:logout", "session", "allowed", correlation));
      headers.append("Set-Cookie", cookieValue(sessionCookie, "", 0));
      return reply({ ok: true });
    }
    if (route === "notes" && method === "GET") {
      if (actor.role !== "student" && actor.role !== "teacher") throw new HttpError(403, "ACCESS_DENIED");
      return reply({ notes: listNotes(actor).filter(note => permitted(actor, "note:read", note)) });
    }
    if (route === "notes" && method === "POST") {
      const input = await jsonBody(request, noteInput);
      authorize("note:create", { owner: actor.sub, cohort: actor.cohort, industry: input.industry });
      return reply({ note: addNote(actor, input.industry, input.body, correlation) }, 201);
    }
    if (/^notes\/[\w-]{36}$/.test(route)) {
      const note = getNote(route.split("/")[1]);
      // Conceal existence for inaccessible IDs, but retain a denial in the audit.
      if (!note || !permitted(actor, "note:read", note)) throw new HttpError(404, "NOT_FOUND");
      if (method === "GET") return reply({ note });
      if (method === "PATCH") {
        authorize("note:review", note);
        const input = await jsonBody(request, reviewInput);
        reviewNote(note, input.review, actor, correlation);
        return reply({ note: getNote(note.id) });
      }
    }
    if (route === "access" && method === "PATCH") {
      authorize("access:manage");
      const { sub, ...attributes } = await jsonBody(request, accessInput);
      if (sub === actor.sub) throw new HttpError(403, "SELF_CHANGE_DENIED");
      changeAccess(sub, attributes, actor, correlation);
      return reply({ ok: true });
    }
    if (route === "audit" && method === "GET") {
      authorize("audit:read");
      audit(event(actor, "audit:read", "audit", "allowed", correlation));
      return reply(auditView());
    }
    throw new HttpError(404, "NOT_FOUND");
  } catch (error) {
    const status = error instanceof HttpError ? error.status : configured ? 500 : 503;
    const code = error instanceof HttpError ? error.code : configured ? "SERVICE_ERROR" : "SECURITY_NOT_CONFIGURED";
    if (configured && [400, 401, 403, 404, 413, 415, 429, 500].includes(status)) {
      try { audit(event(session?.principal, "request:rejected", new URL(request.url).pathname.slice(0, 200), status === 500 ? "failed" : "denied", correlation)); } catch { /* Fail closed; no sensitive exception data is logged. */ }
    }
    return reply({ error: code, correlationId: correlation }, status);
  }
}
export const GET = handle;
export const POST = handle;
export const PATCH = handle;
