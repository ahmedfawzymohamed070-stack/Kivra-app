/* cosmo-pharmacies.js — الشريط المتحرك الموجود (cosmo-ticker.js) بيعرض أسماء الصيدليات المعتمدة،
   وجنب كل اسم رمز الصيدلية (الصليب الأخضر). شريط واحد بس: مفيش شريط تاني بيتضاف.
   بيشتغل لحساب الصيدلية والمخزن. الأسماء من الدالة pharmacy_names() في Supabase (أسماء بس).
   لو الأسماء لسه ما اتحملتش أو حصل أي خطأ: الشريط بيفضل بالرسائل القديمة زي ما هو. */
(function () {
  'use strict';
  if (window.__cfPharmStrip) return; window.__cfPharmStrip = 1;

  var ROLES = ['pharmacy', 'warehouse'];
  var SEP = '   ✦   ';
  var SPEED = 0.35;            /* أقل = أسرع */
  var REFRESH = 10 * 60 * 1000;

  var ICON = '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" style="vertical-align:-3px;margin-inline-end:6px">' +
    '<rect width="24" height="24" rx="5" fill="#fff"/>' +
    '<path d="M9 4h6v5h5v6h-5v5H9v-5H4V9h5z" fill="#1E9E5A"/></svg>';

  var names = [], key = '', loadedAt = 0, busy = false;

  function role() { try { return ME && ME.role; } catch (e) { return null; } }

  async function load() {
    if (busy) return; busy = true;
    try {
      var r = await sb.rpc('pharmacy_names');
      if (r && !r.error && Array.isArray(r.data)) {
        var seen = {}, out = [];
        r.data.forEach(function (x) {
          var n = x && x.business_name ? String(x.business_name).trim() : '';
          if (n && !seen[n]) { seen[n] = 1; out.push(n); }
        });
        names = out; key = out.join('|');
      }
    } catch (e) { }
    loadedAt = Date.now();
    busy = false;
    ensure();
  }

  function ensure() {
    try {
      if (ROLES.indexOf(role()) < 0) return;
      if (!loadedAt || Date.now() - loadedAt > REFRESH) load();
      if (!names.length) return;
      var tick = document.getElementById('cf-tick');
      var sp = tick && tick.querySelector('span');
      if (!sp || sp.getAttribute('data-ph') === key) return;

      sp.textContent = '';
      names.forEach(function (n, i) {
        if (i) sp.appendChild(document.createTextNode(SEP));
        var w = document.createElement('span');
        w.style.cssText = 'display:inline;padding:0;animation:none;font-size:inherit';
        w.innerHTML = ICON;
        w.appendChild(document.createTextNode(n));
        sp.appendChild(w);
      });
      sp.setAttribute('data-ph', key);
      var len = names.join(SEP).length + names.length * 3;
      sp.style.animationDuration = Math.max(24, Math.round(len * SPEED + 14)) + 's';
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
