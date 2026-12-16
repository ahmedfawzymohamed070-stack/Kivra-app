/* cosmo-notify.js — إشعارات جوه التطبيق: كل مراحل الطلب + التقييمات + صوت مميز (شغالة والتطبيق مفتوح) */
(function () {
  'use strict';
  const getME = () => { try { return ME; } catch (e) { return null; } };
  const E = s => { try { return esc(s); } catch (e) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); } };
  const money2 = n => Number(n || 0).toFixed(2) + ' ج.م';

  const st = document.createElement('style');
  st.textContent = `
  #bell .bdot{display:none!important}
  #sp-fab{display:none!important}
  .bdot2{position:absolute;top:-4px;right:-4px;background:#c0392b;color:#fff;border-radius:99px;font-size:11px;min-width:18px;padding:0 5px;text-align:center;line-height:18px}
  #ntfp{position:fixed;inset:0;z-index:60;background:var(--bg);overflow:auto;padding-bottom:40px}
  #ntfp .ah{position:sticky;top:0;z-index:2;display:flex;justify-content:space-between;align-items:center;padding:calc(12px + env(safe-area-inset-top)) 16px 12px;background:linear-gradient(135deg,var(--p),var(--p2));color:#fff;font-size:18px}
  #ntfp .ah button{background:rgba(255,255,255,.2);color:#fff;padding:8px 14px}
  #ntfp .ab{max-width:760px;margin:0 auto;padding:16px}
  #ntfp .nbar{display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap}
  #ntfp .nbar button{padding:9px 12px;font-size:14px}
  #ntfp .nh{display:flex;justify-content:space-between;align-items:center;gap:8px}
  #ntfp .nno{background:var(--soft,#f1f7f6);color:var(--p,#1F6F6B);border-radius:99px;padding:2px 10px;font-size:13px;font-weight:700}
  #ntfp .nu{border-right:4px solid var(--p,#1F6F6B)}
  #ntfp .nm{white-space:pre-wrap;margin:6px 0}`;
  document.head.appendChild(st);

  let uid = '', list = [], ann = null, snap = null, rat = null, RT = null, t0 = 0, isOpen = false;
  const K = s => 'kv_ntf_' + s + '_' + uid;

  function sync() {
    const m = getME();
    const id = m ? String(m.id || m.email || 'u') : '';
    if (id === uid) return !!m;
    uid = id; list = []; ann = null; snap = null; rat = null; RT = null; t0 = Date.now();
    if (!m) return false;
    try { list = JSON.parse(localStorage.getItem(K('l')) || '[]'); } catch (e) { list = []; }
    try { const a = localStorage.getItem(K('a')); ann = a === null ? null : new Set(JSON.parse(a)); } catch (e) { ann = null; }
    try { const x = localStorage.getItem(K('s')); snap = x ? JSON.parse(x) : null; } catch (e) { snap = null; }
    try { const x = localStorage.getItem(K('r')); rat = x ? JSON.parse(x) : null; } catch (e) { rat = null; }
    return true;
  }
  function save() {
    try {
      localStorage.setItem(K('l'), JSON.stringify(list));
      if (ann) localStorage.setItem(K('a'), JSON.stringify([...ann].slice(-200)));
    } catch (e) { }
  }
  const unread = () => list.filter(n => !n.read).length;
  const ago = t => {
    const s = Math.max(0, (Date.now() - new Date(t).getTime()) / 1000);
    if (s < 60) return 'الآن';
    const m = Math.floor(s / 60); if (m < 60) return 'منذ ' + m + ' دقيقة';
    const h = Math.floor(m / 60); if (h < 24) return 'منذ ' + h + ' ساعة';
    return 'منذ ' + Math.floor(h / 24) + ' يوم';
  };

  /* الصوت: ثلاث نغمات صاعدة بجرس ناعم + صدى خفيف، وهزّة */
  let AC = null;
  const unlock = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { } };
  ['pointerdown', 'touchstart', 'keydown'].forEach(ev => document.addEventListener(ev, unlock, { passive: true }));
    function beep() {
    try {
      if (!AC) return beepOld();
      const nt = AC.currentTime + 0.02;
      const master = AC.createGain(); master.gain.value = 0.9;
      const dly = AC.createDelay(); dly.delayTime.value = 0.2;
      const fb = AC.createGain(); fb.gain.value = 0.3;
      const wet = AC.createGain(); wet.gain.value = 0.3;
      dly.connect(fb); fb.connect(dly);
      master.connect(AC.destination); master.connect(dly); dly.connect(wet); wet.connect(AC.destination);
      [[659.25, 0, 0.9, 0.4], [783.99, 0.55, 0.9, 0.4], [987.77, 1.1, 1.6, 0.42]].forEach(([f, s, dur, vol]) => {
        const o = AC.createOscillator(), g = AC.createGain(), l = AC.createOscillator(), lg = AC.createGain(), t = nt + s;
        o.type = 'sine'; o.frequency.value = f;
        l.frequency.value = 5.5; lg.gain.value = f * 0.012;
        l.connect(lg); lg.connect(o.frequency);
        o.connect(g); g.connect(master);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol, t + 0.08);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.start(t); l.start(t); o.stop(t + dur + 0.05); l.stop(t + dur + 0.05);
      });
    } catch (e) { beepOld(); }
  }
  function beepOld() {
    try {
      if (!AC) return;
      const t0 = AC.currentTime + 0.02;
      const master = AC.createGain(); master.gain.value = 0.5;
      const dly = AC.createDelay(); dly.delayTime.value = 0.16;
      const fb = AC.createGain(); fb.gain.value = 0.28;
      const wet = AC.createGain(); wet.gain.value = 0.35;
      dly.connect(fb); fb.connect(dly);
      master.connect(AC.destination); master.connect(dly); dly.connect(wet); wet.connect(AC.destination);
      [[659.25, 0], [880, 0.13], [1318.5, 0.26]].forEach(([f, d]) => {
        [[1, 1], [2, 0.35], [3, 0.12]].forEach(([mul, amp]) => {
          const o = AC.createOscillator(), g = AC.createGain(), t = t0 + d;
          o.type = 'sine'; o.frequency.value = f * mul; o.connect(g); g.connect(master);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(0.5 * amp, t + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0001, t + (mul === 1 ? 1.1 : 0.5));
          o.start(t); o.stop(t + 1.2);
        });
      });
    } catch (e) { }
  }
  function alertUser(n) {
    beep();
    try { if (navigator.vibrate) navigator.vibrate([200, 100, 200]); } catch (e) { }
    try { toast(n.title + (n.no ? ' #' + n.no : '')); } catch (e) { }
  }

  function add(n, quiet) {
    n.id = Date.now() + '-' + Math.random().toString(36).slice(2, 7);
    n.read = false;
    list.unshift(n); list = list.slice(0, 60); save(); paintBadge();
    if (!quiet) alertUser(n);
    if (isOpen) drawPanel();
  }

  /* الإعلانات والرسائل */
  async function pollAnn() {
    if (!sync()) return;
    const m = getME();
    let r; try { r = await sb.rpc('my_announcements'); } catch (e) { return; }
    if (!r || r.error || !r.data) return;
    const rows = r.data;
    if (ann === null) { ann = new Set(rows.map(a => a.id)); save(); return; }
    rows.slice().reverse().forEach(a => {
      if (ann.has(a.id)) return;
      ann.add(a.id);
      if (m.role !== 'admin') add({ title: '📢 ' + a.title, msg: a.body, at: a.created_at });
    });
    save();
  }

  /* الطلبات: كل مرحلة من أول الإرسال لحد الاستلام */
  const PH = {
    pending: o => ({ t: '🧾 تم إرسال طلبك', m: 'طلبك وصل ' + (o.warehouse || 'المخزن') + ' وبانتظار القبول' }),
    accepted: o => ({ t: '✅ تم قبول طلبك', m: (o.warehouse || 'المخزن') + ' قبل الطلب وجاري التجهيز' }),
    rejected: o => ({ t: '❌ تم رفض طلبك', m: (o.warehouse || 'المخزن') + ' رفض الطلب' }),
    delivered: o => ({ t: '🚚 تم تسليم طلبك', m: 'المخزن سلّم الطلب. أكّد الاستلام من «طلباتي»' }),
    received: o => ({ t: '📦 تم استلام الطلب', m: 'اكتمل الطلب. قيّم ' + (o.warehouse || 'المخزن') + ' ⭐ من «طلباتي»' }),
    cancelled: o => ({ t: '🚫 تم إلغاء الطلب', m: 'الطلب اتلغى' })
  };
  const WHM = {
    pending: o => ({ t: '🛒 طلب جديد', m: 'من ' + (o.pharmacy || 'صيدلية') + ' · ' + money2(o.total) }),
    cancelled: o => ({ t: '🚫 تم إلغاء طلب', m: (o.pharmacy || 'الصيدلية') + ' ألغت الطلب' }),
    received: o => ({ t: '📦 تم استلام الطلب', m: (o.pharmacy || 'الصيدلية') + ' أكدت استلام الطلب' })
  };
  let busyO = false;
  async function tickOrders() {
    if (busyO || !sync()) return;
    const m = getME();
    if (m.role !== 'warehouse' && m.role !== 'pharmacy') return;
    busyO = true;
    try {
      const r = await sb.rpc('my_orders');
      if (!r || r.error || !Array.isArray(r.data)) return;
      const first = snap === null;
      if (first) snap = {};
      const MAP = m.role === 'warehouse' ? WHM : PH;
      r.data.forEach(o => {
        const old = snap[o.id];
        snap[o.id] = o.status;
        if (first || old === o.status) return;
        const f = MAP[o.status];
        if (f) { const x = f(o); add({ title: x.t, msg: x.m, no: o.order_no, at: new Date().toISOString() }); }
      });
      try { localStorage.setItem(K('s'), JSON.stringify(snap)); } catch (e) { }
    } catch (e) { } finally { busyO = false; }
  }

  /* التقييمات (للمخزن): بنقارن عدد التقييمات ومتوسطها */
  async function tickRating() {
    if (!sync()) return;
    const m = getME();
    if (m.role !== 'warehouse') return;
    let r; try { r = await sb.rpc('list_warehouses'); } catch (e) { return; }
    if (!r || r.error || !Array.isArray(r.data)) return;
    const me = r.data.find(w => String(w.id) === String(m.id));
    if (!me) return;
    const cnt = Number(me.rating_count || 0), avg = Number(me.rating || 0);
    RT = { c: cnt, a: avg };
    if (rat && cnt > rat.c) {
      const n = cnt - rat.c;
      let msg;
      if (n === 1) {
        const stars = Math.min(5, Math.max(1, Math.round(avg * cnt - rat.a * rat.c)));
        msg = 'قيّمتك صيدلية ' + '⭐'.repeat(stars) + ' (' + stars + ' من 5)';
      } else msg = 'وصلك ' + n + ' تقييمات جديدة';
      add({ title: '⭐ تقييم جديد', msg: msg + '\nمتوسط تقييمك الآن ' + avg.toFixed(1) + ' (' + cnt + ' تقييم)', at: new Date().toISOString() });
    }
    rat = { c: cnt, a: avg };
    try { localStorage.setItem(K('r'), JSON.stringify(rat)); } catch (e) { }
    if (isOpen) drawPanel();
  }

  /* الشارة على الجرس */
  function paintBadge() {
    const b = document.getElementById('bell'); if (!b) return;
    let d = b.querySelector('.bdot2');
    if (!d) { d = document.createElement('span'); d.className = 'bdot2'; b.appendChild(d); }
    const n = unread(), tx = String(n > 9 ? '9+' : n);
    if (d.textContent !== tx) d.textContent = tx;
    if (d.hidden !== !n) d.hidden = !n;
  }

  /* صفحة الإشعارات */
  function drawPanel() {
    let p = document.getElementById('ntfp');
    if (!p) {
      p = document.createElement('div'); p.id = 'ntfp'; document.body.appendChild(p);
      p.addEventListener('click', e => {
        const t = e.target.closest('[data-n]'); if (!t) return;
        const k = t.dataset.n;
        if (k === 'close') { isOpen = false; p.remove(); return; }
        if (k === 'clear') { if (!confirm('مسح كل الإشعارات؟')) return; list = []; save(); paintBadge(); drawPanel(); return; }
        if (k === 'ann') {
          isOpen = false; p.remove();
          const b = document.getElementById('bell');
          try { if (b && b.onclick) b.onclick(); } catch (x) { }
        }
      });
    }
    const rt = RT && RT.c > 0 ? '<div class="card"><b>⭐ تقييمك الحالي: ' + RT.a.toFixed(1) + '</b> <span class="muted">(' + RT.c + ' تقييم)</span></div>' : '';
    const items = list.length ? list.map(n =>
      '<div class="card ' + (n.wasUnread ? 'nu' : '') + '"><div class="nh"><b>' + E(n.title) + '</b>' +
      (n.no ? '<span class="nno">#' + E(n.no) + '</span>' : '') + '</div>' +
      '<div class="nm">' + E(n.msg || '') + '</div><div class="muted">' + E(ago(n.at)) + '</div></div>').join('')
      : '<p class="muted">لا توجد إشعارات بعد.</p>';
    p.innerHTML = '<div class="ah"><b>🔔 الإشعارات</b><button type="button" data-n="close">✕</button></div><div class="ab">' +
      '<div class="nbar"><button type="button" data-n="ann">📢 العروض والرسائل</button>' +
      (list.length ? '<button type="button" data-n="clear">مسح الكل</button>' : '') + '</div>' + rt + items + '</div>';
  }
  function openPanel() {
    if (!sync()) return;
    list.forEach(n => { n.wasUnread = !n.read; n.read = true; });
    save(); paintBadge();
    isOpen = true; drawPanel();
    list.forEach(n => { n.wasUnread = false; });
  }

  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('#bell');
    if (!b || !getME()) return;
    e.stopImmediatePropagation(); e.preventDefault();
    openPanel();
  }, true);

  /* بعد إرسال طلب أو تغيير حالته: افحص فوراً من غير ما تستنى */
  try {
    const _rpc = sb.rpc.bind(sb);
    sb.rpc = function (name, args, opts) {
      const q = _rpc(name, args, opts);
      if (name !== 'place_order' && name !== 'update_order_status') return q;
      return Promise.resolve(q).then(r => {
        if (r && !r.error) setTimeout(tickOrders, 800);
        return r;
      });
    };
  } catch (e) { }

  let raf = 0;
  try {
    new MutationObserver(() => {
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (getME()) paintBadge(); });
    }).observe(document.body, { childList: true, subtree: true });
  } catch (e) { }

  setInterval(tickOrders, 15000);
  setTimeout(tickOrders, 4000);
  setInterval(pollAnn, 20000);
  setTimeout(pollAnn, 3000);
  setInterval(tickRating, 60000);
  setTimeout(tickRating, 5000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { pollAnn(); tickOrders(); tickRating(); } });
})();
/* cosmo-send-wh.js — زرار «إرسال طلب هذا المخزن فقط» في السلة (لما السلة فيها أكتر من مخزن).
   بيستخدم نفس دالة place_order الموجودة، بس بمنتجات مخزن واحد. مفيش أي تغيير في الداتابيز.
   زرار «إرسال الطلب» الأصلي لسه بيبعت كل السلة. */
