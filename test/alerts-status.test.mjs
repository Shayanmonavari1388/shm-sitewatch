import assert from "node:assert/strict";
import worker, { validateWebhookUrl, buildWebhookPayload, makePublicSlug } from "../src/index.js";

// Webhook validation: public HTTPS only, SSRF rules inherited.
assert.equal(validateWebhookUrl("https://discord.com/api/webhooks/1/abc").ok, true);
assert.equal(validateWebhookUrl("http://discord.com/api/webhooks/1/abc").ok, false);
for (const bad of [
  "https://127.0.0.1/hook", "https://10.0.0.5/hook", "https://169.254.169.254/hook",
  "https://localhost/hook", "https://user:pass@example.com/hook", "https://example.com:8443/hook",
]) assert.equal(validateWebhookUrl(bad).ok, false, bad);

const event = { type: "down", siteName: "Example", siteUrl: "https://example.com",
  statusCode: 503, responseMs: 120, message: "SiteWatch: Example is DOWN", time: "2026-12-26T00:00:00Z" };
assert.ok(buildWebhookPayload("https://discord.com/api/webhooks/1/x", event).content.includes("DOWN"));
assert.ok(buildWebhookPayload("https://hooks.slack.com/services/x", event).text.includes("DOWN"));
const generic = buildWebhookPayload("https://example.org/hook", event);
assert.equal(generic.event, "down");
assert.equal(generic.site.url, "https://example.com");
assert.match(makePublicSlug(), /^[0-9a-f]{32}$/);
assert.notEqual(makePublicSlug(), makePublicSlug());

// Integration: alert settings, test alert log isolation, public status opt-in.
const users = {
  "token-a": { ok: true, user_id: "user-a", email: "a@example.com", name: "A", role: "user" },
  "token-b": { ok: true, user_id: "user-b", email: "b@example.com", name: "B", role: "user" },
};
const portal = { async fetch(request) {
  const token = (request.headers.get("authorization") || "").replace("Bearer ", "");
  const reply = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { "content-type": "application/json" } });
  return users[token] ? reply(users[token]) : reply({ error: "Unauthorized" }, 401);
} };

class FakeDB {
  constructor() {
    this.sites = [{ id: "11111111-1111-4111-8111-111111111111", user_id: "user-a", name: "Example",
      url: "https://example.com", interval_minutes: 15, enabled: 1, created_at: "2026-12-26",
      last_checked_at: "2026-12-26T00:00:00Z", last_status: "up", last_status_code: 200,
      last_response_ms: 100, last_health_score: 95, public_status_enabled: 0, public_slug: null }];
    this.alerts = new Map(); this.log = []; this.rates = new Map();
    this.checks = [
      { site_id: this.sites[0].id, ok: 1 }, { site_id: this.sites[0].id, ok: 1 },
      { site_id: this.sites[0].id, ok: 0 }, { site_id: this.sites[0].id, ok: 1 },
    ];
  }
  prepare(sql) {
    const db = this; let args = [];
    return {
      bind(...v) { args = v; return this; },
      async first() {
        if (sql.includes("FROM rate_limits")) { const n = db.rates.get(args[0]) || 0; return n ? { count: n } : null; }
        if (sql.includes("FROM sites WHERE id=? AND user_id=?")) return db.sites.find(s => s.id === args[0] && s.user_id === args[1]) || null;
        if (sql.includes("public_slug=?")) return db.sites.find(s => s.public_slug === args[0] && s.public_status_enabled === 1) || null;
        if (sql.includes("COUNT(*) AS total")) return { total: db.checks.length, ok_count: db.checks.filter(c => c.ok).length };
        if (sql.includes("FROM alert_settings WHERE user_id=?")) return db.alerts.get(args[0]) || null;
        return null;
      },
      async all() {
        if (sql.includes("FROM sites s WHERE s.user_id=?")) return { results: db.sites.filter(s => s.user_id === args[0]).map(s => ({ ...s, latest_json: null })) };
        if (sql.includes("FROM alert_log")) return { results: db.log.filter(l => l.user_id === args[0]) };
        if (sql.includes("FROM incidents")) return { results: [] };
        return { results: [] };
      },
      async run() {
        if (sql.includes("INSERT INTO rate_limits")) db.rates.set(args[0], (db.rates.get(args[0]) || 0) + 1);
        else if (sql.includes("INSERT INTO alert_settings")) {
          if (sql.includes("webhook_url")) {
            db.alerts.set(args[0], { user_id: args[0], telegram_chat_id: args[1], email: args[2], webhook_url: args[3], enabled: args[4] });
          } else if (!db.alerts.has(args[0])) {
            db.alerts.set(args[0], { user_id: args[0], telegram_chat_id: null, email: args[1], webhook_url: null, enabled: 1 });
          }
        } else if (sql.includes("INSERT INTO alert_log")) {
          db.log.push({ id: args[0], user_id: args[1], site_id: args[2], site_name: args[3],
            channel: args[4], event: args[5], ok: args[6], detail: args[7], created_at: args[8] });
        } else if (sql.includes("UPDATE sites SET public_status_enabled")) {
          const s = db.sites.find(x => x.id === args[2] && x.user_id === args[3]);
          if (s) { s.public_status_enabled = args[0]; s.public_slug = args[1]; }
        }
        return { success: true };
      },
    };
  }
}
const db = new FakeDB();
const env = { DB: db, SHM_PORTAL: portal };
const call = (path, { method = "GET", body, cookie } = {}) => worker.fetch(new Request(`https://watch.example${path}`, {
  method, headers: { "content-type": "application/json", origin: "https://watch.example", ...(cookie ? { cookie } : {}) },
  body: body === undefined ? undefined : JSON.stringify(body),
}), env);
const cookieA = "shm_session=token-a", cookieB = "shm_session=token-b";
const siteId = db.sites[0].id;

