const SESSION_COOKIE = "shm_session";
const MAX_BODY_BYTES = 64 * 1024;
const MAX_HTML_BYTES = 512 * 1024;

const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers },
});
const nowIso = () => new Date().toISOString();
const id = () => crypto.randomUUID();
const dec = new TextDecoder();
function parseCookies(request) {
  const out = {};
  for (const part of (request.headers.get("cookie") || "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}
function sessionCookie(token, request, maxAgeSeconds = 14 * 86400) {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  const maxAge = Math.max(60, Math.min(Number(maxAgeSeconds) || 14 * 86400, 14 * 86400));
  return `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}
function clearCookie(request) {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
}
async function readJson(request) {
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) throw new Error("body_too_large");
  return text ? JSON.parse(text) : {};
}
export const VERSION = "0.2.0";
function cleanEmail(v) { return String(v || "").trim().toLowerCase(); }
export function makePublicSlug() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return [...bytes].map(b => b.toString(16).padStart(2, "0")).join("");
}
const escHtml = (v) => String(v ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) && v.length <= 254; }

async function rateLimit(env, key, limit, windowSeconds) {
  const now = Math.floor(Date.now() / 1000);
  const windowStart = Math.floor(now / windowSeconds) * windowSeconds;
  const row = await env.DB.prepare("SELECT count FROM rate_limits WHERE key=? AND window_start=?")
    .bind(key, windowStart).first();
  if (row && row.count >= limit) return false;
  await env.DB.prepare(`INSERT INTO rate_limits(key,window_start,count) VALUES(?,?,1)
    ON CONFLICT(key,window_start) DO UPDATE SET count=count+1`).bind(key, windowStart).run();
  return true;
}
async function portalRequest(env, request, path, { method = "GET", body, token } = {}) {
  if (!env.SHM_PORTAL || typeof env.SHM_PORTAL.fetch !== "function") {
    return { status: 503, data: { error: "auth_unavailable" } };
  }
  const headers = { "content-type": "application/json", "user-agent": "Sh.M-SiteWatch/1.0" };
  const ip = request.headers.get("cf-connecting-ip");
  if (ip) headers["cf-connecting-ip"] = ip;
  if (token) headers.authorization = `Bearer ${token}`;
  try {
    const response = await env.SHM_PORTAL.fetch(new Request(`https://shm-portal${path}`, {
      method, headers, body: body === undefined ? undefined : JSON.stringify(body),
    }));
    const data = await response.json().catch(() => ({}));
    return { status: response.status, data };
  } catch {
    return { status: 503, data: { error: "auth_unavailable" } };
  }
}
function publicUser(data) {
  if (!data) return null;
  const idValue = data.user_id || data.id;
  if (!idValue || !data.email) return null;
  return { id: String(idValue), email: data.email, name: data.name || "", role: data.role || "user" };
}
async function rememberProfile(env, user) {
  const now = nowIso();
  await env.DB.prepare(`INSERT INTO account_profiles(user_id,email,name,role,created_at,updated_at) VALUES(?,?,?,?,?,?)
    ON CONFLICT(user_id) DO UPDATE SET email=excluded.email,name=excluded.name,role=excluded.role,updated_at=excluded.updated_at`)
    .bind(user.id, user.email, user.name || null, user.role || "user", now, now).run();
  await env.DB.prepare(`INSERT INTO alert_settings(user_id,email,enabled,updated_at) VALUES(?,?,1,?)
    ON CONFLICT(user_id) DO NOTHING`).bind(user.id, user.email, now).run();
}
async function currentUser(request, env) {
  const token = parseCookies(request)[SESSION_COOKIE];
  if (!token) return { user: null, invalid: false };
  const result = await portalRequest(env, request, "/auth/me", { token });
  const user = result.status === 200 ? publicUser(result.data) : null;
  if (!user) return { user: null, invalid: result.status === 401 };
  await rememberProfile(env, user);
  return { user, invalid: false };
}
function sameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try { return new URL(origin).origin === new URL(request.url).origin; } catch { return false; }
}