(function () {
  'use strict';
  if (window.__cfSendWh) return; window.__cfSendWh = 1;

  try {
    A.placeone = async function (el) {
      const wid = el.dataset.wid;
      const e = Object.entries(CART).filter(([, v]) => String(v.whid) === String(wid));
      if (!e.length) throw new Error('مفيش منتجات من المخزن ده في السلة');
      const sub = e.reduce((s, [, v]) => s + v.price * v.q, 0);
      const w = WH.find(x => String(x.id) === String(wid));
      const min = Number(w ? w.min_order : 0), name = e[0][1].wh || (w ? w.business_name : 'المخزن');
      if (sub < min) throw new Error('الحد الأدنى للطلب من ' + name + ' هو ' + money(min));
      if (!confirm('إرسال طلب ' + name + ' فقط (' + money(sub) + ')؟\nباقي السلة هيفضل زي ما هو.')) return;
      ok(await sb.rpc('place_order', { items: e.map(([product_id, v]) => ({ product_id, qty: v.q })) }));
      e.forEach(([id]) => { delete CART[id]; });
      toast('تم إرسال طلب ' + name);
      if (Object.keys(CART).length) { paintNav(); paintCart(); }
      else await show('ord');
    };
  } catch (e) { return; }

  function inject() {
    try {
      if (typeof TAB === 'undefined' || TAB !== 'cart') return;
      const whs = new Set(Object.values(CART).map(v => String(v.whid)));
      if (whs.size < 2) return;
      document.querySelectorAll('#main .card').forEach(card => {
        if (card.querySelector('.cf-sendone')) return;
        const rm = card.querySelectorAll('[data-act="rmc"]');
        if (!rm.length) return;
        const ids = new Set();
        rm.forEach(b => { const v = CART[b.dataset.id]; if (v) ids.add(String(v.whid)); });
        if (ids.size !== 1) return;
        const d = document.createElement('div');
        d.className = 'row cf-sendone'; d.style.marginTop = '10px';
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'ghost';
        b.setAttribute('data-act', 'placeone'); b.setAttribute('data-wid', [...ids][0]);
        b.textContent = '📤 إرسال طلب هذا المخزن فقط';
        d.appendChild(b); card.appendChild(d);
      });
    } catch (e) { }
  }

  let raf = 0;
  try {
    new MutationObserver(() => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; inject(); }); })
      .observe(document.body, { childList: true, subtree: true });
  } catch (e) { }
  setInterval(inject, 1500);
})();

