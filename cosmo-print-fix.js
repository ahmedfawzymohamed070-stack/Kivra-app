/* cosmo-print-fix.js — 1) إصلاح طباعة إذن التسليم والإيصال (صفحة بيضا + مقاس A4).
   السبب: ملفين (receipt-pdf.js و order-print.js) كل واحد فيهم قاعدة طباعة بتخفي أي حاجة غير مستنده هو،
   فكل واحد بيخفي مستند التاني، والصفحة بتطلع بيضا. الملف ده بيظبط الاتنين من غير ما يلمسهم.
   2) زرار «إذن تسليم» ما يتكررش عند المخزن: بنخلّي زرار order-print.js (اللي فيه الخصم) ونخفي التاني.
   3) قياس سرعة التحميل: بيظهر بس لو فتحت الموقع بـ ?perf=1 في آخر الرابط. من غير كده ما بيعملش حاجة.
   شكل وقياس بس: مفيش أي وظيفة ولا بيانات بتتغيّر. لو حصل أي خطأ التطبيق بيشتغل زي ما هو. */
(function(){
  try{
    if(window.__cfPrintFix)return;window.__cfPrintFix=1;
    var css=
    '.oc:has([data-act="oprint"]) .rcwrap{display:none!important}'+
    '#opr .opbar{background:#3B1F7A!important}'+
    '#opr .opbar .go{color:#3B1F7A!important}'+
    '#opr .sheet,#opr .sheet *{color:#111!important;background-image:none!important;box-shadow:none!important}'+
    '#opr .op-t,#opr .op-n b{color:#000!important}'+
    '#opr .op-h{border-bottom:2px solid #000!important}'+
    '#opr .op-b div{border:1px solid #bdbdbd!important;border-radius:4px!important}'+
    '#opr .op-tb th{background:#fff!important;border:1px solid #bdbdbd!important;border-bottom:2px solid #000!important;font-weight:800!important}'+
    '#opr .op-tb td{border:1px solid #bdbdbd!important}'+
    '#opr .op-tot{background:#fff!important;border-top:2px solid #000!important;border-bottom:1px solid #bdbdbd!important;border-radius:0!important}'+
    '#rcpt .rc-brand svg rect{fill:#3B1F7A!important}'+
    '@media print{'+
      '@page{size:A4 portrait;margin:12mm}'+
      'html,body{height:auto!important;overflow:visible!important;background:#fff!important}'+
      'body>#rcpt,body>#opr{display:block!important;position:static!important;overflow:visible!important;height:auto!important;background:#fff!important}'+
      'body>#rcpt.cf-nop,body>#opr.cf-nop{display:none!important}'+
      '#rcpt .rc-page,#opr .sheet{width:100%!important;max-width:none!important;margin:0!important;padding:0!important;box-sizing:border-box!important}'+
      '#rcpt table,#opr table{width:100%!important;table-layout:auto!important}'+
      '#rcpt thead,#opr thead{display:table-header-group}'+
      '#rcpt tr,#opr tr,#rcpt .rc-total,#opr .op-tot,#rcpt .rc-sign,#opr .op-sg,#rcpt .rc-drv{break-inside:avoid;page-break-inside:avoid}'+
      '#rcpt,#opr{-webkit-print-color-adjust:exact;print-color-adjust:exact}'+
    '}';
    var st=document.createElement('style');st.id='cf-print-fix';st.textContent=css;document.head.appendChild(st);
    window.addEventListener('beforeprint',function(){
      var o=[].slice.call(document.querySelectorAll('body>#rcpt,body>#opr'));
      o.forEach(function(el,i){if(i<o.length-1)el.classList.add('cf-nop')});
    });
    window.addEventListener('afterprint',function(){
      [].slice.call(document.querySelectorAll('.cf-nop')).forEach(function(el){el.classList.remove('cf-nop')});
    });
  }catch(e){}

  /* ===== قياس السرعة: افتح الموقع بـ ?perf=1 ===== */
  try{
    if(!/[?&]perf=1/.test(location.search))return;
    var LT=0,LN=0,ready=0,t0=performance.now();
    try{new PerformanceObserver(function(l){l.getEntries().forEach(function(e){LN++;LT+=e.duration})}).observe({type:'longtask',buffered:true})}catch(e){}
    var iv=setInterval(function(){
      try{
        var m=document.getElementById('main');
        if(!ready&&typeof ME!=='undefined'&&ME&&m&&!/جاري التحميل/.test(m.textContent||'')){ready=Math.round(performance.now());clearInterval(iv)}
      }catch(e){}
    },100);
    window.addEventListener('load',function(){
      setTimeout(function(){
        var nav=performance.getEntriesByType('navigation')[0]||{};
        var fcp=(performance.getEntriesByType('paint').filter(function(p){return p.name==='first-contentful-paint'})[0]||{}).startTime;
        var js=performance.getEntriesByType('resource').filter(function(r){return /\.js(\?|$)/.test(r.name)});
        var tot=0;js.forEach(function(r){tot+=(r.transferSize||r.encodedBodySize||0)});
        var big=js.slice().sort(function(a,b){return (b.decodedBodySize||0)-(a.decodedBodySize||0)}).slice(0,5);
        var slow=js.slice().sort(function(a,b){return (b.responseEnd-b.startTime)-(a.responseEnd-a.startTime)}).slice(0,5);
        var nm=function(r){return r.name.split('/').pop().split('?')[0]};
        var L=[
          'أول ظهور: '+Math.round(fcp||0)+' ms',
          'تحميل الصفحة كاملة: '+Math.round(nav.loadEventEnd||performance.now())+' ms',
          'جاهزية التطبيق (بعد الدخول): '+(ready?ready+' ms':'لسه'),
          'عدد ملفات JS: '+js.length+' · المنقول: '+Math.round(tot/1024)+' KB',
          'مهام تقيلة (>50ms): '+LN+' · إجماليها: '+Math.round(LT)+' ms',
          'أكبر الملفات: '+big.map(function(r){return nm(r)+' '+Math.round((r.decodedBodySize||0)/1024)+'KB'}).join(' | '),
          'أبطأ تحميل: '+slow.map(function(r){return nm(r)+' '+Math.round(r.responseEnd-r.startTime)+'ms'}).join(' | ')
        ];
        var d=document.createElement('div');
        d.style.cssText='position:fixed;left:8px;right:8px;bottom:8px;z-index:2147483647;background:#241947;color:#fff;border-radius:14px;padding:12px 14px;font:13px/1.8 system-ui,sans-serif;direction:rtl;max-height:60vh;overflow:auto';
        d.innerHTML='<b>قياس السرعة</b><br>'+L.map(function(x){return x.replace(/&/g,'&amp;').replace(/</g,'&lt;')}).join('<br>')+'<br><button type="button" style="margin-top:8px;padding:8px 14px;border:0;border-radius:10px;background:#FBBC0E;color:#241947;font-weight:700">إغلاق</button>';
        d.querySelector('button').onclick=function(){d.remove()};
        document.body.appendChild(d);
      },4000);
    });
  }catch(e){}
})();
