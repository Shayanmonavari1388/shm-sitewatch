import assert from "node:assert/strict";
import worker from "../src/index.js";

const users = {
  "token-a": { ok: true, user_id: "shm-user-a", email: "a@example.com", name: "A", role: "user" },
  "token-b": { ok: true, user_id: "shm-user-b", email: "b@example.com", name: "B", role: "user" },
};
const portalCalls = [];
const portal = {
  async fetch(request) {
    const url = new URL(request.url);
    const body = request.method === "POST" ? await request.json() : {};
    portalCalls.push(url.pathname);
    const reply = (data, status = 200) => new Response(JSON.stringify(data), {
      status, headers: { "content-type": "application/json" },
    });
    if (url.pathname === "/auth/register") return reply({ ok: true, need_verify: true, message: "code sent" });
    if (url.pathname === "/auth/verify") {
      return body.code === "123456"
        ? reply({ ok: true, token: "token-a", user_id: "shm-user-a", email: body.email, expires_in: 1209600 })
        : reply({ error: "bad code" }, 400);
    }
    if (url.pathname === "/auth/resend") return reply({ ok: true });
    if (url.pathname === "/auth/forgot") return reply({ ok: true, message: "if account exists" });
    if (url.pathname === "/auth/reset") return reply({ ok: true, token: "token-a", user_id: "shm-user-a", email: body.email, expires_in: 1209600 });
    if (url.pathname === "/auth/login") {
      if (body.email === "b@example.com") return reply({ ok: true, token: "token-b", user_id: "shm-user-b", email: body.email, expires_in: 1209600 });
      if (body.email === "pending@example.com") return reply({ ok: false, need_verify: true, email: body.email, error: "verify" });
      return reply({ error: "invalid" }, 401);
    }
    if (url.pathname === "/auth/me") {
      const token = (request.headers.get("authorization") || "").replace("Bearer ", "");
      return users[token] ? reply(users[token]) : reply({ error: "Unauthorized" }, 401);
    }
    return reply({ error: "not found" }, 404);
  },
};

class FakeDB {
  constructor() { this.sites = []; this.profiles = new Map(); this.alerts = new Map(); this.checks = []; this.rates = new Map(); }
  prepare(sql) {
    const db = this; let args = [];
    return {
      bind(...values) { args = values; return this; },
      async first() {
        if (sql.includes("FROM rate_limits")) {
          const n = db.rates.get(`${args[0]}:${args[1]}`) || 0;
          return n ? { count: n } : null;
        }
        if (sql.includes("COUNT(*) AS n FROM sites")) return { n: db.sites.filter(s => s.user_id === args[0]).length };
        if (sql.includes("FROM sites WHERE id=? AND user_id=?")) return db.sites.find(s => s.id === args[0] && s.user_id === args[1]) || null;
        if (sql.includes("FROM alert_settings WHERE user_id=?")) return db.alerts.get(args[0]) || null;
        return null;
      },
      async all() {
        if (sql.includes("FROM sites s WHERE s.user_id=?")) {
          return { results: db.sites.filter(s => s.user_id === args[0]).map(s => ({ ...s, latest_json: null })) };
        }
        if (sql.includes("FROM incidents")) return { results: [] };
        if (sql.includes("FROM checks WHERE site_id=?")) return { results: db.checks.filter(c => c.site_id === args[0]) };
        if (sql.includes("FROM sites WHERE enabled=1")) return { results: [] };
        return { results: [] };
      },
      async run() {
        if (sql.includes("INSERT INTO rate_limits")) {
          const k = `${args[0]}:${args[1]}`; db.rates.set(k, (db.rates.get(k) || 0) + 1);
        } else if (sql.includes("INSERT INTO account_profiles")) {
          db.profiles.set(args[0], { user_id: args[0], email: args[1], name: args[2], role: args[3] });
        } else if (sql.includes("INSERT INTO alert_settings")) {
          if (sql.includes("DO UPDATE") || !db.alerts.has(args[0])) {
            db.alerts.set(args[0], { user_id: args[0], telegram_chat_id: args[1] || null, email: args[2] || args[1], enabled: args[3] ?? 1 });
          }
        } else if (sql.includes("INSERT INTO sites")) {
          db.sites.push({ id: args[0], user_id: args[1], name: args[2], url: args[3], interval_minutes: args[4], enabled: 1, created_at: args[6], last_checked_at: null, last_status: null, last_status_code: null, last_response_ms: null, last_health_score: null });
        } else if (sql.includes("INSERT INTO checks")) {
          db.checks.push({ id: args[0], site_id: args[1], checked_at: args[2], ok: args[3], status_code: args[4], response_ms: args[5], health_score: args[14] });
        } else if (sql.includes("UPDATE sites SET last_checked_at")) {
          const site = db.sites.find(s => s.id === args[5]);
          Object.assign(site, { last_checked_at: args[0], last_status: args[1], last_status_code: args[2], last_response_ms: args[3], last_health_score: args[4] });
        } else if (sql.includes("DELETE FROM sites")) {
          db.sites = db.sites.filter(s => !(s.id === args[0] && s.user_id === args[1]));
        } else if (sql.includes("UPDATE sites SET enabled")) {
          const site = db.sites.find(s => s.id === args[1] && s.user_id === args[2]); if (site) site.enabled = args[0];
        }
        return { success: true };
      },
    };
  }
}