/* cosmo-ticker.js — 1) شريط متحرك صغير تحت الهيدر  2) خط المنتجات أكبر (المنتجات والسلة ومنتجاتي)
   عدّل الرسائل من القوايم اللي تحت. ملف إضافي بس: مفيش تأثير على الداتابيز. */
(function () {
  'use strict';
  if (window.__cfTicker) return; window.__cfTicker = 1;

  /* ===== الرسائل (غيّرها زي ما تحب) ===== */
  var MSGS = {
    pharmacy: [
      '🚚 اطلب من أكتر من مخزن في نفس الوقت',
      '💊 قارن الأسعار واختار الأقل',
      '⭐ قيّم المخزن بعد كل طلب',
      '🔒 الدفع للمخزن مباشرة',
      '📦 تابع حالة طلبك لحظة بلحظة'
    ],
    warehouse: [
      '🛒 ردّ على الطلبات الجديدة بسرعة',
      '📦 حدّث كمية منتجاتك باستمرار',
      '⭐ تقييمك بيظهر للصيدليات',
      '🚚 راجع مواعيد التوصيل في حسابك'
    ]
  };
  var SEP = '  ✦  ';
  var SPEED = 0.22;   /* أقل = أسرع */

  /* ===== أحجام الخط (بالبكسل) ===== */
  var css =
    '#cf-tick{background:var(--p,#3b2478);color:#fff;overflow:hidden;white-space:nowrap;height:34px;display:flex;align-items:center;direction:rtl}' +
    '#cf-tick span{display:inline-block;padding:0 12px;font-size:14px;animation:cfmv 24s linear infinite}' +
    '#cf-tick:active span{animation-play-state:paused}' +
    '@keyframes cfmv{from{transform:translateX(100%)}to{transform:translateX(-100%)}}' +
    'body[data-cf-tab="prod"] #main .item b,body[data-cf-tab="cart"] #main .item b,body[data-cf-tab="mine"] #main .item b{font-size:19px}' +
    'body[data-cf-tab="prod"] #main .offer,body[data-cf-tab="cart"] #main .item,body[data-cf-tab="mine"] #main .item{font-size:16px}' +
    'body[data-cf-tab="prod"] #main .muted,body[data-cf-tab="cart"] #main .muted,body[data-cf-tab="mine"] #main .muted{font-size:15px}' +
    'body[data-cf-tab="prod"] #main .price,body[data-cf-tab="cart"] #main .price,body[data-cf-tab="mine"] #main .price{font-size:22px}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function role() { try { return ME && ME.role; } catch (e) { return null; } }

  function ensure() {
    try {
      var t = (typeof TAB !== 'undefined' && TAB) ? TAB : '';
      if (document.body.getAttribute('data-cf-tab') !== t) document.body.setAttribute('data-cf-tab', t);
      var r = role(), list = MSGS[r];
      var cur = document.getElementById('cf-tick');
      var h = document.querySelector('#app header');
      if (!list || !h) { if (cur) cur.remove(); return; }
      if (cur && cur.previousElementSibling === h) return;
      if (cur) cur.remove();
      var d = document.createElement('div'); d.id = 'cf-tick';
      var s = document.createElement('span');
      var txt = list.join(SEP);
      s.textContent = txt;
      s.style.animationDuration = Math.max(18, Math.round(txt.length * SPEED + 12)) + 's';
      d.appendChild(s);
      h.insertAdjacentElement('afterend', d);
    } catch (e) { }
  }

  var raf = 0;
  try {
    new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; ensure(); }); })
      .observe(document.body, { childList: true, subtree: true });
  } catch (e) { }
  setInterval(ensure, 1500);
  ensure();
})();

