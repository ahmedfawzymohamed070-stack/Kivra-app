/* cosmo-persist.js — الريفريش ما يمسحش الصفحة والسلة.
   1) الريفريش يرجّعك لنفس التبويب (لحد ما تقفل التطبيق). فتح التطبيق من الأول بيبدأ بالصفحة الرئيسية.
   2) بيحفظ السلة على الجهاز (لكل حساب) ويرجّعها بعد الريفريش أو قفل التطبيق وفتحه (لحد 7 أيام).
   ملف إضافي بس: مفيش تغيير في الداتابيز ولا في الطلب. لو حصل أي خطأ التطبيق بيشتغل زي ما هو. */
(function(){
  if(window.__cfPersist)return;window.__cfPersist=1;
  var KT='cf_tab_',KC='cf_cart_',KW='cf_wh_',MAXAGE=7*864e5;
  var inited=false,lastSig='',lastUid=null,t0=Date.now();
  function rd(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function wr(k,v){try{localStorage.setItem(k,v)}catch(e){}}
  function dl(k){try{localStorage.removeItem(k)}catch(e){}}
  /* التبويب بيتحفظ في الجلسة بس (يتمسح لما التطبيق يتقفل) */
  function rs(k){try{return sessionStorage.getItem(k)}catch(e){return null}}
  function ws(k,v){try{sessionStorage.setItem(k,v)}catch(e){}}
  function ds(k){try{sessionStorage.removeItem(k)}catch(e){}}
  function uid(){try{return (typeof ME!=='undefined'&&ME&&ME.id)?String(ME.id):null}catch(e){return null}}
  function validTab(t){try{return !!(t&&TABS[ME.role]&&TABS[ME.role].some(function(x){return x[0]===t}))}catch(e){return false}}
  function cleanCart(c){
    var out={},n=0;
    if(!c||typeof c!=='object')return out;
    Object.keys(c).forEach(function(id){
      var v=c[id];
      if(v&&typeof v==='object'&&Number(v.q)>=1&&Number(v.price)>=0&&v.whid&&v.name){
        out[id]={name:String(v.name),price:Number(v.price),wh:String(v.wh||''),whid:v.whid,q:Math.floor(Number(v.q))};n++;
      }
    });
    return out;
  }
  function restoreState(u){
    try{
      var raw=rd(KC+u);
      if(raw){
        var o=JSON.parse(raw);
        if(o&&o.c&&Date.now()-Number(o.t||0)<MAXAGE&&!Object.keys(CART).length){CART=cleanCart(o.c)}
      }
      var w=rs(KW+u); if(w&&typeof WHF!=='undefined'&&!WHF){WHF=w}
    }catch(e){}
  }
  function save(){
    try{
      var u=uid();
      if(!u){
        if(lastUid){dl(KC+lastUid);ds(KT+lastUid);ds(KW+lastUid)}  /* خروج متعمّد */
        lastUid=null;return;
      }
      lastUid=u;
      if(typeof TAB!=='undefined'&&TAB)ws(KT+u,TAB);
      ws(KW+u,(typeof WHF!=='undefined'&&WHF)?WHF:'');
      var sig=JSON.stringify(CART);
      if(sig!==lastSig){lastSig=sig;wr(KC+u,JSON.stringify({t:Date.now(),c:CART}))}
    }catch(e){}
  }
  var orig=window.show;
  if(typeof orig!=='function')return;
  window.show=async function(t){
    var u=uid();
    if(!inited&&u){
      inited=true;
      if(Date.now()-t0<20000){
        restoreState(u);
        var s=rs(KT+u); if(validTab(s))t=s;
      }
    }
    var r=await orig.call(this,t);
    save();
    return r;
  };
  /* لو التطبيق كان خلّص يعرض الصفحة الأولى قبل ما الملف ده يتحمّل */
  var tries=0,iv=setInterval(function(){
    if(inited||++tries>80){clearInterval(iv);return}
    try{
      var u=uid(),m=document.getElementById('main');
      if(u&&typeof TAB!=='undefined'&&TAB&&m&&!/جاري التحميل/.test(m.textContent||'')){
        inited=true;clearInterval(iv);
        restoreState(u);
        var s=rs(KT+u);
        if(validTab(s)&&s!==TAB)window.show(s);
        else if(Object.keys(CART).length&&typeof paintNav==='function')paintNav();
      }
    }catch(e){}
  },100);
  setInterval(save,1500);
  document.addEventListener('visibilitychange',function(){if(document.hidden)save()});
  window.addEventListener('pagehide',save);
})();
