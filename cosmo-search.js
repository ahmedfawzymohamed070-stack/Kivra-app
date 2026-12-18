/* cosmo-search.js v2 — البحث عن منتج في الشاشة الرئيسية (زائر وعميل)
   إضافة فقط: بيعتمد على شريط البحث الموجود (#sh-q) وعلى الدالتين store_search و store_product_offers.
   لو حصل أي خطأ الشاشة بتكمل زي ما هي. لازم يتحمّل آخر ملف في index.html. */
(function () {
  'use strict';
  if (window.__cosmoSearch) return; window.__cosmoSearch = 1;

  var LASTQ = '', RESTORE = false, SEQ = 0, OSEQ = 0, TM = 0;
  var PRODS = {};
  var PENDING = null;
  var OS = { p: null, sort: 'price', pos: null };

  var css =
    '#main.cs-on .sh-tiles,#main.cs-on .sh-h,#main.cs-on #cfh-st,#main.cs-on #sh-l{display:none!important}' +
    '.cs-h{font-size:16px;font-weight:800;margin:16px 2px 8px;color:#14302b}' +
    '.cs-row{display:flex;gap:12px;align-items:center;background:#fff;border:1px solid #dfe8e7;border-radius:16px;padding:10px;margin-bottom:10px;cursor:pointer}' +
    '.cs-img{width:56px;height:56px;flex:none;border-radius:12px;background:#E6F2EF;overflow:hidden;display:flex;align-items:center;justify-content:center;font-weight:800;color:#0F6B5B;font-size:22px}' +
    '.cs-img img{width:100%;height:100%;object-fit:contain;background:#fff}' +
    '.cs-b{flex:1;min-width:0}' +
    '.cs-n{font-weight:800;font-size:15px;color:#14302b}' +
    '.cs-m{font-size:12.5px;color:#566663;margin-top:2px}' +
    '.cs-pr{font-weight:800;color:#0F6B5B;text-align:end;white-space:nowrap}' +
    '.cs-pr s{display:block;color:#7a8785;font-size:12px;font-weight:400}' +
    '.cs-chips{display:flex;gap:8px;margin:12px 0 0}' +
    '.cs-chip{flex:1;background:#E6F2EF!important;color:#0A4A40!important;border-radius:12px;padding:10px 4px;font-size:13px;font-weight:700}' +
    '.cs-chip.on{background:#0F6B5B!important;color:#fff!important}' +
    '.cs-of.out{opacity:.55;cursor:default}' +
    '.cs-tag{display:inline-block;border-radius:99px;padding:2px 9px;font-size:11.5px;font-weight:700}' +
    '.cs-ok{background:#d8f3e8;color:#0a5a41}.cs-no{background:#fde2de;color:#9b2a1d}.cs-cl{background:#eee;color:#555;margin-inline-start:6px}';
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
    var p = document.getElementById('cs-res');
    if (!p) {
      var a = main.querySelector('.sh-loc') || main.querySelector('.sh-hero');
      if (!a) return null;
      p = document.createElement('div'); p.id = 'cs-res';
      a.parentNode.insertBefore(p, a.nextSibling);
    }
    return p;
  }
  function clearPanel() {
    var p = document.getElementById('cs-res'); if (p) p.remove();
    var m = document.getElementById('main'); if (m) m.classList.remove('cs-on');
  }
  function drawResults(d) {
    var p = panel(); if (!p) return;
    var phs = (d && d.pharmacies) || [], prs = (d && d.products) || [];
    PRODS = {};
    var h = '<div class="cs-h">🏪 صيدليات (' + phs.length + ')</div>';
    h += phs.length ? phs.map(function (x) {
      return '<div class="cs-row" data-act="cshop" data-id="' + esc(x.id) + '"><div class="cs-img">' + esc(String(x.business_name || '؟').trim().charAt(0)) + '</div>' +
        '<div class="cs-b"><div class="cs-n">' + esc(x.business_name) + '</div><div class="cs-m">اضغط لدخول المتجر</div></div></div>';
    }).join('') : '<p class="muted">مفيش صيدليات بالاسم ده.</p>';
    h += '<div class="cs-h">🧴 منتجات (' + prs.length + ')</div>';
    h += prs.length ? prs.map(function (x) {
      PRODS[x.id] = x;
      var n = Number(x.pharmacies_count) || 0;
      return '<div class="cs-row" data-cs="prod" data-id="' + esc(x.id) + '"><div class="cs-img">' + thumb(imgUrl(x.image_path), '🧴') + '</div>' +
        '<div class="cs-b"><div class="cs-n">' + esc(x.name) + '</div><div class="cs-m">' + esc(x.brand || '') + '</div>' +
        '<div class="cs-m">متوفر في ' + n + ' ' + (n === 1 ? 'صيدلية' : 'صيدليات') + '</div></div>' +
        '<div class="cs-pr"><span class="muted">يبدأ من</span><br>' + money(x.min_price) + '</div></div>';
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
      var m = document.getElementById('main'); if (m) m.classList.add('cs-on');
      var p = panel(); if (p) p.innerHTML = '<p class="muted">جاري البحث...</p>';
      TM = setTimeout(function () { doSearch(q).catch(function () { var pp = panel(); if (pp) pp.innerHTML = '<p class="muted">تعذر البحث دلوقتي، جرّب تاني.</p>'; }); }, 300);
    } catch (er) { }
  });

  /* ---------- شاشة صيدليات المنتج ---------- */
  var SORTS = [['nearest', '📍 الأقرب'], ['price', '💰 الأرخص'], ['rating', '⭐ الأعلى تقييمًا']];
  function drawChips() {
    var c = document.getElementById('cs-chips'); if (!c) return;
    c.innerHTML = SORTS.map(function (s) {
      return '<button type="button" class="cs-chip' + (OS.sort === s[0] ? ' on' : '') + '" data-cs="sort" data-s="' + s[0] + '">' + s[1] + '</button>';
    }).join('');
  }
  function offerRow(o) {
    var inS = !!o.in_stock, rt = Number(o.rating), rc = Number(o.rating_count) || 0;
    var rating = rt > 0 ? '★ ' + rt.toFixed(1) + ' (' + rc + ')' : 'جديد';
    var dist = '';
    if (OS.pos) dist = o.distance_km != null ? '📍 ' + fmtKm(o.distance_km) + ' منك' : '📍 موقعها غير محدد';
    var old = Number(o.old_price), pr = Number(o.price);
    return '<div class="cs-row cs-of' + (inS ? '' : ' out') + '"' + (inS ? ' data-act="cshop" data-id="' + esc(o.pharmacy_id) + '"' : '') + '>' +
      '<div class="cs-img">' + thumb(logoUrl(o.logo_url), String(o.business_name || '؟').trim().charAt(0)) + '</div>' +
      '<div class="cs-b"><div class="cs-n">' + esc(o.business_name) + (o.is_open === false ? '<span class="cs-tag cs-cl">مغلقة</span>' : '') + '</div>' +
      '<div class="cs-m">' + rating + (dist ? ' · ' + dist : '') + '</div>' +
      '<div class="cs-m"><span class="cs-tag ' + (inS ? 'cs-ok' : 'cs-no') + '">' + (inS ? 'متوفر' : 'غير متوفر') + '</span></div></div>' +
      '<div class="cs-pr">' + money(pr) + (old > pr ? '<s>' + money(old) + '</s>' : '') + '</div></div>';
  }
  async function loadOffers() {
    var seq = ++OSEQ, box = document.getElementById('cs-ol');
    if (box) box.innerHTML = '<p class="muted">جاري التحميل...</p>';
    var r = await sb.rpc('store_product_offers', {
      p_catalog: OS.p.id, p_lat: OS.pos ? OS.pos.lat : 0, p_lng: OS.pos ? OS.pos.lng : 0, p_sort: OS.sort
    });
    if (seq !== OSEQ) return;
    box = document.getElementById('cs-ol'); if (!box) return;
    if (r.error) { box.innerHTML = '<p class="muted">تعذر تحميل الصيدليات، جرّب تاني.</p>'; return; }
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
      ? l.map(function (o) { return offerRow(o.x); }).join('') + '<p class="muted">اضغط على الصيدلية لدخول متجرها وإكمال الطلب.</p>'
      : '<p class="muted">مفيش صيدليات فيها المنتج ده دلوقتي.</p>';
  }
  async function openOffers(p) {
    var main = document.getElementById('main'); if (!main) return;
    OS.p = p; OS.pos = savedPos(); OS.sort = OS.pos ? 'nearest' : 'price';
    main.classList.remove('cs-on');
    main.innerHTML = '<div class="card"><button type="button" class="ghost" data-cs="back">→ رجوع للبحث</button>' +
      '<div style="display:flex;gap:12px;align-items:center;margin-top:10px"><div class="cs-img">' + thumb(imgUrl(p.image_path), '🧴') + '</div>' +
      '<div><h2 style="margin:0">' + esc(p.name) + '</h2><div class="muted">' + esc(p.brand || '') + '</div></div></div>' +
      '<div class="cs-chips" id="cs-chips"></div></div><div id="cs-ol"></div>';
    drawChips(); window.scrollTo(0, 0);
    await loadOffers();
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
  document.addEventListener('click', function (e) {
    try {
      var sh = e.target && e.target.closest ? e.target.closest('[data-act="cshop"]') : null;
      if (sh) PENDING = (sh.classList.contains('cs-of') && OS.p) ? { name: String(OS.p.name || ''), t: Date.now() } : null;
    } catch (er) { }
  }, true);
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-cs]') : null; if (!t) return;
    var k = t.getAttribute('data-cs');
    if (k === 'prod') { var p = PRODS[t.getAttribute('data-id')]; if (p) run(function () { return openOffers(p); }); }
    else if (k === 'sort') run(function () { return setSort(t.getAttribute('data-s')); });
    else if (k === 'back') run(back);
  });

  /* ---------- تجهيز شريط البحث + استرجاع البحث بعد الرجوع ---------- */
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
    var i = document.getElementById('sh-q');
    if (!i || i.getAttribute('data-cs')) return;
    i.setAttribute('data-cs', '1');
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
