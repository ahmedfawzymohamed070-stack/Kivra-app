/* cosmo-ratings.js: شاشة «التقييمات» + إشعار داخل التطبيق عند وصول تقييم جديد.
   - الأدمن: كل التقييمات (مخازن وصيدليات) باسم المقيِّم والمقيَّم.
   - المخزن: تقييمات الصيدليات له (من غير اسم المقيِّم).  - الصيدلية: تقييمات عملائها (من غير اسم المقيِّم).
   بتقرأ بس من الدالة kv_ratings_list (لازم تتعمل في Supabase الأول). مفيش كتابة ولا تعديل لأي بيانات. للرجوع: امسح سطرها. */
(function(){
'use strict';
if(window.__cfRatings)return; window.__cfRatings=1;
if(typeof TABS==='undefined'||typeof V==='undefined')return;

var ROLES={admin:1,warehouse:1,pharmacy:1};
var PU='#3B1F7A',BD='#E6DFF2',MU='#6D6490',TX='#241947',Y='#FBBC0E',SH='0 2px 10px rgba(59,31,122,.08)';
var st=document.createElement('style');
st.id='cosmo-ratings';
st.textContent=[
'.cfr-t{margin:4px 2px 12px;font-size:22px;font-weight:700;color:'+TX+'}',
'.cfr-k{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-bottom:12px}',
'.cfr-c{background:#fff;border:1px solid '+BD+';border-radius:16px;box-shadow:'+SH+';padding:14px;margin-bottom:12px}',
'.cfr-k .cfr-c{margin:0;text-align:center}',
'.cfr-big{font-size:28px;font-weight:800;color:'+PU+'}',
'.cfr-st{color:'+Y+';letter-spacing:2px;font-size:18px;direction:ltr;display:inline-block}',
'.cfr-lb{font-size:12px;color:'+MU+'}',
'.cfr-r{padding:12px 0;border-top:1px solid #EEE9F6}.cfr-r:first-child{border-top:0}',
'.cfr-cm{margin:4px 0;color:'+TX+';font-size:14px;white-space:pre-wrap;word-break:break-word}',
'.cfr-m{font-size:12px;color:'+MU+'}',
'.cfr-ch{display:flex;gap:8px;margin-bottom:10px;overflow-x:auto}',
'html body .cfr-ch button{flex:none;background:#fff!important;color:'+PU+'!important;border:1px solid '+BD+'!important;border-radius:99px!important;padding:7px 13px!important;font-size:13px!important;font-weight:600}',
'html body .cfr-ch button.on{background:'+PU+'!important;color:#fff!important;border-color:'+PU+'!important}',
'.cfr-dot{background:#c0392b;color:#fff;border-radius:99px;font-size:11px;padding:0 7px;margin-inline-start:auto}'
].join('');
document.head.appendChild(st);

var STAR='M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z';
function starSvg(){return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+STAR+'"/></svg>';}
function stars(n){n=Math.max(0,Math.min(5,Math.round(Number(n)||0)));return '★★★★★'.slice(0,n)+'☆☆☆☆☆'.slice(0,5-n);}
function summary(l){
  var c=l.length,s=0;l.forEach(function(x){s+=Number(x.stars)||0;});
  return {n:c,avg:c?s/c:0};
}
function key(x){return x.created_at?(Date.parse(x.created_at)||0):(Number(x.id)||0);}
function maxKeys(l){var m={wh:0,store:0};l.forEach(function(x){var k=key(x);if(k>(m[x.kind]||0))m[x.kind]=k;});return m;}

/* ---- التحميل ---- */
var CACHE=null,CACHE_AT=0;
async function load(force){
  if(!force&&CACHE&&Date.now()-CACHE_AT<30000)return CACHE;
  var r=await sb.rpc('kv_ratings_list');
  if(r.error)throw r.error;
  CACHE=Array.isArray(r.data)?r.data:[];CACHE_AT=Date.now();
  return CACHE;
}
function seenKey(){return 'cfr_seen_'+((typeof ME!=='undefined'&&ME&&ME.id)||'');}
function getSeen(){try{var v=localStorage.getItem(seenKey());return v?JSON.parse(v):null;}catch(e){return null;}}
function setSeen(m){try{localStorage.setItem(seenKey(),JSON.stringify(m));}catch(e){}}
function countNew(l,seen){
  var n=0;l.forEach(function(x){if(key(x)>((seen&&seen[x.kind])||0))n++;});return n;
}

/* ---- الشاشة ---- */
var FILTER='all';
function rowHtml(x,admin){
  var who=admin?'<div class="cfr-m">'+esc(x.rater||'—')+' ← '+esc(x.target||'—')+(x.kind==='store'?' (عميل لصيدلية)':' (صيدلية لمخزن)')+'</div>':'';
  return '<div class="cfr-r"><span class="cfr-st">'+stars(x.stars)+'</span>'+
    (x.comment?'<div class="cfr-cm">'+esc(x.comment)+'</div>':'<div class="cfr-m">بدون تعليق</div>')+who+
    '<div class="cfr-m">'+esc(fd(x.created_at))+'</div></div>';
}
function card(label,s){
  return '<div class="cfr-c"><div class="cfr-big">'+(s.n?s.avg.toFixed(1):'—')+'</div><div class="cfr-st">'+stars(s.avg)+'</div><div class="cfr-lb">'+label+' · '+s.n+' تقييم</div></div>';
}
function paint(m,l){
  var role=ME.role,admin=role==='admin',h='<div class="cfr-t">التقييمات</div>';
  if(admin){
    var w=l.filter(function(x){return x.kind==='wh';}),s=l.filter(function(x){return x.kind==='store';});
    h+='<div class="cfr-k">'+card('المخازن',summary(w))+card('الصيدليات',summary(s))+'</div>';
    h+='<div class="cfr-ch"><button type="button" data-cfr="all" class="'+(FILTER==='all'?'on':'')+'">الكل</button><button type="button" data-cfr="wh" class="'+(FILTER==='wh'?'on':'')+'">تقييمات المخازن</button><button type="button" data-cfr="store" class="'+(FILTER==='store'?'on':'')+'">تقييمات الصيدليات</button></div>';
    l=l.filter(function(x){return FILTER==='all'||x.kind===FILTER;});
  }else{
    h+='<div class="cfr-k">'+card(role==='warehouse'?'تقييم الصيدليات لك':'تقييم عملائك لك',summary(l))+'</div>';
  }
  h+='<div class="cfr-c">'+(l.length?l.map(function(x){return rowHtml(x,admin);}).join(''):'<div class="cfr-m">لسه مفيش تقييمات.</div>')+'</div>';
  m.innerHTML=h;
}
async function vRat(m){
  var l;
  try{l=await load(true);}
  catch(e){m.innerHTML='<div class="cfr-t">التقييمات</div><div class="cfr-c"><div class="cfr-m">تعذّر تحميل التقييمات دلوقتي. جرّب تاني بعد شوية.</div></div>';return;}
  setSeen(maxKeys(l));
  m._cfrList=l;
  paint(m,l);
  badge(0);
}

/* ---- التسجيل في التبويبات ---- */
Object.keys(ROLES).forEach(function(r){
  if(!TABS[r]||!V[r])return;
  if(!TABS[r].some(function(x){return x[0]==='rat';})){
    var i=TABS[r].findIndex(function(x){return x[0]==='acc';});
    var tab=['rat','⭐','التقييمات'];
    if(i>-1)TABS[r].splice(i,0,tab);else TABS[r].push(tab);
  }
  V[r].rat=vRat;
});

/* ---- فلاتر الأدمن ---- */
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-cfr]');if(!b)return;
  FILTER=b.getAttribute('data-cfr');
  var m=document.getElementById('main');if(m&&m._cfrList)paint(m,m._cfrList);
});

