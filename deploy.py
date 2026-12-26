#!/usr/bin/env python3
"""Deploy Sh.M SiteWatch through the Cloudflare API connector.

Creates only new resources named shm-sitewatch / shm-sitewatch-db and binds SHM_PORTAL to the existing shm-portal Worker.
Refuses to overwrite an existing Worker or D1 database with those names,
except when --update is passed for a deliberate redeploy of this product.
"""
import base64, gzip, json, pathlib, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent
update = "--update" in sys.argv
index_js = (ROOT / "src/index.js").read_text()
ui_js = (ROOT / "src/ui.js").read_text()
icon_js = (ROOT / "src/icon.js").read_text()
schema = (ROOT / "schema.sql").read_text()
statements = [s.strip() for s in schema.split(";\n") if s.strip() and not s.strip().startswith("PRAGMA")]

# Compress the module payload: embedding the icon makes a plain
# --arguments-json call exceed the OS argument-length limit.
payload = base64.b64encode(gzip.compress(json.dumps(
    {"indexJs": index_js, "uiJs": ui_js, "iconJs": icon_js, "statements": statements}
).encode(), compresslevel=9)).decode()
code = f"""
async () => {{
  const update = {str(update).lower()};
  const payloadB64 = "{payload}";
  const payloadBytes = Uint8Array.from(atob(payloadB64), c => c.charCodeAt(0));
  const payloadText = await new Response(
    new Blob([payloadBytes]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
  const {{ indexJs, uiJs, iconJs, statements }} = JSON.parse(payloadText);
  const zoneId = "ebf4ad98a0c9b48031f7dfcd8a5b014b";
  const hostname = "watch.shayanmonavari.ir";
  const out = {{}};
  const workers = await cloudflare.request({{method:"GET", path:`/accounts/${{accountId}}/workers/scripts`}});
  const workerExists = (workers.result||[]).some(w => w.id === "shm-sitewatch");
  if (workerExists && !update) throw new Error("Worker shm-sitewatch already exists; refusing to overwrite");
  const dbs = await cloudflare.request({{method:"GET", path:`/accounts/${{accountId}}/d1/database`}});
  let db = (dbs.result||[]).find(d => d.name === "shm-sitewatch-db");
  if (db && !update) throw new Error("D1 shm-sitewatch-db already exists; refusing to reuse without --update");
  if (!db) {{
    const created = await cloudflare.request({{method:"POST", path:`/accounts/${{accountId}}/d1/database`, body:{{name:"shm-sitewatch-db"}}}});
    db = created.result;
  }}
  out.database = {{name: db.name, id: db.uuid || db.id}};
  const query = async (sql) => cloudflare.request({{method:"POST", path:`/accounts/${{accountId}}/d1/database/${{out.database.id}}/query`, body:{{sql}}}});
  const tablesRes = await query("SELECT name,sql FROM sqlite_master WHERE type='table'");
  const tables = tablesRes.result?.[0]?.results || [];
  const tableSql = Object.fromEntries(tables.map(t => [t.name, t.sql || ""]));
  out.migration = "not_needed";
  if ((tableSql.sites || "").includes("REFERENCES users") || tableSql.users || tableSql.sessions) {{
    // Preserve product rows while removing SiteWatch-local credentials/sessions.
    // Existing site user_id values are copied unchanged; new rows use Sh.M user_id.
    const migration = [
      "PRAGMA foreign_keys=OFF",
      `CREATE TABLE IF NOT EXISTS account_profiles (
        user_id TEXT PRIMARY KEY, email TEXT NOT NULL, name TEXT,
        role TEXT NOT NULL DEFAULT 'user', created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
      tableSql.users ? `INSERT OR IGNORE INTO account_profiles(user_id,email,name,role,created_at,updated_at)
        SELECT id,email,NULL,'user',created_at,created_at FROM users` : null,
      `CREATE TABLE sites_shm_new (
        id TEXT PRIMARY KEY, user_id TEXT NOT NULL, name TEXT NOT NULL, url TEXT NOT NULL,
        interval_minutes INTEGER NOT NULL DEFAULT 15, enabled INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL, last_checked_at TEXT, last_status TEXT,
        last_status_code INTEGER, last_response_ms INTEGER, last_health_score INTEGER)`,
      `INSERT INTO sites_shm_new SELECT id,user_id,name,url,interval_minutes,enabled,created_at,
        last_checked_at,last_status,last_status_code,last_response_ms,last_health_score FROM sites`,
      "DROP TABLE sites",
      "ALTER TABLE sites_shm_new RENAME TO sites",
      `CREATE TABLE alert_settings_shm_new (
        user_id TEXT PRIMARY KEY, telegram_chat_id TEXT, email TEXT,
        enabled INTEGER NOT NULL DEFAULT 1, updated_at TEXT NOT NULL)`,
      tableSql.alert_settings ? `INSERT INTO alert_settings_shm_new
        SELECT user_id,telegram_chat_id,email,enabled,updated_at FROM alert_settings` : null,
      tableSql.alert_settings ? "DROP TABLE alert_settings" : null,
      "ALTER TABLE alert_settings_shm_new RENAME TO alert_settings",
      "DROP TABLE IF EXISTS sessions",
      "DROP TABLE IF EXISTS users",
      "PRAGMA foreign_keys=ON"
    ].filter(Boolean);
    for (const sql of migration) await query(sql);
    out.migration = "local_auth_removed_rows_preserved";
  }}
  // Additive v0.2.0 migration: preserve every existing row.
  const cols = async (table) => {{
    const r = await query("PRAGMA table_info(" + table + ")");
    return (r.result?.[0]?.results || []).map(c => c.name);
  }};
  const siteCols = await cols("sites");
  if (!siteCols.includes("public_status_enabled")) await query("ALTER TABLE sites ADD COLUMN public_status_enabled INTEGER NOT NULL DEFAULT 0");
  if (!siteCols.includes("public_slug")) await query("ALTER TABLE sites ADD COLUMN public_slug TEXT");
  const alertCols = await cols("alert_settings");
  if (alertCols.length && !alertCols.includes("webhook_url")) await query("ALTER TABLE alert_settings ADD COLUMN webhook_url TEXT");
  out.additiveMigration = "applied";
  for (const sql of statements) {{
    await cloudflare.request({{method:"POST", path:`/accounts/${{accountId}}/d1/database/${{out.database.id}}/query`, body:{{sql}}}});
  }}
  out.schema = "applied";
  const metadata = {{
    main_module: "index.js",
    compatibility_date: "2026-12-26",
    bindings: [{{type:"d1", name:"DB", id: out.database.id}}, {{type:"service", name:"SHM_PORTAL", service:"shm-portal"}}],
    keep_bindings: ["secret_text"]
  }};
  const form = new FormData();
  form.append("metadata", new Blob([JSON.stringify(metadata)], {{type:"application/json"}}));
  form.append("index.js", new Blob([indexJs], {{type:"application/javascript+module"}}), "index.js");
  form.append("ui.js", new Blob([uiJs], {{type:"application/javascript+module"}}), "ui.js");
  form.append("icon.js", new Blob([iconJs], {{type:"application/javascript+module"}}), "icon.js");
  const uploaded = await cloudflare.request({{method:"PUT", path:`/accounts/${{accountId}}/workers/scripts/shm-sitewatch`, body:form}});
  out.worker = {{name:"shm-sitewatch", id: uploaded.result && uploaded.result.id}};
  const schedules = await cloudflare.request({{method:"PUT", path:`/accounts/${{accountId}}/workers/scripts/shm-sitewatch/schedules`, body:[{{cron:"*/5 * * * *"}}]}});
  out.schedules = schedules.result;
  try {{
    const sub = await cloudflare.request({{method:"POST", path:`/accounts/${{accountId}}/workers/scripts/shm-sitewatch/subdomain`, body:{{enabled:true}}}});
    out.workersDev = sub.result;
  }} catch(e) {{ out.workersDevError = e.message; }}
  const accountSub = await cloudflare.request({{method:"GET", path:`/accounts/${{accountId}}/workers/subdomain`}});
  out.accountSubdomain = accountSub.result && accountSub.result.subdomain;
  const dns = await cloudflare.request({{method:"GET", path:`/zones/${{zoneId}}/dns_records?name=${{encodeURIComponent(hostname)}}`}});
  out.existingDns = (dns.result||[]).map(r => ({{type:r.type,name:r.name,content:r.content,proxied:r.proxied}}));
  const domains = await cloudflare.request({{method:"GET", path:`/accounts/${{accountId}}/workers/domains`}});
  const existingDomain = (domains.result||[]).find(d => d.hostname === hostname);
  out.existingWorkerDomain = existingDomain || null;
  if (!out.existingDns.length && !existingDomain) {{
    try {{
      const attached = await cloudflare.request({{method:"PUT", path:`/accounts/${{accountId}}/workers/domains`, body:{{hostname, service:"shm-sitewatch", zone_id:zoneId}}}});
      out.customDomain = attached.result;
    }} catch(e) {{ out.customDomainError = e.message; }}
  }} else if (existingDomain && existingDomain.service === "shm-sitewatch") {{
    out.customDomain = existingDomain;
  }}
  return out;
}}
"""
arg = json.dumps({"code": code})
proc = subprocess.run(["/opt/hatch/bin/cloudflare", "execute", "--arguments-json", arg],
                      capture_output=True, text=True, timeout=300)
print(proc.stdout)
if proc.stderr:
    print(proc.stderr, file=sys.stderr)
sys.exit(proc.returncode)
