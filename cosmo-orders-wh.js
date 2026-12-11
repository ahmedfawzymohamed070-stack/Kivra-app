/* cosmo-orders-wh.js — طلبات الصيدلية مقسّمة حسب المخزن: «الكل» ثم كل مخزن لوحده.
   ملف إضافي بس: بيخفي ويظهر كروت الطلبات اللي موجودة. مفيش تغيير في الطلبات ولا الداتابيز.
   لو حصل أي خطأ التطبيق بيشتغل زي ما هو. */
(function(){
  if(window.__cfOrdWh)return;window.__cfOrdWh=1;
  var SEL='',runs=0,timer=null,mo=null;
  var css='[data-cfw-hide]{display:none!important}'+
    '.cfw-bar{display:flex;gap:8px;overflow-x:auto;white-space:nowrap;padding:4px 0 10px;margin:0 0 6px;-webkit-overflow-scrolling:touch}'+
    '.cfw-bar button{flex:none;padding:8px 14px;border-radius:999px;font-size:14px}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  function ok(){try{return typeof ME!=='undefined'&&ME&&ME.role==='pharmacy'&&typeof TAB!=='undefined'&&TAB==='ord'}catch(e){return false}}
  function whOf(no){
    try{for(var i=0;i<ORD.length;i++){if(String(ORD[i].order_no)===String(no))return String(ORD[i].warehouse||'').trim()}}catch(e){}
    return '';
  }
  function cards(){
    var out=[],m=document.getElementById('main'); if(!m)return out;
    var bs=m.querySelectorAll('b');
    for(var i=0;i<bs.length;i++){
      var t=(bs[i].textContent||'').trim(),mm=/^طلب\s*#\s*(\d+)/.exec(t); if(!mm)continue;
      var c=bs[i].closest('.oc')||bs[i].closest('.item'); if(!c)continue;
      if(out.some(function(x){return x.el===c}))continue;
      var w=whOf(mm[1]); if(w)out.push({el:c,wh:w});
    }
    return out;
  }
  function run(){
    timer=null;
    if(++runs>5000){if(mo)mo.disconnect();return}
    try{
      var m=document.getElementById('main'),old=m&&m.querySelector('.cfw-bar');
      if(!ok()){if(old)old.remove();return}
      var cs=cards(); if(!cs.length){if(old)old.remove();return}
      var names=[],cnt={};
      cs.forEach(function(c){if(!cnt[c.wh]){cnt[c.wh]=0;names.push(c.wh)}cnt[c.wh]++});
      if(names.length<2){if(old)old.remove();cs.forEach(function(c){c.el.removeAttribute('data-cfw-hide')});return}
      if(SEL&&!cnt[SEL])SEL='';
      var sig=names.map(function(n){return n+':'+cnt[n]}).join('|')+'#'+SEL;
      var bar=old;
      if(!bar||bar.getAttribute('data-sig')!==sig){
        if(bar)bar.remove();
        bar=document.createElement('div');bar.className='cfw-bar';bar.setAttribute('data-sig',sig);
        var h='<button type="button" class="'+(SEL?'ghost':'')+'" data-cfw="">الكل ('+cs.length+')</button>';
        names.forEach(function(n){h+='<button type="button" class="'+(SEL===n?'':'ghost')+'" data-cfw="'+n.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')+'">'+n.replace(/&/g,'&amp;').replace(/</g,'&lt;')+' ('+cnt[n]+')</button>'});
        bar.innerHTML=h;
        cs[0].el.parentNode.insertBefore(bar,cs[0].el);
      }
      cs.forEach(function(c){
        var hide=SEL&&c.wh!==SEL;
        if(hide){if(!c.el.hasAttribute('data-cfw-hide'))c.el.setAttribute('data-cfw-hide','1')}
        else if(c.el.hasAttribute('data-cfw-hide'))c.el.removeAttribute('data-cfw-hide');
      });
    }catch(e){}
  }
  function sched(){if(!timer)timer=setTimeout(run,150)}
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('[data-cfw]'); if(!b)return;
    e.preventDefault();e.stopPropagation();
    SEL=b.getAttribute('data-cfw')||'';
    run();
  },true);
  mo=new MutationObserver(sched);
  mo.observe(document.body,{childList:true,subtree:true});
  setInterval(sched,1500);sched();
})();
