/* cosmo-guest-sheet.js — ورقة ترحيب من تحت لصفحة الزائر: "تسجيل الدخول" و"مش دلوقتي".
   بتظهر للزائر بس (من غير تسجيل دخول) على الصفحة الرئيسية، مرة واحدة في كل فتحة للتطبيق.
   زرار "تسجيل الدخول" بيدوس زرار "دخول" الموجود في الهيدر، فمفيش أي منطق دخول جديد.
   إضافة فقط. لو حصل أي خطأ الورقة مبتظهرش والتطبيق يكمل عادي. */
(function () {
  'use strict';
  if (window.__cfGuestSheet) return; window.__cfGuestSheet = 1;

  var KEY = 'cf_gs_dismissed';
  var DELAY = 1200;
  var firstSeen = 0;

  function dismissed() { try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function setDismissed() { try { sessionStorage.setItem(KEY, '1'); } catch (e) { } }

  var st = document.createElement('style');
  st.textContent =
    '#cf-gs{position:fixed;inset:0;z-index:9400;display:flex;align-items:flex-end;justify-content:center;direction:rtl;font-family:Cairo,system-ui,sans-serif;' +
      'background:rgba(36,25,71,.5);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);animation:cfgsf .3s ease}' +
    '#cf-gs .card{position:relative;width:100%;max-width:480px;text-align:center;padding:62px 22px calc(20px + env(safe-area-inset-bottom));' +
      'background:linear-gradient(180deg,#fff 0%,#f4efff 100%);border-radius:30px 30px 0 0;' +
      'box-shadow:0 -18px 44px rgba(36,25,71,.4),inset 0 2px 0 rgba(255,255,255,.95);animation:cfgsu .5s cubic-bezier(.2,.9,.3,1.15)}' +
    '#cf-gs .orb{position:absolute;top:-40px;left:50%;margin-left:-43px;width:86px;height:86px;border-radius:50%;display:flex;align-items:center;justify-content:center;' +
      'background:radial-gradient(circle at 30% 25%,#FFF0A8 0%,#FBBC0E 48%,#D98E00 100%);' +
      'box-shadow:0 16px 26px rgba(217,142,0,.45),inset 0 -7px 12px rgba(150,90,0,.35),inset 0 7px 9px rgba(255,255,255,.75);animation:cfgsb 3.2s ease-in-out infinite}' +
    '#cf-gs .orb svg{filter:drop-shadow(0 3px 2px rgba(60,30,0,.35))}' +
    '#cf-gs .t{font-size:21px;font-weight:800;color:#2A1659;margin-bottom:6px}' +
    '#cf-gs .s{font-size:14px;line-height:1.7;color:#5b5575;margin-bottom:14px}' +
    '#cf-gs .chips{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-bottom:20px}' +
    '#cf-gs .chips span{font-size:12.5px;font-weight:700;color:#3B1F7A;background:#fff;border-radius:999px;padding:6px 12px;' +
      'box-shadow:0 3px 0 #e2d9f7,0 6px 10px rgba(59,31,122,.12)}' +
    '#cf-gs .pri{width:100%;padding:15px;border:0;border-radius:18px;font-family:inherit;font-size:17px;font-weight:800;color:#fff;cursor:pointer;' +
      'background:linear-gradient(180deg,#5C36B4 0%,#3B1F7A 100%);' +
      'box-shadow:0 6px 0 #24124f,0 16px 24px rgba(59,31,122,.42),inset 0 1px 0 rgba(255,255,255,.35);transition:transform .08s,box-shadow .08s}' +
    '#cf-gs .pri:active{transform:translateY(5px);box-shadow:0 1px 0 #24124f,0 4px 8px rgba(59,31,122,.4),inset 0 1px 0 rgba(255,255,255,.25)}' +
    '#cf-gs .sec{display:block;width:100%;margin-top:12px;padding:10px;border:0;background:none;font-family:inherit;font-size:14.5px;font-weight:600;color:#6b6585}' +
    '@keyframes cfgsf{from{opacity:0}to{opacity:1}}' +
    '@keyframes cfgsu{from{transform:translateY(100%)}to{transform:translateY(0)}}' +
    '@keyframes cfgsb{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}' +
    '@media (prefers-reduced-motion:reduce){#cf-gs .orb{animation:none}#cf-gs .card{animation:none}}';
  document.head.appendChild(st);

  var STAR = '<svg viewBox="0 0 24 24" width="44" height="44" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z" fill="#3B1F7A"/></svg>';

  /* بيرجّع زرار "دخول" في الهيدر لو إحنا على صفحة الزائر الرئيسية */
  function guestLoginBtn() {
    try {
      var logged = false; try { logged = !!ME; } catch (e) { }
      if (logged) return null;
      var h = document.querySelector('#app header') || document.querySelector('header');
      if (!h) return null;
      var pw = [].slice.call(document.querySelectorAll('input[type=password]')).filter(function (x) { return x.offsetParent !== null; });
      if (pw.length) return null;                     /* شاشة الدخول ظاهرة */
      if (!document.querySelector('input[placeholder*="ابحث عن صيدلية"]')) return null;
      var btns = [].slice.call(h.querySelectorAll('button,a')).filter(function (b) { return /دخول/.test(b.textContent || ''); });
      return btns[0] || null;
    } catch (e) { return null; }
  }

  function close() { var s = document.getElementById('cf-gs'); if (s) s.remove(); }

  function show(loginBtn) {
    if (document.getElementById('cf-gs')) return;
    var s = document.createElement('div');
    s.id = 'cf-gs';
    s.innerHTML =
      '<div class="card"><div class="orb">' + STAR + '</div>' +
      '<div class="t">أهلًا بيك في كوزموفاست</div>' +
      '<div class="s">سجّل دخولك عشان تطلب وتكسب نقاط على كل طلب</div>' +
      '<div class="chips"><span>نقاط على كل طلب</span><span>تتبّع طلبك</span><span>عروض وخصومات</span></div>' +
      '<button type="button" class="pri" data-a="in">تسجيل الدخول</button>' +
      '<button type="button" class="sec" data-a="no">مش دلوقتي</button></div>';
    s.addEventListener('click', function (e) {
      var a = e.target.getAttribute && e.target.getAttribute('data-a');
      if (e.target === s || a === 'no') { setDismissed(); close(); return; }
      if (a === 'in') {
        setDismissed(); close();
        var b = guestLoginBtn() || loginBtn;
        try { if (b) b.click(); } catch (er) { }
      }
    });
    document.body.appendChild(s);
  }

  function ensure() {
    try {
      var b = guestLoginBtn();
      if (!b) { firstSeen = 0; close(); return; }
      if (dismissed()) return;
      if (!firstSeen) { firstSeen = Date.now(); return; }
      if (Date.now() - firstSeen >= DELAY) show(b);
    } catch (e) { }
  }

  setInterval(ensure, 400);
})();
