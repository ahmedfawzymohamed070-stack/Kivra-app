/* bio-lock.js — قفل التطبيق بالبصمة (أو قفل الموبايل).
   إضافة جديدة فقط: مبتغيّرش أي وظيفة. لو حصل أي خطأ التطبيق بيشتغل زي ما هو.
   - زرار 🔐 صغير بيظهر بعد تسجيل الدخول لتفعيل / إلغاء القفل.
   - لما القفل يكون شغال: التطبيق بيطلب البصمة عند الفتح، وبعد ما تسيبه أكتر من 30 ثانية.
   - القفل على الجهاز ده بس. لو البصمة فشلت: زرار "دخول بالباسورد" بيعمل تسجيل خروج. */
(function () {
  try {
    if (window.__cfBio) return; window.__cfBio = 1;

    var KEY = 'cf_bio_cred', IDLE = 30000;
    var supported = !!(window.PublicKeyCredential && navigator.credentials && navigator.credentials.create && window.crypto);

    function b64(buf) {
      var b = new Uint8Array(buf), s = '';
      for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
      return btoa(s);
    }
    function unb64(s) {
      var r = atob(s), a = new Uint8Array(r.length);
      for (var i = 0; i < r.length; i++) a[i] = r.charCodeAt(i);
      return a;
    }
    function rnd(n) { return crypto.getRandomValues(new Uint8Array(n)); }
    function getCred() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
    function setCred(v) { try { if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); } catch (e) { } }
    function say(m) { try { if (typeof toast === 'function') { toast(m); return; } } catch (e) { } try { alert(m); } catch (e) { } }

    var css = document.createElement('style');
    css.textContent =
      '#cfbio-lock{position:fixed;inset:0;z-index:2147483000;background:#3B1F7A;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;direction:rtl;font-family:Cairo,system-ui,sans-serif;text-align:center}' +
      '#cfbio-lock .t{font-size:22px;font-weight:800}' +
      '#cfbio-lock .m{font-size:14px;opacity:.85;min-height:20px}' +
      '#cfbio-lock button{width:min(320px,100%);padding:14px;border:0;border-radius:14px;font-size:16px;font-weight:700;font-family:inherit}' +
      '#cfbio-lock .go{background:#FBBC0E;color:#241947}' +
      '#cfbio-lock .alt{background:rgba(255,255,255,.15);color:#fff;font-size:14px;font-weight:600}' +
      '#cfbio-btn{position:fixed;right:8px;bottom:150px;z-index:9500;width:38px;height:38px;border-radius:50%;border:0;background:#3B1F7A;color:#fff;font-size:18px;opacity:.9;box-shadow:0 2px 8px rgba(0,0,0,.25)}' +
      '#cfbio-sheet{position:fixed;inset:0;z-index:2147482000;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center;direction:rtl;font-family:Cairo,system-ui,sans-serif}' +
      '#cfbio-sheet .box{background:#fff;color:#17302E;width:100%;max-width:480px;border-radius:18px 18px 0 0;padding:18px 18px calc(18px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:10px}' +
      '#cfbio-sheet .h{font-size:17px;font-weight:800}' +
      '#cfbio-sheet .d{font-size:13.5px;line-height:1.7;color:#444}' +
      '#cfbio-sheet button{padding:13px;border:0;border-radius:12px;font-size:15px;font-weight:700;font-family:inherit}' +
      '#cfbio-sheet .on{background:#3B1F7A;color:#fff}' +
      '#cfbio-sheet .off{background:#fde8e8;color:#a11}' +
      '#cfbio-sheet .cl{background:#eee;color:#222}';
    document.head.appendChild(css);

    /* ---------- التحقق بالبصمة ---------- */
    async function verify() {
      var id = getCred();
      if (!id) return true;
      var r = await navigator.credentials.get({
        publicKey: {
          challenge: rnd(32),
          allowCredentials: [{ type: 'public-key', id: unb64(id), transports: ['internal'] }],
          userVerification: 'required',
          timeout: 60000
        }
      });
      return !!r;
    }

    /* ---------- شاشة القفل ---------- */
    function hideBtn(on) { var b = document.getElementById('cfbio-btn'); if (b) b.style.display = on ? 'none' : ''; }

    function showLock() {
      if (!getCred() || document.getElementById('cfbio-lock')) return;
      var d = document.createElement('div');
      d.id = 'cfbio-lock';
      d.innerHTML =
        '<div style="font-size:54px">🔐</div><div class="t">التطبيق مقفول</div>' +
        '<div class="m" id="cfbio-msg">استخدم بصمتك للفتح</div>' +
        '<button type="button" class="go" id="cfbio-go">🔓 افتح بالبصمة</button>' +
        '<button type="button" class="alt" id="cfbio-pw">دخول بالباسورد بدل البصمة</button>';
      document.documentElement.appendChild(d);
      hideBtn(true);

      var busy = false;
      async function tryUnlock() {
        if (busy) return; busy = true;
        var m = document.getElementById('cfbio-msg');
        try {
          if (await verify()) { d.remove(); hideBtn(false); busy = false; return; }
          if (m) m.textContent = 'لم يتم التحقق، جرّب تاني';
        } catch (e) {
          if (m) m.textContent = 'لم يتم التحقق، دوس "افتح بالبصمة" وجرّب تاني';
        }
        busy = false;
      }
      d.querySelector('#cfbio-go').onclick = tryUnlock;
      d.querySelector('#cfbio-pw').onclick = async function () {
        var m = document.getElementById('cfbio-msg');
        try {
          if (typeof sb === 'undefined' || !sb.auth) { if (m) m.textContent = 'تعذر تسجيل الخروج دلوقتي، جرّب البصمة'; return; }
          await sb.auth.signOut();
          setCred(null);
          location.reload();
        } catch (e) { if (m) m.textContent = 'تعذر تسجيل الخروج، تأكد من النت وجرّب تاني'; }
      };
      setTimeout(tryUnlock, 250);
    }

    /* ---------- القفل بعد الغياب ---------- */
    var hiddenAt = 0;
    document.addEventListener('visibilitychange', function () {
      try {
        if (document.hidden) { hiddenAt = Date.now(); return; }
        if (getCred() && hiddenAt && Date.now() - hiddenAt > IDLE) showLock();
      } catch (e) { }
    });

    /* ---------- تفعيل / إلغاء ---------- */
    async function enable() {
      try {
        var cred = await navigator.credentials.create({
          publicKey: {
            rp: { name: 'CosmoFast' },
            user: { id: rnd(16), name: 'cosmofast-user', displayName: 'CosmoFast' },
            challenge: rnd(32),
            pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
            authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' },
            timeout: 60000,
            attestation: 'none'
          }
        });
        if (cred && cred.rawId) { setCred(b64(cred.rawId)); say('تم تفعيل القفل بالبصمة ✅'); }
      } catch (e) {
        say('لم يتم التفعيل. اتأكد إن فيه بصمة أو قفل شاشة متفعّل على الموبايل');
      }
    }
    async function disable() {
      try {
        if (await verify()) { setCred(null); say('تم إلغاء القفل بالبصمة'); }
      } catch (e) { say('لازم تتحقق بالبصمة الأول عشان تلغي القفل'); }
    }

    function openSheet() {
      var old = document.getElementById('cfbio-sheet'); if (old) old.remove();
      var on = !!getCred();
      var s = document.createElement('div');
      s.id = 'cfbio-sheet';
      s.innerHTML =
        '<div class="box"><div class="h">🔐 القفل بالبصمة</div>' +
        '<div class="d">' + (on
          ? 'القفل شغال على الموبايل ده. التطبيق بيطلب البصمة عند الفتح وبعد ما تسيبه شوية.'
          : 'فعّل القفل عشان التطبيق يطلب بصمتك (أو قفل الموبايل) قبل ما يفتح. القفل على الموبايل ده بس.') + '</div>' +
        (on ? '<button type="button" class="off" data-a="off">إلغاء القفل</button>' : '<button type="button" class="on" data-a="on">تفعيل القفل بالبصمة</button>') +
        '<button type="button" class="cl" data-a="x">إغلاق</button></div>';
      s.addEventListener('click', async function (e) {
        var a = e.target.getAttribute && e.target.getAttribute('data-a');
        if (e.target === s || a === 'x') { s.remove(); return; }
        if (a === 'on') { s.remove(); await enable(); }
        else if (a === 'off') { s.remove(); await disable(); }
      });
      document.body.appendChild(s);
    }

    function ensureBtn() {
      try {
        var logged = (typeof ME !== 'undefined' && ME);
        var b = document.getElementById('cfbio-btn');
        if (!supported || !logged || document.getElementById('cfbio-lock')) { if (b && !logged) b.remove(); return; }
        if (b) return;
        b = document.createElement('button');
        b.id = 'cfbio-btn'; b.type = 'button'; b.textContent = '🔐';
        b.onclick = openSheet;
        document.body.appendChild(b);
      } catch (e) { }
    }
    setInterval(ensureBtn, 1500);

    /* ---------- قفل عند فتح التطبيق ---------- */
    if (supported && getCred()) showLock();
  } catch (e) { }
})();
