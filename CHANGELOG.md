# Changelog

## v0.2.0 — 2026-12-26

- Webhook alerts (public HTTPS only, SSRF-validated) with generic JSON and
  Discord/Slack payload shapes, sent on outage and recovery.
- Send-test-alert action for webhook, Telegram, and email, rate-limited,
  with a clear per-channel result.
- Alert delivery log per user in the dashboard; no secrets or webhook
  URLs are stored in the log.
- Email alert code path through the Resend API when `RESEND_API_KEY` and
  `ALERT_FROM_EMAIL` are configured; the UI says honestly when email or
  Telegram sending is not active yet.
- Opt-in public status page per site at an unguessable `/status/<slug>`
  URL: status, 30-day uptime from stored checks, last check, recent
  incidents, no owner identity. Turning the toggle off revokes it.

## v0.1.0 — 2026-12-26

- Public cloud website monitoring on Cloudflare Workers + D1 + Cron.
- Unified Sh.M account sign-in through the `SHM_PORTAL` service binding.
- Per-user sites with manual/automatic checks: status, speed, security and
  SEO scores, history chart, outage/recovery incidents.
- Persian RTL and English dark dashboard with custom SVG icons.
- SSRF protection for monitored URLs and per-user data isolation.
