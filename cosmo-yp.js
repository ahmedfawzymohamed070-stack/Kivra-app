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
})();
