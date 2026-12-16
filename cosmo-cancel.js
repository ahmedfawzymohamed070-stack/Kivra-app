/* cosmo-cancel.js — إلغاء الطلب (الصيدلية): سبب الإلغاء + رجوع المنتجات للسلة */
(function () {
  if (window.__cfCancel) return; window.__cfCancel = 1;
  var REASONS = ['طلبت بالغلط', 'عايز أغير المنتجات أو الكميات', 'لقيت سعر أحسن', 'التأخير في الرد', 'سبب تاني'];

  function close() { var d = document.getElementById('cfc'); if (d) d.remove(); }

  async function restore(items) {
    OFF = ok(await sb.rpc('get_offers'));
    var missed = 0;
    items.forEach(function (it) {
      var o = OFF.find(function (x) { return x.id === it.product_id; });
      if (!o || o.price == null || !(o.stock > 0)) { missed++; return; }
      var want = (CART[o.id] ? CART[o.id].q : 0) + Number(it.qty);
      var q = Math.min(want, Number(o.stock));
      if (q < want) missed++;
      CART[o.id] = { name: o.name, price: Number(o.price), wh: o.warehouse_name, whid: o.warehouse_id, q: q };
    });
    paintNav();
    return missed;
  }

  function open(oid) {
    close();
    var d = document.createElement('div');
    d.id = 'cfc';
    d.style.cssText = 'position:fixed;inset:0;z-index:100;background:rgba(20,10,45,.55);display:flex;align-items:center;justify-content:center;padding:18px';
    d.innerHTML = '<div style="background:#fff;border-radius:18px;padding:18px;width:100%;max-width:340px;max-height:90vh;overflow:auto;color:#241947">' +
      '<b style="font-size:17px">إلغاء الطلب</b>' +
      '<label>سبب الإلغاء<select id="cfc-r"><option value="">اختار السبب</option>' +
      REASONS.map(function (r) { return '<option>' + r + '</option>'; }).join('') + '</select></label>' +
      '<label>تفاصيل (اختياري)<input id="cfc-n" maxlength="200"></label>' +
      '<label style="display:flex;gap:8px;align-items:center"><input id="cfc-c" type="checkbox" style="width:22px;height:22px;margin:0">رجّع المنتجات دي للسلة</label>' +
      '<div class="row" style="margin-top:12px"><button type="button" id="cfc-y" class="red" style="flex:1">تأكيد الإلغاء</button>' +
      '<button type="button" id="cfc-x" class="ghost" style="flex:1">رجوع</button></div></div>';
    document.body.appendChild(d);
    document.getElementById('cfc-x').onclick = close;
    var yes = document.getElementById('cfc-y');
    yes.onclick = async function () {
      var reason = document.getElementById('cfc-r').value;
      var note = document.getElementById('cfc-n').value.trim();
      var back = document.getElementById('cfc-c').checked;
      if (!reason) { toast('اختار سبب الإلغاء'); return; }
      yes.disabled = true; yes.textContent = 'جاري الإلغاء...';
      var items;
      try {
        items = ok(await sb.rpc('cancel_order_reason', { p_oid: oid, p_reason: note ? reason + ' - ' + note : reason }));
      } catch (e) {
        yes.disabled = false; yes.textContent = 'تأكيد الإلغاء';
        toast(e.message || 'حصل خطأ، حاول تاني'); return;
      }
      close();
      var msg = 'تم إلغاء الطلب';
      if (back) {
        try {
          var missed = await restore(items || []);
          msg += missed ? ' · فيه منتجات مارجعتش أو كميتها قلت، راجع السلة' : ' والمنتجات رجعت للسلة';
        } catch (e) { msg += ' بس المنتجات مارجعتش للسلة'; }
      }
      toast(msg);
      await show(TAB);
    };
  }

  window.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-act="ostat"][data-st="cancelled"]');
    if (!b) return;
    try { if (!ME || ME.role !== 'pharmacy') return; } catch (x) { return; }
    e.preventDefault(); e.stopImmediatePropagation();
    open(b.dataset.id);
  }, true);
})();
