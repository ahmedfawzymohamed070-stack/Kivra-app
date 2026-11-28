/* cosmo-theme-kv.js: بنفسجي/أصفر لرئيسية الصيدلية (kivra-shell) والقايمة الجانبية والبنرات.
   CSS بس. لازم يبقى آخر سطر في index.html بعد cosmo-theme-yp.js. للرجوع: امسح سطره. */
(function(){
'use strict';
if(window.__cfThemeKV)return; window.__cfThemeKV=1;
var PU='#3B1F7A',PU2='#5B3AA6',SOFT='#F3EEFC',BD='#E6DFF2',TX='#241947',MU='#6D6490',BG='#FAF8F3';
var SH='0 2px 10px rgba(59,31,122,.08)';
var H='html body ';
var css=[
/* رئيسية الصيدلية */
H+'.kv-hero{background:linear-gradient(135deg,'+PU+','+PU2+')!important}',
H+'.kv-orb{background:'+PU2+'!important}',
H+'.kv-orb2{background:#7A5BC4!important}',
H+'.kv-search{box-shadow:0 6px 18px rgba(59,31,122,.16)!important;color:'+MU+'!important}',
H+'.kv-qa button{color:'+TX+'!important;box-shadow:'+SH+'!important}',
H+'.kv-qa button svg{color:'+PU+'!important}',
H+'h3.kv-h{color:'+TX+'!important}',
H+'.kv-st{box-shadow:'+SH+'!important}',
H+'.kv-st b{color:'+PU+'!important}',
H+'.kv-st span{color:'+MU+'!important}',
H+'.kv-promo{background:linear-gradient(135deg,'+PU+','+PU2+')!important}',
H+'.kv-cats button{background:'+SOFT+'!important;color:'+PU+'!important}',
/* القايمة الجانبية */
H+'#kv-drawer .kv-dh{background:'+PU+'!important}',
H+'#kv-drawer .kv-av{background:'+PU2+'!important}',
H+'#kv-drawer .kv-dl button.on{background:'+SOFT+'!important;color:'+PU+'!important}',
H+'#kv-drawer .kv-df{border-top-color:'+BD+'!important}',
H+'#kv-scrim{background:rgba(24,16,48,.45)!important}',
H+'nav button.on{color:'+PU+'!important}',
/* البنرات */
H+'.kb-d i{background:#D9D2EC!important}',
H+'.kb-d i.on{background:'+PU+'!important}',
H+'#kb-ov{background:'+BG+'!important}',
H+'#kb-ov input,'+H+'#kb-ov select{border-color:#DAD2EA!important}',
H+'#kb-ov button{background:'+PU+'!important;color:#fff!important}',
H+'#kb-ov button.g{background:#fff!important;color:'+PU+'!important;border:1.5px solid '+PU+'!important}',
H+'#kb-ov button.kb-del{background:#fee2e2!important;color:#b91c1c!important}',
H+'.kb-top b,'+H+'#kb-ov h3{color:'+PU+'!important}',
H+'.kb-p{background:'+SOFT+'!important;color:'+PU+'!important}',
H+'.kb-p.ok{background:#d7f3e3!important;color:#0b6b3a!important}',
H+'.kb-p.no{background:#eee!important;color:#666!important}'
].join('');
var st=document.createElement('style');
st.id='cosmo-theme-kv';
st.textContent=css;
document.head.appendChild(st);
})();
