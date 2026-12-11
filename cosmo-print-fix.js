/* cosmo-print-fix.js — إصلاح طباعة إذن التسليم والإيصال (صفحة بيضا + مقاس A4).
   السبب: ملفين (receipt-pdf.js و order-print.js) كل واحد فيهم قاعدة طباعة بتخفي أي حاجة غير مستنده هو،
   فكل واحد بيخفي مستند التاني، والصفحة بتطلع بيضا. الملف ده بيظبط الاتنين من غير ما يلمسهم.
   شكل بس: مفيش أي وظيفة ولا بيانات بتتغيّر. لو حصل أي خطأ التطبيق بيشتغل زي ما هو. */
(function(){
  try{
    if(window.__cfPrintFix)return;window.__cfPrintFix=1;
    var css=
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
})();
