/* cosmo-yp.js: هوية CosmoFast الجديدة (أصفر ذهبي + بنفسجي غامق). CSS بس، بيتحمّل آخر ملف في index.html.
   للرجوع للأخضر: امسح سطر السكريبت بتاعه من index.html. */
(function () {
  'use strict';
  if (window.__cfYP) return; window.__cfYP = 1;
  var Y = '#FBBC0E', Y2 = '#F7A91B', PU = '#3B1F7A', PU2 = '#5B3AA6', SOFT = '#F3EEFC', BD = '#E6DFF2', SH = '0 2px 10px rgba(59,31,122,.08)';
  var H = 'html body ';
  var css = [
    ':root{--p:' + PU + '!important;--p2:' + PU2 + '!important;--bg:#FAF8F3!important;--bd:' + BD + '!important;--tx:#241947!important;--mu:#6D6490!important;--soft:' + SOFT + '!important}',
    H + '#app header{background:linear-gradient(135deg,' + Y + ',' + Y2 + ')!important;color:' + PU + '!important;box-shadow:0 2px 10px rgba(247,169,27,.35)!important}',
    H + '#app header b,' + H + '#app header .cf-lg,' + H + '#app header span{color:' + PU + '!important;text-shadow:none!important}',
    H + '#app header button{background:rgba(59,31,122,.14)!important;color:' + PU + '!important}',
    H + '.cf-ic rect{fill:' + Y + '!important}',
    H + '.logo.cf-big{color:' + PU + '!important}',
    H + 'a{color:' + PU + '!important}',
    H + '.card{box-shadow:' + SH + '!important}',
    H + 'input,' + H + 'select{border-color:#DAD2EA!important}',
    H + 'label{color:#4B4272!important}',
    H + '.item,' + H + '.wh{border-top-color:#EEE9F6!important}',
    H + '#toast,' + H + '#pushmsg{background:#241947!important}',
    H + 'nav .cnt{background:' + Y + '!important;color:' + PU + '!important}',
    H + '.narrow.card{background:linear-gradient(#fff,#fff) padding-box,linear-gradient(135deg,#D9CDF2,#fff 45%,#FCE29A) border-box!important}',
    /* رئيسية العميل + طلباتي + متجري */
    H + '.sh-hero{background:linear-gradient(135deg,' + PU + ',' + PU2 + ')!important}',
    H + '.sh-loc,' + H + '.sh-card,' + H + '.so-o{border-color:' + BD + '!important;box-shadow:' + SH + '!important}',
    H + '.sh-loc b,' + H + '.sh-tg,' + H + '.sh-ds,' + H + '.sh-cv .in{color:' + PU + '!important}',
    H + '.sh-h{color:#241947!important}',
    H + '.sh-tile u{background:' + SOFT + '!important}',
    H + '.sh-tile.on u{border-color:' + PU + '!important;background:#E4DAF7!important}',
    H + '.sh-cv{background:linear-gradient(135deg,' + SOFT + ',#FFF8E1)!important}',
    H + '.sh-note,' + H + '.so-bx{background:#F6F2FC!important}',
    H + '.so-b{background:' + SOFT + '!important;color:' + PU + '!important}',
    H + '.so-b.st-pending{background:#FFF3CC!important;color:#8A5A00!important}',
    H + '.so-ch button{background:' + SOFT + '!important;color:' + PU + '!important}',
    H + '.so-ch button.on{background:' + PU + '!important;color:#fff!important}',
    H + '.so-s.d i{background:' + PU + '!important}'
  ].join('');
  var st = document.createElement('style');
  st.id = 'cosmo-yp';
  st.textContent = css;
  document.head.appendChild(st);

  /* شريط الحالة (theme-color) أصفر */
  function meta() {
    var t = document.querySelectorAll('meta[name="theme-color"]');
    if (!t.length) { var m = document.createElement('meta'); m.name = 'theme-color'; document.head.appendChild(m); t = [m]; }
    [].forEach.call(t, function (x) { if (x.content !== Y) x.content = Y; });
  }
  try { meta(); new MutationObserver(meta).observe(document.head, { attributes: true, subtree: true, attributeFilter: ['content'], childList: true }); } catch (e) {}

  /* تحويل أي درجة أخضر/تيل جوه القايمة الجانبية والتبويب السفلي وكروت المتجر لبنفسجي */
  var SCOPE = '#kv-drawer,#nav,nav,.kv-menu,.sh-tile,.sh-card';
  var PROPS = [['background-color', 'backgroundColor'], ['color', 'color'], ['border-top-color', 'borderTopColor'], ['border-bottom-color', 'borderBottomColor'], ['border-left-color', 'borderLeftColor'], ['border-right-color', 'borderRightColor']];
  function map(c) {
    var m = String(c).match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/);
    if (!m || (m[4] !== undefined && +m[4] === 0)) return null;
    var r = +m[1] / 255, g = +m[2] / 255, b = +m[3] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
    if (d < 0.04) return null;
    var s = d / (1 - Math.abs(2 * l - 1)), h;
    if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4;
    h *= 60; if (h < 0) h += 360;
    if (h < 140 || h > 195 || s < 0.15) return null;
    return l > 0.85 ? SOFT : l > 0.65 ? '#D9CDF2' : l > 0.3 ? PU2 : PU;
  }
  function paint(el) {
    if (el.__yp) { el.__yp.forEach(function (p) { el.style.removeProperty(p); }); el.__yp = null; }
    var cs = getComputedStyle(el), done = [], v;
    PROPS.forEach(function (p) { v = map(cs[p[1]]); if (v) { el.style.setProperty(p[0], v, 'important'); done.push(p[0]); } });
    if (window.SVGElement && el instanceof SVGElement) {
      ['fill', 'stroke'].forEach(function (k) { v = map(cs[k]); if (v) { el.style.setProperty(k, v, 'important'); done.push(k); } });
    }
    if (done.length) el.__yp = done;
  }
  var q = 0;
  function run() {
    q = 0;
    try { [].forEach.call(document.querySelectorAll(SCOPE), function (root) { paint(root); [].forEach.call(root.querySelectorAll('*'), paint); }); } catch (e) {}
  }
  function sched() { if (!q) q = setTimeout(run, 250); }
  try { new MutationObserver(sched).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  sched();
})();
