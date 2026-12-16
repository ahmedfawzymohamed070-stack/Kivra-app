/* cosmo-newproduct.js — الصيدلية تضيف منتج جديد لمتجرها (مش موجود في الكتالوج) */
(function () {
  if (window.__cfNewP) return; window.__cfNewP = 1;
  var CATS = null;

  function V(id) { return document.getElementById(id).value.trim(); }

  async function loadCats() {
    if (CATS) return;
    CATS = [];
    try {
      var l = ok(await sb.rpc('search_catalog', { p_q: '' })) || [];
      l.forEach(function (x) { if (x.category && CATS.indexOf(x.category) < 0) CATS.push(x.category); });
    } catch (e) { }
    var d = document.getElementById('np-cats');
    if (d) d.innerHTML = CATS.map(function (c) { return '<option value="' + esc(c) + '">'; }).join('');
  }

  async function save(btn) {
    var name = V('np-n'), price = parseFloat(V('np-p')), stock = parseInt(V('np-s'), 10);
    var old = V('np-o') === '' ? null : parseFloat(V('np-o')), end = V('np-d');
    var file = document.getElementById('np-i').files[0];
    if (name.length < 2) return toast('اكتب اسم المنتج');
    if (!(price >= 0)) return toast('السعر غير صحيح');
    if (!(stock >= 0)) return toast('الكمية غير صحيحة');
    if (old !== null && !(old > price)) return toast('السعر قبل الخصم لازم يكون أكبر من سعر البيع');
    if (file && file.size > 2 * 1024 * 1024) return toast('الصورة أكبر من 2 ميجا');
    btn.disabled = true; btn.textContent = 'جاري الإضافة...';
    try {
      var path = null, noImg = false;
      if (file) {
        var ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
        var p = ME.id + '/own-' + Date.now() + '.' + ext;
        var up = await sb.storage.from('product-images').upload(p, file);
        if (up.error) noImg = true; else path = p;
      }
      ok(await sb.rpc('store_add_own_product', {
        p_name: name, p_brand: V('np-b'), p_category: V('np-c'), p_barcode: V('np-bc'), p_image: path,
        p_price: price, p_stock: stock, p_old_price: old,
        p_sale_ends: old !== null && end ? new Date(end + 'T23:59:59').toISOString() : null
      }));
      toast(noImg ? 'المنتج اتضاف بس الصورة مارفعتش' : 'تمت إضافة المنتج لمتجرك');
      var tab = document.querySelector('#so-root [data-pp="tab"]'); if (tab) tab.click();
    } catch (e) {
      btn.disabled = false; btn.textContent = 'إضافة المنتج';
      toast(e.message || 'حصل خطأ، حاول تاني');
    }
  }

  function inject() {
    var host = document.getElementById('pp-host');
    if (!host || document.getElementById('np-card')) return;
    var d = document.createElement('div');
    d.id = 'np-card'; d.className = 'card';
    d.innerHTML = '<details><summary><b>➕ منتج جديد مش في الكتالوج</b></summary>' +
      '<label>اسم المنتج<input id="np-n" maxlength="120"></label>' +
      '<label>الماركة<input id="np-b" maxlength="60"></label>' +
      '<label>القسم<input id="np-c" list="np-cats" maxlength="40"></label><datalist id="np-cats"></datalist>' +
      '<label>الباركود (اختياري)<input id="np-bc" inputmode="numeric" maxlength="30"></label>' +
      '<label>صورة المنتج (اختياري)<input id="np-i" type="file" accept="image/*"></label>' +
      '<label>سعر البيع (ج.م)<input id="np-p" type="number" min="0" step="0.01"></label>' +
      '<label>الكمية المتاحة<input id="np-s" type="number" min="0" step="1"></label>' +
      '<label>السعر قبل الخصم (اختياري)<input id="np-o" type="number" min="0" step="0.01"></label>' +
      '<label>انتهاء الخصم (اختياري)<input id="np-d" type="date"></label>' +
      '<button type="button" id="np-go">إضافة المنتج</button></details>';
    host.insertBefore(d, host.children[1] || null);
    d.querySelector('#np-go').onclick = function () { save(this); };
    d.querySelector('summary').onclick = loadCats;
    CATS = null;
  }

  new MutationObserver(inject).observe(document.body, { childList: true, subtree: true });
  inject();
})();
