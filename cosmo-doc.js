/* cosmo-doc.js — الإيصال (الصيدلية والأدمن) وإذن التسليم (المخزن) بشكل واحد أبيض وأسود:
   سعر المستهلك، الخصم، سعر الصيدلي (الوحدة)، الكمية، الإجمالي، وحساب سابق (بيتكتب وقت الطباعة). */
(function () {
  if (window.__cfDoc) return; window.__cfDoc = 1;

  var S = 'html body #rcpt ';
  var st = document.createElement('style');
  st.textContent =
    S + '.cd-bar{position:sticky;top:0;z-index:3;display:flex;gap:8px;padding:10px 14px;background:#fff;border-bottom:1px solid #d9d9d9}' +
    S + '.cd-bar button{flex:1;padding:10px;border:0;border-radius:10px;font-size:14px;background:#111!important;color:#fff!important}' +
    S + '.cd-bar button.g{background:#fff!important;color:#111!important;border:1px solid #bdbdbd}' +
    S + '.cd-tip{padding:8px 14px;font-size:12.5px;color:#555;display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center}' +
    S + '.cd-tip input{width:130px;padding:7px 9px;border:1px solid #bdbdbd;border-radius:8px;font-size:14px}' +
    S + '.cd{max-width:794px;margin:0 auto;padding:14px 18px 28px;color:#111;font-size:13px;line-height:1.6;background:#fff}' +
    S + '.cd-h{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;border-bottom:2px solid #000;padding-bottom:10px;margin-bottom:12px}' +
    S + '.cd-brand{display:flex;align-items:center;gap:8px;font-size:21px;font-weight:800;color:#000}' +
    S + '.cd-meta{text-align:left;line-height:1.7;color:#333}' +
    S + '.cd-meta b{display:block;color:#000;font-size:16px}' +
    S + '.cd-p{display:flex;gap:10px;margin-bottom:12px}' +
    S + '.cd-p div{flex:1;border:1px solid #cfcfcf;border-radius:4px;padding:7px 10px}' +
    S + '.cd-p small{display:block;color:#555;font-size:11px}' +
    S + '.cd-tw{overflow-x:auto}' +
    S + 'table.cd-t{width:100%;min-width:540px;border-collapse:collapse;border-top:1px solid #000}' +
    S + 'table.cd-t th{background:#fff!important;color:#000!important;font-weight:800;text-align:right;padding:6px 6px;border-bottom:2px solid #000!important;font-size:12px}' +
    S + 'table.cd-t td{padding:6px 6px;border-bottom:1px solid #d9d9d9!important;vertical-align:top;color:#111}' +
    S + 'table.cd-t td.n{white-space:nowrap}' +
    S + 'table.cd-t td.dc{font-weight:800}' +
    S + '.cd-sum{display:flex;justify-content:space-between;padding:4px 10px;font-size:14px}' +
    S + '.cd-sum.big{border-top:2px solid #000;margin-top:6px;padding-top:8px;font-size:17px;font-weight:800}' +
    S + '.cd-off{display:none!important}' +
    S + '.cd-drv{margin-top:12px;border:1px dashed #b5b5b5;border-radius:4px;padding:7px 10px;line-height:1.9}' +
    S + '.cd-sg{display:flex;gap:14px;margin-top:26px}' +
    S + '.cd-sg div{flex:1;border-top:1px solid #333;padding-top:6px;text-align:center;font-size:12px}' +
    S + '.cd-ft{margin-top:16px;font-size:11px;color:#555;border-top:1px solid #e0e0e0;padding-top:8px}' +
    '@media print{' + S + '.cd-bar,' + S + '.cd-tip{display:none!important}' +
    S + '.cd{max-width:none!important;padding:0!important}' +
    S + '.cd-tw{overflow:visible!important}' + S + 'table.cd-t{min-width:0!important;font-size:12px}' +
    S + '.cd-t tr,' + S + '.cd-sum,' + S + '.cd-sg,' + S + '.cd-drv{break-inside:avoid;page-break-inside:avoid}' +
    S + '.cd-t thead{display:table-header-group}}';
  document.head.appendChild(st);

  function E(s) { return (typeof esc === 'function') ? esc(s) : String(s == null ? '' : s); }
  function M(n) { return (typeof money === 'function') ? money(n) : Number(n || 0).toFixed(2) + ' ج.م'; }
  function D(d) { return d ? new Date(d).toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' }) : ''; }
  function serial(n) { return String(n == null ? '' : n).replace(/\D/g, '').padStart(6, '0'); }
  function isWh() { try { return ME && ME.role === 'warehouse'; } catch (e) { return false; } }
  function stName(s) { try { return (OST && OST[s]) || s || ''; } catch (e) { return s || ''; } }
  function appName() { try { return APP || 'CosmoFast'; } catch (e) { return 'CosmoFast'; } }

  var LOGO = '<svg data-cf="1" viewBox="0 0 64 64" width="34" height="34" aria-hidden="true"><rect width="64" height="64" rx="16" fill="#3B1F7A"/>' +
    '<g stroke="#fff" stroke-width="4.5" stroke-linecap="round" fill="none"><line x1="14" y1="24" x2="22" y2="24"/><line x1="11" y1="32" x2="22" y2="32"/><line x1="14" y1="40" x2="22" y2="40"/></g>' +
    '<path d="M50 23.6A13 13 0 1 0 50 40.4" stroke="#fff" stroke-width="6.5" stroke-linecap="round" fill="none"/></svg>';

  /* ---- منطق الأرقام ---- */
  function hasPub(i) { return i.public_price != null && Number(i.public_price) > 0; }
  function pctOf(i) {
    if (!hasPub(i) || !(Number(i.public_price) > Number(i.unit_price))) return '';
    var x = Math.round((1 - Number(i.unit_price) / Number(i.public_price)) * 1000) / 10;
    return (x % 1 ? x.toFixed(1) : String(Math.round(x))) + '%';
  }
  function rowsHtml(items) {
    return items.map(function (i, n) {
      var p = pctOf(i);
      return '<tr><td>' + (n + 1) + '</td><td>' + E(i.name) + '</td>' +
        '<td class="n">' + (hasPub(i) ? M(i.public_price) : '-') + '</td>' +
        '<td class="n dc">' + (p || '-') + '</td>' +
        '<td class="n">' + M(i.unit_price) + '</td>' +
        '<td>' + E(i.qty) + '</td>' +
        '<td class="n">' + M(Number(i.qty) * Number(i.unit_price)) + '</td></tr>';
    }).join('');
  }
  function sums(items, total) {
    var after = total != null ? Number(total) : items.reduce(function (s, i) { return s + Number(i.qty) * Number(i.unit_price); }, 0);
    var all = items.length > 0 && items.every(hasPub);
    var before = items.reduce(function (s, i) {
      return s + Number(i.qty) * Math.max(Number(i.unit_price), hasPub(i) ? Number(i.public_price) : 0);
    }, 0);
    return { after: after, before: before, disc: before - after, showDisc: all && before - after > 0.004 };
  }

  /* ---- المستند ---- */
  function docHtml(o, drv) {
    var wh = isWh(), items = o.items || [], t = sums(items, o.total);
    var qty = items.reduce(function (s, i) { return s + Number(i.qty || 0); }, 0);
    var driver = (drv && (drv.n || drv.p))
      ? '<div class="cd-drv">المندوب: <b>' + E(drv.n || '—') + '</b>' + (drv.p ? ' · ' + E(drv.p) : '') + '</div>'
      : (wh ? '<div class="cd-drv">المندوب: .............................. رقم الموبايل: ..............................</div>' : '');
    return '<div class="cd">' +
      '<div class="cd-h"><div class="cd-brand">' + LOGO + '<span>' + E(appName()) + '</span></div>' +
      '<div class="cd-meta"><b>' + (wh ? 'إذن تسليم' : 'إيصال طلب') + ' · ' + serial(o.order_no) + '</b>' +
      'تاريخ الطلب: ' + D(o.created_at) + '<br>الحالة: ' + E(stName(o.status)) +
      (o.received_at ? '<br>تاريخ الاستلام: ' + D(o.received_at) : '') + '</div></div>' +
      '<div class="cd-p"><div><small>من (المخزن)</small><b>' + E(o.warehouse) + '</b><br>' + E(o.warehouse_phone) + '</div>' +
      '<div><small>إلى (الصيدلية)</small><b>' + E(o.pharmacy) + '</b><br>' + E(o.pharmacy_phone) + (o.pharmacy_address ? '<br>' + E(o.pharmacy_address) : '') + '</div></div>' +
      '<div class="cd-tw"><table class="cd-t"><thead><tr><th>#</th><th>المنتج</th><th>سعر المستهلك</th><th>الخصم</th><th>سعر الصيدلي (الوحدة)</th><th>الكمية</th><th>الإجمالي</th></tr></thead><tbody>' +
      rowsHtml(items) + '</tbody></table></div>' +
      (t.showDisc ? '<div class="cd-sum"><span>الإجمالي بسعر المستهلك</span><span>' + M(t.before) + '</span></div>' +
        '<div class="cd-sum"><span>إجمالي الخصم</span><span>- ' + M(t.disc) + '</span></div>' : '') +
      '<div class="cd-sum' + (wh ? '' : ' big') + '" id="cd-ord"><span>' + (wh ? 'إجمالي الطلب (' + qty + ' قطعة)' : 'إجمالي الطلب') + '</span><span>' + M(t.after) + '</span></div>' +
      '<div class="cd-sum cd-off" id="cd-pv"><span>حساب سابق</span><span id="cd-pvv"></span></div>' +
      '<div class="cd-sum big cd-off" id="cd-gt"><span>الإجمالي المطلوب</span><span id="cd-gtv"></span></div>' +
      '<div class="cd-sum cd-off" id="cd-pd"><span>المدفوع</span><span id="cd-pdv"></span></div>' +
      '<div class="cd-sum big cd-off" id="cd-rm"><span>المتبقي</span><span id="cd-rmv"></span></div>' +
      driver +
      (wh ? '<div class="cd-sg"><div>توقيع المخزن</div><div>اسم وتوقيع المستلم</div><div>التاريخ</div></div>' : '') +
      '<div class="cd-ft">' + (wh
        ? 'الدفع يتم للمخزن مباشرة عند الاستلام. الرجاء مراجعة الأصناف والكميات قبل التوقيع. أي نقص أو تلف يتم الإبلاغ عنه فوراً.'
        : 'إيصال إلكتروني بتفاصيل الطلب من تطبيق ' + E(appName()) + '. الدفع بين الصيدلية والمخزن مباشرة. هذا الإيصال لا يُعد فاتورة ضريبية.') +
      '</div></div>';
  }

  function applyPrev(box, after) {
    var pv = parseFloat(box.querySelector('#cd-prev').value) || 0;
    var pd = parseFloat(box.querySelector('#cd-paid').value) || 0;
    function tog(id, on) { box.querySelector(id).classList.toggle('cd-off', !on); }
    tog('#cd-pv', pv > 0); tog('#cd-gt', pv > 0);
    tog('#cd-pd', pd > 0); tog('#cd-rm', pd > 0);
    if (pv > 0) {
      box.querySelector('#cd-pvv').textContent = M(pv);
      box.querySelector('#cd-gtv').textContent = M(after + pv);
    }
    if (pd > 0) {
      box.querySelector('#cd-pdv').textContent = M(pd);
      box.querySelector('#cd-rmv').textContent = M(after + pv - pd);
    }
  }

  function closeDoc() { var b = document.getElementById('rcpt'); if (b) b.remove(); }

  function printDoc(no) {
    var prev = document.title;
    document.title = 'CosmoFast-' + (isWh() ? 'delivery-' : 'order-') + no;
    var restore = function () { document.title = prev; window.removeEventListener('afterprint', restore); };
    window.addEventListener('afterprint', restore);
    setTimeout(function () { try { window.print(); } catch (e) { } setTimeout(restore, 4000); }, 100);
  }

  async function driverOf(o) {
    var n = o.driver_name || '', p = o.driver_phone || '';
    if (!n) {
      try {
        var r = await sb.rpc('order_tracking_info');
        var x = (r.data || []).find(function (t) { return String(t.order_id) === String(o.id); });
        if (x) { n = x.driver_name || ''; p = x.driver_phone || ''; }
      } catch (e) { }
    }
    return { n: n, p: p };
  }

  /* لو سعر المستهلك مش جوه بيانات الطلب، بنجيبه من جدول order_items */
  var DBG = '';
  async function withPublic(o) {
    var it = (o.items || []).map(function (i) { return Object.assign({}, i); });
    if (it.every(function (i) { return i.public_price != null; })) { DBG = 'موجود في الطلب'; return it; }
    try {
      var r = await sb.rpc('order_items_public', { p_order_id: o.id });
      var rows = r.data || [];
      DBG = 'صفوف=' + rows.length + (r.error ? ' خطأ=' + r.error.message : '');
      var used = {};
      it.forEach(function (i) {
        if (i.public_price != null) return;
        var k = -1;
        for (var idx = 0; idx < rows.length; idx++) {
          if (used[idx]) continue;
          var x = rows[idx];
          if (Number(x.unit_price) === Number(i.unit_price) && Number(x.qty) === Number(i.qty)) { k = idx; break; }
        }
        if (k > -1) { used[k] = 1; i.public_price = rows[k].public_price; }
      });
    } catch (e) { DBG = 'استثناء=' + (e && e.message); }
    return it;
  }

  async function open(o) {
    var drv = await driverOf(o);
    try { var its = await withPublic(o); o = Object.assign({}, o, { items: its }); } catch (e) { }
    closeDoc();
    var box = document.createElement('div');
    box.id = 'rcpt';
    box.innerHTML =
      '<div class="cd-bar"><button type="button" data-cdp="1">🖨️ طباعة / حفظ PDF</button><button type="button" class="g" data-cdx="1">إغلاق</button></div>' +
      '<div class="cd-tip"><span>لو فيه حساب قديم أو مبلغ مدفوع اكتبهم هنا يظهروا في المستند:</span>' +
      '<input id="cd-prev" type="number" inputmode="decimal" min="0" step="0.01" placeholder="حساب سابق (ج.م)">' +
      '<input id="cd-paid" type="number" inputmode="decimal" min="0" step="0.01" placeholder="المدفوع (ج.م)">' +
      '<span>للحفظ PDF دوس "طباعة" واختار <b>حفظ كـ PDF</b>.</span><span style="font-size:11px;color:#999">تشخيص: ' + DBG + '</span></div>' + docHtml(o, drv);
    document.body.appendChild(box);
    box.scrollTop = 0;
    var after = sums(o.items || [], o.total).after;
    box.addEventListener('input', function (e) { if (e.target.id === 'cd-prev' || e.target.id === 'cd-paid') applyPrev(box, after); });
    box.addEventListener('click', function (e) {
      if (e.target.closest('[data-cdp]')) printDoc(serial(o.order_no));
      else if (e.target.closest('[data-cdx]')) closeDoc();
    });
  }

  window.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var b = t.closest('.rcbtn'), p = t.closest('[data-act="oprint"]');
    if (!b && !p) return;
    var list = (typeof ORD !== 'undefined' && Array.isArray(ORD)) ? ORD : [];
    var o = b ? list.find(function (x) { return String(x.order_no) === b.getAttribute('data-rc'); })
              : list.find(function (x) { return String(x.id) === p.dataset.id; });
    if (!o) return;
    e.preventDefault(); e.stopImmediatePropagation();
    open(o);
  }, true);
})();
