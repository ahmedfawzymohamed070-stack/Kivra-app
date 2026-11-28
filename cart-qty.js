/* cart-qty.js — زرار (−) و(+) لكل منتج في السلة قبل إرسال الطلب.
   ملف جديد: بيعدّل الكمية في السلة بس (نفس CART الموجود)، ومفيش تغيير في الطلب أو الـ API أو الـ DB. */
(function () {
'use strict';
if (window.__kvCartQty) return; window.__kvCartQty = 1;

var st = document.createElement('style');
st.textContent = '.kv-q{display:inline-flex;align-items:center;gap:8px;margin-inline-end:6px}' +
  '.kv-q button{width:36px;height:36px;padding:0;border-radius:10px;font-size:20px;line-height:1;background:#E6F2EF;color:#0A4A40}' +
  '.kv-q b{min-width:22px;text-align:center}';
document.head.appendChild(st);

function change(id, d) {
  var v = CART[id]; if (!v) return;
  var n = v.q + d;
  if (n < 1) return;
  var o = (typeof OFF !== 'undefined' ? OFF : []).find(function (x) { return x.id === id; });
  if (o && n > Number(o.stock)) { toast('الكمية المتاحة ' + o.stock + ' فقط'); return; }
  v.q = n;
  paintNav();
  paintCart();
}

function inject() {
  [].forEach.call(document.querySelectorAll('#main button[data-act="rmc"]'), function (del) {
    var item = del.parentNode;
    if (!item || item.getAttribute('data-kvq')) return;
    var id = del.getAttribute('data-id'), v = CART[id];
    if (!v) return;
    item.setAttribute('data-kvq', '1');
    var w = document.createElement('span');
    w.className = 'kv-q';
    w.innerHTML = '<button type="button" data-kvq="-1" data-id="' + id.replace(/"/g, '') + '" aria-label="تقليل">−</button><b>' + v.q +
      '</b><button type="button" data-kvq="1" data-id="' + id.replace(/"/g, '') + '" aria-label="زيادة">+</button>';
    item.insertBefore(w, del);
  });
}

document.addEventListener('click', function (e) {
  var b = e.target.closest ? e.target.closest('[data-kvq]') : null;
  if (!b) return;
  e.preventDefault();
  try { change(b.getAttribute('data-id'), parseInt(b.getAttribute('data-kvq'), 10)); } catch (x) { toast('حصل خطأ، حاول تاني'); }
});

var raf = 0;
function sched() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; try { inject(); } catch (e) {} }); }
new MutationObserver(sched).observe(document.getElementById('app'), { childList: true, subtree: true });
sched();
})();
