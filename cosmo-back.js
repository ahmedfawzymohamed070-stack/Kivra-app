/* cosmo-back.js: زرار الرجوع بتاع الموبايل (النظام) يرجّع جوه التطبيق بدل ما يطلّع منه.
   الترتيب: 1) يقفل أي نافذة/قايمة مفتوحة  2) يضغط زرار «رجوع» الموجود في الصفحة  3) يرجع للتبويب اللي قبله
   4) لو في الرئيسية: أول مرة رسالة «اضغط رجوع مرة تانية للخروج» وتاني مرة يخرج.
   مفيش لمس لأي بيانات أو صلاحيات. للرجوع: امسح سطره من index.html. */
(function(){
'use strict';
if(window.__cfBack)return; window.__cfBack=1;
if(!window.history||!history.pushState)return;

var stack=[],lastTab=null,lastUser=null,lastExit=0,armed=false;

function vis(el){
  if(!el||el.hidden)return false;
  try{
    var cs=getComputedStyle(el);
    if(cs.display==='none'||cs.visibility==='hidden')return false;
    return el.getClientRects().length>0;
  }catch(e){return false;}
}
function me(){return (typeof ME!=='undefined')?ME:null;}
function tab(){return (typeof TAB!=='undefined')?TAB:'';}
function firstTab(){
  var m=me();
  try{return (m&&TABS[m.role]&&TABS[m.role][0][0])||'';}catch(e){return '';}
}

/* تتبّع التبويبات اللي دخلها المستخدم */
function track(){
  var m=me(),uid=m?m.id:null,t=tab();
  if(uid!==lastUser){stack=[];lastUser=uid;lastTab=t;return;}
  if(t&&t!==lastTab){
    if(lastTab){stack.push(lastTab);if(stack.length>20)stack.shift();}
    lastTab=t;
  }
}

/* 1) نوافذ مفتوحة */
function openOverlay(){
  var cand=[].slice.call(document.body.children).concat([].slice.call((document.getElementById('app')||{children:[]}).children||[]));
  var found=null;
  cand.forEach(function(el){
    var id=el.id||'',tg=el.tagName;
    if(tg==='SCRIPT'||tg==='STYLE'||tg==='HEADER'||tg==='NAV'||tg==='MAIN'||id==='app'||id==='toast'||id==='kv-drawer'||id==='kv-scrim'||id==='nav')return;
    try{
      var cs=getComputedStyle(el);
      if(cs.position!=='fixed'||!vis(el))return;
      var r=el.getBoundingClientRect();
      if(r.width>=window.innerWidth*0.9&&r.height>=window.innerHeight*0.5)found=el;
    }catch(e){}
  });
  return found;
}
function closeOverlay(el){
  var bs=[].slice.call(el.querySelectorAll('button,[role=button],a')).filter(vis);
  for(var i=0;i<bs.length;i++){
    var t=(bs[i].textContent||'').trim(),a=bs[i].getAttribute('aria-label')||'';
    if(/إغلاق|اغلاق|إلغاء|الغاء|رجوع|close|cancel/i.test(t+' '+a)||/^[×✕✖]$/.test(t)){bs[i].click();return true;}
  }
  el.click();return true;
}

/* 2) زرار رجوع جوه الصفحة */
function backButton(){
  var c=document.querySelectorAll('#app [data-act],#app button,#app a');
  for(var i=0;i<c.length;i++){
    var b=c[i];
    if(b.closest('nav,#kv-drawer,#nav'))continue;
    if(!vis(b))continue;
    var act=b.getAttribute('data-act')||'',t=(b.textContent||'').trim();
    if(/back$/i.test(act)||/^[→←⟵⬅➡‹›]?\s*رجوع/.test(t)||/^[→←‹›]$/.test(t))return b;
  }
  return null;
}

function ensureGuard(){
  try{
    var s=history.state;
    if(s&&s.cfb===1)return;
    if(!s||s.cfb!==0)history.replaceState({cfb:0},'');
    history.pushState({cfb:1},'');
  }catch(e){}
}

function onBack(){
  /* القايمة الجانبية */
  if(document.body.classList.contains('kv-open')){document.body.classList.remove('kv-open');return 'drawer';}
  var ov=openOverlay();
  if(ov){closeOverlay(ov);return 'overlay';}
  var bb=backButton();
  if(bb){bb.click();return 'button';}
  track();
  var t=tab();
  if(stack.length){
    var prev=stack.pop();
    lastTab=prev;
    if(typeof show==='function'){show(prev);return 'tab';}
  }
  var ft=firstTab();
  if(ft&&t&&t!==ft&&typeof show==='function'){lastTab=ft;show(ft);return 'home';}
  var now=Date.now();
  if(now-lastExit<2200)return 'exit';
  lastExit=now;
  try{toast('اضغط رجوع مرة تانية للخروج');}catch(e){}
  return 'warn';
}

window.addEventListener('popstate',function(){
  var s=history.state;
  if(!s||s.cfb!==0)return;           /* بنتعامل بس لما نرجع لنقطة الأمان */
  var r;
  try{r=onBack();}catch(e){r='warn';}
  if(r==='exit'){history.back();return;}
  ensureGuard();
});

/* أول لمسة: نحط نقطة الأمان (لازم بعد تفاعل المستخدم عشان كروم ما يتخطّاهاش) */
function arm(){
  if(armed)return;armed=true;
  ensureGuard();
}
['pointerdown','touchstart','click'].forEach(function(ev){document.addEventListener(ev,arm,{capture:true,passive:true,once:true});});

/* تتبّع التبويبات */
var raf=0;
function sched(){if(!raf)raf=requestAnimationFrame(function(){raf=0;try{track();}catch(e){}});}
new MutationObserver(sched).observe(document.body,{childList:true,subtree:true});
sched();

window.__cfBackTest=window.__cfBackTest||null;
})();
