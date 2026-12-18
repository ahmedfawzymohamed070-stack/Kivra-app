/* cosmo-guest-sheet.js v4 — بيفتح التطبيق على صفحة الزائر (بيدوس "تصفح الصيدليات بدون حساب" لوحده) وبعدين بتطلع ورقة ترحيب من تحت.
   بتظهر بعد ثانية ونص من فتح التطبيق. "تسجيل الدخول" بيدوس زرار "دخول" بتاع التطبيق.
   إضافة فقط: لو حصل أي خطأ الورقة مبتظهرش والتطبيق يكمل عادي.
   للتجربة: افتح الموقع بإضافة ?gs=1 في آخر الرابط عشان تظهر حتى لو قفلتها قبل كده. */
(function () {
  'use strict';
  if (window.__cfGuestSheet4) return; window.__cfGuestSheet4 = 1;

  var DELAY = 1500;
  var firstSeen = 0;
  var loginSeen = 0;
  var skipped = false;
  var SKIP_DELAY = 1200;
  var dismissedNow = false;
  var force = /[?&]gs=1/.test(location.search);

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
  document.head.appendChild(st);

  var STAR = '<svg viewBox="0 0 24 24" width="46" height="46" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z" fill="#3B1F7A"/></svg>';

  function visible(el) {
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  /* زرار "دخول" في أعلى الصفحة (أي نوع عنصر: button أو div أو span) */
  function findLoginBtn() {
    var list = document.querySelectorAll('button,a,[role=button],[onclick],div,span,li');
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (el.closest && el.closest('#cf-gs')) continue;
      var t = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (!t || t.length > 14 || t.indexOf('دخول') < 0) continue;
      var kid = false;
      for (var k = 0; k < el.children.length; k++) {
        if ((el.children[k].textContent || '').indexOf('دخول') > -1) { kid = true; break; }
      }
      if (kid) continue;
      if (!visible(el)) continue;
      if (el.getBoundingClientRect().top > 170) continue;
      return (el.closest && el.closest('button,a,[role=button]')) || el;
    }
    return null;
  }

  /* زائر = زرار الدخول ظاهر فوق + مفيش شاشة باسورد ظاهرة */
  function guestState() {
    try {
      var pw = [].slice.call(document.querySelectorAll('input[type=password]')).filter(visible);
      if (pw.length) return null;
      return findLoginBtn();
    } catch (e) { return null; }
  }

  function findBrowseLink() {
    var list = document.querySelectorAll('a,button,[role=button],[onclick],div,span,p');
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      var t = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (!t || t.length > 40 || t.indexOf('تصفح الصيدليات') < 0) continue;
      var kid = false;
      for (var k = 0; k < el.children.length; k++) {
        if ((el.children[k].textContent || '').indexOf('تصفح الصيدليات') > -1) { kid = true; break; }
      }
      if (kid) continue;
      if (!visible(el)) continue;
      return (el.closest && el.closest('a,button,[role=button]')) || el;
    }
    return null;
  }

  /* لو التطبيق فتح على صفحة الدخول: ادوس "تصفح الصيدليات بدون حساب" مرة واحدة */
  function autoSkipToGuest() {
    if (skipped) return;
    var logged = false; try { logged = !!ME; } catch (e) { }
    if (logged) return;
    var pw = [].slice.call(document.querySelectorAll('input[type=password]')).filter(visible);
    if (!pw.length) { loginSeen = 0; return; }
    var typed = [].slice.call(document.querySelectorAll('input')).some(function (x) { return x.value || x === document.activeElement; });
    if (typed) { loginSeen = 0; return; }
    if (!loginSeen) { loginSeen = Date.now(); return; }
    if (Date.now() - loginSeen < SKIP_DELAY) return;
    var l = findBrowseLink();
    if (l) { skipped = true; try { l.click(); } catch (e) { } }
  }

  function close() { var s = document.getElementById('cf-gs'); if (s) s.remove(); }

  function show() {
    if (document.getElementById('cf-gs')) return;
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
      autoSkipToGuest();
      if (document.getElementById('cf-gs')) {
        if (!guestState()) close();
        return;
      }
      if (dismissedNow && !force) return;
      var b = guestState();
      if (!b) { firstSeen = 0; return; }
      if (!firstSeen) { firstSeen = Date.now(); return; }
      if (Date.now() - firstSeen >= DELAY) show();
    } catch (e) { }
  }

  setInterval(ensure, 500);
})();
