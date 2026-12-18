/* cosmo-geo-help.js v1 — لما إذن الموقع يتقفل: ورقة واضحة فيها الخطوات (حسب الجهاز) + زرار "جرّب تاني".
   إضافة فقط: بتراقب رسايل التنبيه الموجودة (#toast). لو حصل أي خطأ التطبيق بيكمل عادي.
   لازم يتحمّل آخر ملف في index.html. */
(function () {
  'use strict';
  if (window.__cosmoGeoHelp) return; window.__cosmoGeoHelp = 1;

  var UA = navigator.userAgent || '';
  var IOS = /iPad|iPhone|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var lastShown = 0, nearAt = 0;

  function standalone() {
    try { return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; }
  }

  var css =
    '#cf-geo{position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147482000;display:flex;align-items:flex-end;justify-content:center;direction:rtl;background:rgba(30,18,66,.55)}' +
    '#cf-geo .cd{width:100%;max-width:480px;background:#fff;border-radius:24px 24px 0 0;padding:22px 20px calc(20px + env(safe-area-inset-bottom));box-shadow:0 -12px 40px rgba(30,18,66,.35)}' +
    '#cf-geo .t{font-size:19px;font-weight:800;color:#2A1659;margin-bottom:8px}' +
    '#cf-geo ol{margin:0 0 14px;padding:0 20px 0 0;color:#3b3550;font-size:14.5px;line-height:1.9}' +
    '#cf-geo .st{font-size:13px;color:#9b2a1d;min-height:18px;margin-bottom:8px}' +
    '#cf-geo button{display:block;width:100%;margin-top:8px;padding:13px;border:0;border-radius:14px;font-size:16px;font-weight:700;font-family:inherit;cursor:pointer}' +
    '#cf-geo .pri{background:#3B1F7A;color:#fff}' +
    '#cf-geo .sec{background:#f1eaff;color:#3B1F7A}' +
    '#cf-geo .no{background:none;color:#6b6585;font-weight:600}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function close() { var s = document.getElementById('cf-geo'); if (s) s.remove(); }

  function stepsHtml(denied) {
    if (!denied) return '<ol><li>شغّل الموقع (GPS) من شريط الإشعارات في الموبايل</li><li>ارجع هنا واضغط «جرّب تاني»</li></ol>';
    if (IOS) return '<ol><li>افتح الإعدادات ← الخصوصية والأمان ← خدمات الموقع</li><li>اختار Safari (أو CosmoFast) ← «أثناء استخدام التطبيق»</li><li>ارجع هنا واضغط «جرّب تاني»</li></ol>';
    if (standalone()) return '<ol><li>اضغط مطوّلًا على أيقونة التطبيق ← معلومات التطبيق</li><li>الأذونات ← الموقع ← السماح</li><li>ارجع هنا واضغط «جرّب تاني»</li></ol>';
    return '<ol><li>دوس على 🔒 أو ⓘ جنب الرابط فوق</li><li>الأذونات ← الموقع ← سماح</li><li>ارجع هنا واضغط «جرّب تاني»</li></ol>';
  }

  function openSheet(denied) {
    if (document.getElementById('cf-geo') || !document.body) return;
    lastShown = Date.now();
    var hasAcc = false;
    try { hasAcc = !!(typeof ME !== 'undefined' && ME && !ME.guest && document.querySelector('#nav button[data-t="acc"]')); } catch (e) { }
    var s = document.createElement('div'); s.id = 'cf-geo';
    s.innerHTML = '<div class="cd"><div class="t">' + (denied ? '📍 الموقع مقفول' : '📍 مش قادر أحدد موقعك') + '</div>' +
      stepsHtml(denied) + '<div class="st" id="cf-geo-st"></div>' +
      '<button type="button" class="pri" data-g="retry">جرّب تاني</button>' +
      (hasAcc ? '<button type="button" class="sec" data-g="acc">حدّد موقعي من حسابي</button>' : '') +
      '<button type="button" class="no" data-g="close">إغلاق</button></div>';
    s.addEventListener('click', function (e) {
      var g = e.target.getAttribute && e.target.getAttribute('data-g');
      if (e.target === s || g === 'close') { close(); return; }
      if (g === 'acc') { close(); var b = document.querySelector('#nav button[data-t="acc"]'); if (b) b.click(); return; }
      if (g === 'retry') retry(e.target);
    });
    document.body.appendChild(s);
  }

  function retry(btn) {
    var msg = document.getElementById('cf-geo-st');
    if (!navigator.geolocation) { if (msg) msg.textContent = 'المتصفح مش بيدعم تحديد الموقع'; return; }
    btn.textContent = 'جاري تحديد الموقع...';
    navigator.geolocation.getCurrentPosition(function (p) {
      try { sessionStorage.setItem('kv_pos', JSON.stringify({ lat: p.coords.latitude, lng: p.coords.longitude, t: Date.now() })); } catch (e) { }
      close();
      try { toast('تمام، موقعك اتحدد ✓'); } catch (e) { }
      var n = document.querySelector('[data-sh="near"]'); if (n && nearAt) n.click();
    }, function (err) {
      btn.textContent = 'جرّب تاني';
      if (msg) msg.textContent = (err && err.code === 1) ? 'لسه الإذن مقفول. اتبع الخطوات اللي فوق وارجع اضغط تاني' : 'لسه مش قادر أحدد الموقع. اتأكد إن GPS شغّال وجرّب تاني';
    }, { enableHighAccuracy: false, timeout: 12000, maximumAge: 0 });
  }

  function check() {
    try {
      var t = document.getElementById('toast');
      if (!t || t.hidden) return;
      var x = t.textContent || '';
      var denied = x.indexOf('إذن الموقع مرفوض') > -1;
      var failed = x.indexOf('مش قادر أحدد موقعك') > -1 || x.indexOf('مقدرتش أحدد الموقع') > -1 || x.indexOf('تعذر تحديد الموقع') > -1;
      if (!denied && !failed) return;
      var now = Date.now(), fromNear = now - nearAt < 8000;
      if (!fromNear && now - lastShown < 300000) return;
      t.hidden = true;
      openSheet(denied);
    } catch (e) { }
  }

  document.addEventListener('click', function (e) {
    try { if (e.target && e.target.closest && e.target.closest('[data-sh="near"]')) nearAt = Date.now(); } catch (er) { }
  }, true);

  var n = 0, iv = setInterval(function () {
    var t = document.getElementById('toast');
    if (t) {
      clearInterval(iv);
      try { new MutationObserver(check).observe(t, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['hidden'] }); } catch (e) { }
    } else if (++n > 50) clearInterval(iv);
  }, 200);
})();
