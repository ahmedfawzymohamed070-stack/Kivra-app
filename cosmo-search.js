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

  /* ---------- أدوات ----