export function validatePublicUrl(raw) {
  let u;
  try { u = new URL(String(raw || "").trim()); } catch { return { ok: false, error: "invalid_url" }; }
  if (!["http:", "https:"].includes(u.protocol)) return { ok: false, error: "only_http_https" };
  if (u.username || u.password) return { ok: false, error: "url_credentials_not_allowed" };
  if (u.port && !["80", "443"].includes(u.port)) return { ok: false, error: "port_not_allowed" };
  const host = u.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (!host || host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") ||
      host.endsWith(".internal") || host === "metadata.google.internal") {
    return { ok: false, error: "private_host_blocked" };
  }
  if (host.includes(":")) {
    // IPv6 literals: allow only clearly global addresses; block loopback/link-local/ULA/mapped forms.
    if (host === "::1" || host === "::" || host.startsWith("fe8") || host.startsWith("fe9") ||
        host.startsWith("fea") || host.startsWith("feb") || host.startsWith("fc") || host.startsWith("fd") ||
        host.startsWith("::ffff:")) return { ok: false, error: "private_host_blocked" };
  } else if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
    const p = host.split(".").map(Number);
    if (p.some(x => x > 255)) return { ok: false, error: "invalid_url" };
    const [a, b] = p;
    if (a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) ||
        (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224) {
      return { ok: false, error: "private_host_blocked" };
    }
  } else if (!host.includes(".")) {
    return { ok: false, error: "private_host_blocked" };
  }
  u.hash = "";
  return { ok: true, url: u.toString(), origin: u.origin };
}

export function validateWebhookUrl(raw) {
  const checked = validatePublicUrl(raw);
  if (!checked.ok) return checked;
  if (!checked.url.startsWith("https:")) return { ok: false, error: "webhook_https_only" };
  return checked;
}
export function buildWebhookPayload(webhookUrl, event) {
  const host = (() => { try { return new URL(webhookUrl).hostname.toLowerCase(); } catch { return ""; } })();
  const text = event.message;
  if (host === "discord.com" || host === "discordapp.com" || host.endsWith(".discord.com")) {
    return { content: text, embeds: [{ title: `Sh.M SiteWatch: ${event.siteName}`, description: text,
      color: event.type === "down" ? 15005515 : 3125147,
      fields: [
        { name: "URL", value: event.siteUrl, inline: false },
        { name: "Status", value: event.type, inline: true },
        { name: "Time", value: event.time, inline: true },
      ] }] };
  }
  if (host === "hooks.slack.com") {
    return { text, blocks: [{ type: "section", text: { type: "mrkdwn",
      text: `*Sh.M SiteWatch*\n${text}\n<${event.siteUrl}|${event.siteName}> · ${event.time}` } }] };
  }
  return { service: "Sh.M SiteWatch", event: event.type, site: { name: event.siteName, url: event.siteUrl },
    status: event.type, statusCode: event.statusCode ?? null, responseMs: event.responseMs ?? null,
    message: text, time: event.time };
}

