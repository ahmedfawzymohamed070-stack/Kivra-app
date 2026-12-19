/* cosmo-accounts-plus.js v2 — شاشة «الحسابات» عند الأدمن:
   1) العميل: بيتشال منه زرار الموافقة والرفض ومكان الرخصة (بيتفعّل لوحده بعد تأكيد الإيميل).
   2) كل حساب: بيظهر تاريخ الانضمام.
   3) الصيدلية والمخزن: زرار «إخفاء» بيشيلهم من القايمة بس (بيفضلوا شغالين في التطبيق عادي)، وزرار «المخفية» يرجّعهم.
   4) فلتر النوع (عميل / صيدلية / مخزن) فوق، والأزرار بتتلف بدل ما تتسحب.
   الإخفاء محتاج جدول admin_hidden_accounts في Supabase. لو مش موجود الباقي بيشتغل من غير زرار الإخفاء.
   لو حصل أي خطأ الشاشة بتفضل زي ما هي. للرجوع: امسح سطره من index.html. */
(function () {
  'use strict';
  if (window.__cfAccPlus) return; window.__cfAccPlus = 1;

  var DB = {}, HID = {}, hidReady = false, SHOW = false, loading = false, raf = 0, lastTry = 0;

  var st = document.createElement('style');
  st.textContent = [
    '#cfa{display:flex;flex-direction:column}',
    '#cfa #cfa-q{order:0}',
    '#cfa #cfa-r{order:1}',
    '#cfa #cfa-s{order:2}',
    '#cfa #cfa-n{order:3}',
    '#cfa .cfa-ch{flex-wrap:wrap!important;overflow-x:visible!important}',
    '#cfp-hb{margin:0 2px 10px}',
    '#cfp-hb button{border:1px solid #dcebe7;background:#fff!important;color:#0A4A40!important;border-radius:99px;padding:7px 13px;font-size:13px;font-weight:600}'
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

  async function load() {
    if (loading) return;
    loading = true;
    try {
      var r = await sb.from('profiles').select('id,role,status,created_at').neq('role', 'admin');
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
        if (a) a.remove();
        return;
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
