/* cosmo-accounts-plus.js v3 — شاشة «الحسابات» عند الأدمن:
   1) فلتر النوع + ترتيب + زرار إخفاء/المخفية (زي v2).
   2) تاريخ الانضمام تحت كل حساب.
   3) العميل المفعّل: من غير أزرار. العميل «قيد المراجعة»: بيفضل عنده موافقة/رفض (لأن التفعيل التلقائي مش شغال).
   4) جديد: تنبيه أحمر تحت الصيدلية/المخزن لو الرخصة منتهية أو قربت تنتهي أو مفيش رخصة.
   5) جديد: زرار «موافقة/رفض» بيعرض رسالة واضحة فوق الشاشة (نجاح أو سبب الفشل)، والحساب من غير رخصة بيطلب ضغطتين.
   6) جديد: «عرض الرخصة» بيفتحها جوه التطبيق (صورة)، وPDF بزرار فتح.
   الإخفاء محتاج جدول admin_hidden_accounts. لو حصل أي خطأ الشاشة بتفضل زي ما هي. للرجوع: امسح سطره من index.html. */
(function () {
  'use strict';
  if (window.__cfAccPlus) return; window.__cfAccPlus = 1;

  var DB = {}, HID = {}, hidReady = false, SHOW = false, loading = false, raf = 0, lastTry = 0;
  var busy = false, armed = null, armT = 0;

  var st = document.createElement('style');
  st.textContent = [
    '#cfa{display:flex;flex-direction:column}',
    '#cfa #cfa-q{order:0}',
    '#cfa #cfa-r{order:1}',
    '#cfa #cfa-s{order:2}',
    '#cfa #cfa-n{order:3}',
    '#cfa .cfa-ch{flex-wrap:wrap!important;overflow-x:visible!important}',
    '#cfp-hb{margin:0 2px 10px}',
    '#cfp-hb button{border:1px solid #dcebe7;background:#fff!important;color:#0A4A40!important;border-radius:99px;padding:7px 13px;font-size:13px;font-weight:600}',
    '#cfl-ov{position:fixed;inset:0;background:rgba(0,0,0,.85);z-index:2147483646;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:12px;direction:rtl}',
    '#cfl-ov .cfl-b{background:#fff;color:#222;border:0;border-radius:12px;padding:10px 16px;font-size:15px;font-weight:700;margin:6px;text-decoration:none;display:inline-block}',
    '#cfl-ov img{max-width:100%;max-height:75vh;border-radius:10px;background:#fff}'
  ].join('');
  document.head.appendChild(st);

  function isAdmin() {
    try { return typeof ME !== 'undefined' && ME && ME.role === 'admin'; } catch (e) { return false; }
  }
  function curTab() {
    try { return typeof TAB !== 'undefined' ? TAB : ''; } catch (e) { return ''; }
  }
  function fmt(d) {
    try {
      if (typeof fd === 'function') return fd(d);
      return new Date(d).toLocaleDateString('ar-EG');
    } catch (e) { return ''; }
  }
  function todayStr() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function daysLeft(iso) {
    var a = new Date(iso + 'T00:00:00'), b = new Date(todayStr() + 'T00:00:00');
    return Math.round((a - b) / 86400000);
  }
  function findCard() {
    var l = document.querySelectorAll('#main .card');
    for (var i = 0; i < l.length; i++) {
      var h = l[i].querySelector('h2');
      if (h && h.textContent.trim() === 'الحسابات') return l[i];
    }
    return null;
  }
  function actionsOf(row) {
    for (var i = 0; i < row.children.length; i++) {
      if (row.children[i].classList && row.children[i].classList.contains('row')) return row.children[i];
    }
    return null;
  }
  function say(msg, bad) {
    var o = document.getElementById('cfap-msg');
    if (!o) {
      o = document.createElement('div'); o.id = 'cfap-msg';
      o.style.cssText = 'position:fixed;top:14px;left:12px;right:12px;z-index:2147483647;padding:14px 16px;border-radius:14px;font-size:16px;font-weight:700;text-align:center;box-shadow:0 6px 24px rgba(0,0,0,.3);direction:rtl;color:#fff';
      document.body.appendChild(o);
    }
    o.textContent = msg;
    o.style.background = bad ? '#c0392b' : '#1f7a4d';
    o.style.display = 'block';
    clearTimeout(say.t);
    say.t = setTimeout(function () { o.style.display = 'none'; }, 5000);
  }

  async function load() {
    if (loading) return;
    loading = true;
    try {
      var r = await sb.from('profiles').select('id,role,status,created_at,license_expiry,license_path').neq('role', 'admin');
      if (r && !r.error && Array.isArray(r.data)) {
        DB = {};
        r.data.forEach(function (p) { DB[p.id] = p; });
      }
      var h = await sb.from('admin_hidden_accounts').select('profile_id');
      if (h && !h.error && Array.isArray(h.data)) {
        HID = {};
        h.data.forEach(function (x) { HID[x.profile_id] = true; });
        hidReady = true;
      } else { hidReady = false; }
    } catch (e) { hidReady = false; }
    loading = false;
    sched();
  }

  function paintBar(c) {
    var bar = document.getElementById('cfp-hb');
    if (!hidReady) { if (bar) bar.remove(); return; }
    var n = Object.keys(HID).length;
    var tx = SHOW ? '← رجوع للحسابات' : '🙈 المخفية (' + n + ')';
    if (!bar) {
      var h2 = c.querySelector('h2');
      if (!h2 || !h2.parentNode) return;
      bar = document.createElement('div');
      bar.id = 'cfp-hb';
      bar.innerHTML = '<button type="button" data-cfx="toggle"></button>';
      h2.parentNode.insertBefore(bar, h2.nextSibling);
    }
    var b = bar.firstChild;
    if (b && b.textContent !== tx) b.textContent = tx;
  }

  function warn(row, text, hard) {
    var d = document.createElement('div');
    d.className = 'muted';
    d.style.cssText = 'font-weight:700;color:' + (hard ? '#b3261e' : '#9a6a00');
    d.textContent = text;
    var m = row.querySelector('.muted');
    if (m && m.parentNode) m.parentNode.insertBefore(d, m.nextSibling);
    else row.insertBefore(d, row.firstChild);
  }

  function tick() {
    if (!isAdmin() || curTab() !== 'acct') { SHOW = false; return; }
    var c = findCard(); if (!c) return;
    paintBar(c);
    var rows = c.querySelectorAll('.item');
    var missing = false;
    [].forEach.call(rows, function (row) {
      if (row.getAttribute('data-cfp')) return;
      var b = row.querySelector('[data-act="setst"]');
      if (!b) return;
      var id = b.getAttribute('data-id');
      var p = DB[id];
      if (!p) { missing = true; return; }
      var isHid = !!HID[id];
      if (hidReady) {
        if (SHOW && !isHid) { row.remove(); return; }
        if (!SHOW && isHid) { row.remove(); return; }
      }
      row.setAttribute('data-cfp', '1');

      var line = [];
      if (p.created_at) line.push('انضم: ' + fmt(p.created_at));
      if (isHid) line.push('مخفي');
      if (line.length) {
        var m = row.querySelector('.muted');
        var d = document.createElement('div');
        d.className = 'muted';
        d.textContent = line.join(' · ');
        if (m && m.parentNode) m.parentNode.insertBefore(d, m.nextSibling);
        else row.insertBefore(d, row.firstChild);
      }

      var a = actionsOf(row);
      if (p.role === 'customer') {
        if (p.status !== 'pending') { if (a) a.remove(); }
        else if (a) {
          [].forEach.call(a.querySelectorAll('span.muted'), function (s) { if (/لا توجد رخصة/.test(s.textContent)) s.remove(); });
        }
        return;
      }
      // تنبيهات الرخصة للصيدلية والمخزن
      if (p.role === 'pharmacy' || p.role === 'warehouse') {
        if (!p.license_path) warn(row, '⚠️ مفيش رخصة', true);
        else if (p.license_expiry) {
          var dl = daysLeft(p.license_expiry);
          if (dl < 0) warn(row, '⚠️ الرخصة منتهية من ' + (-dl) + ' يوم', true);
          else if (dl <= 14) warn(row, '⚠️ الرخصة بتنتهي بعد ' + dl + ' يوم', false);
        }
      }
      var canHide = hidReady && (p.role === 'pharmacy' || p.role === 'warehouse') && p.status !== 'pending';
      if (canHide && a) {
        var hb = document.createElement('button');
        hb.type = 'button';
        hb.className = 'ghost';
        hb.setAttribute('data-cfx', isHid ? 'unhide' : 'hide');
        hb.setAttribute('data-cfid', id);
        hb.textContent = isHid ? 'إظهار' : '🙈 إخفاء';
        a.appendChild(hb);
      }
    });
    if (missing && !loading && Date.now() - lastTry > 5000) { lastTry = Date.now(); load(); }
  }

  function sched() {
    if (raf) return;
    raf = requestAnimationFrame(function () { raf = 0; try { tick(); } catch (e) { } });
  }

  /* ===== موافقة / رفض ===== */
  function needsLicenseCheck(btn) {
    var id = btn.getAttribute('data-id'), p = DB[id];
    if (!p || p.role === 'customer') return false;
    return !p.license_path;
  }
  function onSetSt(btn) {
    if (busy) return;
    var id = btn.getAttribute('data-id'), s = btn.getAttribute('data-st');
    if (!id || !s) { say('الزرار ناقص بيانات', true); return; }
    if (s === 'approved' && needsLicenseCheck(btn)) {
      if (armed !== btn) {
        armed = btn; clearTimeout(armT);
        var old = btn.textContent; btn.textContent = 'مفيش رخصة! اضغط تاني للتأكيد';
        armT = setTimeout(function () { armed = null; btn.textContent = old; }, 5000);
        say('الحساب ده من غير رخصة. اضغط الزرار تاني لو متأكد.', true);
        return;
      }
    }
    armed = null; busy = true; btn.disabled = true;
    say('جاري التنفيذ...');
    Promise.resolve(sb.rpc('set_account_status', { target: id, new_status: s })).then(function (r) {
      if (r && r.error) throw r.error;
      if (DB[id]) DB[id].status = s;
      say(s === 'approved' ? 'تمت الموافقة ✅' : s === 'rejected' ? 'تم الرفض' : 'تم التحديث');
      try { return show('acct'); } catch (x) { }
    }).catch(function (err) {
      say('فشل: ' + ((err && (err.message || err.details)) || 'خطأ غير معروف'), true);
    }).then(function () { busy = false; btn.disabled = false; });
  }

  /* ===== عرض الرخصة جوه التطبيق ===== */
  function closeLic() { var o = document.getElementById('cfl-ov'); if (o) o.remove(); }
  function onViewLic(btn) {
    var path = btn.getAttribute('data-path');
    if (!path) { say('مفيش مسار للرخصة', true); return; }
    say('جاري فتح الرخصة...');
    Promise.resolve(sb.storage.from('licenses').createSignedUrl(path, 300)).then(function (r) {
      if (r.error) throw r.error;
      var url = r.data && r.data.signedUrl; if (!url) throw new Error('مفيش رابط');
      closeLic();
      var o = document.createElement('div'); o.id = 'cfl-ov';
      var isPdf = /\.pdf$/i.test(path);
      var h = '';
      if (!isPdf) h += '<img src="' + url.replace(/"/g, '&quot;') + '" alt="الرخصة">';
      else h += '<div style="color:#fff;font-size:16px;margin-bottom:10px">الرخصة ملف PDF</div>';
      h += '<div><a class="cfl-b" href="' + url.replace(/"/g, '&quot;') + '" target="_blank" rel="noopener">فتح في تاب جديد</a>'
        + '<button type="button" class="cfl-b" id="cfl-x">إغلاق</button></div>';
      o.innerHTML = h;
      document.body.appendChild(o);
      document.getElementById('cfl-x').onclick = closeLic;
      var im = o.querySelector('img');
      if (im) im.onerror = function () { say('الصورة مفتحتش. جرّب «فتح في تاب جديد».', true); };
    }).catch(function (err) {
      say('تعذّر فتح الرخصة: ' + ((err && (err.message || err.details)) || 'خطأ'), true);
    });
  }

  window.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-act="setst"],[data-act="viewlic"]') : null;
    if (!t || !isAdmin()) return;
    e.preventDefault(); e.stopImmediatePropagation(); e.stopPropagation();
    if (t.getAttribute('data-act') === 'setst') onSetSt(t); else onViewLic(t);
  }, true);

  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-cfx]') : null;
    if (!t) return;
    e.preventDefault();
    var k = t.getAttribute('data-cfx');
    if (k === 'toggle') {
      SHOW = !SHOW;
      run(function () { return show('acct'); });
      return;
    }
    var id = t.getAttribute('data-cfid');
    var row = t.closest('.item');
    run(async function () {
      if (k === 'hide') {
        if (!confirm('إخفاء الحساب ده من قايمة الحسابات؟ هيفضل شغال في التطبيق عادي، وتقدر ترجّعه من زرار «المخفية».')) return;
        var r = await sb.from('admin_hidden_accounts').insert({ profile_id: id });
        if (r.error) throw r.error;
        HID[id] = true;
        if (row) row.remove();
        toast('تم الإخفاء');
      } else if (k === 'unhide') {
        var r2 = await sb.from('admin_hidden_accounts').delete().eq('profile_id', id);
        if (r2.error) throw r2.error;
        delete HID[id];
        if (row) row.remove();
        toast('تم الإظهار');
      }
      sched();
    });
  }, true);

  try { new MutationObserver(sched).observe(document.body, { childList: true, subtree: true }); } catch (e) { }
  sched();
})();
