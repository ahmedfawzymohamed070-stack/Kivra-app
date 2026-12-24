/* cosmo-profile-edit.js v2 — تعديل الاسم والموبايل من كارت «بيانات الحساب» (صيدلية / مخزن / عميل).
   v2: (١) لو الكارت فيه نموذج تعديل أصلًا (زي العميل: اسم وموبايل وعنوان) مبنضيفش نموذج تاني ولو اتضاف قبل كده بنشيله.
       (٢) النموذج بقى مخفي فعلًا لحد ما تدوس «تعديل» (كان ظاهر دايمًا لأن الستايل كان بيتغلب على hidden).
   مفيش تغيير في ملفات تانية ولا في الداتابيز. بيحدّث صف الحساب بتاعه هو بس. */
(function(){
  if(window.__cfProfEdit)return;window.__cfProfEdit=1;
  var runs=0,timer=null,mo=null,busy=false;
  var ROLES={pharmacy:1,warehouse:1,customer:1};
  var st=document.createElement('style');
  st.textContent='[data-cfe="box"] [hidden]{display:none!important}';
  document.head.appendChild(st);
  function E(s){return (typeof esc==='function')?esc(s==null?'':s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function digits(s){
    return String(s||'').replace(/[٠-٩]/g,function(d){return String(d.charCodeAt(0)-1632)})
      .replace(/[۰-۹]/g,function(d){return String(d.charCodeAt(0)-1776)});
  }
  function normPhone(s){
    var p=digits(s).replace(/[\s\-().]/g,'');
    if(/^\+?20(1[0125]\d{8})$/.test(p)) p='0'+p.replace(/^\+?20/,'');
    return p;
  }
  function validPhone(p){return /^\+?\d{8,15}$/.test(p)}
  function me(){try{return (typeof ME!=='undefined'&&ME&&ME.id&&ROLES[ME.role])?ME:null}catch(e){return null}}
  function accountCards(){
    var out=[],hs=document.querySelectorAll('.card h2');
    for(var i=0;i<hs.length;i++){
      if((hs[i].textContent||'').trim()==='بيانات الحساب'){var c=hs[i].closest('.card');if(c)out.push(c)}
    }
    return out;
  }
  /* هل الكارت فيه نموذج تعديل تاني غير بتاعنا؟ */
  function hasOwnForm(c){
    var ins=c.querySelectorAll('input,textarea,select');
    for(var i=0;i<ins.length;i++){ if(!ins[i].closest('[data-cfe="box"]')) return true; }
    return false;
  }
  function inject(){
    if(!me())return;
    var cs=accountCards();
    for(var i=0;i<cs.length;i++){
      var c=cs[i], mine=c.querySelector('[data-cfe="box"]');
      if(hasOwnForm(c)){ if(mine) mine.remove(); continue; }
      if(mine)continue;
      var box=document.createElement('div');
      box.setAttribute('data-cfe','box');
      box.innerHTML='<div class="row" style="margin-top:10px"><button type="button" class="ghost" data-cfe="open">✏️ تعديل الاسم والموبايل</button></div>'+
        '<div data-cfe="form" class="loc" hidden>'+
        '<label>الاسم<input data-cfe="n" maxlength="60" value="'+E(ME.business_name)+'"></label>'+
        '<label>رقم الموبايل<input data-cfe="p" type="tel" inputmode="tel" dir="ltr" value="'+E(ME.phone)+'"></label>'+
        '<div class="row"><button type="button" data-cfe="save">حفظ</button><button type="button" class="ghost" data-cfe="cancel">إلغاء</button></div></div>';
      c.appendChild(box);
    }
  }
  async function save(box){
    if(busy)return; busy=true;
    try{
      var n=box.querySelector('[data-cfe="n"]').value.replace(/\s+/g,' ').trim();
      var p=normPhone(box.querySelector('[data-cfe="p"]').value);
      if(n.length<2) throw new Error('اكتب الاسم (حرفين على الأقل)');
      if(n.length>60) throw new Error('الاسم طويل قوي');
      if(!validPhone(p)) throw new Error('رقم الموبايل غير صحيح. اكتب أرقام بس، مثال: 01012345678');
      if(n===(ME.business_name||'')&&p===(ME.phone||'')){toast('مفيش تغيير');return}
      var r=await sb.from('profiles').update({business_name:n,phone:p}).eq('id',ME.id).select('id');
      if(r.error){console.warn('profile-edit',r.error);throw new Error('مش مسموح تعدّل البيانات دلوقتي. كلّم الدعم.')}
      if(!r.data||!r.data.length) throw new Error('لم يتم الحفظ. مش مسموح تعدّل البيانات دلوقتي.');
      ME.business_name=n; ME.phone=p;
      toast('تم حفظ البيانات');
      await boot(TAB);
    }catch(e){toast(e.message||'حصل خطأ، حاول تاني')}
    finally{busy=false}
  }
  document.addEventListener('click',function(e){
    var el=e.target.closest&&e.target.closest('[data-cfe]'); if(!el)return;
    var a=el.getAttribute('data-cfe'),box=el.closest('[data-cfe="box"]'); if(!box)return;
    e.preventDefault();
    var f=box.querySelector('[data-cfe="form"]');
    if(a==='open'){f.hidden=false;el.parentNode.hidden=true}
    else if(a==='cancel'){
      f.hidden=true;box.querySelector('.row').hidden=false;
      box.querySelector('[data-cfe="n"]').value=ME.business_name||'';
      box.querySelector('[data-cfe="p"]').value=ME.phone||'';
    }
    else if(a==='save'){save(box)}
  });
  function sched(){if(!timer)timer=setTimeout(function(){timer=null;if(++runs>5000){if(mo)mo.disconnect();return}try{inject()}catch(e){}},200)}
  mo=new MutationObserver(sched);
  mo.observe(document.body,{childList:true,subtree:true});
  sched();
})();
