# Contributing

Thanks for helping improve Sh.M SiteWatch.

1. Fork the repository and create a feature branch.
2. Keep changes focused; preserve the Sh.M account integration, per-user
   isolation, and SSRF protections.
3. Run the tests before opening a pull request:

   ```bash
   node --check src/index.js
   node --check src/ui.js
   node test/validate-url.test.mjs
   node test/auth-shm.test.mjs
   node test/alerts-status.test.mjs
   ```

4. Never commit secrets. `TELEGRAM_BOT_TOKEN` and `RESEND_API_KEY` belong
   in Cloudflare secrets only.
5. Describe what changed, why, and how you tested it in the pull request.
