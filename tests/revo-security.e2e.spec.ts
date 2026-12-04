import { test, expect, type Browser, type BrowserContext, type Page } from "@playwright/test";
import { readFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
const credentials: { username: string; password: string }[] = JSON.parse(readFileSync(".local/uts2/credentials.json", "utf8"));
const evidence = path.resolve("docs/uts2/evidence");
async function login(page: Page, name: string) {
  const account = credentials.find(item => item.username === name)!;
  await page.goto("/revo-lab/classroom");
  await page.getByRole("link", { name: "Masuk dengan OIDC" }).click();
  await expect(page).toHaveURL(/localhost:3443\/interaction\//);
  await page.getByLabel("Username").fill(account.username);
  await page.getByLabel("Password", { exact: true }).fill(account.password);
  await page.getByRole("button", { name: "Masuk ke REVO" }).click();
  await expect(page).toHaveURL("https://localhost:3001/revo-lab/classroom");
  await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
}
async function client(browser: Browser, name: string) {
  const context = await browser.newContext({ baseURL: "https://localhost:3001", ignoreHTTPSErrors: true });
  const page = await context.newPage(); await login(page, name); return { context, page };
}
async function mutate(context: BrowserContext, route: string, body: unknown, method = "POST", origin = "https://localhost:3001") {
  const { csrf } = await (await context.request.get("/api/security/session")).json();
  return context.request.fetch(`/api/security/${route}`, { method, headers: { Origin: origin, "X-CSRF-Token": csrf }, data: body });
}
test("real PKCE/OIDC login, student ownership, safe output, logout and secure cookie", async ({ page, context }) => {
  await page.goto("/revo-lab/classroom");
  const authorization = page.waitForRequest(req => req.url().startsWith("https://localhost:3443/auth?"));
  const account = credentials.find(item => item.username === "student-a")!;
  await page.getByRole("link", { name: "Masuk dengan OIDC" }).click();
  const url = new URL((await authorization).url());
  expect(url.searchParams.get("code_challenge_method")).toBe("S256");
  for (const name of ["state", "nonce", "code_challenge"]) expect(url.searchParams.get(name)?.length).toBeGreaterThan(20);
  await page.getByLabel("Username").fill(account.username); await page.getByLabel("Password", { exact: true }).fill(account.password);
  await page.getByRole("button", { name: "Masuk ke REVO" }).click();
  await expect(page.getByRole("heading", { name: "student-a", exact: true })).toBeVisible();
  const cookie = (await context.cookies()).find(item => item.name === "__Host-revo-session")!;
  expect(cookie).toMatchObject({ secure: true, httpOnly: true, sameSite: "Lax", path: "/" });
  const submitted = `Sintetis ${randomUUID()}: <script>window.injected=true</script> energi listrik menjadi gerak.`;
  await page.getByLabel("Pengamatan dan penjelasan").fill(submitted);
  await page.getByRole("button", { name: "Simpan catatan", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("Catatan tersimpan.");
  await expect(page.getByText(submitted, { exact: true })).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { injected?: boolean }).injected)).toBeUndefined();
  expect(await page.evaluate(() => Object.keys(localStorage).some(key => /token|session|oidc/i.test(key)))).toBe(false);
  mkdirSync(evidence, { recursive: true }); await page.screenshot({ path: path.join(evidence, "student-desktop.png"), fullPage: true });
  await page.getByRole("button", { name: "Keluar", exact: true }).click();
  await expect(page.getByRole("link", { name: "Masuk dengan OIDC" })).toBeVisible();
  expect((await context.request.get("/api/security/notes")).status()).toBe(401);
});
test("server enforces ownership, cohort and industry boundaries plus teacher review", async ({ browser }) => {
  const a = await client(browser, "student-a");
  const created = await mutate(a.context, "notes", { industry: 2, body: `Catatan sintetis ${randomUUID()} untuk tinjauan guru.` }); expect(created.status()).toBe(201);
  const { note } = await created.json();
  const other = await client(browser, "student-b"); expect((await other.context.request.get(`/api/security/notes/${note.id}`)).status()).toBe(404); await other.context.close();
  const foreign = await client(browser, "teacher-other"); expect((await foreign.context.request.get(`/api/security/notes/${note.id}`)).status()).toBe(404); await foreign.context.close();
  const limited = await client(browser, "student-limited"); expect((await mutate(limited.context, "notes", { industry: 4, body: "Percobaan di luar penugasan." })).status()).toBe(403); await limited.context.close();
  expect((await mutate(a.context, "notes", { industry: 2, body: "Catatan lintas asal ditolak." }, "POST", "https://foreign.invalid")).status()).toBe(403);
  expect((await a.context.request.post("/api/security/notes", { data: { industry: 2, body: "Tanpa CSRF ditolak." } })).status()).toBe(403);
  const teacher = await client(browser, "teacher-a");
  await teacher.page.locator("article").filter({ hasText: note.body }).getByLabel("Tinjauan guru").fill("Jelaskan hubungan motor dan konveyor.");
  await teacher.page.locator("article").filter({ hasText: note.body }).getByRole("button", { name: "Simpan tinjauan" }).click();
  await expect(teacher.page.getByRole("status")).toHaveText("Tinjauan tersimpan.");
  expect((await (await a.context.request.get(`/api/security/notes/${note.id}`)).json()).note.review).toContain("motor");
  await teacher.page.screenshot({ path: path.join(evidence, "teacher-desktop.png"), fullPage: true });
  await teacher.context.close(); await a.context.close();
});
test("admin access changes revoke existing session; only auditor sees integrity monitoring", async ({ browser }) => {
  const target = await client(browser, "student-b"); const admin = await client(browser, "admin");
  expect((await admin.context.request.get("/api/security/notes")).status()).toBe(403);
  expect((await admin.context.request.get("/api/security/audit")).status()).toBe(403);
  expect((await mutate(admin.context, "access", { sub: "student-b", role: "student", cohort: "demo-a", industries: [1], active: true }, "PATCH")).status()).toBe(200);
  expect((await target.context.request.get("/api/security/session")).status()).toBe(401);
  // Restore synthetic account assignment; does not restore a revoked session.
  await mutate(admin.context, "access", { sub: "student-b", role: "student", cohort: "demo-a", industries: [1,2,3,4], active: true }, "PATCH");
  await admin.page.screenshot({ path: path.join(evidence, "admin-desktop.png"), fullPage: true });
  const auditor = await client(browser, "auditor");
  await expect(auditor.page.getByText(/Integritas HMAC: TERVERIFIKASI/)).toBeVisible();
  const log = await (await auditor.context.request.get("/api/security/audit")).json();
  expect(log.events.some((item: { action: string }) => item.action === "access:change")).toBe(true);
  expect(log.events.some((item: { outcome: string }) => item.outcome === "denied")).toBe(true);
  expect(JSON.stringify(log)).not.toMatch(/Catatan sintetis|clientSecret|access_token|id_token|password/);
  await auditor.page.screenshot({ path: path.join(evidence, "auditor-desktop.png"), fullPage: true });
  await auditor.page.setViewportSize({ width: 390, height: 844 });
  expect(await auditor.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await auditor.page.screenshot({ path: path.join(evidence, "auditor-mobile.png"), fullPage: true });
  for (const context of [target.context, admin.context, auditor.context]) await context.close();
});
test("invalid callback state and anonymous API access fail closed with no credential leakage", async ({ request }) => {
  const begin = await request.get("/api/security/auth/login", { maxRedirects: 0 }); expect(begin.status()).toBe(303);
  const denied = await request.get("/api/security/auth/callback?code=invalid-synthetic&state=foreign");
  expect(denied.status()).toBe(401); expect((await denied.json()).error).toBe("LOGIN_FAILED");
  expect((await request.get("/api/security/session")).status()).toBe(401);
});
test("incorrect synthetic credentials return a failed login and never create an app session", async ({ page, context, browser }) => {
  await page.goto("/api/security/auth/login");
  await page.getByLabel("Username").fill("student-a");
  await page.getByLabel("Password", { exact: true }).fill("incorrect-synthetic-password");
  await page.getByRole("button", { name: "Masuk ke REVO" }).click();
  await expect(page).toHaveURL(/localhost:3001\/api\/security\/auth\/callback/);
  await expect(page.locator("body")).toContainText("LOGIN_FAILED");
  const denied = JSON.parse(await page.locator("body").innerText());
  expect((await context.request.get("/api/security/session")).status()).toBe(401);
  const auditor = await client(browser, "auditor");
  const log = await (await auditor.context.request.get("/api/security/audit")).json();
  expect(log.events.some((item: { action: string; outcome: string; correlationId: string }) => item.action === "auth:login" && item.outcome === "failed" && item.correlationId === denied.correlationId)).toBe(true);
  await auditor.context.close();
});
