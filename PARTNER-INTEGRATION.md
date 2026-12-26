# Sh.M SiteWatch — Partner Integration Guide

این سند برای برنامه‌نویس شریک است تا روی نسخه زنده بدون دوباره‌کاری و بدون بازنویسی معماری ادامه دهد.

## وضعیت زنده / Live state

- محصول: **Sh.M SiteWatch**، نسخه ابری عمومی پایش سایت از Sh.M؛ جدا از Sh.M SitePulse.
- URL اصلی: https://watch.shayanmonavari.ir
- URL پشتیبان: https://shm-sitewatch.shayanmonavary1404.workers.dev
- Worker: `shm-sitewatch`
- D1: `shm-sitewatch-db`
- Cron: هر ۵ دقیقه (`*/5 * * * *`)
- هیچ Worker/Pages/D1/DNS موجودی overwrite نشده است؛ `watch.shayanmonavari.ir` پیش از اتصال رکورد DNS نداشت.
- سورس: `src/index.js` (API/Sh.M-auth-proxy/check/cron)، `src/ui.js` (داشبورد FA/EN)، `schema.sql`، `wrangler.toml`، `deploy.py`.
- حساب: سیستم مدیریت Sh.M، Worker `shm-portal`، دامنه `login.shayanmonavari.ir`؛ SiteWatch حساب مستقل ندارد.

## معماری فعلی / Current architecture