/* ---- إشعار داخل التطبيق + أيقونة القايمة ---- */
var NEWN=0;
function badge(n){NEWN=n;decorate();}
function decorate(){
  [].forEach.call(document.querySelectorAll('#kv-drawer .kv-dl button[data-t="rat"]'),function(b){
    var ico=b.querySelector('.kv-emo');
    if(ico&&ico.textContent.indexOf('⭐')>-1)ico.outerHTML=starSvg();
    var d=b.querySelector('.cfr-dot');
    if(NEWN>0){if(!d){d=document.createElement('span');d.className='cfr-dot';b.appendChild(d);}d.textContent=String(NEWN);}
    else if(d)d.remove();
  });
}
var busy=false;
async function check(){
  if(busy||document.hidden)return;
  if(typeof ME==='undefined'||!ME||!ROLES[ME.role])return;
  busy=true;
  try{
    var l=await load(false),seen=getSeen();
    if(!seen){setSeen(maxKeys(l));badge(0);}   /* أول مرة: كل القديم يتحسب مقروء */
    else{
      var n=countNew(l,seen);
      badge(n);
      if(n>0&&window.__cfrToast!==n){window.__cfrToast=n;toast('وصلك '+(n>1?n+' تقييمات جديدة':'تقييم جديد')+' ⭐');}
    }
  }catch(e){}
  finally{busy=false;}
}
setInterval(check,120000);
document.addEventListener('visibilitychange',function(){if(!document.hidden)check();});
var raf=0;
function sched(){if(!raf)raf=requestAnimationFrame(function(){raf=0;try{decorate();}catch(e){}});}
new MutationObserver(sched).observe(document.body,{childList:true,subtree:true});
setTimeout(check,4000);
})();
