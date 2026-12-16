/* cosmo-open.js — الضغط على أي إشعار يفتح القسم الخاص بيه */
(function () {
  if (window.__cfOpen) return; window.__cfOpen = 1;
  var st = document.createElement('style');
  st.textContent = '#ntfp .card{cursor:pointer}.cf-hit{outline:3px solid #FBBC0E!important;outline-offset:2px}';
  document.head.appendChild(st);

  function me() { try { return ME; } catch (e) { return null; } }
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  function kind(t) {
    if (t.indexOf('📢') > -1) return 'ann';
    if (t.indexOf('تقييم') > -1 || t.indexOf('قيّمتك') > -1) return 'rate';
    if (me().role === 'admin' && t.indexOf('حساب') > -1) return 'acct';
    return 'ord';
  }

  async function go(text, no) {
    var k = kind(text);
    if (k === 'ann') {
      var bell = document.getElementById('bell');
      if (bell && bell.onclick) bell.onclick();
      return;
    }
    if (k === 'rate') {
      var btn = Array.prototype.find.call(document.querySelectorAll('button,a'), function (b) {
        return !b.closest('#ntfp') && b.textContent.indexOf('التقييمات') > -1;
      });
      if (btn) btn.click();
      return;
    }
    await show(k);
    if (k !== 'ord') return;
    if (!no) { var m = /#\s*(\d+)/.exec(text); no = m && m[1]; }
    if (!no) return;
    await wait(500);
    var all = document.querySelector('#main [data-cfw=""]'); if (all) all.click();
    var re = new RegExp('طلب\\s*#\\s*' + no + '(?!\\d)');
    var b = Array.prototype.find.call(document.querySelectorAll('#main b'), function (x) { return re.test(x.textContent); });
    var card = b && (b.closest('.oc') || b.closest('.item'));
    if (!card) return;
    card.scrollIntoView({ block: 'center', behavior: 'smooth' });
    card.classList.add('cf-hit');
    setTimeout(function () { card.classList.remove('cf-hit'); }, 3000);
  }

  /* إشعارات الجرس */
  window.addEventListener('click', function (e) {
    var c = e.target.closest && e.target.closest('#ntfp .card');
    if (!c || !c.querySelector('.nh') || !me()) return;
    var no = c.querySelector('.nno'), text = c.textContent;
    no = no ? no.textContent.replace(/\D/g, '') : '';
    var x = document.querySelector('#ntfp [data-n="close"]'); if (x) x.click();
    run(function () { return go(text, no); });
  }, true);

  /* إشعارات الموبايل (من sw.js) */
  var busy = false;
  async function pending() {
    if (busy || !window.caches) return;
    busy = true;
    try {
      for (var i = 0; i < 20 && !(me() && document.getElementById('main')); i++) await wait(500);
      if (!me()) return;
      var box = await caches.open('cf-open'), r = await box.match('/cf-open');
      if (!r) return;
      await box.delete('/cf-open');
      var d = await r.json();
      if (Date.now() - d.at < 120000) await go(d.text, '');
    } catch (e) { } finally { busy = false; }
  }
  if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', function (e) {
    if (e.data && e.data.t === 'cf-open') setTimeout(pending, 300);
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(pending, 300); });
  pending();
})();