```text
Browser (FA RTL / EN)
  -> Cloudflare Worker shm-sitewatch
       |- GET /                 dashboard HTML from src/ui.js
       |- /api/auth/*           proxy to Sh.M register/verify/resend/forgot/reset/login/logout
       |- /api/dashboard        sites + incidents + alert settings
       |- /api/sites            create site
       |- /api/sites/:id        patch/delete
       |- /api/sites/:id/check  manual check
       |- /api/sites/:id/history
       |- /api/alerts           alert settings
       `- scheduled()           runDueChecks(env)
  -> Service Binding SHM_PORTAL -> Worker shm-portal (/auth/*, /auth/me)
  -> D1 shm-sitewatch-db (binding: DB)
  -> Public target websites (manual redirect handling, SSRF validation)
  -> Telegram API only if TELEGRAM_BOT_TOKEN secret is configured
```

## قراردادهای مهم / Contracts not to break

- هر query سایت/تاریخچه/حذف باید `user_id` کاربر نشست را شرط کند؛ جداسازی کاربر تست زنده شده است.
- رمز، کد ایمیل و جدول کاربر فقط در سیستم Sh.M هستند؛ در SiteWatch هیچ password hash یا جدول session محلی وجود ندارد.
- توکن Sh.M هرگز در JSON به JavaScript برنمی‌گردد؛ فقط کوکی `shm_session` با `HttpOnly; Secure; SameSite=Lax` روی watch دامنه است. هر درخواست محافظت‌شده `/auth/me` را از Service Binding صدا می‌زند و توکن نامعتبر/منقضی کوکی را پاک می‌کند.
- خروج فقط کوکی SiteWatch را پاک می‌کند، چون `shm-portal` endpoint ابطال توکن ندارد؛ این محدودیت را با ادعای revoke پنهان نکنید.
- mutationها Origin هم‌مبدأ می‌خواهند. rate limit ثبت‌نام/ورود/چک دستی در جدول `rate_limits` است.
- `validatePublicUrl` و `fetchPublic` مرز SSRF هستند: فقط HTTP/HTTPS عمومی و پورت 80/443، رد localhost/IP خصوصی/link-local/metadata/credential و بررسی هر redirect. این توابع را دور نزنید.
- محدودیت شناخته‌شده: DNS pinning در Worker کامل نیست؛ اگر قابلیت تجاری حساس اضافه می‌شود، egress/DNS validation اختصاصی لازم است.
- `performCheck(env, site)` تنها مسیر چک دستی و Cron است؛ چک جدید را موازی و جدا پیاده نکنید.
- `runDueChecks(env)` حداکثر ۲۰ سایت سررسیدشده در هر اجرا را بررسی می‌کند.
- انقضای SSL فعلاً `null`/«نامشخص» است. تا منبع واقعی وصل نشده، مقدار حدسی یا نمایشی نسازید.
- ایمیل هشدار فقط ذخیره می‌شود و ارسال فعال نیست. تلگرام فقط با secret مدیریتی `TELEGRAM_BOT_TOKEN` ارسال می‌شود؛ توکن را در کد، D1، README یا گزارش نگذارید.

## دیتابیس / D1 schema

جداول در `schema.sql`:

- `account_profiles(user_id,email,name,role,created_at,updated_at)` — فقط پروفایل نمایشی؛ منبع حقیقت حساب Sh.M است
- `sites(id,user_id,name,url,interval_minutes,enabled,created_at,last_*)`
- `checks(id,site_id,checked_at,ok,status_code,response_ms,final_url,title,meta_description,canonical,robots_ok,sitemap_ok,security_score,seo_score,health_score,headers_json,error)`
- `incidents(id,site_id,started_at,resolved_at,type,message)`
- `alert_settings(user_id,telegram_chat_id,email,enabled,updated_at)`
- `rate_limits(key,window_start,count)`

Migration جدید را additive بنویسید؛ جدول یا ستون موجود را حذف/rename نکنید مگر با migration و rollback روشن.

## نقاط توسعه پیشنهادی / Extension points

1. **SSL واقعی:** تابع جدا مثل `fetchSslExpiry(hostname)` با منبع معتبر، timeout و cache؛ خروجی را به `checks` با ستون additive وصل کنید.
2. **ایمیل:** provider را پشت `notify()` اضافه کنید؛ کلید فقط secret، قالب FA/EN و تست ارسال فقط با حساب تست مجاز.
3. **صف چک:** اگر تعداد سایت زیاد شد، Cron فعلی را به Cloudflare Queues منتقل کنید ولی `performCheck` را حفظ کنید.
4. **وضعیت عمومی:** صفحه status اختیاری هر کاربر با slug تصادفی و opt-in؛ پیش‌فرض خصوصی بماند.
5. **API key:** جدول hashشده جدا، scope محدود و rate limit مستقل؛ session cookie را برای API خارجی باز نکنید.
6. **گزارش روزانه:** از `checks/incidents` تجمیع کنید؛ داده خام را دوباره تولید نکنید.

## Deploy و تست / Deploy and tests

- redeploy همین محصول: `python3 deploy.py --update`
- اسکریپت بدون `--update` اگر Worker/D1 هم‌نام وجود داشته باشد متوقف می‌شود تا overwrite تصادفی رخ ندهد.
- bindingهای deploy: D1 با نام `DB` و Service Binding با نام `SHM_PORTAL` به `shm-portal`؛ `keep_bindings:["secret_text"]` secretهای داشبورد را حفظ می‌کند.
- migration deploy جدول‌های credential/session محلی را حذف و ردیف‌های سایت/هشدار را با همان `user_id` حفظ می‌کند؛ ردیف جدید فقط با Sh.M `user_id` ساخته می‌شود.
- تست محلی:
  - `node --check src/index.js`
  - `node --check src/ui.js`
  - `node test/validate-url.test.mjs`
  - `node test/auth-shm.test.mjs`
- تست زنده لازم پس از هر تغییر: health و binding، ورود نامعتبر، ثبت‌نام/کد نامعتبر بدون ساخت حساب جعلی، توکن نامعتبر، و با حساب تست مجاز افزودن/چک/حذف سایت و جداسازی کاربر دوم؛ مشاهده اجرای Cron.

## هماهنگی / Coordination

- بخش برنامه‌نویسی شریک روی همین سورس و منابع ادامه دهد؛ Worker یا D1 موازی با نام دیگر نسازد مگر برای staging روشن.
- پیش از تغییر دامنه، DNS موجود را بررسی کند و رکوردی را overwrite نکند.
- نتیجه هر batch با URL زنده، تست انجام‌شده و محدودیت باقی‌مانده گزارش شود؛ قابلیت تست‌نشده «انجام‌شده» اعلام نشود.
