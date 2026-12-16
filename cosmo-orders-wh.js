/* cosmo-orders-wh.js — تبويبات المخازن زي «الكل (2) | مخزن فوزي | مخزن الزهراء»:
   1) صفحة «طلباتي» للصيدلية: الطلبات مقسّمة حسب المخزن.
   2) صفحة «السلة» للصيدلية: كل مخزن في تبويب لوحده.
   بنخفي ونظهر الكروت الموجودة بس. مفيش تغيير في الطلب ولا السلة ولا الداتابيز (إرسال الطلب لسه بيبعت كل السلة).
   لو حصل أي خطأ التطبيق بيشتغل زي ما هو. */
(function(){
  if(window.__cfOrdWh)return;window.__cfOrdWh=1;
  var SEL={ord:'',cart:''},runs=0,timer=null,mo=null;
  var css='[data-cfw-hide]{display:none!important}'+
    '.cfw-bar{display:flex;gap:0;overflow-x:auto;white-space:nowrap;margin:0 0 12px;border-bottom:1px solid #e6dff5;-webkit-overflow-scrolling:touch;background:#fff;border-radius:12px 12px 0 0}'+
    '.cfw-bar button{flex:none;background:none!important;color:#7d6a85!important;border:0!important;border-radius:0!important;box-shadow:none!important;padding:12px 16px!important;font-size:14px!important;font-weight:600;border-bottom:3px solid transparent!important}'+
    '.cfw-bar button.on{color:#3B1F7A!important;font-weight:800;border-bottom-color:#3B1F7A!important}'+
    '[data-cfw-disc]::after{content:attr(data-cfw-disc);display:block;flex:0 0 100%;box-sizing:border-box;margin-top:6px;padding:5px 12px;border-radius:10px;background:#d8f3e8;color:#0a5a41;font-size:15px;font-weight:700}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  function kind(){
    try{
      if(typeof ME==='undefined'||!ME||ME.role!=='pharmacy'||typeof TAB==='undefined')return '';
      return (TAB==='ord'||TAB==='cart')?TAB:'';
    }catch(e){return ''}
  }
  function whOf(no){
    try{for(var i=0;i<ORD.length;i++){if(String(ORD[i].order_no)===String(no))return String(ORD[i].warehouse||'').trim()}}catch(e){}
    return '';
  }
  function orderCards(m){
    var out=[],bs=m.querySelectorAll('b');
    for(var i=0;i<bs.length;i++){
      var t=(bs[i].textContent||'').trim(),mm=/^طلب\s*#\s*(\d+)/.exec(t); if(!mm)continue;
      var c=bs[i].closest('.oc')||bs[i].closest('.item'); if(!c)continue;
      if(out.some(function(x){return x.el===c}))continue;
      var w=whOf(mm[1]); if(w)out.push({el:c,key:w});
    }
    return out;
  }
  function cartCards(m){
    var out=[],names={};
    try{Object.keys(CART).forEach(function(id){var w=String((CART[id]||{}).wh||'').trim();if(w)names[w]=1})}catch(e){}
    var kids=m.children;
    for(var i=0;i<kids.length;i++){
      var c=kids[i]; if(!c.classList||!c.classList.contains('card'))continue;
      var h=c.querySelector('h2,h3'); if(!h)continue;
      var t=(h.textContent||'').trim(); if(names[t])out.push({el:c,key:t});
    }
    return out;
  }
  var DISC=null,discBusy=false,discTry=0;
  function loadDisc(){
    if(discBusy||(Date.now()-discTry<30000))return;
    try{
      if(typeof sb==='undefined'||typeof ME==='undefined'||!ME||ME.role!=='pharmacy'||ME.status!=='approved')return;
      discBusy=true;discTry=Date.now();
      sb.rpc('get_offer_discounts').then(function(r){
        discBusy=false;
        if(r&&!r.error&&Array.isArray(r.data)){DISC={};r.data.forEach(function(x){DISC[String(x.id)]={pub:Number(x.public_price),disc:Number(x.disc)}});sched()}
      },function(){discBusy=false});
    }catch(e){discBusy=false}
  }
  function paintDisc(cs){
    var need=false;
    cs.forEach(function(c){
      var dels=c.el.querySelectorAll('[data-act="rmc"]');
      for(var i=0;i<dels.length;i++){
        var del=dels[i],item=del.closest('.item')||del.parentNode;
        if(!item||item.hasAttribute('data-cfw-d'))continue;
        if((item.textContent||'').indexOf('خصم')>-1){item.setAttribute('data-cfw-d','1');continue}
        var d=DISC&&DISC[String(del.getAttribute('data-id'))];
        if(!d){need=true;continue}
        item.setAttribute('data-cfw-d','1');
        if(!(d.disc>0))continue;
        item.setAttribute('data-cfw-disc','خصم '+(+d.disc.toFixed(1))+'%  ·  السعر العام '+money(d.pub));
      }
    });
    if(need)loadDisc();
  }
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
  function run(){
    timer=null;
    if(++runs>8000){if(mo)mo.disconnect();return}
    try{
      var m=document.getElementById('main'); if(!m)return;
      var old=m.querySelector('.cfw-bar'),k=kind();
      if(!k){if(old)old.remove();return}
      var cs=k==='ord'?orderCards(m):cartCards(m);
      if(!cs.length){if(old)old.remove();return}
      if(k==='cart')paintDisc(cs);
      var names=[],cnt={};
      cs.forEach(function(c){if(!cnt[c.key]){cnt[c.key]=0;names.push(c.key)}cnt[c.key]++});
      if(names.length<2){if(old)old.remove();cs.forEach(function(c){c.el.removeAttribute('data-cfw-hide')});return}
      if(SEL[k]&&!cnt[SEL[k]])SEL[k]='';
      var all=k==='ord'?cs.length:names.length;
      var sig=k+'|'+names.map(function(n){return n+':'+cnt[n]}).join('|')+'#'+SEL[k];
      var bar=old;
      if(!bar||bar.getAttribute('data-sig')!==sig){
        if(bar)bar.remove();
        bar=document.createElement('div');bar.className='cfw-bar';bar.setAttribute('data-sig',sig);bar.setAttribute('data-k',k);
        var h='<button type="button" class="'+(SEL[k]?'':'on')+'" data-cfw="">الكل ('+all+')</button>';
        names.forEach(function(n){h+='<button type="button" class="'+(SEL[k]===n?'on':'')+'" data-cfw="'+esc(n)+'">'+esc(n)+(k==='ord'?' ('+cnt[n]+')':'')+'</button>'});
        bar.innerHTML=h;
        cs[0].el.parentNode.insertBefore(bar,cs[0].el);
      }
      cs.forEach(function(c){
        var hide=SEL[k]&&c.key!==SEL[k];
        if(hide){if(!c.el.hasAttribute('data-cfw-hide'))c.el.setAttribute('data-cfw-hide','1')}
        else if(c.el.hasAttribute('data-cfw-hide'))c.el.removeAttribute('data-cfw-hide');
      });
      if(k==='cart'){
        var send=m.querySelector('[data-act="placeo"]'),tot=send&&send.closest('.card');
        cs.forEach(function(c){
          var bs=c.el.querySelectorAll('b');
          for(var j=0;j<bs.length;j++){
            var tx=(bs[j].textContent||'').trim();
            if(tx.indexOf('إجمالي المخزن')!==0)continue;
            var p=bs[j].parentNode,tg=(p&&p!==c.el&&(p.textContent||'').trim()===tx)?p:bs[j];
            if(SEL.cart)tg.removeAttribute('data-cfw-hide');else tg.setAttribute('data-cfw-hide','1');
          }
        });
        if(tot){if(SEL.cart)tot.setAttribute('data-cfw-hide','1');else tot.removeAttribute('data-cfw-hide')}
        var so=m.querySelectorAll('.cf-sendone');
        for(var q=0;q<so.length;q++){if(SEL.cart)so[q].removeAttribute('data-cfw-hide');else so[q].setAttribute('data-cfw-hide','1')}
      }
    }catch(e){}
  }
  function sched(){if(!timer)timer=setTimeout(run,150)}
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('[data-cfw]'); if(!b)return;
    e.preventDefault();e.stopPropagation();
    var k=kind(); if(!k)return;
    SEL[k]=b.getAttribute('data-cfw')||'';
    run();
  },true);
  mo=new MutationObserver(sched);
  mo.observe(document.body,{childList:true,subtree:true});
  setInterval(sched,1500);sched();
})();
