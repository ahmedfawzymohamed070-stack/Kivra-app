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
