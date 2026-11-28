/* cosmo-theme-yp.js: بيوحّد ألوان ملفات cosmo-* (اللي كانت خضرا) مع الهوية الجديدة: بنفسجي #3B1F7A + أصفر #FBBC0E.
   CSS بس. ما بيغيّرش أي منطق ولا بيانات. لازم يبقى آخر سطر في index.html بعد cosmo-yp.js.
   للرجوع: امسح سطره. */
(function(){
'use strict';
if(window.__cfThemeYP)return; window.__cfThemeYP=1;
var PU='#3B1F7A',PU2='#5B3AA6',PU3='#A58BE0',SOFT='#F3EEFC',BD='#E6DFF2',TX='#241947',MU='#6D6490',Y='#FBBC0E',BG='#FAF8F3';
var SH='0 2px 10px rgba(59,31,122,.08)';
var H='html body ';
var css=[
/* الأساس والكروت والحقول */
H+'{background:'+BG+'!important;color:'+TX+'}',
H+'h2{color:'+TX+'!important}',
H+'.card{border:1px solid '+BD+'!important;box-shadow:'+SH+'!important}',
H+'input:not([type=checkbox]):not([type=radio]):not([type=file]),'+H+'select,'+H+'textarea{border-color:#DAD2EA!important}',
H+'.dm span{background:#F6F2FC;border-color:'+BD+';color:#4B4272}',
H+'#toast,'+H+'#pushmsg{background:'+TX+'!important}',
H+'.narrow.card{background:linear-gradient(#fff,#fff) padding-box,linear-gradient(135deg,#D9CDF2,#fff 45%,#FCE29A) border-box!important}',
/* صفحة حسابي والنوافذ */
H+'.prof{background:linear-gradient(135deg,'+PU+','+PU2+')!important}',
H+'.menu{border-color:'+BD+'!important;box-shadow:'+SH+'}',
H+'.mrow{border-top-color:#EEE9F6!important}',
H+'.mi{background:'+SOFT+'!important;color:'+PU+'}',
H+'.mc{color:#A79FC4!important}',
H+'#sheet-ov{background:rgba(36,25,71,.5)!important}',
H+'#sheet-ov>div{background:'+BG+'!important}',
H+'#sheet-ov>div>.row:first-child>b{color:'+PU+'!important}',
H+'.pc,'+H+'.oc,'+H+'.dc{box-shadow:'+SH+'!important}',
H+'.pc .offer{background:#F6F2FC!important;border-color:'+BD+'!important}',
/* رئيسية الأدمن والمخزن */
H+'.cfd-t,'+H+'.cfd-h{color:'+TX+'}',
H+'.cfd-c{border-color:'+BD+';box-shadow:'+SH+'}',
H+'.cfd-i{background:'+SOFT+';color:'+PU+'}',
H+'.cfd-l,'+H+'.cfd-em{color:'+MU+'}',
H+'.cfd-v,'+H+'.cfd-lg b{color:'+PU+'}',
H+'.cfd-row{border-top-color:#EEE9F6!important}',
H+'.cfd-ch svg path[stroke="#0F6B5B"]{stroke:'+PU2+'!important}',
H+'.cfd-ch svg path[fill="#0F6B5B"],'+H+'.cfd-ch svg circle[fill="#0F6B5B"]{fill:'+PU2+'!important}',
H+'.cfd-ch svg text{fill:'+MU+'!important}',
H+'.cfd-dn svg circle[stroke="#E3A857"]{stroke:'+Y+'!important}',
H+'.cfd-dn svg circle[stroke="#1E8A76"]{stroke:'+PU2+'!important}',
H+'.cfd-dn svg circle[stroke="#5BB5A5"]{stroke:'+PU3+'!important}',
H+'.cfd-dn svg circle[stroke="#0A4A40"]{stroke:'+PU+'!important}',
H+'.cfd-dn svg text:nth-of-type(1){fill:'+PU+'!important}',
H+'.cfd-dn svg text:nth-of-type(2){fill:'+MU+'!important}',
H+'.cfd-lg i[style*="#E3A857"]{background:'+Y+'!important}',
H+'.cfd-lg i[style*="#1E8A76"]{background:'+PU2+'!important}',
H+'.cfd-lg i[style*="#5BB5A5"]{background:'+PU3+'!important}',
H+'.cfd-lg i[style*="#0A4A40"]{background:'+PU+'!important}',
/* فلاتر الطلبات والحسابات */
H+'.cff button,'+H+'.cfa-ch button{background:#fff!important;color:'+PU+'!important;border-color:'+BD+'!important}',
H+'.cff button b,'+H+'.cfa-ch button b{background:'+SOFT+'!important;color:'+PU+'!important}',
H+'.cff button.on,'+H+'.cfa-ch button.on{background:'+PU+'!important;color:#fff!important;border-color:'+PU+'!important}',
H+'.cff button.on b,'+H+'.cfa-ch button.on b{background:rgba(255,255,255,.22)!important;color:#fff!important}',
H+'.cff-n,'+H+'.cfa-n{color:'+MU+'}',
H+'.cfa-card .item,'+H+'.cfa-card .item:first-of-type{border-color:'+BD+'!important;box-shadow:0 1px 6px rgba(59,31,122,.05)}',
/* رئيسية العميل والزائر + المتجر */
H+'.sh-hero{background:linear-gradient(270deg,rgba(59,31,122,.9) 0%,rgba(59,31,122,.6) 55%,rgba(59,31,122,.25) 100%),url(/customer-hero.jpg?v=1) center/cover no-repeat,linear-gradient(135deg,'+PU+','+PU2+')!important}',
H+'.sh-loc,'+H+'.sh-card,'+H+'.so-o{border-color:'+BD+'!important;box-shadow:'+SH+'!important}',
H+'.sh-loc b,'+H+'.sh-tg,'+H+'.sh-ds,'+H+'.sh-cv .in{color:'+PU+'!important}',
H+'.sh-h{color:'+TX+'!important}',
H+'.sh-cv{background:linear-gradient(135deg,'+SOFT+',#FFF8E1)!important}',
H+'.sh-note,'+H+'.so-bx{background:#F6F2FC!important}',
H+'.sh-tiles .sh-tile{border-color:'+BD+'!important;box-shadow:'+SH+'!important;color:'+TX+'!important}',
H+'.sh-tiles .sh-tile u{color:'+PU+'!important}',
H+'.sh-tiles .sh-tile.on{background:'+SOFT+'!important;border-color:'+PU+'!important}',
H+'.cfh-h3{color:'+TX+'}',
H+'.cfh-s{border-color:'+BD+';box-shadow:'+SH+'}',
H+'.cfh-s svg,'+H+'.cfh-s b{color:'+PU+'}',
H+'.cfh-s span{color:'+MU+'}',
H+'.so-b{background:'+SOFT+'!important;color:'+PU+'!important}',
H+'.so-b.st-pending{background:#FFF3CC!important;color:#8A5A00!important}',
H+'.so-ch button{background:'+SOFT+'!important;color:'+PU+'!important}',
H+'.so-ch button.on{background:'+PU+'!important;color:#fff!important}',
H+'.so-s.d i{background:'+PU+'!important}',
/* لوجو الإيصال */
'#rcpt svg[data-cf] rect{fill:'+Y+'}',
'#rcpt svg[data-cf] path,#rcpt svg[data-cf] line{stroke:'+PU+'}'
].join('');
var st=document.createElement('style');
st.id='cosmo-theme-yp';
st.textContent=css;
document.head.appendChild(st);
})();
