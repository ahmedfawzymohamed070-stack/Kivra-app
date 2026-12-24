/* store-dev10.js — بيحمّل ملفات المتجر لكل الزوار والعملاء + نسيت كلمة المرور.
   v2: (١) ألوان العلامة: أي لون تركواز/أخضر مزرق في أي CSS أو style بيتحوّل تلقائي لبنفسجي في كل التطبيق (عميل وزائر وغيرهم)، من غير ما نلمس كل ملف.
       (٢) رقم نسخة ملفات المتجر (FV) بقى هنا: لو عدّلت أي ملف متجر غيّر الرقم ده بس والكل يتحدّث (كان ثابت 10 فملفات المتجر القديمة كانت بتفضل متخزنة). */
(function () {
  try {
    /*BEGIN-MAP*/
    var HEX = /#([0-9a-f]{6}|[0-9a-f]{3})(?![\w-])/gi;
    var RGB = /rgba?\(\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*(?:[,\/]\s*([\d.]+%?)\s*)?\)/gi;
    function toHsl(r, g, b) {
      r /= 255; g /= 255; b /= 255;
      var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0, d = mx - mn;
      if (d) {
        s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
        if (mx === r) h = (g - b) / d + (g < b ? 6 : 0);
        else if (mx === g) h = (b - r) / d + 2;
        else h = (r - g) / d + 4;
        h *= 60;
      }
      return [h, s, l];
    }
    function hue2(p, q, t) {
      if (t < 0) t += 1; if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    }
    function hsl2rgb(h, s, l) {
      h /= 360;
      var q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
      return [Math.round(hue2(p, q, h + 1 / 3) * 255), Math.round(hue2(p, q, h) * 255), Math.round(hue2(p, q, h - 1 / 3) * 255)];
    }
    /* التركواز (درجة لون 164 لـ 195 وتشبّع واضح) يتحوّل لبنفسجي العلامة (258) بنفس الفتحة والغمق. الأخضر العادي والرمادي مبيتغيّروش */
    function mapRgb(r, g, b) {
      var c = toHsl(r, g, b);
      if (c[0] >= 164 && c[0] <= 195 && c[1] >= 0.2) return hsl2rgb(258, c[1], c[2]);
      return null;
    }
    function hx(n) { return ('0' + n.toString(16)).slice(-2); }
    function mapText(t) {
      return String(t).replace(HEX, function (m, h) {
        if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
        var n = mapRgb(parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16));
        return n ? '#' + hx(n[0]) + hx(n[1]) + hx(n[2]) : m;
      }).replace(RGB, function (m, r, g, b, a) {
        var n = mapRgb(+r, +g, +b);
        if (!n) return m;
        return a != null ? 'rgba(' + n[0] + ',' + n[1] + ',' + n[2] + ',' + a + ')' : 'rgb(' + n[0] + ',' + n[1] + ',' + n[2] + ')';
      });
    }
    /*END-MAP*/
    function fixStyle(el) {
      if (el.__cfb) return; el.__cfb = 1;
      var t = el.textContent;
      if (!t || (t.indexOf('#') < 0 && t.toLowerCase().indexOf('rgb') < 0)) return;
      var n = mapText(t);
      if (n !== t) el.textContent = n;
    }
    function fixEl(e) {
      if (!e || e.nodeType !== 1) return;
      if (e.nodeName === 'STYLE') { fixStyle(e); return; }
      var s = e.getAttribute('style');
      if (s && !e.__cfs && (s.indexOf('#') > -1 || s.toLowerCase().indexOf('rgb') > -1)) {
        e.__cfs = 1;
        var n = mapText(s);
        if (n !== s) e.setAttribute('style', n);
      }
      var A = ['fill', 'stroke', 'stop-color'];
      for (var i = 0; i < A.length; i++) {
        var v = e.getAttribute(A[i]);
        if (v && v.charAt(0) === '#') { var n2 = mapText(v); if (n2 !== v) e.setAttribute(A[i], n2); }
      }
    }
    function fixTree(n) {
      if (!n || n.nodeType !== 1) return;
      fixEl(n);
      if (n.querySelectorAll) {
        var l = n.querySelectorAll('style,[style],[fill],[stroke],[stop-color]');
        for (var i = 0; i < l.length; i++) fixEl(l[i]);
      }
    }
    fixTree(document.documentElement);
    new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) {
        var a = ms[i].addedNodes;
        for (var j = 0; j < a.length; j++) fixTree(a[j]);
      }
    }).observe(document.documentElement, { childList: true, subtree: true });
    window.__cfMapColors = mapText;
  } catch (e) { try { console.warn('brand-colors', e); } catch (x) {} }
})();

