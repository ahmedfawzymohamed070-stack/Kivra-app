(function(){
  if(window.__cfLogin)return;window.__cfLogin=1;
  var svg="<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1080 2400' preserveAspectRatio='none'>"+
  "<defs><linearGradient id='y' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#FBBC0E'/><stop offset='1' stop-color='#F7A91B'/></linearGradient>"+
  "<linearGradient id='p' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#5B3AA6'/><stop offset='1' stop-color='#3B1F7A'/></linearGradient></defs>"+
  "<rect width='1080' height='2400' fill='#FAF8F3'/>"+
  "<path d='M0 0H1080V760C900 840 780 640 560 720C340 800 200 900 0 780Z' fill='url(#y)'/>"+
  "<path d='M0 0H1080V560C880 640 740 480 540 540C340 600 180 700 0 600Z' fill='#FBBC0E' opacity='.55'/>"+
  "<path d='M0 1900C220 1800 360 2000 580 1930C800 1860 920 1760 1080 1850V2400H0Z' fill='#5B3AA6' opacity='.45'/>"+
  "<path d='M0 2060C200 1980 380 2150 600 2090C820 2030 940 1960 1080 2030V2400H0Z' fill='url(#p)'/>"+
  "</svg>";
  var url="url(\"data:image/svg+xml;utf8,"+encodeURIComponent(svg)+"\")";
  var P="body.cf-login .cf-card ";
  var css=
  "body.cf-login{background:"+url+" center/100% 100% no-repeat fixed !important;min-height:100vh}"+
  "body.cf-login .cf-card{background:#fff !important;border:1px solid #e6dff5 !important;border-radius:26px !important;box-shadow:0 14px 40px rgba(59,31,122,.16) !important;margin-bottom:96px !important;overflow:visible !important}"+
  "body.cf-login .cf-inner{background:transparent !important;box-shadow:none !important;border:0 !important;border-radius:0 !important}"+
  P+"label{color:#3B1F7A !important;font-weight:700 !important;font-size:14px !important}"+
  P+"input:not([type=checkbox]):not([type=radio]):not([type=file]),"+P+"select,"+P+"textarea{background:#fff !important;border:1.5px solid #d6ccee !important;border-radius:14px !important;color:#241947 !important;font-size:16px !important;min-height:46px !important;box-shadow:none !important;outline:none !important}"+
  P+"input:focus,"+P+"select:focus,"+P+"textarea:focus{border-color:#5B3AA6 !important;box-shadow:0 0 0 3px rgba(91,58,166,.18) !important}"+
  P+".cf-primary{display:block !important;width:100% !important;box-sizing:border-box !important;background:linear-gradient(135deg,#3B1F7A,#5B3AA6) !important;color:#fff !important;border:0 !important;border-radius:14px !important;padding:14px 16px !important;font-size:17px !important;font-weight:800 !important;text-align:center !important;text-decoration:none !important;box-shadow:0 8px 20px rgba(59,31,122,.28) !important;margin-top:14px !important}"+
  P+".cf-primary *{color:#fff !important}"+
  P+".cf-secondary{display:block !important;width:100% !important;box-sizing:border-box !important;background:#fff !important;color:#3B1F7A !important;border:2px solid #5B3AA6 !important;border-radius:14px !important;padding:13px 16px !important;font-size:16px !important;font-weight:800 !important;text-align:center !important;text-decoration:none !important;margin-top:12px !important}"+
  "#cf-login-logo{text-align:center;margin:28px auto 18px}"+
  "#cf-login-logo img{width:92px;height:92px;border-radius:24px;box-shadow:0 8px 24px rgba(59,31,122,.25)}"+
  "#cf-login-logo div{margin-top:10px;font-size:26px;font-weight:800;color:#3B1F7A;letter-spacing:.5px}";
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  var cur=null,runs=0,timer=null,iv=null,mo=null;
  function visible(el){return !!(el&&el.offsetParent!==null)}
  function off(){
    if(!cur&&!document.body.classList.contains('cf-login'))return;
    document.body.classList.remove('cf-login');
    var a=document.querySelectorAll('.cf-card,.cf-inner');
    for(var i=0;i<a.length;i++){a[i].classList.remove('cf-card');a[i].classList.remove('cf-inner')}
    var l=document.getElementById('cf-login-logo');if(l)l.remove();
    cur=null;
  }
  function run(){
    timer=null;
    if(++runs>3000){if(mo)mo.disconnect();if(iv)clearInterval(iv);return}
    try{
      var pw=document.querySelector('input[type=password]');
      if(!visible(pw)){off();return}
      var vw=window.innerWidth,chain=[],el=pw.parentElement;
      while(el&&el!==document.body&&el!==document.documentElement){chain.push(el);el=el.parentElement}
      var card=null;
      for(var i=0;i<chain.length;i++){if(chain[i].getBoundingClientRect().width<vw-8)card=chain[i]}
      if(!card)return;
      if(!document.body.classList.contains('cf-login'))document.body.classList.add('cf-login');
      if(card!==cur){
        var old=document.querySelectorAll('.cf-card,.cf-inner');
        for(var o=0;o<old.length;o++){old[o].classList.remove('cf-card');old[o].classList.remove('cf-inner')}
        for(var j=0;j<chain.length;j++){if(chain[j]===card)break;chain[j].classList.add('cf-inner')}
        card.classList.add('cf-card');
        var ol=document.getElementById('cf-login-logo');if(ol)ol.remove();
        cur=card;
      }
      var items=card.querySelectorAll('button,a,[role=button]');
      for(var k=0;k<items.length;k++){
        var it=items[k],t=(it.textContent||'').replace(/\s+/g,' ').trim();
        if(t==='دخول'||t==='إنشاء حساب'){if(!it.classList.contains('cf-primary'))it.classList.add('cf-primary')}
        else if(t==='إنشاء حساب جديد'||t==='تسجيل الدخول'||t.indexOf('لديك حساب')>-1||t.indexOf('عندي حساب')>-1){if(!it.classList.contains('cf-secondary'))it.classList.add('cf-secondary')}
      }
      if(!document.getElementById('cf-login-logo')&&card.parentNode){
        var d=document.createElement('div');d.id='cf-login-logo';
        d.innerHTML="<img src='/icon-512.png' alt='CosmoFast'><div>CosmoFast</div>";
        card.parentNode.insertBefore(d,card);
      }
    }catch(e){}
  }
  function schedule(){if(!timer)timer=setTimeout(run,cur?300:0)}
  mo=new MutationObserver(schedule);
  mo.observe(document.documentElement,{childList:true,subtree:true});
  iv=setInterval(schedule,1500);
  schedule();
})();