let webhookHits = 0;
globalThis.fetch = async (url) => { webhookHits++; return new Response(null, { status: 204 }); };

// Invalid webhook rejected.
let res = await call("/api/alerts", { method: "PUT", cookie: cookieA,
  body: { telegramChatId: "", email: "", webhookUrl: "https://127.0.0.1/hook", enabled: true } });
assert.equal(res.status, 400);

// Save valid webhook, send test alert, log recorded for owner only.
res = await call("/api/alerts", { method: "PUT", cookie: cookieA,
  body: { telegramChatId: "", email: "a@example.com", webhookUrl: "https://discord.com/api/webhooks/1/secret-token", enabled: true } });
assert.equal(res.status, 200);
res = await call("/api/alerts/test", { method: "POST", cookie: cookieA, body: {} });
assert.equal(res.status, 200);
const test = await res.json();
assert.equal(test.ok, true);
assert.equal(test.results.find(r => r.channel === "webhook").ok, true);
assert.equal(test.results.find(r => r.channel === "email").detail, "not_configured");
assert.equal(webhookHits, 1);
assert.equal(db.log.length, 1);
assert.equal(JSON.stringify(db.log).includes("secret-token"), false, "webhook secret must not enter the log");

res = await call("/api/dashboard", { cookie: cookieA });
assert.equal((await res.json()).alertLog.length, 1);
res = await call("/api/dashboard", { cookie: cookieB });
const dashB = await res.json();
assert.equal(dashB.alertLog.length, 0, "alert log must be isolated per user");
assert.equal(dashB.sites.length, 0);

// Public status: off by default, opt-in slug works, revoke hides it, no owner data.
res = await call(`/status/${"0".repeat(32)}`);
assert.equal(res.status, 404);
res = await call(`/api/sites/${siteId}`, { method: "PATCH", cookie: cookieB, body: { publicStatus: true } });
assert.equal(res.status, 404, "another user cannot toggle public status");
res = await call(`/api/sites/${siteId}`, { method: "PATCH", cookie: cookieA, body: { publicStatus: true } });
const pub = await res.json();
assert.match(pub.publicSlug, /^[0-9a-f]{32}$/);
res = await call(pub.publicPath);
assert.equal(res.status, 200);
const html = await res.text();
assert.ok(html.includes("Example"));
assert.ok(html.includes("75%"), "uptime from stored checks");
assert.equal(html.includes("a@example.com"), false, "owner identity must not leak");
assert.equal(html.includes("user-a"), false);
res = await call(`/api/sites/${siteId}`, { method: "PATCH", cookie: cookieA, body: { publicStatus: false } });
assert.equal(res.status, 200);
res = await call(pub.publicPath);
assert.equal(res.status, 404, "revoked status page must disappear");

// Unauthenticated APIs stay closed.
res = await call("/api/alerts/test", { method: "POST", body: {} });
assert.equal(res.status, 401);
console.log("alerts + public status: ok");