async function fetchWithTimeout(url, options = {}, ms = 10000) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  try { return await fetch(url, { ...options, signal: ctl.signal }); }
  finally { clearTimeout(timer); }
}
async function fetchPublic(initialUrl, options = {}) {
  let current = initialUrl;
  for (let hop = 0; hop <= 5; hop++) {
    const checked = validatePublicUrl(current);
    if (!checked.ok) throw new Error(checked.error);
    const res = await fetchWithTimeout(checked.url, {
      ...options, redirect: "manual",
      headers: { "user-agent": "Sh.M-SiteWatch/1.0 (+https://shayanmonavari.ir)", accept: "text/html,application/xhtml+xml,*/*;q=0.8", ...(options.headers || {}) },
    });
    if ([301, 302, 303, 307, 308].includes(res.status)) {
      const loc = res.headers.get("location");
      if (!loc) return { response: res, finalUrl: checked.url, redirects: hop };
      current = new URL(loc, checked.url).toString();
      continue;
    }
    return { response: res, finalUrl: checked.url, redirects: hop };
  }
  throw new Error("too_many_redirects");
}
async function readLimited(response, limit = MAX_HTML_BYTES) {
  if (!response.body) return "";
  const reader = response.body.getReader();
  const chunks = []; let total = 0;
  while (total < limit) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value); total += value.byteLength;
  }
  try { await reader.cancel(); } catch {}
  const merged = new Uint8Array(Math.min(total, limit));
  let off = 0;
  for (const c of chunks) {
    const part = c.slice(0, merged.length - off);
    merged.set(part, off); off += part.length;
    if (off >= merged.length) break;
  }
  return dec.decode(merged);
}
const stripTags = (s) => String(s || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
function attr(tag, name) {
  const m = tag.match(new RegExp(`${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  return m ? (m[1] || m[2] || m[3] || "") : "";
}
function parseSeo(html) {
  const title = stripTags((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || "");
  let description = "", canonical = "", robotsMeta = "";
  for (const tag of html.match(/<meta\b[^>]*>/gi) || []) {
    const name = (attr(tag, "name") || attr(tag, "property")).toLowerCase();
    if (name === "description") description = attr(tag, "content");
    if (name === "robots") robotsMeta = attr(tag, "content");
  }
  for (const tag of html.match(/<link\b[^>]*>/gi) || []) {
    if ((attr(tag, "rel") || "").toLowerCase().split(/\s+/).includes("canonical")) canonical = attr(tag, "href");
  }
  return { title: title.slice(0, 300), description: description.slice(0, 500), canonical, robotsMeta };
}
function headerScore(headers, isHttps) {
  const checks = {
    https: isHttps,
    hsts: !!headers.get("strict-transport-security"),
    csp: !!headers.get("content-security-policy"),
    xContentTypeOptions: (headers.get("x-content-type-options") || "").toLowerCase() === "nosniff",
    frameProtection: !!(headers.get("x-frame-options") || (headers.get("content-security-policy") || "").includes("frame-ancestors")),
    referrerPolicy: !!headers.get("referrer-policy"),
    permissionsPolicy: !!headers.get("permissions-policy"),
  };
  const weights = { https: 25, hsts: 20, csp: 20, xContentTypeOptions: 10, frameProtection: 10, referrerPolicy: 8, permissionsPolicy: 7 };
  let score = 0;
  for (const [k, ok] of Object.entries(checks)) if (ok) score += weights[k];
  return { score, checks };
}
async function probeText(url) {
  try {
    const { response } = await fetchPublic(url, { method: "GET" });
    const text = await readLimited(response, 64 * 1024);
    return { ok: response.status >= 200 && response.status < 400, status: response.status, text };
  } catch { return { ok: false, status: 0, text: "" }; }
}

export async function performCheck(env, site) {
  const started = Date.now();
  const checkedAt = nowIso();
  let result;
  try {
    const { response, finalUrl, redirects } = await fetchPublic(site.url, { method: "GET" });
    const responseMs = Date.now() - started;
    const html = await readLimited(response);
    const seo = parseSeo(html);
    const origin = new URL(finalUrl).origin;
    const [robots, sitemap] = await Promise.all([
      probeText(new URL("/robots.txt", origin).toString()),
      probeText(new URL("/sitemap.xml", origin).toString()),
    ]);
    const hs = headerScore(response.headers, finalUrl.startsWith("https:"));
    let seoScore = 0;
    if (seo.title) seoScore += 25;
    if (seo.description) seoScore += 20;
    if (seo.canonical) seoScore += 20;
    if (robots.ok) seoScore += 15;
    if (sitemap.ok) seoScore += 15;
    if (!/noindex/i.test(seo.robotsMeta)) seoScore += 5;
    const ok = response.status >= 200 && response.status < 400;
    const speedScore = responseMs < 500 ? 100 : responseMs < 1200 ? 85 : responseMs < 2500 ? 65 : responseMs < 5000 ? 40 : 20;
    const health = Math.round((ok ? 45 : 0) + speedScore * 0.2 + hs.score * 0.2 + seoScore * 0.15);
    result = {
      ok, statusCode: response.status, responseMs, finalUrl, redirects,
      title: seo.title, metaDescription: seo.description, canonical: seo.canonical,
      robotsOk: robots.ok, sitemapOk: sitemap.ok, securityScore: hs.score,
      seoScore, healthScore: Math.max(0, Math.min(100, health)),
      headers: hs.checks, sslExpiry: null, error: ok ? null : `http_${response.status}`,
    };
  } catch (e) {
    result = {
      ok: false, statusCode: 0, responseMs: Date.now() - started, finalUrl: site.url, redirects: 0,
      title: "", metaDescription: "", canonical: "", robotsOk: false, sitemapOk: false,
      securityScore: 0, seoScore: 0, healthScore: 0, headers: {}, sslExpiry: null,
      error: String(e && e.message || "fetch_failed").slice(0, 200),
    };
  }
  const checkId = id();
  await env.DB.prepare(`INSERT INTO checks(id,site_id,checked_at,ok,status_code,response_ms,final_url,title,meta_description,canonical,robots_ok,sitemap_ok,security_score,seo_score,health_score,headers_json,error)
    VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(
    checkId, site.id, checkedAt, result.ok ? 1 : 0, result.statusCode, result.responseMs, result.finalUrl,
    result.title, result.metaDescription, result.canonical, result.robotsOk ? 1 : 0, result.sitemapOk ? 1 : 0,
    result.securityScore, result.seoScore, result.healthScore, JSON.stringify(result.headers), result.error).run();
  const previous = site.last_status;
  const status = result.ok ? "up" : "down";
  await env.DB.prepare("UPDATE sites SET last_checked_at=?,last_status=?,last_status_code=?,last_response_ms=?,last_health_score=? WHERE id=?")
    .bind(checkedAt, status, result.statusCode, result.responseMs, result.healthScore, site.id).run();
  if (status === "down" && previous !== "down") {
    await env.DB.prepare("INSERT INTO incidents(id,site_id,started_at,type,message) VALUES(?,?,?,?,?)")
      .bind(id(), site.id, checkedAt, "down", result.error || `HTTP ${result.statusCode}`).run();
    await notify(env, site, "down", result, checkedAt);
  } else if (status === "up" && previous === "down") {
    await env.DB.prepare("UPDATE incidents SET resolved_at=? WHERE site_id=? AND resolved_at IS NULL")
      .bind(checkedAt, site.id).run();
    await notify(env, site, "up", result, checkedAt);
  }
  return { id: checkId, checkedAt, ...result };
}
async function logAlert(env, userId, site, channel, eventType, ok, detail) {
  try {
    await env.DB.prepare(`INSERT INTO alert_log(id,user_id,site_id,site_name,channel,event,ok,detail,created_at)
      VALUES(?,?,?,?,?,?,?,?,?)`).bind(id(), userId, site?.id || null, site?.name || null, channel, eventType,
      ok ? 1 : 0, String(detail || "").slice(0, 200), nowIso()).run();
  } catch {}
}
export async function sendAlerts(env, userId, site, event) {
  const results = [];
  const settings = await env.DB.prepare("SELECT telegram_chat_id,email,webhook_url,enabled FROM alert_settings WHERE user_id=?")
    .bind(userId).first().catch(() => null);
  if (!settings || !settings.enabled) return [{ channel: "all", ok: false, detail: "alerts_disabled" }];
  const attempt = async (channel, fn) => {
    try {
      const detail = await fn();
      results.push({ channel, ok: true, detail });
      await logAlert(env, userId, site, channel, event.type, true, detail);
    } catch (e) {
      const detail = String(e && e.message || "send_failed").slice(0, 200);
      results.push({ channel, ok: false, detail });
      await logAlert(env, userId, site, channel, event.type, false, detail);
    }
  };
  if (settings.webhook_url) {
    await attempt("webhook", async () => {
      const checked = validateWebhookUrl(settings.webhook_url);
      if (!checked.ok) throw new Error(checked.error);
      const { response } = await fetchPublic(checked.url, {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify(buildWebhookPayload(checked.url, event)),
      });
      await readLimited(response, 4096).catch(() => "");
      if (response.status < 200 || response.status >= 300) throw new Error(`http_${response.status}`);
      return `http_${response.status}`;
    });
  } else results.push({ channel: "webhook", ok: false, detail: "not_configured" });
  if (settings.telegram_chat_id) {
    if (!env.TELEGRAM_BOT_TOKEN) results.push({ channel: "telegram", ok: false, detail: "not_configured" });
    else await attempt("telegram", async () => {
      const res = await fetchWithTimeout(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ chat_id: settings.telegram_chat_id, text: event.message }),
      }, 5000);
      if (!res.ok) throw new Error(`http_${res.status}`);
      return `http_${res.status}`;
    });
  } else results.push({ channel: "telegram", ok: false, detail: "not_configured" });
  if (settings.email) {
    if (!env.RESEND_API_KEY || !env.ALERT_FROM_EMAIL) results.push({ channel: "email", ok: false, detail: "not_configured" });
    else await attempt("email", async () => {
      const res = await fetchWithTimeout("https://api.resend.com/emails", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${env.RESEND_API_KEY}` },
        body: JSON.stringify({ from: env.ALERT_FROM_EMAIL, to: [settings.email],
          subject: `Sh.M SiteWatch: ${event.siteName} ${event.type}`, text: event.message }),
      }, 8000);
      if (!res.ok) throw new Error(`http_${res.status}`);
      return `http_${res.status}`;
    });
  } else results.push({ channel: "email", ok: false, detail: "not_configured" });
  return results;
}
async function notify(env, site, type, result, checkedAt) {
  const message = type === "down"
    ? `SiteWatch: ${site.name} is DOWN (${result.error || result.statusCode}) ${site.url}`
    : `SiteWatch: ${site.name} is UP again (${result.responseMs} ms) ${site.url}`;
  try {
    await sendAlerts(env, site.user_id, site, { type, siteName: site.name, siteUrl: site.url,
      statusCode: result.statusCode, responseMs: result.responseMs, message, time: checkedAt });
  } catch {}
}
export async function runDueChecks(env) {
  const due = await env.DB.prepare(`SELECT * FROM sites WHERE enabled=1 AND
    (last_checked_at IS NULL OR datetime(last_checked_at, '+' || interval_minutes || ' minutes') <= datetime('now'))
    ORDER BY COALESCE(last_checked_at,'') ASC LIMIT 20`).all();
  let checked = 0;
  for (const site of due.results || []) { await performCheck(env, site); checked++; }
  await env.DB.prepare("DELETE FROM rate_limits WHERE window_start<?").bind(Math.floor(Date.now() / 1000) - 86400).run();
  return checked;
}

import { HTML } from "./ui.js";
import { ICON_WEBP_BASE64 } from "./icon.js";

let iconBytes = null;
function iconResponse() {
  if (!iconBytes) {
    const bin = atob(ICON_WEBP_BASE64);
    iconBytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) iconBytes[i] = bin.charCodeAt(i);
  }
  return new Response(iconBytes, { headers: securityHeaders({
    "content-type": "image/webp", "cache-control": "public, max-age=86400" }) });
}
function securityHeaders(headers = {}) {
  return {
    "content-security-policy": "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
    "x-content-type-options": "nosniff",
    "x-frame-options": "DENY",
    "referrer-policy": "strict-origin-when-cross-origin",
    "permissions-policy": "camera=(), microphone=(), geolocation=()",
    "strict-transport-security": "max-age=31536000; includeSubDomains",
    ...headers,
  };
}
async function authProxy(request, env, action) {
  const body = await readJson(request);
  const email = cleanEmail(body.email);
  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  if (!await rateLimit(env, `auth:${action}:${ip}:${email}`, action === "login" ? 20 : 10, 900)) {
    return json({ error: "rate_limited" }, 429);
  }
  if (!validEmail(email)) return json({ error: "invalid_email" }, 400);
  const payload = { email };
  if (["register", "login", "reset"].includes(action)) {
    const password = String(body.password || "");
    if (password.length < 8 || password.length > 200) return json({ error: "invalid_password" }, 400);
    payload.password = password;
  }
  if (action === "register") payload.name = String(body.name || "").trim().slice(0, 100);
  if (["verify", "reset"].includes(action)) {
    const code = String(body.code || "").trim();
    if (!/^\d{4,8}$/.test(code)) return json({ error: "invalid_code" }, 400);
    payload.code = code;
  }
  const result = await portalRequest(env, request, `/auth/${action}`, { method: "POST", body: payload });
  const data = result.data || {};
  if (data.token) {
    const user = publicUser(data);
    if (user) await rememberProfile(env, user);
    return json({ ok: true, user }, 200, {
      "set-cookie": sessionCookie(data.token, request, data.expires_in),
    });
  }
  const safe = {};
  for (const key of ["ok", "need_verify", "message", "error", "email"]) {
    if (data[key] !== undefined) safe[key] = data[key];
  }
  if (safe.need_verify) safe.email = email;
  return json(safe, result.status || 502);
}
async function ownSite(env, userId, siteId) {
  return env.DB.prepare("SELECT * FROM sites WHERE id=? AND user_id=?").bind(siteId, userId).first();
}
async function handleApi(request, env, url) {
  if (!env.DB) return json({ error: "database_not_configured" }, 503);
  if (request.method !== "GET" && !sameOrigin(request)) return json({ error: "bad_origin" }, 403);
  const path = url.pathname;
  if (path === "/api/health") {
    return json({ ok: true, service: "Sh.M SiteWatch", version: VERSION, auth: "Sh.M", portalBinding: !!env.SHM_PORTAL, telegramConfigured: !!env.TELEGRAM_BOT_TOKEN, emailConfigured: !!(env.RESEND_API_KEY && env.ALERT_FROM_EMAIL), time: nowIso() });
  }
  const authMatch = path.match(/^\/api\/auth\/(register|verify|resend|forgot|reset|login)$/);
  if (authMatch && request.method === "POST") return authProxy(request, env, authMatch[1]);
  if (path === "/api/auth/logout" && request.method === "POST") {
    // Sh.M Portal has no token-revocation endpoint; removing the HttpOnly cookie ends
    // this browser's SiteWatch session. The portal token itself expires server-side.
    return json({ ok: true }, 200, { "set-cookie": clearCookie(request) });
  }
  const auth = await currentUser(request, env);
  const user = auth.user;
  if (!user) {
    return json({ error: "unauthorized" }, 401,
      auth.invalid ? { "set-cookie": clearCookie(request) } : {});
  }
  if (path === "/api/me") return json({ user });
  if (path === "/api/dashboard" && request.method === "GET") {
    const sites = await env.DB.prepare(`SELECT s.*,
      (SELECT json_object('security_score',security_score,'seo_score',seo_score,'title',title,'checked_at',checked_at)
       FROM checks WHERE site_id=s.id ORDER BY checked_at DESC LIMIT 1) AS latest_json
      FROM sites s WHERE s.user_id=? ORDER BY s.created_at DESC`).bind(user.id).all();
    const incidents = await env.DB.prepare(`SELECT i.*,s.name AS site_name FROM incidents i JOIN sites s ON s.id=i.site_id
      WHERE s.user_id=? ORDER BY i.started_at DESC LIMIT 30`).bind(user.id).all();
    const alerts = await env.DB.prepare("SELECT telegram_chat_id,email,webhook_url,enabled FROM alert_settings WHERE user_id=?")
      .bind(user.id).first();
    const alertLog = await env.DB.prepare(`SELECT site_name,channel,event,ok,detail,created_at FROM alert_log
      WHERE user_id=? ORDER BY created_at DESC LIMIT 30`).bind(user.id).all().catch(() => ({ results: [] }));
    return json({
      sites: (sites.results || []).map(s => ({ ...s, latest: s.latest_json ? JSON.parse(s.latest_json) : null, latest_json: undefined })),
      incidents: incidents.results || [], alerts: alerts || null, alertLog: alertLog.results || [],
      channels: { telegramConfigured: !!env.TELEGRAM_BOT_TOKEN,
        emailConfigured: !!(env.RESEND_API_KEY && env.ALERT_FROM_EMAIL) },
    });
  }
  if (path === "/api/sites" && request.method === "POST") {
    const count = await env.DB.prepare("SELECT COUNT(*) AS n FROM sites WHERE user_id=?").bind(user.id).first();
    if (count.n >= 50) return json({ error: "site_limit_reached" }, 400);
    const body = await readJson(request);
    const checked = validatePublicUrl(body.url);
    if (!checked.ok) return json({ error: checked.error }, 400);
    const name = String(body.name || "").trim().slice(0, 100);
    const interval = [5, 15, 30, 60, 360, 1440].includes(Number(body.intervalMinutes)) ? Number(body.intervalMinutes) : 15;
    if (!name) return json({ error: "name_required" }, 400);
    const site = { id: id(), user_id: user.id, name, url: checked.url, interval_minutes: interval, enabled: 1, created_at: nowIso() };
    await env.DB.prepare("INSERT INTO sites(id,user_id,name,url,interval_minutes,enabled,created_at) VALUES(?,?,?,?,?,?,?)")
      .bind(site.id, site.user_id, site.name, site.url, site.interval_minutes, 1, site.created_at).run();
    return json({ site }, 201);
  }
  const siteMatch = path.match(/^\/api\/sites\/([0-9a-f-]{36})(?:\/(check|history))?$/i);
  if (siteMatch) {
    const site = await ownSite(env, user.id, siteMatch[1]);
    if (!site) return json({ error: "not_found" }, 404);
    const action = siteMatch[2];
    if (action === "check" && request.method === "POST") {
      if (!await rateLimit(env, `check:${user.id}`, 30, 3600)) return json({ error: "rate_limited" }, 429);
      return json({ check: await performCheck(env, site) });
    }
    if (action === "history" && request.method === "GET") {
      const checks = await env.DB.prepare("SELECT * FROM checks WHERE site_id=? ORDER BY checked_at DESC LIMIT 100")
        .bind(site.id).all();
      return json({ site, checks: checks.results || [] });
    }
    if (!action && request.method === "PATCH") {
      const body = await readJson(request);
      if (body.publicStatus !== undefined) {
        const on = !!body.publicStatus;
        const slug = on ? makePublicSlug() : site.public_slug;
        await env.DB.prepare("UPDATE sites SET public_status_enabled=?,public_slug=? WHERE id=? AND user_id=?")
          .bind(on ? 1 : 0, slug || null, site.id, user.id).run();
        return json({ ok: true, publicStatusEnabled: on, publicSlug: on ? slug : null,
          publicPath: on ? `/status/${slug}` : null });
      }
      const enabled = body.enabled ? 1 : 0;
      await env.DB.prepare("UPDATE sites SET enabled=? WHERE id=? AND user_id=?").bind(enabled, site.id, user.id).run();
      return json({ ok: true, enabled: !!enabled });
    }
    if (!action && request.method === "DELETE") {
      await env.DB.prepare("DELETE FROM sites WHERE id=? AND user_id=?").bind(site.id, user.id).run();
      return json({ ok: true });
    }
  }
  if (path === "/api/alerts" && request.method === "PUT") {
    const body = await readJson(request);
    const chat = String(body.telegramChatId || "").trim().slice(0, 64);
    const email = cleanEmail(body.email);
    const webhookRaw = String(body.webhookUrl || "").trim();
    if (chat && !/^-?\d+$/.test(chat)) return json({ error: "invalid_telegram_chat_id" }, 400);
    if (email && !validEmail(email)) return json({ error: "invalid_email" }, 400);
    let webhook = null;
    if (webhookRaw) {
      const checked = validateWebhookUrl(webhookRaw);
      if (!checked.ok) return json({ error: checked.error }, 400);
      webhook = checked.url;
    }
    await env.DB.prepare(`INSERT INTO alert_settings(user_id,telegram_chat_id,email,webhook_url,enabled,updated_at) VALUES(?,?,?,?,?,?)
      ON CONFLICT(user_id) DO UPDATE SET telegram_chat_id=excluded.telegram_chat_id,email=excluded.email,webhook_url=excluded.webhook_url,enabled=excluded.enabled,updated_at=excluded.updated_at`)
      .bind(user.id, chat || null, email || null, webhook, body.enabled ? 1 : 0, nowIso()).run();
    return json({ ok: true });
  }
  if (path === "/api/alerts/test" && request.method === "POST") {
    if (!await rateLimit(env, `alert-test:${user.id}`, 5, 3600)) return json({ error: "rate_limited" }, 429);
    const results = await sendAlerts(env, user.id, null, { type: "test", siteName: "Sh.M SiteWatch",
      siteUrl: new URL(request.url).origin, statusCode: null, responseMs: null,
      message: "Sh.M SiteWatch test alert: your alert channel works.", time: nowIso() });
    return json({ ok: results.some(r => r.ok), results });
  }
  return json({ error: "not_found" }, 404);
}

export async function publicStatus(env, slug) {
  if (!/^[0-9a-f]{32}$/.test(slug || "")) return null;
  const site = await env.DB.prepare(`SELECT id,name,url,last_checked_at,last_status,last_status_code,last_response_ms
    FROM sites WHERE public_slug=? AND public_status_enabled=1`).bind(slug).first();
  if (!site) return null;
  const agg = await env.DB.prepare(`SELECT COUNT(*) AS total, COALESCE(SUM(ok),0) AS ok_count FROM checks
    WHERE site_id=? AND checked_at >= datetime('now','-30 days')`).bind(site.id).first();
  const incidents = await env.DB.prepare(`SELECT started_at,resolved_at,type FROM incidents
    WHERE site_id=? ORDER BY started_at DESC LIMIT 10`).bind(site.id).all();
  const total = agg?.total || 0;
  return { name: site.name, url: site.url, status: site.last_status || "unknown",
    statusCode: site.last_status_code, responseMs: site.last_response_ms, lastCheckedAt: site.last_checked_at,
    uptime30d: total ? Math.round((agg.ok_count / total) * 1000) / 10 : null, checks30d: total,
    incidents: incidents.results || [] };
}
function statusPageHtml(d) {
  const up = d.status === "up";
  const rows = d.incidents.length ? d.incidents.map(i =>
    `<div class="row"><span>${escHtml(i.type)}</span><span>${escHtml(i.started_at)}</span><span>${i.resolved_at ? escHtml(i.resolved_at) : "—"}</span></div>`).join("")
    : `<p class="muted">No recent incidents · رخدادی ثبت نشده است</p>`;
  return `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><link rel="icon" type="image/webp" href="/assets/icon.webp">
<title>${escHtml(d.name)} | Sh.M SiteWatch</title><style>
body{margin:0;background:#0c0e11;color:#eef1f5;font-family:Tahoma,"Segoe UI",Arial,sans-serif;line-height:1.85}
.wrap{max-width:760px;margin:auto;padding:44px 20px}.card{background:#14171c;border:1px solid #262c36;border-radius:16px;padding:26px}
.badge{display:inline-flex;gap:8px;align-items:center;border-radius:999px;padding:4px 14px;border:1px solid ${up ? "#1d4034" : "#6e3530"};
background:${up ? "#0e241d" : "#2a1715"};color:${up ? "#8fe6cd" : "#ffb4ae"}}
.dot{width:9px;height:9px;border-radius:50%;background:${up ? "#2fbf9b" : "#e5534b"}}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:20px 0}
.metric{background:#101318;border:1px solid #262c36;border-radius:11px;padding:14px;text-align:center}
.metric b{display:block;font-size:22px}.metric span,.muted{color:#9aa6b5;font-size:13px}
.url{direction:ltr;text-align:left;color:#9aa6b5;word-break:break-all}
.row{display:flex;justify-content:space-between;gap:12px;border-bottom:1px solid #262c36;padding:9px 0;direction:ltr;font-size:14px}
@media(max-width:560px){.grid{grid-template-columns:1fr}}
</style></head><body><main class="wrap"><div class="card">
<p class="muted">Sh.M SiteWatch · وضعیت عمومی</p><h1>${escHtml(d.name)}</h1>
<p class="url">${escHtml(d.url)}</p>
<span class="badge"><span class="dot"></span>${up ? "آنلاین · Online" : d.status === "down" ? "آفلاین · Offline" : "نامشخص · Unknown"}</span>
<div class="grid">
<div class="metric"><b>${d.uptime30d === null ? "—" : d.uptime30d + "%"}</b><span>آپتایم ۳۰ روز · Uptime 30d</span></div>
<div class="metric"><b>${d.responseMs ?? "—"}${d.responseMs != null ? " ms" : ""}</b><span>زمان پاسخ · Response</span></div>
<div class="metric"><b>${d.statusCode ?? "—"}</b><span>HTTP</span></div></div>
<p class="muted">آخرین چک · Last check: <span dir="ltr">${escHtml(d.lastCheckedAt || "—")}</span></p>
<h2>رخدادهای اخیر · Recent incidents</h2>${rows}
</div></main></body></html>`;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (url.pathname.startsWith("/api/")) {
        const res = await handleApi(request, env, url);
        for (const [k, v] of Object.entries(securityHeaders())) res.headers.set(k, v);
        return res;
      }
      if ((url.pathname === "/assets/icon.webp" || url.pathname === "/favicon.ico" || url.pathname === "/favicon.webp") && request.method === "GET") {
        return iconResponse();
      }
      const statusMatch = url.pathname.match(/^\/status\/([0-9a-f]{32})$/);
      if (statusMatch && request.method === "GET") {
        const data = env.DB ? await publicStatus(env, statusMatch[1]) : null;
        if (!data) return new Response("Not found", { status: 404, headers: securityHeaders() });
        return new Response(statusPageHtml(data), { headers: securityHeaders({
          "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=60",
          "x-robots-tag": "noindex" }) });
      }
      if (url.pathname === "/" || url.pathname === "/index.html") {
        return new Response(HTML, { headers: securityHeaders({
          "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300",
        }) });
      }
      return new Response("Not found", { status: 404, headers: securityHeaders() });
    } catch (e) {
      return json({ error: "server_error" }, 500, securityHeaders());
    }
  },
  async scheduled(event, env, ctx) {
    ctx.waitUntil(runDueChecks(env));
  },
};