/* ===== v2: رسائل دخول وتسجيل واضحة + حفظ الباسورد + إعادة إرسال رابط التأكيد =====
   قبل كده أي فشل دخول كان بيظهر «الإيميل أو الباسورد غلط» حتى لو السبب إن الإيميل لسه ماتأكدش.
   لو حصل أي خطأ بيفضل التطبيق زي ما هو. للرجوع: ارجع للنسخة القديمة من الملف. */
(function(){
  if(window.__cfLoginFix)return;window.__cfLoginFix=1;
  var last=null;
  function rec(r,email){
    last=(r&&r.error)?{m:String(r.error.message||''),email:email,t:Date.now()}:null;
  }
  function wrapAuth(){
    try{
      if(typeof sb==='undefined'||!sb.auth||sb.auth.__cfw)return;
      var fi=sb.auth.signInWithPassword.bind(sb.auth);
      sb.auth.signInWithPassword=async function(c){var r=await fi(c);rec(r,c&&c.email);return r};
      var fs=sb.auth.signUp.bind(sb.auth);
      sb.auth.signUp=async function(c){var r=await fs(c);rec(r,c&&c.email);return r};
      sb.auth.__cfw=1;
    }catch(e){}
  }
  function mapMsg(m){
    m=(m||'').toLowerCase();
    if(m.indexOf('not confirmed')>-1)return 'الإيميل ده لسه ماتأكدش. افتح إيميلك (وشوف Spam) واضغط رابط التأكيد.';
    if(m.indexOf('already')>-1&&m.indexOf('regist')>-1)return 'الإيميل ده مسجّل قبل كده. جرّب تدخل بيه.';
    if(m.indexOf('rate limit')>-1||m.indexOf('too many')>-1)return 'محاولات كتير. استنى دقيقة وحاول تاني.';
    if(m.indexOf('sending')>-1&&m.indexOf('email')>-1)return 'تعذّر إرسال رسالة التأكيد دلوقتي. جرّب بعد شوية.';
    if(m.indexOf('fetch')>-1||m.indexOf('network')>-1)return 'مفيش اتصال بالإنترنت. اتأكد وحاول تاني.';
    return null;
  }
  function wrapToast(){
    try{
      if(typeof window.toast!=='function'||window.toast.__cf)return;
      var ot=window.toast;
      var nt=function(m){
        var args=arguments;
        if(last&&Date.now()-last.t<4000){
          var x=mapMsg(last.m),em=last.email;last=null;
          if(x){args=[x];if(/لسه ماتأكدش/.test(x)||/مسجّل قبل/.test(x))setTimeout(function(){offerResend(em)},200)}
        }
        return ot.apply(this,args);
      };
      nt.__cf=1;window.toast=nt;
    }catch(e){}
  }
  function offerResend(email){
    try{
      var f=document.querySelector('#af')||document.querySelector('form');
      if(!f||document.getElementById('cfrs')||!email)return;
      var b=document.createElement('button');
      b.type='button';b.id='cfrs';b.className='ghost cf-secondary';
      b.textContent='ابعتلي رابط التأكيد تاني';
      b.onclick=async function(){
        b.disabled=true;
        try{
          var r=await sb.auth.resend({type:'signup',email:email});
          window.toast(r.error?'تعذّر الإرسال دلوقتي، جرّب بعد شوية':'اتبعت رابط التأكيد. افتح إيميلك (وشوف Spam).');
        }catch(e){window.toast('تعذّر الإرسال دلوقتي، جرّب بعد شوية')}
        setTimeout(function(){b.disabled=false},30000);
      };
      f.appendChild(b);
    }catch(e){}
  }
  function tune(){
    wrapAuth();wrapToast();
    document.querySelectorAll('input[type=email]').forEach(function(i){
      if(i.__cf)return;i.__cf=1;
      i.setAttribute('autocomplete','email');i.setAttribute('name','email');
      i.setAttribute('autocapitalize','none');i.setAttribute('autocorrect','off');i.setAttribute('spellcheck','false');
    });
    document.querySelectorAll('input[type=password]').forEach(function(i){
      if(i.__cf)return;i.__cf=1;
      var su=!!(i.form&&i.form.querySelector('#role'));
      i.setAttribute('autocomplete',su?'new-password':'current-password');i.setAttribute('name','password');
    });
  }
  var t=null;
  try{new MutationObserver(function(){clearTimeout(t);t=setTimeout(tune,150)}).observe(document.body,{childList:true,subtree:true})}catch(e){}
  tune();
})();
