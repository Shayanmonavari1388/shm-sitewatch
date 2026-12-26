export const HTML = `<!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sh.M SiteWatch | پایش سایت</title>
<meta name="description" content="Sh.M SiteWatch — public cloud website monitoring by Sh.M">
<link rel="icon" type="image/webp" href="/assets/icon.webp">
<link rel="apple-touch-icon" href="/assets/icon.webp">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Sh.M SiteWatch">
<meta property="og:title" content="Sh.M SiteWatch | پایش سایت">
<meta property="og:description" content="Sh.M SiteWatch — public cloud website monitoring by Sh.M">
<meta property="og:url" content="https://watch.shayanmonavari.ir/">
<meta property="og:image" content="https://watch.shayanmonavari.ir/assets/icon.webp">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="Sh.M SiteWatch | پایش سایت">
<meta name="twitter:description" content="Sh.M SiteWatch — public cloud website monitoring by Sh.M">
<meta name="twitter:image" content="https://watch.shayanmonavari.ir/assets/icon.webp">
<style>
:root{
--bg:#0c0e11;--surface:#14171c;--surface2:#1a1e25;--surface3:#101318;
--line:#262c36;--line2:#313a47;--text:#eef1f5;--muted:#9aa6b5;--faint:#6e7a89;
--brand:#2fbf9b;--brand-deep:#1d8a6e;--brand-ink:#052219;--accent:#d9a441;
--danger:#e5534b;--danger-soft:#2a1715;--ok-soft:#0e241d;--warn-soft:#28200f;
--radius:16px;--radius-s:11px;
}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--text);
font-family:"Vazirmatn",Tahoma,"Segoe UI",Arial,sans-serif;line-height:1.85;
font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased}
::selection{background:var(--brand-deep);color:#fff}
a{color:var(--brand)}
button,input,select{font:inherit}
:focus-visible{outline:2px solid var(--brand);outline-offset:2px;border-radius:6px}
.wrap{max-width:1180px;margin:auto;padding:0 22px}

/* header */
.top{position:sticky;top:0;z-index:20;background:#0c0e11f2;border-bottom:1px solid var(--line)}
.bar{min-height:70px;display:flex;align-items:center;gap:18px;justify-content:space-between}
.logo{display:flex;align-items:center;gap:12px;font-weight:800;font-size:18px;letter-spacing:.2px}
.logo .mark{width:42px;height:42px;border:1px solid var(--line2);border-radius:12px;
background:var(--surface);display:grid;place-items:center;flex:none}
.logo .mark svg{width:27px;height:27px}
.logo .mark img{width:42px;height:42px;border-radius:12px;display:block;object-fit:cover}
.logo small{display:block;color:var(--muted);font-weight:400;font-size:12px;line-height:1.35}
.actions{display:flex;gap:9px;align-items:center;flex-wrap:wrap}
#userBox{color:var(--muted);font-size:14px;direction:ltr}

/* buttons */
.btn{border:1px solid var(--line2);background:var(--surface2);color:var(--text);
border-radius:var(--radius-s);padding:9px 16px;cursor:pointer;min-height:42px;
display:inline-flex;align-items:center;gap:8px;justify-content:center;
transition:border-color .16s ease,background .16s ease,transform .16s ease}
.btn:hover{border-color:#435062;background:#20262f}
.btn:active{transform:translateY(1px)}
.btn.primary{background:var(--brand-deep);border-color:var(--brand-deep);color:#fff;font-weight:700}
.btn.primary:hover{background:#229a7b;border-color:#229a7b}
.btn.danger{color:#ffb4ae}.btn.danger:hover{border-color:#6e3530;background:var(--danger-soft)}
.btn:disabled{opacity:.55;cursor:wait}
.btn svg{width:17px;height:17px;flex:none}

/* hero */
.hero{padding:64px 0 34px;display:grid;grid-template-columns:1.08fr .92fr;gap:40px;align-items:start}
.eyebrow{display:inline-flex;align-items:center;gap:8px;border:1px solid var(--line2);
background:var(--surface);color:var(--muted);border-radius:999px;padding:5px 14px;font-size:13px}
.eyebrow .dot{width:8px;height:8px;border-radius:50%;background:var(--brand)}
.hero h1{font-size:clamp(34px,4.6vw,54px);line-height:1.32;margin:20px 0 16px;font-weight:800}
.hero h1 .hl{color:var(--brand)}
.hero .lead{color:var(--muted);font-size:18px;margin:0;max-width:34em}
.hero-points{list-style:none;margin:26px 0 0;padding:0;display:grid;gap:12px}
.hero-points li{display:flex;gap:11px;align-items:flex-start;color:var(--muted)}
.hero-points svg{width:21px;height:21px;color:var(--brand);flex:none;margin-top:4px}
.hero-points b{color:var(--text);font-weight:700}

/* dashboard preview */
.preview{margin-top:34px;background:var(--surface);border:1px solid var(--line);
border-radius:var(--radius);overflow:hidden}
.preview-head{display:flex;align-items:center;justify-content:space-between;gap:12px;
padding:13px 18px;border-bottom:1px solid var(--line);background:var(--surface3)}
.preview-head .t{font-weight:700;font-size:14px;display:flex;gap:9px;align-items:center}
.preview-head .t svg{width:18px;height:18px;color:var(--brand)}
.preview-body{padding:18px}
.pv-row{display:flex;align-items:center;justify-content:space-between;gap:14px;
padding:12px 0;border-bottom:1px solid var(--line)}
.pv-row:last-of-type{border-bottom:0}
.pv-site{display:flex;align-items:center;gap:11px;min-width:0}
.pv-site .ic{width:36px;height:36px;border-radius:10px;background:var(--surface2);
border:1px solid var(--line);display:grid;place-items:center;flex:none}
.pv-site .ic svg{width:19px;height:19px;color:var(--brand)}
.pv-site .n{font-weight:700;line-height:1.4}
.pv-site .u{color:var(--faint);font-size:12.5px;direction:ltr;text-align:left;line-height:1.4}
.pv-nums{display:flex;gap:20px;text-align:center;flex:none}
.pv-nums b{display:block;font-size:17px;line-height:1.3}
.pv-nums span{color:var(--faint);font-size:11.5px}
.pv-spark{margin-top:14px;background:var(--surface3);border:1px solid var(--line);
border-radius:var(--radius-s);padding:12px 14px 6px}
.preview-note{color:var(--faint);font-size:12.5px;padding:0 18px 15px;margin:0}

/* panels & forms */
.panel{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);padding:24px}
.panel h2,.panel h3{margin:0 0 6px;line-height:1.5}
.panel .sub{color:var(--muted);font-size:14px;margin:0 0 8px}
.auth-card{border-top:3px solid var(--brand-deep)}
.auth-note{display:flex;gap:11px;align-items:center;background:var(--ok-soft);
border:1px solid #1d4034;border-radius:var(--radius-s);padding:11px 14px;
color:#bfe6d8;font-size:14px;margin:14px 0 4px}
.auth-note svg{width:23px;height:23px;color:var(--brand);flex:none}
.field{margin:15px 0}
.field label{display:block;color:var(--muted);font-size:14px;margin-bottom:6px}
input,select{width:100%;background:var(--surface3);border:1px solid var(--line2);
color:var(--text);border-radius:var(--radius-s);padding:11px 13px;min-height:46px;
direction:ltr;text-align:left;transition:border-color .16s ease}
input:hover,select:hover{border-color:#3d4857}
input:focus,select:focus{border-color:var(--brand-deep);outline:none;
box-shadow:0 0 0 3px #2fbf9b26}
input.fa{direction:rtl;text-align:right}
select{direction:rtl;text-align:right}
html[dir=ltr] select{direction:ltr;text-align:left}
.error{color:#ffb4ae;min-height:26px;font-size:14.5px}
.ok{color:#7ee2c7;font-size:14.5px}
.auth-links{display:flex;gap:8px;flex-wrap:wrap;margin:16px 0 0}
.auth-links .btn{flex:1 1 auto;font-size:14px;padding:8px 10px}

/* features */
.features{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;padding:26px 0 56px}
.feature{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);padding:24px}
.feature .ic{width:46px;height:46px;border-radius:13px;background:var(--surface2);
border:1px solid var(--line2);display:grid;place-items:center;margin-bottom:15px}
.feature .ic svg{width:24px;height:24px;color:var(--brand)}
.feature:nth-child(2) .ic svg{color:var(--accent)}
.feature h3{margin:0 0 7px;font-size:18px}
.feature p{color:var(--muted);margin:0;font-size:15px}

/* dashboard */
.dash-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;
padding:38px 0 4px;flex-wrap:wrap}
.dash-head h2{margin:0;font-size:27px;line-height:1.4}
.dash-head p{margin:2px 0 0;color:var(--muted);font-size:14.5px}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin:20px 0 22px}
.stat{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);
padding:19px 20px;display:flex;align-items:center;gap:15px}
.stat .ic{width:44px;height:44px;border-radius:12px;background:var(--surface2);
border:1px solid var(--line2);display:grid;place-items:center;flex:none}
.stat .ic svg{width:22px;height:22px;color:var(--muted)}
.stat.up .ic svg{color:var(--brand)} .stat.down .ic svg{color:var(--danger)}
.stat.health .ic svg{color:var(--accent)}
.stat b{font-size:29px;display:block;line-height:1.2}
.stat span{color:var(--muted);font-size:13.5px}
.layout{display:grid;grid-template-columns:368px 1fr;gap:18px;align-items:start;padding-bottom:56px}
.side{display:grid;gap:18px}
.site{border:1px solid var(--line);background:var(--surface);border-radius:var(--radius);
padding:21px;margin-bottom:14px}
.site-head{display:flex;justify-content:space-between;gap:14px;align-items:flex-start}
.site h3{margin:0;font-size:19px;line-height:1.5}
.url{color:var(--faint);direction:ltr;text-align:left;word-break:break-all;font-size:13.5px}
.badge{display:inline-flex;align-items:center;gap:7px;border:1px solid var(--line2);
border-radius:999px;padding:3px 12px;font-size:13px;white-space:nowrap;background:var(--surface3)}
.badge .dot{width:9px;height:9px;border-radius:50%;background:#77808c}
.badge.up{color:#8fe6cd;border-color:#1d4034;background:var(--ok-soft)}
.badge.up .dot{background:var(--brand)}
.badge.down{color:#ffb4ae;border-color:#6e3530;background:var(--danger-soft)}
.badge.down .dot{background:var(--danger)}
.metrics{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin:17px 0 13px}
.metric{background:var(--surface3);border:1px solid var(--line);border-radius:var(--radius-s);
padding:11px 12px;text-align:center}
.metric b{display:block;font-size:19px;line-height:1.35}
.metric span{color:var(--faint);font-size:12px}
.metric.score.good b{color:var(--brand)}
.metric.score.mid b{color:var(--accent)}
.metric.score.bad b{color:var(--danger)}
.row{display:flex;gap:9px;flex-wrap:wrap;align-items:center}
.muted{color:var(--muted)}
canvas{width:100%;height:150px;background:var(--surface3);border:1px solid var(--line);
border-radius:var(--radius-s);margin-top:15px}
table{width:100%;border-collapse:collapse;font-size:14px;margin-top:8px}
th,td{border-bottom:1px solid var(--line);padding:9px;text-align:start}
th{color:var(--faint);font-weight:600}
.empty{border:1px dashed var(--line2);border-radius:var(--radius);padding:38px 24px;
text-align:center;color:var(--muted);background:var(--surface3)}
.empty svg{width:40px;height:40px;color:var(--faint);margin-bottom:10px}
.incident{padding:12px 0;border-bottom:1px solid var(--line)}
.incident:last-child{border-bottom:0}
.hidden{display:none!important}
footer{border-top:1px solid var(--line);color:var(--muted);padding:26px 0;font-size:14.5px}
.foot{display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap}
.foot b{color:var(--text)}

@media(max-width:980px){
.hero,.layout{grid-template-columns:1fr}
.hero{padding-top:42px;gap:30px}
.features{grid-template-columns:1fr}
.metrics{grid-template-columns:repeat(3,1fr)}
.grid{grid-template-columns:repeat(2,1fr)}
}
@media(max-width:560px){
.wrap{padding:0 15px}
.bar{align-items:flex-start;padding:13px 0;flex-direction:column;gap:10px}
.grid{grid-template-columns:1fr 1fr;gap:11px}
.stat{padding:15px;gap:11px}.stat b{font-size:24px}
.metrics{grid-template-columns:repeat(2,1fr)}
.pv-nums{gap:13px}
.hero h1{font-size:32px}
.panel,.site,.feature{padding:19px}
}
@media(prefers-reduced-motion:reduce){
*{transition:none!important;scroll-behavior:auto!important}
}
</style>
</head>
<body>
<header class="top"><div class="wrap bar">
<div class="logo"><span class="mark"><img src="/assets/icon.webp" alt="Sh.M SiteWatch" width="42" height="42"></span><span>Sh.M SiteWatch<small data-i="tagline">پایش ابری سایت · Sh.M</small></span></div>
<div class="actions"><button class="btn" id="langBtn">English</button><span id="userBox"></span><button class="btn hidden" id="logoutBtn" data-i="logout">خروج</button></div>
</div></header>
<main class="wrap">
<section id="landing">
<div class="hero">
<div>
<span class="eyebrow"><span class="dot"></span><span data-i="heroBadge">پایش ابری · حساب یکپارچه Sh.M</span></span>
<h1 data-i="heroTitle">سایتت را همیشه زیر نظر داشته باش</h1>
<p class="lead" data-i="heroText">با حساب Sh.M وارد شو، سایتت را اضافه کن و وضعیت، سرعت، امنیت، سئو و تاریخچه قطعی‌ها را از یک داشبورد ببین.</p>
<ul class="hero-points">
<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l2-6 4 12 2-6h6"/></svg><span><b data-i="f1t">پایش خودکار</b> — <span data-i="f1">چک دوره‌ای وضعیت و زمان پاسخ، همراه رخداد قطعی و بازگشت.</span></span></li>
<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg><span><b data-i="f2t">امنیت و سئو</b> — <span data-i="f2">هدرهای امنیتی، عنوان، توضیحات، canonical، robots و sitemap.</span></span></li>
<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/></svg><span><b data-i="f3t">تاریخچه و نمودار</b> — <span data-i="f3">روند سرعت و سلامت هر سایت را در طول زمان ببین.</span></span></li>
</ul>
<div class="preview" aria-label="preview">
<div class="preview-head"><span class="t"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M7 11h3l2-3 2 5 2-2h1"/></svg><span data-i="preview">پیش‌نمایش داشبورد</span></span><span class="badge up"><span class="dot"></span><span data-i="up">آنلاین</span></span></div>
<div class="preview-body">
<div class="pv-row"><div class="pv-site"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z"/></svg></span><span><span class="n">example.com</span><br><span class="u">https://example.com</span></span></div>
<div class="pv-nums"><span><b>98</b><span data-i="health">سلامت</span></span><span><b>214 ms</b><span data-i="speed">سرعت</span></span><span><b>200</b><span>HTTP</span></span></div></div>
<div class="pv-spark"><svg viewBox="0 0 560 84" width="100%" height="64" preserveAspectRatio="none" aria-hidden="true"><path d="M0 68 H560" stroke="#262c36" stroke-width="1"/><path d="M0 44 H560" stroke="#1d232c" stroke-width="1"/><path d="M0 20 H560" stroke="#1d232c" stroke-width="1"/><polyline points="0,58 60,50 120,56 180,38 240,44 300,30 360,40 420,26 480,34 560,22" fill="none" stroke="#2fbf9b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="560" cy="22" r="4" fill="#2fbf9b"/></svg></div>
</div>
<p class="preview-note" data-i="previewNote">نمونه نمای داشبورد؛ عددهای واقعی بعد از ورود و افزودن سایت نمایش داده می‌شوند.</p>
</div>
</div>
<div class="panel auth-card"><h2 id="authTitle" data-i="register">ثبت‌نام</h2>
<div class="auth-note"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg><span data-i="shmAccount">حساب یکپارچه Sh.M؛ همان حساب مدیریت Sh.M</span></div>
<form id="authForm"><div class="field hidden" id="nameField"><label data-i="name">نام</label><input id="name" class="fa" autocomplete="name" maxlength="100"></div>
<div class="field"><label data-i="email">ایمیل</label><input id="email" type="email" autocomplete="email" required></div>
<div class="field" id="passwordField"><label data-i="password">رمز عبور</label><input id="password" type="password" autocomplete="current-password" minlength="8" required></div>
<div class="field hidden" id="codeField"><label data-i="code">کد تأیید ایمیل</label><input id="code" inputmode="numeric" autocomplete="one-time-code" maxlength="8"></div>
<div class="error" id="authError"></div><div class="ok" id="authOk"></div><button class="btn primary" style="width:100%" id="authSubmit" data-i="createAccount">ساخت حساب</button></form>
<p class="auth-links"><button class="btn" id="toggleAuth" data-i="haveAccount">حساب دارم، وارد شوم</button><button class="btn" id="forgotBtn" data-i="forgot">رمز را فراموش کرده‌ام</button><button class="btn hidden" id="resendBtn" data-i="resend">ارسال مجدد کد</button></p></div>
</div>
<div class="features">
<div class="feature"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></span><h3 data-i="f1t">پایش خودکار</h3><p data-i="f1">چک دوره‌ای وضعیت و زمان پاسخ، همراه رخداد قطعی و بازگشت.</p></div>
<div class="feature"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg></span><h3 data-i="f2t">امنیت و سئو</h3><p data-i="f2">هدرهای امنیتی، عنوان، توضیحات، canonical، robots و sitemap.</p></div>
<div class="feature"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/></svg></span><h3 data-i="f3t">تاریخچه و نمودار</h3><p data-i="f3">روند سرعت و سلامت هر سایت را در طول زمان ببین.</p></div>
</div></section>

<section id="app" class="hidden">
<div class="dash-head"><div><h2 data-i="mySites">سایت‌های من</h2><p data-i="statNote">وضعیت لحظه‌ای سایت‌های تو</p></div>
<button class="btn" id="refreshBtn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 3v4h-4"/></svg><span data-i="refresh">تازه‌سازی</span></button></div>
<div class="grid">
<div class="stat"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z"/></svg></span><span><b id="statSites">0</b><span data-i="sites">سایت‌ها</span></span></div>
<div class="stat up"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l2-6 4 12 2-6h6"/></svg></span><span><b id="statUp">0</b><span data-i="online">آنلاین</span></span></div>
<div class="stat down"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 8v5M12 16.5v.5"/><circle cx="12" cy="12" r="9"/></svg></span><span><b id="statDown">0</b><span data-i="offline">آفلاین</span></span></div>
<div class="stat health"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-4.6-9.3-9A5.4 5.4 0 0 1 12 6.2 5.4 5.4 0 0 1 21.3 12C19 16.4 12 21 12 21z"/></svg></span><span><b id="statHealth">—</b><span data-i="avgHealth">میانگین سلامت</span></span></div>
</div>
<div class="layout">
<div class="side">
<div class="panel"><h2 data-i="addSite">افزودن سایت</h2><p class="sub" data-i="addHint">آدرس عمومی سایت را وارد کن؛ بلافاصله اولین چک انجام می‌شود.</p><form id="siteForm">
<div class="field"><label data-i="siteName">نام سایت</label><input id="siteName" class="fa" maxlength="100" required></div>
<div class="field"><label>URL</label><input id="siteUrl" type="url" placeholder="https://example.com" required></div>
<div class="field"><label data-i="interval">فاصله چک خودکار</label><select id="siteInterval"><option value="5">۵ دقیقه</option><option value="15" selected>۱۵ دقیقه</option><option value="30">۳۰ دقیقه</option><option value="60">۱ ساعت</option><option value="360">۶ ساعت</option><option value="1440">روزانه</option></select></div>
<div class="error" id="siteError"></div><button class="btn primary" style="width:100%" data-i="addAndCheck">افزودن و چک فوری</button></form></div>
<div class="panel"><h3 data-i="alerts">هشدارها</h3><p class="sub" data-i="alertText">رخدادها داخل داشبورد ثبت می‌شوند. برای تلگرام، شناسه چت را ذخیره کن؛ ارسال فقط وقتی ربات مدیر فعال باشد انجام می‌شود.</p>
<form id="alertForm"><div class="field"><label>Telegram chat ID</label><input id="telegramChat"></div>
<div class="field"><label data-i="alertEmail">ایمیل هشدار</label><input id="alertEmail" type="email"></div>
<div class="field"><label data-i="webhook">آدرس وب‌هوک (HTTPS)</label><input id="webhookUrl" type="url" placeholder="https://discord.com/api/webhooks/..."></div>
<p class="sub" id="channelNote"></p>
<label class="row"><input id="alertEnabled" type="checkbox" style="width:auto;min-height:auto"> <span data-i="enableAlerts">فعال</span></label>
<div class="error ok" id="alertMsg"></div><div class="row"><button class="btn" data-i="save">ذخیره</button>
<button class="btn" type="button" id="testAlertBtn" data-i="testAlert">ارسال هشدار آزمایشی</button></div></form></div>
<div class="panel"><h3 data-i="alertLog">لاگ ارسال هشدار</h3><div id="alertLog" class="muted"></div></div>
</div>
<div>
<div id="sites"></div>
<div class="panel"><h3 data-i="incidents">رخدادهای اخیر</h3><div id="incidents" class="muted"></div></div>
</div></div></section>
</main>
<footer><div class="wrap foot"><span><b>Sh.M SiteWatch</b> · Sh.M</span><span data-i="footer">پایش عمومی ابری سایت</span></div></footer>
<script>
let lang=localStorage.getItem('sw_lang')||'fa', mode='register', me=null, sites=[];
const T={
fa:{tagline:'پایش ابری سایت · Sh.M',logout:'خروج',heroTitle:'سایتت را همیشه زیر نظر داشته باش',heroText:'با حساب Sh.M وارد شو، سایتت را اضافه کن و وضعیت، سرعت، امنیت، سئو و تاریخچه قطعی‌ها را از یک داشبورد ببین. نسخه ابری عمومی Sh.M برای پایش سایت.',register:'ثبت‌نام',login:'ورود',verify:'تأیید ایمیل',forgotTitle:'بازیابی رمز',reset:'رمز جدید',name:'نام',email:'ایمیل',password:'رمز عبور',code:'کد تأیید ایمیل',createAccount:'ساخت حساب Sh.M',haveAccount:'حساب دارم، وارد شوم',needAccount:'حساب ندارم، ثبت‌نام کنم',forgot:'رمز را فراموش کرده‌ام',resend:'ارسال مجدد کد',sendCode:'ارسال کد بازیابی',verifyBtn:'تأیید و ورود',resetBtn:'ثبت رمز جدید و ورود',shmAccount:'حساب یکپارچه Sh.M؛ همان حساب مدیریت Sh.M',codeSent:'کد تأیید به ایمیل ارسال شد.',f1t:'پایش خودکار',f1:'چک دوره‌ای وضعیت و زمان پاسخ، همراه رخداد قطعی و بازگشت.',f2t:'امنیت و سئو',f2:'هدرهای امنیتی، عنوان، توضیحات، canonical، robots و sitemap.',f3t:'تاریخچه و نمودار',f3:'روند سرعت و سلامت هر سایت را در طول زمان ببین.',sites:'سایت‌ها',online:'آنلاین',offline:'آفلاین',avgHealth:'میانگین سلامت',addSite:'افزودن سایت',siteName:'نام سایت',interval:'فاصله چک خودکار',addAndCheck:'افزودن و چک فوری',alerts:'هشدارها',alertText:'رخدادها داخل داشبورد ثبت می‌شوند. برای تلگرام، شناسه چت را ذخیره کن؛ ارسال فقط وقتی ربات مدیر فعال باشد انجام می‌شود.',alertEmail:'ایمیل هشدار',enableAlerts:'فعال',save:'ذخیره',mySites:'سایت‌های من',refresh:'تازه‌سازی',incidents:'رخدادهای اخیر',footer:'پایش عمومی ابری سایت',checkNow:'چک فوری',history:'تاریخچه',remove:'حذف',pause:'توقف',resume:'فعال‌کردن',unknown:'نامشخص',up:'آنلاین',down:'آفلاین',health:'سلامت',speed:'سرعت',security:'امنیت',seo:'سئو',status:'وضعیت',last:'آخرین چک',noSites:'هنوز سایتی اضافه نکرده‌ای.',noIncidents:'رخدادی ثبت نشده است.',confirmDelete:'این سایت و تاریخچه‌اش حذف شود؟',saved:'ذخیره شد.',ssl:'انقضای SSL: نامشخص در این نسخه',preview:'پیش‌نمایش داشبورد',previewNote:'نمونه نمای داشبورد؛ عددهای واقعی بعد از ورود و افزودن سایت نمایش داده می‌شوند.',heroBadge:'پایش ابری · حساب یکپارچه Sh.M',statNote:'وضعیت لحظه‌ای سایت‌های تو',addHint:'آدرس عمومی سایت را وارد کن؛ بلافاصله اولین چک انجام می‌شود.',webhook:'آدرس وب‌هوک (HTTPS)',testAlert:'ارسال هشدار آزمایشی',alertLog:'لاگ ارسال هشدار',noAlertLog:'هنوز هشداری ارسال نشده است.',publicStatus:'صفحه وضعیت عمومی',publicOn:'فعال‌کردن وضعیت عمومی',publicOff:'غیرفعال‌کردن وضعیت عمومی',viewStatus:'مشاهده صفحه وضعیت',emailOff:'ارسال ایمیل هنوز فعال نیست؛ مدیر سرویس باید کلید ایمیل را تنظیم کند.',telegramOff:'ارسال تلگرام هنوز فعال نیست؛ مدیر سرویس باید توکن ربات را تنظیم کند.',channelsOk:'کانال‌های تنظیم‌شده فعال‌اند.',testDone:'نتیجه تست: '},
en:{tagline:'Cloud website monitoring · Sh.M',logout:'Log out',heroTitle:'Keep every website under watch',heroText:'Sign in with your Sh.M account, add your website, and see status, speed, security, SEO and outage history in one dashboard. The public cloud edition by Sh.M.',register:'Register',login:'Log in',verify:'Verify email',forgotTitle:'Recover password',reset:'New password',name:'Name',email:'Email',password:'Password',code:'Email verification code',createAccount:'Create Sh.M account',haveAccount:'I have an account',needAccount:'Create an account',forgot:'Forgot password',resend:'Resend code',sendCode:'Send recovery code',verifyBtn:'Verify and log in',resetBtn:'Set password and log in',shmAccount:'Unified Sh.M account; your Sh.M management account',codeSent:'A verification code was sent to your email.',f1t:'Automatic monitoring',f1:'Periodic status and response-time checks with outage and recovery incidents.',f2t:'Security and SEO',f2:'Security headers, title, description, canonical, robots and sitemap.',f3t:'History and charts',f3:'See speed and health trends for every site over time.',sites:'Sites',online:'Online',offline:'Offline',avgHealth:'Average health',addSite:'Add website',siteName:'Site name',interval:'Automatic check interval',addAndCheck:'Add and check now',alerts:'Alerts',alertText:'Incidents are recorded in the dashboard. Save a Telegram chat ID; delivery runs only when the operator bot is enabled.',alertEmail:'Alert email',enableAlerts:'Enabled',save:'Save',mySites:'My sites',refresh:'Refresh',incidents:'Recent incidents',footer:'Public cloud website monitoring',checkNow:'Check now',history:'History',remove:'Delete',pause:'Pause',resume:'Enable',unknown:'Unknown',up:'Online',down:'Offline',health:'Health',speed:'Speed',security:'Security',seo:'SEO',status:'Status',last:'Last check',noSites:'No websites yet.',noIncidents:'No incidents recorded.',confirmDelete:'Delete this site and its history?',saved:'Saved.',ssl:'SSL expiry: unknown in this version',preview:'Dashboard preview',previewNote:'A preview of the dashboard; real numbers appear after you sign in and add a site.',heroBadge:'Cloud monitoring · unified Sh.M account',statNote:'Live status of your sites',addHint:'Enter a public website URL; the first check runs immediately.',webhook:'Webhook URL (HTTPS)',testAlert:'Send test alert',alertLog:'Alert delivery log',noAlertLog:'No alerts sent yet.',publicStatus:'Public status page',publicOn:'Enable public status',publicOff:'Disable public status',viewStatus:'View status page',emailOff:'Email sending is not active yet; the operator must configure the email key.',telegramOff:'Telegram sending is not active yet; the operator must configure the bot token.',channelsOk:'Configured channels are active.',testDone:'Test result: '}};
const $=id=>document.getElementById(id), t=k=>T[lang][k]||k;
function applyLang(){document.documentElement.lang=lang;document.documentElement.dir=lang==='fa'?'rtl':'ltr';$('langBtn').textContent=lang==='fa'?'English':'فارسی';
document.querySelectorAll('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));const titles={register:'register',login:'login',verify:'verify',forgot:'forgotTitle',reset:'reset'};
const submits={register:'createAccount',login:'login',verify:'verifyBtn',forgot:'sendCode',reset:'resetBtn'};
$('authTitle').textContent=t(titles[mode]);$('authSubmit').textContent=t(submits[mode]);
$('toggleAuth').textContent=(mode==='register'||mode==='verify')?t('haveAccount'):t('needAccount');
$('nameField').classList.toggle('hidden',mode!=='register');
$('passwordField').classList.toggle('hidden',mode==='verify'||mode==='forgot');
$('password').required=!(mode==='verify'||mode==='forgot');
$('password').autocomplete=mode==='register'||mode==='reset'?'new-password':'current-password';
$('codeField').classList.toggle('hidden',!(mode==='verify'||mode==='reset'));
$('code').required=(mode==='verify'||mode==='reset');
$('resendBtn').classList.toggle('hidden',!(mode==='verify'||mode==='reset'));
$('forgotBtn').classList.toggle('hidden',mode==='forgot'||mode==='reset');
render();}
async function api(path,opt={}){const r=await fetch(path,{headers:{'content-type':'application/json'},...opt});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||'request_failed');return d}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function fmtDate(s){return s?new Intl.DateTimeFormat(lang==='fa'?'fa-IR':'en-GB',{dateStyle:'medium',timeStyle:'short'}).format(new Date(s)):'—'}
async function load(){try{me=(await api('/api/me')).user}catch{me=null}
$('landing').classList.toggle('hidden',!!me);$('app').classList.toggle('hidden',!me);$('logoutBtn').classList.toggle('hidden',!me);$('userBox').textContent=me?me.email:'';
if(me){const d=await api('/api/dashboard');sites=d.sites;render(d)}}
function render(d){if(!me)return;const data=d||{sites,incidents:[]};const list=data.sites||sites;
$('statSites').textContent=list.length;$('statUp').textContent=list.filter(s=>s.last_status==='up').length;$('statDown').textContent=list.filter(s=>s.last_status==='down').length;
const hs=list.map(s=>s.last_health_score).filter(x=>x!=null);$('statHealth').textContent=hs.length?Math.round(hs.reduce((a,b)=>a+b,0)/hs.length):'—';
$('sites').innerHTML=list.length?list.map(s=>{const st=s.last_status||'unknown';return '<article class="site"><div class="site-head"><div><h3>'+esc(s.name)+'</h3><div class="url">'+esc(s.url)+'</div></div><span class="badge '+st+'"><span class="dot"></span>'+t(st)+'</span></div>'+
'<div class="metrics"><div class="metric score '+(s.last_health_score==null?'':s.last_health_score>=80?'good':s.last_health_score>=50?'mid':'bad')+'"><b>'+(s.last_health_score??'—')+'</b><span>'+t('health')+'</span></div><div class="metric"><b>'+(s.last_response_ms!=null?s.last_response_ms+' ms':'—')+'</b><span>'+t('speed')+'</span></div><div class="metric"><b>'+(s.latest?.security_score??'—')+'</b><span>'+t('security')+'</span></div><div class="metric"><b>'+(s.latest?.seo_score??'—')+'</b><span>'+t('seo')+'</span></div><div class="metric"><b>'+(s.last_status_code||'—')+'</b><span>HTTP</span></div></div>'+
'<p class="muted">'+t('last')+': '+fmtDate(s.last_checked_at)+' · '+t('ssl')+(s.latest?.title?'<br>'+esc(s.latest.title):'')+'</p>'+
'<div class="row"><button class="btn primary" onclick="checkSite(\\''+s.id+'\\',this)">'+t('checkNow')+'</button><button class="btn" onclick="historySite(\\''+s.id+'\\')">'+t('history')+'</button><button class="btn" onclick="toggleSite(\\''+s.id+'\\','+(s.enabled?0:1)+')">'+(s.enabled?t('pause'):t('resume'))+'</button><button class="btn" onclick="togglePublic(\\''+s.id+'\\','+(s.public_status_enabled?0:1)+')">'+(s.public_status_enabled?t('publicOff'):t('publicOn'))+'</button>'+(s.public_status_enabled&&s.public_slug?'<a class="btn" target="_blank" rel="noopener" href="/status/'+s.public_slug+'">'+t('viewStatus')+'</a>':'')+'<button class="btn danger" onclick="deleteSite(\\''+s.id+'\\')">'+t('remove')+'</button></div><div id="h-'+s.id+'"></div></article>'}).join(''):'<div class="empty"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z"/></svg><p>'+t('noSites')+'</p></div>';
if(data.incidents)$('incidents').innerHTML=data.incidents.length?data.incidents.map(i=>'<div class="incident"><b>'+esc(i.site_name)+'</b> · '+esc(i.type)+' · '+fmtDate(i.started_at)+(i.resolved_at?' → '+fmtDate(i.resolved_at):'')+'<br><span class="muted">'+esc(i.message||'')+'</span></div>').join(''):'<p>'+t('noIncidents')+'</p>';
if(data.alerts){$('telegramChat').value=data.alerts.telegram_chat_id||'';$('alertEmail').value=data.alerts.email||'';$('webhookUrl').value=data.alerts.webhook_url||'';$('alertEnabled').checked=!!data.alerts.enabled}
if(data.channels){const notes=[];if(!data.channels.emailConfigured)notes.push(t('emailOff'));if(!data.channels.telegramConfigured)notes.push(t('telegramOff'));$('channelNote').textContent=notes.length?notes.join(' '):t('channelsOk')}
if(data.alertLog)$('alertLog').innerHTML=data.alertLog.length?data.alertLog.map(a=>'<div class="incident"><b>'+esc(a.channel)+'</b> · '+esc(a.event)+' · '+(a.ok?'OK':'FAIL')+'<br><span class="muted">'+esc(a.site_name||'')+' '+esc(a.detail||'')+' · '+fmtDate(a.created_at)+'</span></div>').join(''):'<p>'+t('noAlertLog')+'</p>'}
window.checkSite=async(id,btn)=>{btn.disabled=true;try{await api('/api/sites/'+id+'/check',{method:'POST',body:'{}'});await load()}catch(e){alert(e.message)}btn.disabled=false};
window.toggleSite=async(id,enabled)=>{await api('/api/sites/'+id,{method:'PATCH',body:JSON.stringify({enabled:!!enabled})});await load()};
window.togglePublic=async(id,on)=>{await api('/api/sites/'+id,{method:'PATCH',body:JSON.stringify({publicStatus:!!on})});await load()};
window.deleteSite=async(id)=>{if(confirm(t('confirmDelete'))){await api('/api/sites/'+id,{method:'DELETE'});await load()}};
window.historySite=async(id)=>{const d=await api('/api/sites/'+id+'/history');const el=$('h-'+id);const rows=d.checks.slice().reverse();
el.innerHTML='<canvas id="c-'+id+'" width="900" height="220"></canvas><table><thead><tr><th>'+t('last')+'</th><th>HTTP</th><th>'+t('speed')+'</th><th>'+t('health')+'</th></tr></thead><tbody>'+
d.checks.slice(0,10).map(c=>'<tr><td>'+fmtDate(c.checked_at)+'</td><td>'+c.status_code+'</td><td>'+c.response_ms+' ms</td><td>'+c.health_score+'</td></tr>').join('')+'</tbody></table>';
const cv=$('c-'+id),ctx=cv.getContext('2d');ctx.strokeStyle='#262c36';ctx.beginPath();ctx.moveTo(35,15);ctx.lineTo(35,190);ctx.lineTo(880,190);ctx.stroke();
if(rows.length){const max=Math.max(...rows.map(x=>x.response_ms),100);ctx.strokeStyle='#2fbf9b';ctx.lineWidth=3;ctx.beginPath();rows.forEach((x,i)=>{const px=40+i*(830/Math.max(rows.length-1,1)),py=185-(x.response_ms/max)*160;i?ctx.lineTo(px,py):ctx.moveTo(px,py)});ctx.stroke()}};
$('langBtn').onclick=()=>{lang=lang==='fa'?'en':'fa';localStorage.setItem('sw_lang',lang);applyLang();if(me)load()};
$('toggleAuth').onclick=()=>{mode=(mode==='register'||mode==='verify')?'login':'register';$('authError').textContent='';$('authOk').textContent='';applyLang()};
$('forgotBtn').onclick=()=>{mode='forgot';$('authError').textContent='';$('authOk').textContent='';applyLang()};
$('resendBtn').onclick=async()=>{try{await api('/api/auth/resend',{method:'POST',body:JSON.stringify({email:$('email').value})});$('authOk').textContent=t('codeSent')}catch(err){$('authError').textContent=err.message}};
$('authForm').onsubmit=async e=>{e.preventDefault();$('authError').textContent='';$('authOk').textContent='';const email=$('email').value;
try{
if(mode==='register'){const d=await api('/api/auth/register',{method:'POST',body:JSON.stringify({name:$('name').value,email,password:$('password').value})});mode='verify';$('authOk').textContent=d.message||t('codeSent');applyLang();return}
if(mode==='verify'){await api('/api/auth/verify',{method:'POST',body:JSON.stringify({email,code:$('code').value})});await load();return}
if(mode==='forgot'){const d=await api('/api/auth/forgot',{method:'POST',body:JSON.stringify({email})});mode='reset';$('authOk').textContent=d.message||t('codeSent');applyLang();return}
if(mode==='reset'){await api('/api/auth/reset',{method:'POST',body:JSON.stringify({email,code:$('code').value,password:$('password').value})});await load();return}
const d=await api('/api/auth/login',{method:'POST',body:JSON.stringify({email,password:$('password').value})});
if(d.need_verify){mode='verify';$('authError').textContent=d.error||'';applyLang();return}
await load()}catch(err){$('authError').textContent=err.message}};
$('logoutBtn').onclick=async()=>{await api('/api/auth/logout',{method:'POST',body:'{}'});await load()};
$('siteForm').onsubmit=async e=>{e.preventDefault();$('siteError').textContent='';try{const d=await api('/api/sites',{method:'POST',body:JSON.stringify({name:$('siteName').value,url:$('siteUrl').value,intervalMinutes:+$('siteInterval').value})});await api('/api/sites/'+d.site.id+'/check',{method:'POST',body:'{}'});e.target.reset();await load()}catch(err){$('siteError').textContent=err.message}};
$('alertForm').onsubmit=async e=>{e.preventDefault();try{await api('/api/alerts',{method:'PUT',body:JSON.stringify({telegramChatId:$('telegramChat').value,email:$('alertEmail').value,webhookUrl:$('webhookUrl').value,enabled:$('alertEnabled').checked})});$('alertMsg').textContent=t('saved')}catch(err){$('alertMsg').textContent=err.message}};
$('testAlertBtn').onclick=async e=>{e.target.disabled=true;try{await api('/api/alerts',{method:'PUT',body:JSON.stringify({telegramChatId:$('telegramChat').value,email:$('alertEmail').value,webhookUrl:$('webhookUrl').value,enabled:$('alertEnabled').checked})});const d=await api('/api/alerts/test',{method:'POST',body:'{}'});$('alertMsg').textContent=t('testDone')+d.results.map(r=>r.channel+': '+(r.ok?'OK':r.detail)).join(' · ');await load()}catch(err){$('alertMsg').textContent=err.message}e.target.disabled=false};
$('refreshBtn').onclick=load;applyLang();load();
</script></body></html>`;
