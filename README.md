<div align="center">

<img src="https://watch.shayanmonavari.ir/assets/icon.webp" alt="Sh.M SiteWatch" width="160">

# Sh.M SiteWatch

**Public cloud website monitoring on Cloudflare Workers — status, speed, security, SEO, history, and outage incidents.**

[Open the live app](https://watch.shayanmonavari.ir) · [Sh.M account](https://login.shayanmonavari.ir) · [Website](https://shayanmonavari.ir)

| Status | Platform | Stack | Account |
| --- | --- | --- | --- |
| Live · v0.2.0 | Cloudflare Workers + D1 + Cron | JavaScript · D1 (SQLite) | Unified Sh.M account |

</div>


نسخه ابری عمومی پایش سایت از **Sh.M**؛ کاربران با حساب یکپارچه Sh.M وارد می‌شوند، سایت‌های خودشان را اضافه می‌کنند و وضعیت، سرعت، امنیت، سئو، تاریخچه و رخدادهای قطعی را می‌بینند. این محصول با Sh.M SitePulse (ابزار خط فرمان/وب محلی) یکی نیست.

Public cloud website monitoring by **Sh.M**. Users sign in with their unified Sh.M account, add their own websites, and track status, speed, security, SEO, history and outage incidents. It is separate from Sh.M SitePulse, the local CLI/web tool.

## Download and run

Use the live app at [watch.shayanmonavari.ir](https://watch.shayanmonavari.ir) — no download or install is needed. To run your own copy, clone the source and deploy it to Cloudflare Workers:

```bash
git clone https://github.com/Shayanmonavari1388/shm-sitewatch.git
cd shm-sitewatch
npm test
```

Then follow the Deploy section below (Cloudflare account, D1 database, and a Sh.M Portal service binding are required).

<div dir="rtl" lang="fa">

## دانلود و اجرا

نسخه‌ی زنده در [watch.shayanmonavari.ir](https://watch.shayanmonavari.ir) است و نیازی به دانلود و نصب ندارد. برای اجرای نسخه‌ی خودتان، سورس را clone کنید و روی Cloudflare Workers مستقر کنید:

```bash
git clone https://github.com/Shayanmonavari1388/shm-sitewatch.git
cd shm-sitewatch
npm test
```

سپس بخش Deploy در ادامه را دنبال کنید (حساب Cloudflare، پایگاه داده‌ی D1 و اتصال سرویس Sh.M Portal لازم است).

</div>

## استفاده / Using SiteWatch

1. در [watch.shayanmonavari.ir](https://watch.shayanmonavari.ir) با حساب یکپارچه Sh.M ثبت‌نام یا وارد شوید؛ تأیید ایمیل و فراموشی رمز همان سیستم Sh.M است.
2. سایت خودتان را با آدرس عمومی HTTP/HTTPS اضافه کنید و فاصله چک را از ۵ دقیقه تا روزانه انتخاب کنید.
3. چک دستی بزنید یا بگذارید Cron هر ۵ دقیقه سایت‌های سررسیدشده را بررسی کند.
4. وضعیت، سرعت، امتیاز سلامت/امنیت/SEO، تاریخچه و رخداد قطعی و بازگشت را در داشبورد ببینید.

1. Register or sign in at [watch.shayanmonavari.ir](https://watch.shayanmonavari.ir) with your unified Sh.M account; email verification and password reset belong to that system.
2. Add your website with a public HTTP/HTTPS URL and choose a check interval from 5 minutes to daily.
3. Run a manual check, or let the 5-minute Cron check due sites automatically.
4. Review status, speed, health/security/SEO scores, history, and outage/recovery incidents in the dashboard.

## قابلیت‌ها / Features

- داشبورد فارسی راست‌به‌چپ و انگلیسی با طراحی تیره و آیکون‌های اختصاصی
- افزودن، توقف، فعال‌سازی و حذف سایت؛ هر کاربر فقط سایت‌های خودش را می‌بیند
- چک دستی و خودکار: وضعیت، کد HTTP، زمان پاسخ، redirect نهایی، عنوان و meta، canonical، robots و sitemap، هدرهای امنیتی
- امتیاز سلامت، امنیت و SEO، تاریخچه و نمودار زمان پاسخ، رخداد قطعی و بازگشت
- تنظیم Telegram chat ID و ایمیل هشدار در داشبورد (شرایط ارسال در بخش هشدارها)
- هشدار وب‌هوک عمومی HTTPS با قالب عمومی JSON و قالب Discord/Slack، دکمه ارسال هشدار آزمایشی و لاگ ارسال هر کاربر
- صفحه وضعیت عمومی اختیاری برای هر سایت با نشانی غیرقابل حدس، آپتایم ۳۰ روز و رخدادهای اخیر، بدون هویت مالک
- Persian RTL and English dark dashboard with custom icons
- Add, pause, resume, and delete sites; each user sees only their own sites
- Manual and automatic checks: status, HTTP code, response time, final redirect, title/meta, canonical, robots, sitemap, security headers
- Health, security, and SEO scores, history with response-time chart, outage and recovery incidents
- Telegram chat ID and alert-email settings in the dashboard (delivery conditions under Alerts)
- Public-HTTPS webhook alerts with generic JSON and Discord/Slack payloads, a send-test-alert action, and a per-user delivery log
- Opt-in public status page per site at an unguessable URL, with 30-day uptime and recent incidents and no owner identity

## معماری / Architecture

- یک Cloudflare Worker (`shm-sitewatch`) داشبورد فارسی RTL/انگلیسی، API و Cron را ارائه می‌کند.
- حساب کاربری متعلق به سیستم مدیریت Sh.M (`shm-portal` روی login.shayanmonavari.ir) است؛ SiteWatch ثبت‌نام/رمز/نشست مستقل ندارد.
- Cloudflare D1 (`shm-sitewatch-db`) فقط پروفایل نمایشی حساب Sh.M، سایت‌ها، چک‌ها، رخدادها، تنظیمات هشدار و rate limit را نگه می‌دارد.
- Cron هر ۵ دقیقه سایت‌های سررسیدشده را بررسی می‌کند؛ فاصله هر سایت ۵ دقیقه تا روزانه قابل تنظیم است.
- چک دستی و خودکار: HTTP status، زمان پاسخ، URL نهایی و redirect، عنوان، meta description، canonical، robots.txt، sitemap.xml، هدرهای امنیتی و امتیاز سلامت/امنیت/SEO.
- One Cloudflare Worker serves the FA/EN dashboard, API and Cron; D1 stores all product data.

## امنیت / Security

- Worker SiteWatch از طریق Service Binding داخلی `SHM_PORTAL` به Worker `shm-portal` وصل است؛ رمز و کد تأیید فقط از مسیر HTTPS همین دامنه به سیستم Sh.M می‌روند و در SiteWatch ذخیره نمی‌شوند.
- فرم‌های ثبت‌نام، تأیید ایمیل، ارسال مجدد کد، ورود، فراموشی و بازنشانی رمز به APIهای `/auth/*` سیستم Sh.M وصل‌اند.
- توکن Sh.M به JavaScript مرورگر داده نمی‌شود؛ فقط در کوکی `shm_session` با `HttpOnly; Secure; SameSite=Lax` روی دامنه SiteWatch است و هر درخواست محافظت‌شده با `/auth/me` اعتبارسنجی می‌شود.
- `sites.user_id` و `alert_settings.user_id` همان `user_id` سیستم Sh.M هستند. خروج، کوکی SiteWatch را پاک می‌کند؛ سیستم Sh.M فعلاً endpoint ابطال توکن ندارد و توکن در سرور تا انقضای خودش معتبر می‌ماند.
- جداسازی کامل داده هر کاربر در همه queryها، بررسی Origin برای mutationها و rate limit ثبت‌نام/ورود/چک دستی.
- محافظت SSRF: فقط HTTP/HTTPS عمومی و پورت 80/443؛ localhost، IP خصوصی/link-local/metadata، URL دارای credential و redirect به مقصد خصوصی مسدود می‌شوند.
- محدودیت شناخته‌شده: Worker نمی‌تواند DNS مقصد را پیش از fetch به‌طور کامل pin کند؛ بنابراین DNS rebinding پیشرفته به‌طور مطلق حذف نمی‌شود و برای سرویس تجاری بزرگ باید egress proxy/DNS validation اختصاصی افزوده شود.
- هیچ رازی در سورس نیست. `TELEGRAM_BOT_TOKEN` اختیاری است و فقط باید به‌عنوان Cloudflare secret تنظیم شود.

## هشدارها / Alerts

- رخداد قطعی و بازگشت همیشه داخل داشبورد ثبت می‌شود و به کانال‌های تنظیم‌شده کاربر ارسال می‌شود.
- وب‌هوک: فقط نشانی عمومی HTTPS پذیرفته می‌شود و همان محافظت SSRF سایت‌ها روی آن و redirectهایش اعمال می‌شود. قالب پیام برای Discord و Slack خودکار تشخیص داده می‌شود و بقیه مقصدها JSON عمومی می‌گیرند: نام و نشانی سایت، نوع رخداد، کد HTTP، زمان پاسخ و زمان رخداد.
- دکمه «ارسال هشدار آزمایشی» هر کانال تنظیم‌شده را امتحان می‌کند و نتیجه هر کانال جدا نمایش داده می‌شود؛ برای جلوگیری از سوءاستفاده rate limit دارد.
- لاگ ارسال هشدار در داشبورد هر کاربر دیده می‌شود: کانال، رخداد، موفقیت یا شکست و زمان. هیچ توکن، رمز یا نشانی وب‌هوکی در لاگ ذخیره نمی‌شود.
- کاربر می‌تواند Telegram chat ID ذخیره کند. ارسال تلگرام فقط وقتی مدیر سرویس `TELEGRAM_BOT_TOKEN` را به‌عنوان secret تنظیم کرده باشد انجام می‌شود؛ در غیر این صورت رابط کاربری صریح می‌گوید ارسال تلگرام فعال نیست.
- ارسال ایمیل از مسیر Resend انجام می‌شود، فقط وقتی مدیر سرویس `RESEND_API_KEY` و `ALERT_FROM_EMAIL` را تنظیم کرده باشد؛ در غیر این صورت رابط کاربری صریح می‌گوید ارسال ایمیل هنوز فعال نیست.

- Outage and recovery events are always recorded in the dashboard and sent to the user's configured channels.
- Webhooks accept public HTTPS URLs only, with the same SSRF protection as monitored sites, including redirect targets. Discord and Slack payload shapes are detected automatically; other endpoints receive generic JSON with site name/URL, event type, HTTP code, response time, and time.
- The send-test-alert button tries every configured channel and reports each result separately; it is rate-limited.
- The per-user delivery log shows channel, event, success or failure, and time. No token, password, or webhook URL is ever stored in the log.
- Telegram delivery runs only when the operator has set `TELEGRAM_BOT_TOKEN` as a secret; otherwise the UI says plainly that Telegram sending is not active.
- Email delivery uses the Resend API only when the operator has set `RESEND_API_KEY` and `ALERT_FROM_EMAIL`; otherwise the UI says plainly that email sending is not active yet.

## صفحه وضعیت عمومی / Public status page

- برای هر سایت جداگانه و فقط با انتخاب مالک فعال می‌شود؛ نشانی آن `/status/<slug>` با slug تصادفی ۳۲ نویسه‌ای غیرقابل حدس است و `noindex` دارد.
- نام سایت، وضعیت فعلی، آپتایم ۳۰ روز از چک‌های ذخیره‌شده، آخرین چک و رخدادهای اخیر را نشان می‌دهد؛ هویت یا داده خصوصی مالک نمایش داده نمی‌شود.
- با خاموش‌کردن گزینه، صفحه بلافاصله از دسترس خارج می‌شود و فعال‌سازی دوباره slug تازه می‌سازد.

- Enabled per site only by the owner; the `/status/<slug>` URL uses a random 32-character unguessable slug and is `noindex`.
- Shows site name, current status, 30-day uptime from stored checks, last check, and recent incidents; no owner identity or private data.
- Turning the toggle off revokes the page immediately, and re-enabling generates a fresh slug.

## محدودیت‌ها / Limitations

- تاریخ انقضای SSL در Worker به‌صورت قابل اتکا در دسترس نیست؛ در داشبورد «نامشخص» نمایش داده می‌شود و مقدار جعلی ساخته نمی‌شود. قدم بعدی: اتصال منبع واقعی گواهی یا سرویس بررسی SSL.
- هر کاربر حداکثر ۵۰ سایت و هر اجرای Cron حداکثر ۲۰ سایت سررسیدشده را بررسی می‌کند.
- چک‌ها از شبکه Cloudflare انجام می‌شوند و ممکن است بعضی سایت‌ها bot protection داشته باشند.

## Deploy

پیش‌نیاز: حساب Cloudflare، Wrangler و دسترسی Workers/D1/Cron.

```bash
cd shm-sitewatch
npx wrangler d1 create shm-sitewatch-db
# database_id برگشتی را در wrangler.toml بگذارید
npx wrangler d1 execute shm-sitewatch-db --remote --file=schema.sql
# binding SHM_PORTAL -> shm-portal در wrangler.toml تعریف شده است
npx wrangler deploy
# اختیاری:
npx wrangler secret put TELEGRAM_BOT_TOKEN
npx wrangler secret put RESEND_API_KEY
# ALERT_FROM_EMAIL را به‌عنوان متغیر محیطی Worker تنظیم کنید
```

در استقرار فعلی، منابع با نام‌های `shm-sitewatch` و `shm-sitewatch-db` ساخته شده‌اند و هیچ منبع موجودی overwrite نشده است. دامنه سفارشی فقط پس از بررسی رکورد موجود و اطمینان از خالی‌بودن زیردامنه متصل می‌شود.

## تست / Tests

```bash
node --check src/index.js
node --check src/ui.js
node test/validate-url.test.mjs
node test/auth-shm.test.mjs
node test/alerts-status.test.mjs
```

تست کنترل‌شده شامل ثبت‌نام/تأیید/ارسال مجدد/فراموشی/بازنشانی/ورود از مسیر Sh.M، پنهان‌ماندن توکن از JavaScript، جداسازی دو `user_id`، افزودن/چک/حذف سایت است. تست زنده بدون ساخت حساب واقعی، health و خطاهای ورود/کد و اعتبارسنجی توکن نامعتبر را بررسی می‌کند. Cron در Cloudflare هر ۵ دقیقه اجرا می‌شود؛ منطق due-check همان مسیر `runDueChecks` است که handler زمان‌بندی فراخوانی می‌کند.

## تنظیمات / Configuration

| Setting | Where | Notes |
| --- | --- | --- |
| `SHM_PORTAL` service binding | `wrangler.toml` | Connects SiteWatch to the `shm-portal` account Worker |
| D1 binding | `wrangler.toml` | `shm-sitewatch-db`; schema in `schema.sql` |
| Cron trigger | `wrangler.toml` | Every 5 minutes; per-site interval 5 minutes to daily |
| `TELEGRAM_BOT_TOKEN` | Cloudflare secret | Optional; enables Telegram alert delivery |
| `RESEND_API_KEY` | Cloudflare secret | Optional; with `ALERT_FROM_EMAIL`, enables email alerts |
| `ALERT_FROM_EMAIL` | Worker variable | Verified sender address for Resend email alerts |
| Custom domain | Cloudflare Workers | `watch.shayanmonavari.ir` in the current deployment |

تنظیمات استقرار در `wrangler.toml` است؛ توکن تلگرام فقط به‌عنوان Cloudflare secret تنظیم می‌شود و هرگز در کد یا گیت نمی‌آید.

## عیب‌یابی / Troubleshooting

| مشکل / Problem | راه‌حل / Fix |
| --- | --- |
| ورود با حساب Sh.M رد می‌شود | ایمیل را در سیستم Sh.M تأیید کنید و از فراموشی رمز همان‌جا استفاده کنید؛ SiteWatch رمز جدا ندارد |
| سایت با خطای آدرس خصوصی رد می‌شود | فقط URL عمومی HTTP/HTTPS روی پورت 80/443 پذیرفته می‌شود؛ localhost و IP خصوصی عمداً مسدودند |
| چک خودکار دیر انجام شد | Cron هر ۵ دقیقه حداکثر ۲۰ سایت سررسیدشده را بررسی می‌کند؛ فاصله سایت را بررسی کنید |
| هشدار تلگرام نمی‌رسد | ارسال فقط وقتی `TELEGRAM_BOT_TOKEN` به‌عنوان secret تنظیم شده باشد انجام می‌شود |
| هشدار ایمیل نمی‌رسد | ارسال فقط وقتی `RESEND_API_KEY` و `ALERT_FROM_EMAIL` تنظیم شده باشند انجام می‌شود |
| وب‌هوک رد می‌شود | فقط نشانی عمومی HTTPS روی پورت 443 پذیرفته می‌شود؛ نشانی خصوصی و HTTP عمداً مسدودند |
| صفحه وضعیت عمومی 404 می‌دهد | گزینه وضعیت عمومی همان سایت باید روشن باشد؛ خاموش‌کردن آن صفحه را باطل می‌کند |
| انقضای SSL «نامشخص» است | محدودیت شناخته‌شده Worker است و مقدار جعلی نمایش داده نمی‌شود |

## نویسنده / Author

**Shayan Monavari — Sh.M** · [shayanmonavari.ir](https://shayanmonavari.ir)

## طراحی رابط / Interface design

رابط با سیستم طراحی Ink Ops ساخته شده است: پالت تیره، برند سبز وضعیت + لهجه کهربایی، آیکون‌های SVG خطی اختصاصی، بدون ایموجی و گرادیان رنگین‌کمانی، عددهای tabular، حالت خالی راهنما و پیش‌نمایش برچسب‌دار داشبورد در صفحه اصلی.
