/* cosmo-ph-strip.js — شريط متحرك صغير فيه أسماء الصيدليات المعتمدة، تحت الهيدر.
   للعميل والزائر (من غير تسجيل دخول) بس. الصيدلية والمخزن والأدمن مبيظهرلهمش.
   الأسماء من الدالة pharmacy_names_public() في Supabase (أسماء بس).
   إضافة فقط. لو حصل أي خطأ الشريط مبيظهرش والتطبيق يكمل عادي. */
(function () {
  'use strict';
  if (window.__cfPhStrip) return; window.__cfPhStrip = 1;

  var SEP = '   ✦   ';
  var SPEED = 0.12;             /* أقل = أسرع */
  var REFRESH = 10 * 60 * 1000;
  var STAFF = ['pharmacy', 'warehouse', 'admin'];

  var st = document.createElement('style');
  st.textContent =
    '#cf-phs{background:#3B1F7A;color:#fff;overflow:hidden;white-space:nowrap;height:32px;display:flex;align-items:center;direction:rtl}' +
    '#cf-phs span.m{display:inline-block;padding:0 12px;font-size:14px;font-weight:600;animation:cfphmv 20s linear infinite}' +
    '#cf-phs i{font-style:normal;color:#FBBC0E}' +
    '#cf-phs:active span.m{animation-play-state:paused}' +
    '@keyframes cfphmv{from{transform:translateX(100%)}to{transform:translateX(-100%)}}';
  document.head.appendChild(st);

  var names = [], key = '', loadedAt = 0, busy = false;

  function isStaff() { try { return !!(ME && STAFF.indexOf(ME.role) > -1); } catch (e) { return false; } }

  async function load() {
    if (busy) return; busy = true;
    try {
      if (typeof sb !== 'undefined') {
        var r = await sb.rpc('pharmacy_names_public');
        if (r && !r.error && Array.isArray(r.data)) {
          var seen = {}, out = [];
          r.data.forEach(function (x) {
            var n = x && x.business_name ? String(x.business_name).trim() : '';
            if (n && !seen[n]) { seen[n] = 1; out.push(n); }
          });
          names = out; key = out.join('|');
        }
      }
    } catch (e) { }
    loadedAt = Date.now();
    busy = false;
    ensure();
  }

  function build(d) {
    d.textContent = '';
    var s = document.createElement('span'); s.className = 'm';
    names.forEach(function (n, i) {
      if (i) { var sp = document.createElement('i'); sp.textContent = SEP; s.appendChild(sp); }
      s.appendChild(document.createTextNode(n));
    });
    var len = names.join(SEP).length;
    s.style.animationDuration = Math.max(14, Math.round(len * SPEED + 8)) + 's';
    d.appendChild(s);
    d.setAttribute('data-ph', key);
  }

  function ensure() {
    try {
      var cur = document.getElementById('cf-phs');
      var h = document.querySelector('#app header') || document.querySelector('header');
      if (isStaff() || !h) { if (cur) cur.remove(); return; }
      if (!loadedAt || Date.now() - loadedAt > REFRESH) load();
      if (!names.length) { if (cur) cur.remove(); return; }
      if (cur && cur.previousElementSibling === h) {
        if (cur.getAttribute('data-ph') !== key) build(cur);
        return;
      }
      if (cur) cur.remove();
      var d = document.createElement('div'); d.id = 'cf-phs';
      build(d);
      h.insertAdjacentElement('afterend', d);
    } catch (e) { }
  }

  var raf = 0;
  try {
    new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; ensure(); }); })
      .observe(document.body, { childList: true, subtree: true });
  } catch (e) { }
  setInterval(ensure, 2000);
  ensure();
})();
