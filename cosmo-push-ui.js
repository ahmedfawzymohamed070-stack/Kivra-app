/* cosmo-push-ui.js — زرار «تفعيل الإشعارات» ما يبقاش عايم فوق الصفحة.
   بنخفي الزرار العايم (من push-enable.js) وبنعرض مكانه شريط رفيع أعلى الصفحة فيه «تفعيل» و«×».
   الزرار الحقيقي وكل منطق التفعيل في push-enable.js بيفضل زي ما هو (إحنا بنضغط عليه بس).
   لو الصيدلية قفلت الشريط ما يظهرش تاني 24 ساعة. لو حصل أي خطأ التطبيق بيشتغل زي ما هو. */
(function(){
  if(window.__cfPushUi)return;window.__cfPushUi=1;
  var KEY='cf_push_snooze',runs=0,timer=null,mo=null;
  var css=
    '#pushbtn{position:fixed!important;left:-9999px!important;bottom:auto!important;opacity:0!important;pointer-events:none!important}'+
    '#pushmsg{bottom:auto!important;top:calc(env(safe-area-inset-top,0px) + 66px)!important;left:12px!important;right:12px!important}'+
    '.cfp-bar{display:flex;align-items:center;gap:8px;margin:8px 12px 4px;padding:8px 12px;background:#FFF6DD;border:1px solid #F1DE9E;border-radius:14px;color:#3B1F7A;font-size:13px;line-height:1.5}'+
    '.cfp-bar span{flex:1}'+
    '.cfp-bar button{flex:none;border:0;border-radius:10px;padding:7px 12px;font-size:13px;font-weight:700;background:#3B1F7A;color:#fff}'+
    '.cfp-bar button.x{background:transparent;color:#3B1F7A;padding:4px 8px;font-size:18px;line-height:1}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  function snoozed(){try{return Number(localStorage.getItem(KEY)||0)>Date.now()}catch(e){return false}}
  function need(){
    var b=document.getElementById('pushbtn');
    return !!(b&&getComputedStyle(b).display!=='none');
  }
  function run(){
    timer=null;
    if(++runs>20000){if(mo)mo.disconnect();return}
    try{
      var m=document.getElementById('main'),bar=document.querySelector('.cfp-bar');
      var want=need()&&!snoozed()&&!!m;
      if(!want){if(bar)bar.remove();return}
      if(bar&&bar.parentNode===m&&m.firstElementChild===bar)return;
      if(bar)bar.remove();
      bar=document.createElement('div');bar.className='cfp-bar';
      bar.innerHTML='<span>🔔 فعّل الإشعارات عشان توصلك الطلبات والتحديثات</span><button type="button" data-cfp="on">تفعيل</button><button type="button" class="x" data-cfp="x" aria-label="إغلاق">×</button>';
      m.insertBefore(bar,m.firstChild);
    }catch(e){}
  }
  var watched=null;
  function watch(){
    var b=document.getElementById('pushbtn');
    if(b&&b!==watched){watched=b;try{new MutationObserver(sched).observe(b,{attributes:true,attributeFilter:['style']})}catch(e){}}
  }
  function sched(){watch();if(!timer)timer=setTimeout(run,120)}
  document.addEventListener('click',function(e){
    var t=e.target.closest&&e.target.closest('[data-cfp]'); if(!t)return;
    e.preventDefault();e.stopPropagation();
    var a=t.getAttribute('data-cfp');
    if(a==='on'){var b=document.getElementById('pushbtn');if(b)b.click()}
    else{try{localStorage.setItem(KEY,String(Date.now()+864e5))}catch(x){} var bar=document.querySelector('.cfp-bar');if(bar)bar.remove()}
  },true);
  mo=new MutationObserver(sched);
  mo.observe(document.body,{childList:true,subtree:true});
  setInterval(sched,1000);sched();
})();
