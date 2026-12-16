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