/* cosmo-numbers.js — أرقام أكبر: الأسعار والإجماليات والكميات (السلة والمنتجات ومنتجاتي والطلبات)
   لو عايز أكبر أو أصغر غيّر الأرقام اللي جنب font-size. بيشتغل مع cosmo-ticker.js (هو اللي بيحط data-cf-tab). */
(function () {
  'use strict';
  if (window.__cfNums) return; window.__cfNums = 1;
  function R(tabs, sels, decl) {
    var out = [];
    tabs.forEach(function (t) { sels.forEach(function (s) { out.push('body[data-cf-tab="' + t + '"] #main ' + s); }); });
    return out.join(',') + '{' + decl + '}';
  }
  var css = [
    /* السلة */
    R(['cart'], ['.item .muted'], 'font-size:20px;font-weight:500'),
    R(['cart'], ['.card > div:not(.item)'], 'font-size:19px'),
    R(['cart'], ['.card > div:not(.item) > b', '.card > p > b'], 'font-size:24px'),
    R(['cart'], ['.lock'], 'font-size:19px'),
    R(['cart'], ['.card > p.muted'], 'font-size:16px'),
    /* المنتجات */
    R(['prod'], ['.price'], 'font-size:26px'),
    R(['prod'], ['.offer .muted'], 'font-size:18px'),
    /* منتجاتي */
    R(['mine'], ['.item .muted'], 'font-size:17px'),
    /* الطلبات */
    R(['ord'], ['.item b'], 'font-size:20px'),
    R(['ord'], ['.item div', '.item .muted'], 'font-size:16px')
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
})();
/* تنبيه لما يكون فيه تحديث جديد للتطبيق (من sw.js) */
(function () {
  try {
    navigator.serviceWorker.addEventListener('message', function (e) {
      if (e.data && e.data.t === 'cf-upd') { try { toast('🔄 فيه تحديث جديد للتطبيق. اعمل ريفريش'); } catch (x) { } }
    });
  } catch (e) { }
})();
