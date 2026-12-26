/* CosmoFast: cosmo-statement.js v2 - كشف حساب لكل صيدلية (شاشة المتجر ← الحسابات) + Excel حقيقي + شيت مبيعات كل الصيدليات + مسحوبات من المخازن. قراءة بس. */
(function(){try{
  var EJS='https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js';
  var q=function(s){return document.querySelector(s)};
  var E=function(s){s=(s==null?'':String(s));return (typeof esc==='function')?esc(s):s.replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  var N=function(v){return Number(v)||0};
  var money=function(n){return N(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})};
  var dt=function(s){try{return s?new Date(s).toLocaleString('en-GB',{dateStyle:'short',timeStyle:'short'}):''}catch(e){return ''}};
  var say=function(m){if(window.cfExcel&&window.cfExcel.note)return window.cfExcel.note(m);try{if(typeof toast==='function')toast(m);else alert(m)}catch(e){}};
  var isDel=function(o){return o&&(o.status==='delivered'||o.status==='done')};
  var pname=function(p){p=p||{};return p.business_name||p.name||p.email||'صيدلية'};
  var ST={a:null,orders:[],pays:[],payErr:false,busy:false};

  var css=document.createElement('style');
  css.textContent='#cs-ov{position:fixed;inset:0;background:#f4f7f6;z-index:100000;overflow:auto;direction:rtl;font-family:inherit;padding:12px 12px 80px}'
  +'.cs-t{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}.cs-t b{font-size:17px;color:#1F6F6B}'
  +'.cs-b{background:#1F6F6B;color:#fff;border:0;border-radius:10px;padding:9px 14px;font-weight:800;font-size:13px;margin:3px}'
  +'.cs-b.g{background:#fff;color:#1F6F6B;border:1.5px solid #1F6F6B}'
  +'.cs-k{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}.cs-k div{background:#fff;border-radius:12px;padding:10px;font-size:12px;text-align:center}.cs-k b{display:block;font-size:16px;color:#1F6F6B}'
  +'.cs-k .bal b{color:#b3261e}'
  +'.cs-h{font-weight:800;margin:14px 0 6px;font-size:14px}'
  +'.cs-r{display:flex;justify-content:space-between;gap:8px;background:#fff;border-radius:10px;padding:8px 10px;margin-bottom:5px;font-size:12px}'
  +'.cs-n{background:#fff3cd;color:#8a6100;border-radius:10px;padding:8px 10px;font-size:12px;margin:8px 0}';
  document.head.appendChild(css);

  function loadLib(){
    return new Promise(function(res,rej){
      if(window.ExcelJS) return res();
      var s=document.createElement('script'); s.src=EJS; s.onload=function(){window.ExcelJS?res():rej(new Error('nolib'))}; s.onerror=function(){rej(new Error('nolib'))};
      document.head.appendChild(s);
    });
  }
  async function getAccounts(){
    var r=await sb.rpc('admin_store_accounts',{}); if(r.error) throw r.error;
    return Array.isArray(r.data)?r.data:[];
  }
  async function getOrders(){
    var r=await sb.rpc('admin_store_orders',{p_limit:5000}); if(r.error) throw r.error;
    return Array.isArray(r.data)?r.data:[];
  }
  function mine(o,a){
    var pid=o.pharmacy_id||(o.pharmacy&&(o.pharmacy.id||o.pharmacy.pharmacy_id))||null;
    if(pid) return String(pid)===String(a.id);
    return pname(o.pharmacy)===a.name;
  }
  async function getPays(id){
    try{
      var r=await sb.from('store_commission_payments').select('amount,note,created_at').eq('pharmacy_id',id).order('created_at',{ascending:false});
      if(r.error) return {d:[],err:true};
      return {d:r.data||[],err:false};
    }catch(e){ return {d:[],err:true}; }
  }
  function stamp(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
  function hdr(row){
    row.eachCell(function(c){
      c.font={bold:true,color:{argb:'FFFFFFFF'}};
      c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF3B1F7A'}};
      c.alignment={horizontal:'center',vertical:'middle',wrapText:true};
    });
    row.height=24;
  }
  function sheet(wb,name){ return wb.addWorksheet(name,{views:[{rightToLeft:true}]}); }
  function save(wb,fname){
    if(window.cfExcel) return window.cfExcel.save(wb,fname);
    return wb.xlsx.writeBuffer().then(function(buf){
      var b=new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
      var u=URL.createObjectURL(b), a=document.createElement('a');
      a.href=u; a.download=fname.replace(/[\\\/:*?"<>|]/g,'-'); document.body.appendChild(a); a.click();
      setTimeout(function(){URL.revokeObjectURL(u);a.remove()},4000);
    });
  }


  /* ===== مسحوبات من المخازن (من نفس دوال كشف المخازن) ===== */
  function months(n){var r=[],d=new Date();for(var i=0;i<n;i++){var x=new Date(d.getFullYear(),d.getMonth()-i,1);r.push(x.getFullYear()+'-'+('0'+(x.getMonth()+1)).slice(-2))}return r}
  async function getWithdraw(ml){
    var all=[];
    for(var i=0;i<ml.length;i++){
      var m=ml[i];
      var s=await sb.rpc('admin_monthly_statement',{p_month:m+'-01'}); if(s.error) throw s.error;
      var ws=s.data||[];
      for(var j=0;j<ws.length;j++){
        var w=ws[j]; if(N(w.orders_count)<=0) continue;
        var r=await sb.rpc('admin_monthly_orders',{p_month:m+'-01',p_warehouse:w.warehouse_id}); if(r.error) throw r.error;
        (r.data||[]).forEach(function(x){ all.push({m:m,wh:w.warehouse||'',order_no:x.order_no,pharmacy:x.pharmacy||'',received_on:x.received_on,sales:N(x.sales)}); });
      }
    }
    return all;
  }
  function wdSheets(wb,rows,withPharm){
    var s=sheet(wb,'مسحوبات من المخازن');
    s.columns=withPharm?[{width:26},{width:10},{width:22},{width:14},{width:16},{width:16}]:[{width:10},{width:22},{width:14},{width:16},{width:16}];
    hdr(s.addRow(withPharm?['الصيدلية','الشهر','المخزن','رقم الطلب','تاريخ الاستلام','قيمة الطلب']:['الشهر','المخزن','رقم الطلب','تاريخ الاستلام','قيمة الطلب']));
    var vc=withPharm?6:5;
    rows.forEach(function(x){
      var base=[x.m,x.wh,String(x.order_no||''),String(x.received_on||'').slice(0,10),x.sales];
      var r=s.addRow(withPharm?[x.pharmacy].concat(base):base); r.getCell(vc).numFmt='#,##0.00';
    });
    if(rows.length){
      var tot=rows.reduce(function(a,x){return a+x.sales},0), col=withPharm?'F':'E';
      var lab=withPharm?['الإجمالي','','','','']:['الإجمالي','','',''];
      var tr=s.addRow(lab.concat([{formula:'SUM('+col+'2:'+col+(rows.length+1)+')',result:tot}])); tr.font={bold:true}; tr.getCell(vc).numFmt='#,##0.00';
    }
    var g={}; rows.forEach(function(x){ var k=(withPharm?x.pharmacy+'||':'')+x.wh; g[k]=g[k]||{p:x.pharmacy,w:x.wh,n:0,v:0}; g[k].n++; g[k].v+=x.sales; });
    var s2=sheet(wb,'ملخص المسحوبات');
    s2.columns=withPharm?[{width:26},{width:22},{width:10},{width:16}]:[{width:22},{width:10},{width:16}];
    hdr(s2.addRow(withPharm?['الصيدلية','المخزن','عدد الطلبات','إجمالي المسحوبات']:['المخزن','عدد الطلبات','إجمالي المسحوبات']));
    Object.keys(g).forEach(function(k){ var x=g[k]; var r=s2.addRow(withPharm?[x.p,x.w,x.n,x.v]:[x.w,x.n,x.v]); r.getCell(withPharm?4:3).numFmt='#,##0.00'; });
  }

  /* ===== كشف صيدلية واحدة ===== */
  async function openStmt(id){
    if(ST.busy) return; ST.busy=true; say('جاري تجهيز الكشف...');
    try{
      var res=await Promise.all([getAccounts(),getOrders(),getPays(id)]);
      var a=null; res[0].forEach(function(x){ if(String(x.id)===String(id)) a=x; });
      if(!a){ say('الصيدلية مش لاقيها'); return; }
      ST.a=a; ST.orders=res[1].filter(function(o){return isDel(o)&&mine(o,a)});
      ST.orders.sort(function(x,y){return new Date(x.delivered_at||x.created_at)-new Date(y.delivered_at||y.created_at)});
      ST.pays=res[2].d; ST.payErr=res[2].err;
      draw();
    }catch(e){ console.warn('cosmo-statement',e); say('تعذّر تحميل الكشف'); }
    finally{ ST.busy=false; }
  }
  function draw(){
    var a=ST.a; if(!a) return;
    var o=q('#cs-ov'); if(!o){ o=document.createElement('div'); o.id='cs-ov'; document.body.appendChild(o); }
    var h='<div class="cs-t"><b>📄 كشف حساب: '+E(a.name)+'</b><button class="cs-b g" data-cstx="1">إغلاق</button></div>';
    h+='<div class="cs-k"><div><b>'+E(a.orders)+'</b>طلبات اتسلّمت</div><div><b>'+money(a.sales)+'</b>مبيعات (منتجات)</div>'
      +'<div><b>'+money(a.commission)+'</b>العمولة ('+E(a.pct)+'%)</div><div><b>'+money(a.paid)+'</b>اللي استلمته</div>'
      +(N(a.returns_comm)?'<div><b>−'+money(a.returns_comm)+'</b>خصم مرتجعات</div>':'')
      +'<div class="bal" style="grid-column:1/-1"><b>'+money(a.balance)+' ج.م</b>المتبقي</div></div>';
    if(N(a.balance)<0) h+='<div class="cs-n">⚠️ المتبقي بالسالب: يعني المسجّل كدفعات أكبر من العمولة. راجع الدفعات تحت.</div>';
    h+='<div style="margin:8px 0"><label style="font-size:12px">مسحوبات المخازن في: <select id="cs-m" style="padding:6px;border-radius:8px">'+'<option value="all6">آخر 6 شهور</option>'+months(6).map(function(m){return '<option value="'+m+'">'+m+'</option>'}).join('')+'</select></label></div>'
    +'<button class="cs-b" data-cstxl="one">⬇️ تحميل Excel (مبيعات المتجر + مسحوبات المخازن)</button>';
    h+='<div class="cs-h">💵 الدفعات ('+ST.pays.length+')</div>';
    if(ST.payErr) h+='<div class="cs-n">مقدرتش أقرأ تفاصيل الدفعات (صلاحيات). الإجمالي فوق صحيح، والتفاصيل مش هتظهر في الكشف.</div>';
    else if(!ST.pays.length) h+='<div class="cs-r"><span>مفيش دفعات</span></div>';
    ST.pays.forEach(function(p){ h+='<div class="cs-r"><span>'+E(dt(p.created_at))+(p.note?' · '+E(p.note):'')+'</span><b>'+money(p.amount)+'</b></div>'; });
    h+='<div class="cs-h">📦 الطلبات المسلّمة ('+ST.orders.length+')</div>';
    if(!ST.orders.length) h+='<div class="cs-r"><span>مفيش طلبات مسلّمة</span></div>';
    ST.orders.forEach(function(x){
      h+='<div class="cs-r"><span><b>#'+E(x.order_no||x.id)+'</b><br>'+E(dt(x.delivered_at||x.created_at))+'</span><span style="text-align:left"><b>'+money(x.total)+'</b>'+(N(x.commission_amt)?'<br>عمولة '+money(x.commission_amt):'')+'</span></div>';
    });
    o.innerHTML=h;
  }
  async function excelOne(){
    var a=ST.a; if(!a) return say('اقفل الكشف وافتحه تاني'); if(ST.busy) return say('لسه بجهز الملف، استنى شوية'); ST.busy=true; say('جاري تجهيز ملف Excel...');
    try{
      var sel=q('#cs-m'), mv=sel?sel.value:'all6', ml=(mv==='all6')?months(6):[mv], wd=[], wdErr=false;
      try{ wd=(await getWithdraw(ml)).filter(function(x){return x.pharmacy===a.name}); }catch(e){ wdErr=true; console.warn('cosmo-statement wd',e); }
      await loadLib();
      var wb=new ExcelJS.Workbook(); wb.creator='CosmoFast';
      var s1=sheet(wb,'ملخص الحساب'); s1.columns=[{width:30},{width:22}];
      var t=s1.addRow(['كشف حساب: '+a.name]); t.font={bold:true,size:14,color:{argb:'FF3B1F7A'}}; s1.mergeCells('A1:B1');
      s1.addRow(['تاريخ الكشف',stamp()]);
      if(a.phone) s1.addRow(['الموبايل',String(a.phone)]);
      s1.addRow([]);
      var rows=[['نسبة العمولة %',N(a.pct)],['طلبات اتسلّمت',N(a.orders)],['مبيعات (منتجات)',N(a.sales)],['العمولة',N(a.commission)]];
      if(N(a.returns_comm)) rows.push(['خصم مرتجعات',-N(a.returns_comm)]);
      rows.push(['اللي استلمته',N(a.paid)]); rows.push(['المتبقي',N(a.balance)]);
      rows.forEach(function(r){ var x=s1.addRow(r); x.getCell(1).font={bold:true}; if(r[0]!=='نسبة العمولة %'&&r[0]!=='طلبات اتسلّمت') x.getCell(2).numFmt='#,##0.00'; });
      s1.lastRow.font={bold:true,color:{argb:'FFB3261E'}};
      var s2=sheet(wb,'الطلبات المسلّمة');
      s2.columns=[{width:14},{width:20},{width:14},{width:14},{width:12},{width:14}];
      hdr(s2.addRow(['رقم الطلب','تاريخ التسليم','الإجمالي','قيمة المنتجات','نسبة العمولة %','العمولة']));
      ST.orders.forEach(function(x){
        var r=s2.addRow([String(x.order_no||x.id),dt(x.delivered_at||x.created_at),N(x.total),(x.subtotal==null?null:N(x.subtotal)),(x.commission_pct==null?null:N(x.commission_pct)),N(x.commission_amt)]);
        r.getCell(3).numFmt='#,##0.00'; r.getCell(4).numFmt='#,##0.00'; r.getCell(6).numFmt='#,##0.00';
      });
      var n=ST.orders.length;
      if(n){
        var tc=ST.orders.reduce(function(s,x){return s+N(x.total)},0), cc=ST.orders.reduce(function(s,x){return s+N(x.commission_amt)},0);
        var tr=s2.addRow(['الإجمالي','',{formula:'SUM(C2:C'+(n+1)+')',result:tc},'','',{formula:'SUM(F2:F'+(n+1)+')',result:cc}]);
        tr.font={bold:true}; tr.getCell(3).numFmt='#,##0.00'; tr.getCell(6).numFmt='#,##0.00';
      }
      var s3=sheet(wb,'الدفعات'); s3.columns=[{width:22},{width:14},{width:30}];
      hdr(s3.addRow(['التاريخ','المبلغ','ملاحظة']));
      ST.pays.forEach(function(p){ var r=s3.addRow([dt(p.created_at),N(p.amount),p.note||'']); r.getCell(2).numFmt='#,##0.00'; });
      if(ST.pays.length){
        var pt=ST.pays.reduce(function(s,p){return s+N(p.amount)},0);
        var pr=s3.addRow(['الإجمالي',{formula:'SUM(B2:B'+(ST.pays.length+1)+')',result:pt},'']); pr.font={bold:true}; pr.getCell(2).numFmt='#,##0.00';
      }
      if(wdErr) say('مقدرتش أجيب مسحوبات المخازن، الملف فيه المتجر بس');
      else wdSheets(wb,wd,false);
      await save(wb,'كشف-حساب-'+a.name+'-'+stamp()+'.xlsx');
      if(!wdErr) say('اتحمّل الملف ✅');
    }catch(e){ console.warn('cosmo-statement',e); say('تعذّر عمل ملف Excel: '+(e&&e.message||e)); }
    finally{ ST.busy=false; }
  }

  /* ===== شيت مبيعات كل الصيدليات ===== */
  async function excelAll(){
    if(ST.busy) return; ST.busy=true; say('جاري تجهيز شيت المبيعات...');
    try{
      var pm=prompt('شهر مسحوبات المخازن (مثال 2026-12) أو سيبه فاضي لآخر 6 شهور:','')||'';
      var ml=/^\d{4}-\d{2}$/.test(pm.trim())?[pm.trim()]:months(6), wd=[], wdErr=false;
      try{ wd=await getWithdraw(ml); }catch(e){ wdErr=true; console.warn('cosmo-statement wd',e); }
      var res=await Promise.all([getAccounts(),getOrders(),loadLib()]);
      var acc=res[0], ords=res[1].filter(isDel);
      var wb=new ExcelJS.Workbook(); wb.creator='CosmoFast';
      var s1=sheet(wb,'ملخص الصيدليات');
      s1.columns=[{width:26},{width:16},{width:10},{width:10},{width:16},{width:14},{width:14},{width:14},{width:14}];
      hdr(s1.addRow(['الصيدلية','الموبايل','النسبة %','طلبات','مبيعات (منتجات)','العمولة','خصم مرتجعات','المدفوع','المتبقي']));
      acc.forEach(function(a){
        var r=s1.addRow([a.name||'',a.phone?String(a.phone):'',N(a.pct),N(a.orders),N(a.sales),N(a.commission),N(a.returns_comm),N(a.paid),N(a.balance)]);
        for(var c=5;c<=9;c++) r.getCell(c).numFmt='#,##0.00';
      });
      var n=acc.length;
      if(n){
        var sm=function(k){return acc.reduce(function(s,a){return s+N(a[k])},0)};
        var L=function(col){return 'SUM('+col+'2:'+col+(n+1)+')'};
        var tr=s1.addRow(['الإجمالي','','',{formula:L('D'),result:sm('orders')},{formula:L('E'),result:sm('sales')},{formula:L('F'),result:sm('commission')},{formula:L('G'),result:sm('returns_comm')},{formula:L('H'),result:sm('paid')},{formula:L('I'),result:sm('balance')}]);
        tr.font={bold:true}; for(var c=5;c<=9;c++) tr.getCell(c).numFmt='#,##0.00';
      }
      var s2=sheet(wb,'كل الطلبات المسلّمة');
      s2.columns=[{width:26},{width:14},{width:20},{width:20},{width:14},{width:14}];
      hdr(s2.addRow(['الصيدلية','رقم الطلب','تاريخ التسليم','العميل','الإجمالي','العمولة']));
      ords.sort(function(x,y){return new Date(y.delivered_at||y.created_at)-new Date(x.delivered_at||x.created_at)});
      ords.forEach(function(x){
        var r=s2.addRow([pname(x.pharmacy),String(x.order_no||x.id),dt(x.delivered_at||x.created_at),x.name||'',N(x.total),N(x.commission_amt)]);
        r.getCell(5).numFmt='#,##0.00'; r.getCell(6).numFmt='#,##0.00';
      });
      if(wdErr) say('مقدرتش أجيب مسحوبات المخازن، الملف فيه المتجر بس');
      else wdSheets(wb,wd,true);
      await save(wb,'مبيعات-الصيدليات-'+stamp()+'.xlsx');
      if(!wdErr) say('اتحمّل الملف ✅');
    }catch(e){ console.warn('cosmo-statement',e); say('تعذّر عمل الشيت'); }
    finally{ ST.busy=false; }
  }

  /* ===== حقن الأزرار في شاشة الحسابات ===== */
  function inject(){
    var ov=q('#as-ov'); if(!ov) return;
    var pays=ov.querySelectorAll('[data-aspay]');
    pays.forEach(function(b){
      var id=b.getAttribute('data-aspay');
      if(b.parentNode.querySelector('[data-cst="'+id+'"]')) return;
      var n=document.createElement('button'); n.type='button'; n.className='as-v'; n.style.marginInlineStart='6px';
      n.setAttribute('data-cst',id); n.textContent='📄 كشف حساب';
      b.insertAdjacentElement('afterend',n);
    });
    if(pays.length&&!ov.querySelector('[data-cstall]')){
      var a=document.createElement('button'); a.type='button'; a.className='as-v'; a.style.cssText='display:block;width:100%;margin:0 0 10px';
      a.setAttribute('data-cstall','1'); a.textContent='📊 شيت مبيعات كل الصيدليات (Excel)';
      var first=ov.querySelector('.as-c'); if(first) first.parentNode.insertBefore(a,first);
    }
  }
  var tm=null;
  new MutationObserver(function(){ clearTimeout(tm); tm=setTimeout(function(){try{inject()}catch(e){}},120); }).observe(document.body,{childList:true,subtree:true});

  window.addEventListener('click',function(e){
    var t=e.target.closest&&e.target.closest('[data-cst],[data-cstall],[data-cstx],[data-cstxl]'); if(!t) return;
    e.preventDefault();
    if(t.hasAttribute('data-cstx')){ var o=q('#cs-ov'); if(o) o.remove(); return; }
    if(t.hasAttribute('data-cstxl')) return excelOne();
    if(t.hasAttribute('data-cstall')) return excelAll();
    var id=t.getAttribute('data-cst'); if(id) openStmt(id);
  },true);
}catch(e){ console.warn('cosmo-statement',e); }})();
