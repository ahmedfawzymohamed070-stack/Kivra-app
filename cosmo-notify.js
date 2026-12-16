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
