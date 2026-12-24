/* cosmo-search.js v6 — البحث عن منتج + صفحة المنتج (زائر وعميل) + شريط بحث للزائر
   v3: صفحة منتج كاملة (صورة كبيرة + وصف + أرخص سعر + نسخ/مشاركة الرابط) + رابط مباشر ?product=رقم-المنتج + ألوان التطبيق.
   بيعتمد على شريط البحث الموجود (#sh-q) وعلى الدوال store_search و store_product_offers و store_product_info.
   لو حصل أي خطأ الشاشة بتكمل زي ما هي. لازم يتحمّل آخر ملف في index.html. */
(function () {
  'use strict';
  if (window.__cosmoSearch) return; window.__cosmoSearch = 1;

  var LASTQ = '', RESTORE = false, SEQ = 0, OSEQ = 0, TM = 0;
  var PRODS = {};
  var PENDING = null;
  var OS = { p: null, sort: 'price', pos: null };
  var PID = '', PIDDONE = false;
  try { PID = new URLSearchParams(location.search).get('product') || ''; } catch (e) { }

  var css =
    '#main.cfq-on .sh-tiles,#main.cfq-on .sh-h,#main.cfq-on #cfh-st,#main.cfq-on #sh-l{display:none!important}' +
    '#sh-q{color:#241947!important;-webkit-text-fill-color:#241947!important;caret-color:#3B2178!important;background:#fff!important;opacity:1!important;unicode-bidi:plaintext;text-align:start}' +
    '#sh-q::placeholder{color:#8b86a3!important;-webkit-text-fill-color:#8b86a3!important;opacity:1}' +
    '.cfq-h{font-size:16px;font-weight:800;margin:16px 2px 8px;color:#241947}' +
    '.cfq-row{display:flex;gap:12px;align-items:center;background:#fff;border:1px solid #e6dff5;border-radius:16px;padding:10px;margin-bottom:10px;cursor:pointer}' +
    '.cfq-img{width:56px;height:56px;flex:none;border-radius:12px;background:#EFE9FA;overflow:hidden;display:flex;align-items:center;justify-content:center;font-weight:800;color:#3B2178;font-size:22px}' +
    '.cfq-img img{width:100%;height:100%;object-fit:contain;background:#fff}' +
    '.cfq-b{flex:1;min-width:0;background:transparent!important;box-shadow:none!important;border-radius:0!important;padding:0!important}' +
    '.cfq-n{font-weight:800;font-size:15px;color:#241947!important;background:transparent!important;border-radius:0!important;padding:0!important}' +
    '.cfq-m{font-size:12.5px;color:#5d5675!important;margin-top:2px;background:transparent!important}#cfq-gs{margin:12px 0}#cfq-gs input{width:100%;box-sizing:border-box}#main.cfq-on .cfq-hide{display:none!important}' +
    '.cfq-pr{font-weight:800;color:#3B2178;text-align:end;white-space:nowrap}' +
    '.cfq-pr s{display:block;color:#7a7590;font-size:12px;font-weight:400}' +
    '.cfq-chips{display:flex;gap:8px;margin:12px 0 0}' +
    '.cfq-chip{flex:1;background:#EFE9FA!important;color:#3B2178!important;border-radius:12px;padding:10px 4px;font-size:13px;font-weight:700}' +
    '.cfq-chip.on{background:#3B2178!important;color:#fff!important}' +
    '.cfq-of.out{opacity:.55;cursor:default}' +
    '.cfq-tag{display:inline-block;border-radius:99px;padding:2px 9px;font-size:11.5px;font-weight:700}' +
    '.cfq-ok{background:#d8f3e8;color:#0a5a41}.cfq-no{background:#fde2de;color:#9b2a1d}.cfq-cl{background:#eee;color:#555;margin-inline-start:6px}' +
    '.cfq-top{display:flex;justify-content:space-between;align-items:center;gap:8px}' +
    '.cfq-sh{background:#FBBC0E!important;color:#3B2178!important;border-radius:12px;padding:9px 14px;font-weight:800;font-size:14px}' +
    '.cfq-big{aspect-ratio:1/1;max-height:340px;background:#f1eef8;border-radius:16px;display:flex;align-items:center;justify-content:center;overflow:hidden;margin:12px 0}' +
    '.cfq-big img{width:100%;height:100%;object-fit:contain;mix-blend-mode:multiply}' +
    '.cfq-br{color:#5B3AA6;font-weight:700;font-size:14px;margin-top:4px}' +
    '.cfq-pp{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin:10px 0 2px}' +
    '.cfq-pp b{font-size:26px;color:#241947}.cfq-pp s{color:#7a7590;font-size:14px}' +
    '.cfq-off{background:#c0152b;color:#fff;border-radius:6px;padding:2px 8px;font-size:12px;font-weight:700}' +
    '.cfq-desc{background:#fdf8e8;border:2px solid #FBBC0E;border-radius:16px;padding:12px 14px;margin:12px 0;line-height:1.8;white-space:pre-line;font-size:14px;color:#2a2640}' +
    '.cfq-desc b{color:#3B2178}' +
    '.cfq-go{display:inline-block;margin-top:6px;background:#3B2178;color:#fff;border-radius:99px;padding:5px 12px;font-size:12px;font-weight:700}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- أدوات ---------- */
  function imgUrl(p) {
    if (!p) return '';
    if (/^https?:/.test(p)) return p;
    try { return sb.storage.from('product-images').getPublicUrl(p).data.publicUrl; } catch (e) { return ''; }
  }
  function logoUrl(p) {
    if (!p) return '';
    if (/^https?:/.test(p)) return p;
    try { return sb.storage.from('logos').getPublicUrl(p).data.publicUrl; } catch (e) { return ''; }
  }
  function thumb(url, fallback) {
    if (!url) return esc(fallback);
    return '<img loading="lazy" src="' + esc(url) + '" alt="" onerror="this.outerHTML=\'' + esc(fallback) + '\'">';
  }
  function fmtKm(x) { x = Number(x); return x < 1 ? Math.round(x * 1000) + ' م' : x.toFixed(1) + ' كم'; }
  function linkFor(p) { return location.origin + '/?product=' + encodeURIComponent(p.id); }
  async function copyText(t) {
    try { await navigator.clipboard.writeText(t); return true; } catch (e) { }
    try {
      var a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(a); a.select(); var ok2 = document.execCommand('copy'); a.remove(); return !!ok2;
    } catch (e) { return false; }
  }

  function savedPos() {
    try {
      var x = JSON.parse(localStorage.getItem('kv_my_loc') || 'null');
      if (x && isFinite(x.lat) && isFinite(x.lng)) return { lat: +x.lat, lng: +x.lng };
    } catch (e) { }
    try {
      var c = JSON.parse(sessionStorage.getItem('kv_pos') || 'null');
      if (c && Date.now() - c.t < 600000 && isFinite(c.lat) && isFinite(c.lng)) return { lat: +c.lat, lng: +c.lng };
    } catch (e) { }
    try { if (typeof ME !== 'undefined' && ME && Number(ME.lat) && Number(ME.lng)) return { lat: Number(ME.lat), lng: Number(ME.lng) }; } catch (e) { }
    return null;
  }
  function askPos() {
    return new Promise(function (res) {
      if (!navigator.geolocation) return res(null);
      navigator.geolocation.getCurrentPosition(function (p) {
        var o = { lat: p.coords.latitude, lng: p.coords.longitude, t: Date.now() };
        try { sessionStorage.setItem('kv_pos', JSON.stringify(o)); } catch (e) { }
        res({ lat: o.lat, lng: o.lng });
      }, function () { res(null); }, { timeout: 10000, maximumAge: 300000 });
    });
  }

  /* ---------- البحث ---------- */
  function panel() {
    var main = document.getElementById('main'); if (!main) return null;
    var p = document.getElementById('cfq-res');
    if (!p) {
      var a = main.querySelector('.sh-loc') || main.querySelector('.sh-hero') || document.getElementById('cfq-gs');
      if (!a) return null;
      p = document.createElement('div'); p.id = 'cfq-res';
      a.parentNode.insertBefore(p, a.nextSibling);
    }
    return p;
  }
  function clearPanel() {
    var p = document.getElementById('cfq-res'); if (p) p.remove();
    var m = document.getElementById('main'); if (m) m.classList.remove('cfq-on');
  }
  function drawResults(d) {
    var p = panel(); if (!p) return;
    var phs = (d && d.pharmacies) || [], prs = (d && d.products) || [];
    PRODS = {};
    var h = '<div class="cfq-h">🏪 صيدليات (' + phs.length + ')</div>';
    h += phs.length ? phs.map(function (x) {
      return '<div class="cfq-row" data-act="cshop" data-id="' + esc(x.id) + '"><div class="cfq-img">' + esc(String(x.business_name || '؟').trim().charAt(0)) + '</div>' +
        '<div class="cfq-b"><div class="cfq-n">' + esc(x.business_name) + '</div><div class="cfq-m">اضغط لدخول المتجر</div></div></div>';
    }).join('') : '<p class="muted">مفيش صيدليات بالاسم ده.</p>';
    h += '<div class="cfq-h">🧴 منتجات (' + prs.length + ')</div>';
    h += prs.length ? prs.map(function (x) {
      PRODS[x.id] = x;
      var n = Number(x.pharmacies_count) || 0;
      return '<div class="cfq-row" data-cfq="prod" data-id="' + esc(x.id) + '"><div class="cfq-img">' + thumb(imgUrl(x.image_path), '🧴') + '</div>' +
        '<div class="cfq-b"><div class="cfq-n">' + esc(x.name) + '</div><div class="cfq-m">' + esc(x.brand || '') + '</div>' +
        '<div class="cfq-m">متوفر في ' + n + ' ' + (n === 1 ? 'صيدلية' : 'صيدليات') + '</div></div>' +
        '<div class="cfq-pr"><span class="muted">يبدأ من</span><br>' + money(x.min_price) + '</div></div>';
    }).join('') : '<p class="muted">مفيش منتجات بالاسم ده.</p>';
    p.innerHTML = h;
  }
  async function doSearch(q) {
    var seq = ++SEQ;
    var r = await sb.rpc('store_search', { p_q: q });
    if (seq !== SEQ) return;
    if (r.error) { var p = panel(); if (p) p.innerHTML = '<p class="muted">تعذر البحث دلوقتي، جرّب تاني.</p>'; return; }
    drawResults(r.data);
  }
  document.addEventListener('input', function (e) {
    if (!e.target || e.target.id !== 'sh-q') return;
    try {
      var q = String(e.target.value || '').trim();
      LASTQ = q; clearTimeout(TM); ++SEQ;
      if (q.length < 2) { clearPanel(); return; }
      var m = document.getElementById('main'); if (m) m.classList.add('cfq-on');
      var p = panel(); if (p) p.innerHTML = '<p class="muted">جاري البحث...</p>';
      TM = setTimeout(function () { doSearch(q).catch(function () { var pp = panel(); if (pp) pp.innerHTML = '<p class="muted">تعذر البحث دلوقتي، جرّب تاني.</p>'; }); }, 300);
    } catch (er) { }
  });

  /* ---------- صفحة المنتج وصيدلياته ---------- */
  var SORTS = [['nearest', '📍 الأقرب'], ['price', '💰 الأرخص'], ['rating', '⭐ الأعلى تقييمًا']];
  function drawChips() {
    var c = document.getElementById('cfq-chips'); if (!c) return;
    c.innerHTML = SORTS.map(function (s) {
      return '<button type="button" class="cfq-chip' + (OS.sort === s[0] ? ' on' : '') + '" data-cfq="sort" data-s="' + s[0] + '">' + s[1] + '</button>';
    }).join('');
  }
  function offerRow(o) {
    var inS = !!o.in_stock, rt = Number(o.rating), rc = Number(o.rating_count) || 0;
    var rating = rt > 0 ? '★ ' + rt.toFixed(1) + ' (' + rc + ')' : 'جديد';
    var dist = '';
    if (OS.pos) dist = o.distance_km != null ? '📍 ' + fmtKm(o.distance_km) + ' منك' : '📍 موقعها غير محدد';
    var old = Number(o.old_price), pr = Number(o.price);
    return '<div class="cfq-row cfq-of' + (inS ? '' : ' out') + '"' + (inS ? ' data-act="cshop" data-id="' + esc(o.pharmacy_id) + '"' : '') + '>' +
      '<div class="cfq-img">' + thumb(logoUrl(o.logo_url), String(o.business_name || '؟').trim().charAt(0)) + '</div>' +
      '<div class="cfq-b"><div class="cfq-n">' + esc(o.business_name) + (o.is_open === false ? '<span class="cfq-tag cfq-cl">مغلقة</span>' : '') + '</div>' +
      '<div class="cfq-m">' + rating + (dist ? ' · ' + dist : '') + '</div>' +
      '<div class="cfq-m"><span class="cfq-tag ' + (inS ? 'cfq-ok' : 'cfq-no') + '">' + (inS ? 'متوفر' : 'غير متوفر') + '</span></div></div>' +
      '<div class="cfq-pr">' + money(pr) + (old > pr ? '<s>' + money(old) + '</s>' : '') + (inS ? '<span class="cfq-go">اطلبه الآن ←</span>' : '') + '</div></div>';
  }
  function paintPrice(list) {
    var box = document.getElementById('cfq-hp'); if (!box) return;
    var best = null;
    (list || []).forEach(function (o) { if (o.in_stock && (best === null || Number(o.price) < Number(best.price))) best = o; });
    if (!best) { box.innerHTML = '<div class="cfq-m">غير متوفر حاليًا في أي صيدلية</div>'; return; }
    var old = Number(best.old_price), pr = Number(best.price), off = old > pr ? Math.round((1 - pr / old) * 100) : 0;
    var n = list.filter(function (o) { return o.in_stock; }).length;
    box.innerHTML = '<div class="cfq-m">يبدأ من</div><div class="cfq-pp"><b>' + money(pr) + '</b>' +
      (off ? '<s>' + money(old) + '</s><span class="cfq-off">' + off + '% خصم</span>' : '') + '</div>' +
      '<div class="cfq-m"><span class="cfq-tag cfq-ok">متوفر في ' + n + ' ' + (n === 1 ? 'صيدلية' : 'صيدليات') + '</span></div>';
  }
  async function loadOffers() {
    var seq = ++OSEQ, box = document.getElementById('cfq-ol');
    if (box) box.innerHTML = '<p class="muted">جاري التحميل...</p>';
    var r = await sb.rpc('store_product_offers', {
      p_catalog: OS.p.id, p_lat: OS.pos ? OS.pos.lat : 0, p_lng: OS.pos ? OS.pos.lng : 0, p_sort: OS.sort
    });
    if (seq !== OSEQ) return;
    box = document.getElementById('cfq-ol'); if (!box) return;
    if (r.error) { box.innerHTML = '<p class="muted">تعذر تحميل الصيدليات، جرّب تاني.</p>'; return; }
    paintPrice(r.data || []);
    var l = (r.data || []).map(function (x, i) { return { x: x, i: i }; });
    l.sort(function (a, b) {
      var sa = a.x.in_stock ? 0 : 1, sb2 = b.x.in_stock ? 0 : 1;
      if (sa !== sb2) return sa - sb2;
      if (OS.sort === 'nearest') {
        var da = a.x.distance_km == null ? 1e9 : Number(a.x.distance_km), db = b.x.distance_km == null ? 1e9 : Number(b.x.distance_km);
        if (da !== db) return da - db;
      }
      return a.i - b.i;
    });
    box.innerHTML = l.length
      ? l.map(function (o) { return offerRow(o.x); }).join('') + '<p class="muted">اضغط «اطلبه الآن» وهيفتحلك المنتج جوه متجر الصيدلية تضيفه للسلة.</p>'
      : '<p class="muted">مفيش صيدليات فيها المنتج ده دلوقتي.</p>';
  }
  async function loadInfo(p) {
    try {
      if (p._info === undefined) {
        var r = await sb.rpc('store_product_info', { p_id: String(p.id) });
        p._info = (r && !r.error && r.data) ? r.data : null;
      }
      var i = p._info;
      if (!i || !OS.p || OS.p.id !== p.id) return;
      var d = document.getElementById('cfq-hd');
      if (d && i.description) d.innerHTML = '<div class="cfq-desc"><b>عن المنتج</b><br>' + esc(i.description) + '</div>';
      var c = document.getElementById('cfq-hc');
      if (c && i.category) c.textContent = i.category;
    } catch (e) { }
  }
  async function openOffers(p) {
    var main = document.getElementById('main'); if (!main) return;
    OS.p = p; OS.pos = savedPos(); OS.sort = OS.pos ? 'nearest' : 'price';
    main.classList.remove('cfq-on');
    var u = imgUrl(p.image_path);
    main.innerHTML = '<div class="card"><div class="cfq-top"><button type="button" class="ghost" data-cfq="back">→ رجوع</button>' +
      '<button type="button" class="cfq-sh" data-cfq="share">↗ شارك</button></div>' +
      '<div class="cfq-big">' + (u ? '<img src="' + esc(u) + '" alt="" onerror="this.outerHTML=\'<div style=font-size:60px>🧴</div>\'">' : '<div style="font-size:60px">🧴</div>') + '</div>' +
      (p.brand ? '<div class="cfq-br">الماركة: ' + esc(p.brand) + '</div>' : '') +
      '<h2 style="margin:4px 0">' + esc(p.name) + '</h2><div class="muted" id="cfq-hc">' + esc(p.category || '') + '</div>' +
      '<div id="cfq-hp"></div><div id="cfq-hd"></div>' +
      '<button type="button" class="ghost" data-cfq="copy" style="width:100%">🔗 نسخ رابط المنتج</button></div>' +
      '<div class="cfq-h">اطلبه من</div>' +
      '<div class="cfq-chips" id="cfq-chips" style="margin-top:0"></div><div id="cfq-ol" style="margin-top:10px"></div>';
    drawChips(); window.scrollTo(0, 0);
    loadInfo(p);
    await loadOffers();
  }
  async function openById(id) {
    var r = await sb.rpc('store_product_info', { p_id: String(id) });
    var d = r && !r.error && r.data;
    if (!d) { toast('المنتج ده مش متاح دلوقتي'); return; }
    await openOffers({ id: d.id, name: d.name, brand: d.brand, category: d.category, image_path: d.image_path, _info: d });
  }
  async function setSort(s) {
    if (!OS.p) return;
    if (s === 'nearest' && !OS.pos) {
      toast('جاري تحديد موقعك...');
      OS.pos = await askPos();
      if (!OS.pos) { toast('مش قادر أحدد موقعك. فعّل الموقع للمتصفح وجرّب تاني'); return; }
    }
    OS.sort = s; drawChips(); await loadOffers();
  }
  async function back() {
    RESTORE = !!LASTQ;
    if (typeof A !== 'undefined' && A && A.cback) await A.cback(); else await show('shops');
  }
  async function shareLink() {
    if (!OS.p) return;
    var url = linkFor(OS.p);
    if (navigator.share) {
      try { await navigator.share({ title: OS.p.name, text: OS.p.name + ' على CosmoFast', url: url }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    toast((await copyText(url)) ? 'تم نسخ الرابط' : 'مقدرتش أنسخ الرابط');
  }
  async function copyLink() {
    if (!OS.p) return;
    toast((await copyText(linkFor(OS.p))) ? 'تم نسخ الرابط' : 'مقدرتش أنسخ الرابط');
  }
  document.addEventListener('click', function (e) {
    try {
      var sh = e.target && e.target.closest ? e.target.closest('[data-act="cshop"]') : null;
      if (sh) PENDING = (sh.classList.contains('cfq-of') && OS.p) ? { name: String(OS.p.name || ''), t: Date.now() } : null;
      if (sh && sh.classList.contains('cfq-of') && OS.p) window.__cfWantOpen = { k: String(OS.p.brand || '').trim() + '|' + String(OS.p.name || '').trim(), t: Date.now() };
    } catch (er) { }
  }, true);
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-cfq]') : null; if (!t) return;
    var k = t.getAttribute('data-cfq');
    if (k === 'prod') { var p = PRODS[t.getAttribute('data-id')]; if (p) run(function () { return openOffers(p); }); }
    else if (k === 'sort') run(function () { return setSort(t.getAttribute('data-s')); });
    else if (k === 'back') run(back);
    else if (k === 'share') run(shareLink);
    else if (k === 'copy') run(copyLink);
  });

  /* ---------- تجهيز شريط البحث + استرجاع البحث بعد الرجوع + الرابط المباشر ---------- */
  function injectGuest() {
    var cl = document.getElementById('cl'), main = document.getElementById('main');
    if (!cl || !main || document.getElementById('sh-q') || document.getElementById('cfq-gs')) return;
    var card = (cl.closest && cl.closest('.card')) || cl.parentNode;
    if (!card || !card.parentNode) return;
    var w = document.createElement('div'); w.id = 'cfq-gs'; w.className = 'card';
    w.innerHTML = '<input id="sh-q" type="search" placeholder="ابحث عن منتج أو صيدلية" autocomplete="off">';
    card.parentNode.insertBefore(w, card); card.classList.add('cfq-hide');
  }
  var raf = 0;
  function pass() {
    raf = 0;
    if (PENDING) {
      if (Date.now() - PENDING.t > 20000) PENDING = null;
      else {
        var f = document.getElementById('sf-q');
        if (f) {
          var nm = PENDING.name; PENDING = null;
          f.value = nm;
          f.dispatchEvent(new Event('input', { bubbles: true }));
          var body = document.getElementById('sf-body');
          if (body && body.textContent.indexOf('لا توجد منتجات مطابقة') > -1) {
            f.value = '';
            f.dispatchEvent(new Event('input', { bubbles: true }));
          } else if (body) { try { body.scrollIntoView({ block: 'start' }); } catch (e) { } }
        }
      }
    }
    try { injectGuest(); } catch (e) { }
    var i = document.getElementById('sh-q');
    if (PID && !PIDDONE && i && document.getElementById('main')) {
      PIDDONE = true;
      run(function () { return openById(PID); });
    }
    if (!i || i.getAttribute('data-cfq')) return;
    i.setAttribute('data-cfq', '1');
    i.placeholder = 'ابحث عن صيدلية أو منتج';
    if (RESTORE && LASTQ) {
      RESTORE = false;
      i.value = LASTQ;
      i.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }
  try {
    new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(function () { try { pass(); } catch (e) { } }); })
      .observe(document.body, { childList: true, subtree: true });
  } catch (e) { }
  pass();
})();