const db = new FakeDB();
const env = { DB: db, SHM_PORTAL: portal };
const call = (path, { method = "GET", body, cookie } = {}) => worker.fetch(new Request(`https://watch.example${path}`, {
  method,
  headers: { "content-type": "application/json", origin: "https://watch.example", ...(cookie ? { cookie } : {}) },
  body: body === undefined ? undefined : JSON.stringify(body),
}), env);

globalThis.fetch = async (url) => new Response(
  String(url).endsWith("/robots.txt") || String(url).endsWith("/sitemap.xml")
    ? "ok" : "<title>Example</title><meta name='description' content='x'><link rel='canonical' href='https://example.com/'>",
  { status: 200, headers: { "content-type": "text/html", "strict-transport-security": "max-age=1", "content-security-policy": "default-src 'self'", "x-content-type-options": "nosniff" } },
);

let res = await call("/api/auth/register", { method: "POST", body: { name: "A", email: "a@example.com", password: "password-a" } });
assert.equal(res.status, 200);
assert.equal((await res.json()).need_verify, true);

res = await call("/api/auth/verify", { method: "POST", body: { email: "a@example.com", code: "123456" } });
const cookieA = res.headers.get("set-cookie");
assert.match(cookieA, /shm_session=token-a/);
assert.match(cookieA, /HttpOnly/);
assert.match(cookieA, /Secure/);
assert.equal(JSON.stringify(await res.json()).includes("token-a"), false, "portal token must not reach browser JS");

res = await call("/api/me", { cookie: cookieA });
assert.equal((await res.json()).user.id, "shm-user-a");

res = await call("/api/sites", { method: "POST", cookie: cookieA, body: { name: "Example", url: "https://example.com", intervalMinutes: 5 } });
assert.equal(res.status, 201);
const siteA = (await res.json()).site;
assert.equal(siteA.user_id, "shm-user-a");

res = await call(`/api/sites/${siteA.id}/check`, { method: "POST", cookie: cookieA, body: {} });
assert.equal(res.status, 200);
assert.equal((await res.json()).check.ok, true);

res = await call("/api/auth/login", { method: "POST", body: { email: "b@example.com", password: "password-b" } });
const cookieB = res.headers.get("set-cookie");
res = await call("/api/dashboard", { cookie: cookieB });
assert.equal((await res.json()).sites.length, 0, "second Sh.M user must not see first user's sites");
res = await call(`/api/sites/${siteA.id}`, { method: "DELETE", cookie: cookieB });
assert.equal(res.status, 404);

res = await call("/api/auth/login", { method: "POST", body: { email: "pending@example.com", password: "password-x" } });
assert.equal((await res.json()).need_verify, true);
res = await call("/api/auth/login", { method: "POST", body: { email: "a@example.com", password: "wrong-password" } });
assert.equal(res.status, 401);
res = await call("/api/me", { cookie: "shm_session=invalid" });
assert.equal(res.status, 401);
assert.match(res.headers.get("set-cookie"), /Max-Age=0/);

for (const [path, body] of [
  ["/api/auth/resend", { email: "a@example.com" }],
  ["/api/auth/forgot", { email: "a@example.com" }],
  ["/api/auth/reset", { email: "a@example.com", code: "123456", password: "new-password" }],
]) {
  res = await call(path, { method: "POST", body });
  assert.equal(res.status, 200, path);
}
assert.deepEqual(portalCalls.filter(p => p.startsWith("/auth/")).slice(0, 3), ["/auth/register", "/auth/verify", "/auth/me"]);

res = await call(`/api/sites/${siteA.id}`, { method: "DELETE", cookie: cookieA });
assert.equal(res.status, 200);
assert.equal(db.sites.length, 0);
console.log("Sh.M auth + isolation: ok");
