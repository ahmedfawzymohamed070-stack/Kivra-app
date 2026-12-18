/* cosmo-guest-sheet.js v5
   1) أول ما التطبيق يفتح: بيغطي الشاشة بالأصفر وبيدوس "تصفح الصيدليات بدون حساب" فورًا،
      فمفيش صفحة تسجيل دخول بتظهر خالص، والزائر يلاقي نفسه في صفحة الزائر.
   2) بعد ثانية ونص بتطلع ورقة ترحيب من تحت: "تسجيل الدخول" / "مش دلوقتي".
   مهم: السطر ده لازم يكون في أول <head> في index.html (من غير defer).
   لو فيه مستخدم عامل تسجيل دخول قبل كده، التطبيق بيفتح عادي ومبيتخطاش.
   إضافة فقط: لو حصل أي خطأ التطبيق يكمل عادي. للتجربة: ?gs=1 في آخر الرابط. */
(function () {
  'use strict';
  if (window.__cfGuestSheet5) return; window.__cfGuestSheet5 = 1;

  var DELAY = 1500;
  var BOOT_MAX = 3500;
  var TOKEN_WAIT = 2500;
  var t0 = Date.now();
  var booting = true, skipped = false, loginSeen = 0, firstSeen = 0, dismissedNow = false;
  var force = /[?&]gs=1/.test(location.search);
  var root = document.documentElement;

  var hasToken = false;
  try {
    for (var i = 0; i < localStorage.length; i++) {
      if (/^sb-.+-auth-token/.test(localStorage.key(i) || '')) { hasToken = true; break; }
    }
  } catch (e) { }

  try {
    var bs = document.createElement('style'); bs.id = 'cf-boot-style';
    bs.textContent = 'html.cf-boot{background:#FBBC0E!important}html.cf-boot body{visibility:hidden!important}';
    (document.head || root).appendChild(bs);
    root.classList.add('cf-boot');
  } catch (e) { }

  function endBoot() {
    if (!booting) return; booting = false;
    try { root.classList.remove('cf-boot'); var x = document.getElementById('cf-boot-style'); if (x) x.remove(); } catch (e) { }
  }
  setTimeout(endBoot, BOOT_MAX + 200);

  var st = document.createElement('style');
  st.textContent =
    '#cf-gs{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:flex-end;justify-content:center;direction:rtl;font-family:Cairo,system-ui,sans-serif;' +
      'background:rgba(30,18,66,.55);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);animation:cfgsf .3s ease}' +
    '#cf-gs .card{position:relative;width:100%;max-width:480px;text-align:center;padding:64px 22px calc(22px + env(safe-area-inset-bottom));' +
      'background:linear-gradient(180deg,#ffffff 0%,#f1eaff 100%);border-radius:32px 32px 0 0;' +
      'box-shadow:0 -20px 50px rgba(30,18,66,.45),inset 0 3px 0 rgba(255,255,255,1);animation:cfgsu .55s cubic-bezier(.2,.9,.3,1.12)}' +
    '#cf-gs .grab{position:absolute;top:10px;left:50%;margin-left:-22px;width:44px;height:5px;border-radius:5px;background:#d6cbee}' +
    '#cf-gs .orb{position:absolute;top:-42px;left:50%;margin-left:-45px;width:90px;height:90px;border-radius:50%;display:flex;align-items:center;justify-content:center;' +
      'background:radial-gradient(circle at 30% 22%,#FFF6C2 0%,#FBBC0E 46%,#D98E00 100%);' +
      'box-shadow:0 18px 28px rgba(217,142,0,.5),0 4px 0 #b97800,inset 0 -8px 14px rgba(150,90,0,.35),inset 0 8px 10px rgba(255,255,255,.8);animation:cfgsb 3s ease-in-out infinite}' +
    '#cf-gs .orb svg{filter:drop-shadow(0 3px 2px rgba(60,30,0,.35))}' +
    '#cf-gs .t{font-size:22px;font-weight:800;color:#2A1659;margin-bottom:6px}' +
    '#cf-gs .s{font-size:14.5px;line-height:1.7;color:#5b5575;margin-bottom:14px}' +
    '#cf-gs .chips{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-bottom:22px}' +
    '#cf-gs .chips span{font-size:12.5px;font-weight:700;color:#3B1F7A;background:#fff;border-radius:999px;padding:7px 13px;' +
      'box-shadow:0 3px 0 #e0d5f6,0 7px 12px rgba(59,31,122,.12)}' +
    '#cf-gs .pri{width:100%;padding:16px;border:0;border-radius:18px;font-family:inherit;font-size:17.5px;font-weight:800;color:#fff;cursor:pointer;' +
      'background:linear-gradient(180deg,#6A3FCB 0%,#3B1F7A 100%);' +
      'box-shadow:0 6px 0 #24124f,0 16px 24px rgba(59,31,122,.42),inset 0 1px 0 rgba(255,255,255,.35);transition:transform .08s,box-shadow .08s}' +
    '#cf-gs .pri:active{transform:translateY(5px);box-shadow:0 1px 0 #24124f,0 4px 8px rgba(59,31,122,.4),inset 0 1px 0 rgba(255,255,255,.25)}' +
    '#cf-gs .sec{display:block;width:100%;margin-top:12px;padding:10px;border:0;background:none;font-family:inherit;font-size:14.5px;font-weight:600;color:#6b6585;cursor:pointer}' +
    '@keyframes cfgsf{from{opacity:0}to{opacity:1}}' +
    '@keyframes cfgsu{from{transform:translateY(100%)}to{transform:translateY(0)}}' +
    '@keyframes cfgsb{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}' +
    '@media (prefers-reduced-motion:reduce){#cf-gs .orb{animation:none}#cf-gs .card{animation:none}}';
  (document.head || root).appendChild(st);

  var STAR = '<svg viewBox="0 0 24 24" width="46" height="46" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z" fill="#3B1F7A"/></svg>';

  function visible(el) { var r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; }
  function visiblePw() { return [].slice.call(document.querySelectorAll('input[type=password]')).filter(visible); }

  function leafWith(sel, word, maxLen, topMax) {
    var list = document.querySelectorAll(sel);
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (el.closest && el.closest('#cf-gs')) continue;
      var t = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (!t || t.length > maxLen || t.indexOf(word) < 0) continue;
      var kid = false;
      for (var k = 0; k < el.children.length; k++) {
        if ((el.children[k].textContent || '').indexOf(word) > -1) { kid = true; break; }
      }
      if (kid || !visible(el)) continue;
      if (topMax && el.getBoundingClientRect().top > topMax) continue;
      return (el.closest && el.closest('button,a,[role=button]')) || el;
    }
    return null;
  }

  function findLoginBtn() { return leafWith('button,a,[role=button],[onclick],div,span,li', 'دخول', 14, 170); }
  function findBrowseLink() { return leafWith('a,button,[role=button],[onclick],div,span,p', 'تصفح الصيدليات', 40, 0); }

  function guestState() {
    try { if (visiblePw().length) return null; return findLoginBtn(); } catch (e) { return null; }
  }

  function bootTick() {
    if (!booting) return;
    try {
      if (Date.now() - t0 > BOOT_MAX) { endBoot(); return; }
      if (guestState()) { endBoot(); return; }
      var logged = false; try { logged = !!ME; } catch (e) { }
      var pw = visiblePw();
      if (!pw.length) { loginSeen = 0; if (logged) endBoot(); return; }
      if (logged || skipped) return;
      if (!loginSeen) loginSeen = Date.now();
      if (!hasToken || Date.now() - loginSeen >= TOKEN_WAIT) {
        var l = findBrowseLink();
        if (l) { skipped = true; l.click(); }
      }
    } catch (e) { }
  }

  function close() { var s = document.getElementById('cf-gs'); if (s) s.remove(); }

  function show() {
    if (document.getElementById('cf-gs') || !document.body) return;
    var s = document.createElement('div');
    s.id = 'cf-gs';
    s.innerHTML =
      '<div class="card"><div class="grab"></div><div class="orb">' + STAR + '</div>' +
      '<div class="t">أهلًا بيك في كوزموفاست</div>' +
      '<div class="s">سجّل دخولك عشان تطلب وتكسب نقاط على كل طلب</div>' +
      '<div class="chips"><span>نقاط على كل طلب</span><span>تتبّع طلبك</span><span>عروض وخصومات</span></div>' +
      '<button type="button" class="pri" data-a="in">تسجيل الدخول</button>' +
      '<button type="button" class="sec" data-a="no">مش دلوقتي</button></div>';
    s.addEventListener('click', function (e) {
      var a = e.target.getAttribute && e.target.getAttribute('data-a');
      if (e.target === s || a === 'no') { dismissedNow = true; close(); return; }
      if (a === 'in') {
        dismissedNow = true; close();
        var b = findLoginBtn();
        try { if (b) b.click(); } catch (er) { }
      }
    });
    document.body.appendChild(s);
  }

  function ensure() {
    try {
      if (booting) return;
      if (document.getElementById('cf-gs')) { if (!guestState()) close(); return; }
      if (dismissedNow && !force) return;
      var b = guestState();
      if (!b) { firstSeen = 0; return; }
      if (!firstSeen) { firstSeen = Date.now(); return; }
      if (Date.now() - firstSeen >= DELAY) show();
    } catch (e) { }
  }

  setInterval(bootTick, 40);
  setInterval(ensure, 500);
})();