(function () {
  /* الملفات الجديدة (البانرات وغيرها) بتشتغل بس لو علامة kivra_preview موجودة، فبنفعّلها لكل الناس مرة واحدة */
  try {
    if (localStorage.getItem('kivra_preview') !== '1') {
      localStorage.setItem('kivra_preview', '1');
      if (!sessionStorage.getItem('kv_rl')) { sessionStorage.setItem('kv_rl', '1'); location.reload(); return; }
    }
  } catch (e) {}

  /* رقم نسخة ملفات المتجر: غيّره (12 ← 13 ...) كل ما تعدّل أي ملف متجر، عشان المتصفح يحمّل النسخة الجديدة */
  var FV = '13';
  var FILES = ['kivra-store.js', 'kivra-customer.js', 'signup-labels.js',
               'store-pharmacy.js', 'store-front.js', 'store-home.js',
               'store-cart.js', 'store-profile2.js', 'store-km2.js', 'store-order2.js', 'store-tabs.js'];
  var errs = [];
  window.__kvLoadErr = function (f) { errs.push('ما اتحملش: ' + f); report(); };

  function report() {
    if (!errs.length || !document.body) return;
    var b = document.getElementById('kv-errs');
    if (!b) {
      b = document.createElement('div');
      b.id = 'kv-errs';
      b.style.cssText = 'position:fixed;bottom:70px;left:6px;right:6px;z-index:70;background:#fff3f3;color:#a00;border:1px solid #e99;border-radius:10px;padding:6px 8px;font-size:11px;direction:ltr;max-height:30vh;overflow:auto;white-space:pre-wrap';
      b.onclick = function () { b.remove(); };
      document.body.appendChild(b);
    }
    b.textContent = 'أخطاء التحميل (دوس للإخفاء):\n' + errs.join('\n');
  }
  window.addEventListener('error', function (ev) {
    var f = (ev.filename || '').split('/').pop().split('?')[0];
    if (!f) return;
    errs.push(f + ':' + (ev.lineno || '?') + ' ' + (ev.message || ''));
    report();
  });

  // document.write بيحمّل الملفات بالترتيب وقبل ما التطبيق يخلّص تشغيله، زي السطور العادية في index.html
  for (var i = 0; i < FILES.length; i++) {
    document.write('<script src="/' + FILES[i] + '?v=' + FV + '" onerror="window.__kvLoadErr(\'' + FILES[i] + '\')"><\/script>');
  }

  /* نخفي شارة "وضع المعاينة" عن الناس */
  var tm = null;
  function hideBadge() {
    var l = document.querySelectorAll('span,div,b,small,p');
    for (var k = 0; k < l.length; k++) {
      var e = l[k];
      if (!e.children.length && e.textContent.trim() === 'وضع المعاينة') e.style.display = 'none';
    }
  }

  /* ===== نسيت كلمة المرور ===== */
  var RECOV = false;
  try { RECOV = /type=recovery/.test(location.hash) || /type=recovery/.test(location.search); } catch (e) {}

  function say(m) { try { toast(m); } catch (e) { alert(m); } }

  function addLink() {
    if (document.getElementById('fg-link')) return;
    var pw = document.querySelectorAll('input[type="password"]');
    if (pw.length !== 1) return;
    var others = document.querySelectorAll('input:not([type="password"]):not([type="hidden"]):not([type="checkbox"]):not([type="radio"]),select,textarea');
    if (others.length > 3) return;
    var host = pw[0].closest('label') || pw[0];
    host.insertAdjacentHTML('afterend', '<p style="margin:6px 0"><a href="#" id="fg-link" style="color:#3B2178;font-weight:700">نسيت كلمة المرور؟</a></p>');
  }

  function card(icon, title, body, em) {
    var o = document.getElementById('fg-msg'); if (o) o.remove();
    var d = document.createElement('div');
    d.id = 'fg-msg';
    d.style.cssText = 'position:fixed;inset:0;z-index:2100;background:rgba(36,25,71,.45);display:flex;align-items:center;justify-content:center;padding:18px;direction:rtl';
    d.innerHTML = '<div style="background:#fff;border-radius:20px;padding:24px 20px 20px;width:100%;max-width:380px;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.18);font-family:inherit">' +
      '<div style="width:64px;height:64px;border-radius:50%;background:#EFE9FA;margin:0 auto 12px;display:flex;align-items:center;justify-content:center;font-size:30px">' + icon + '</div>' +
      '<h2 style="margin:0 0 8px;color:#241947;font-size:20px">' + title + '</h2>' +
      (em ? '<div dir="ltr" style="display:inline-block;max-width:100%;overflow:hidden;text-overflow:ellipsis;background:#F4F0FB;color:#3B2178;border-radius:99px;padding:5px 14px;font-size:14px;font-weight:700;margin-bottom:10px">' + em.replace(/[<>&"]/g, '') + '</div>' : '') +
      '<p style="margin:0 0 16px;color:#5d5675;font-size:15px;line-height:1.8">' + body + '</p>' +
      '<button id="fg-ok" type="button" style="width:100%;background:#3B2178;color:#fff;border:0;border-radius:12px;padding:13px;font-weight:700;font-size:16px">حسناً</button></div>';
    d.addEventListener('click', function (e) { if (e.target === d || e.target.id === 'fg-ok') d.remove(); });
    document.body.appendChild(d);
  }

  function sendLink() {
    var em = '', ins = document.querySelectorAll('input');
    for (var k = 0; k < ins.length; k++) { var v = (ins[k].value || '').trim(); if (v.indexOf('@') > 0 && ins[k].type !== 'password') { em = v; break; } }
    if (!em) em = (window.prompt('اكتب الإيميل اللي سجّلت بيه') || '').trim();
    if (!em) return;
    sb.auth.resetPasswordForEmail(em, { redirectTo: location.origin + '/' }).then(function (r) {
      if (r && r.error) {
        card('⚠️', 'تعذّر إرسال الرسالة', 'حدثت مشكلة أثناء الإرسال. تأكد من صحة البريد الإلكتروني ثم حاول مرة أخرى بعد قليل.');
      } else {
        card('✉️', 'راجع بريدك الإلكتروني', 'إذا كان هذا البريد مسجّلاً لدينا، فقد أرسلنا إليه رسالة تحتوي على رابط لإعادة تعيين كلمة المرور. افتح الرابط من الرسالة لإنشاء كلمة مرور جديدة. وإن لم تصلك الرسالة خلال دقائق، تفقّد مجلد الرسائل غير الهامة (Spam).', em);
      }
    }).catch(function () { card('⚠️', 'تعذّر إرسال الرسالة', 'حدثت مشكلة في الاتصال. حاول مرة أخرى بعد قليل.'); });
  }

  function showReset() {
    if (document.getElementById('fg-box')) return;
    var d = document.createElement('div');
    d.id = 'fg-box';
    d.style.cssText = 'position:fixed;inset:0;z-index:2000;background:#F4F0FB;display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl';
    d.innerHTML = '<div style="background:#fff;border-radius:18px;padding:20px;width:100%;max-width:420px;box-shadow:0 6px 24px rgba(0,0,0,.12)">' +
      '<h2 style="margin:0 0 10px;color:#241947">كلمة مرور جديدة</h2>' +
      '<input id="fg-p1" type="password" autocomplete="new-password" placeholder="كلمة المرور الجديدة (8 حروف على الأقل)" style="width:100%;box-sizing:border-box;padding:12px;margin:6px 0;border:1px solid #e6dff5;border-radius:12px;font-size:15px">' +
      '<input id="fg-p2" type="password" autocomplete="new-password" placeholder="اكتبها تاني" style="width:100%;box-sizing:border-box;padding:12px;margin:6px 0;border:1px solid #e6dff5;border-radius:12px;font-size:15px">' +
      '<div id="fg-er" style="color:#9b2a1d;font-size:13px;min-height:18px"></div>' +
      '<button id="fg-go" type="button" style="width:100%;margin-top:6px;background:#3B2178;color:#fff;border:0;border-radius:12px;padding:13px;font-weight:700;font-size:16px">حفظ وتسجيل الدخول</button></div>';
    document.body.appendChild(d);
    document.getElementById('fg-go').onclick = function () {
      var p1 = document.getElementById('fg-p1').value, p2 = document.getElementById('fg-p2').value, er = document.getElementById('fg-er');
      if (p1.length < 8) { er.textContent = 'كلمة المرور لازم تكون 8 حروف على الأقل'; return; }
      if (p1 !== p2) { er.textContent = 'كلمتين المرور مش متطابقين'; return; }
      er.textContent = 'جاري الحفظ...';
      sb.auth.updateUser({ password: p1 }).then(function (r) {
        if (r && r.error) { er.textContent = 'مقدرناش نحفظ: ' + r.error.message; return; }
        er.style.color = '#0a5a41'; er.textContent = 'تم تغيير كلمة المرور بنجاح، جاري تحويلك...';
        setTimeout(function () { location.replace(location.pathname); }, 900);
      }).catch(function () { er.textContent = 'حصلت مشكلة، جرّب تاني'; });
    };
  }

  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('#fg-link');
    if (a) { e.preventDefault(); sendLink(); }
  });

  try {
    if (typeof sb !== 'undefined' && sb.auth) {
      sb.auth.onAuthStateChange(function (ev) { if (ev === 'PASSWORD_RECOVERY') { RECOV = true; showReset(); } });
    }
  } catch (e) {}

  function boot2() { try { if (RECOV) showReset(); } catch (e) {} }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot2, 400); });
  else setTimeout(boot2, 400);

  try {
    new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(function () { hideBadge(); addLink(); }, 120); })
      .observe(document.documentElement, { childList: true, subtree: true });
  } catch (e) {}
})();
