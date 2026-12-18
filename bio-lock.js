/* bio-lock.js — الدخول بالبصمة من صفحة تسجيل الدخول.
   إضافة فقط: مبتغيّرش أي وظيفة. لو حصل أي خطأ التطبيق بيشتغل زي ما هو.
   1) أول ما تدخل بالإيميل والباسورد، بيظهر سؤال: "تفعيل الدخول بالبصمة؟".
   2) بعد التفعيل، تحت زرار الدخول بيظهر زرار "الدخول بالبصمة".
   3) الزرار بيطلب البصمة، وبعدين بيدخل بالبيانات المحفوظة على الموبايل ده بس. */
(function () {
  try {
    if (window.__cfBio2) return; window.__cfBio2 = 1;

    var KC = 'cf_bio_cred', KA = 'cf_bio_acc';
    var supported = !!(window.PublicKeyCredential && navigator.credentials && navigator.credentials.create && window.crypto);

    function b64(buf) { var b = new Uint8Array(buf), s = ''; for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s); }
    function unb64(s) { var r = atob(s), a = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) a[i] = r.charCodeAt(i); return a; }
    function rnd(n) { return crypto.getRandomValues(new Uint8Array(n)); }
    function lget(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function lset(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } }
    function enc(o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))); }
    function dec(s) { try { return JSON.parse(decodeURIComponent(escape(atob(s)))); } catch (e) { return null; } }
    function say(m) { try { if (typeof toast === 'function') { toast(m); return; } } catch (e) { } try { alert(m); } catch (e) { } }
    function vis(el) { return !!(el && el.offsetParent !== null); }
    function enabled() { return !!(lget(KC) && lget(KA)); }

    var css = document.createElement('style');
    css.textContent =
      '#cfbio-login{margin-top:12px;text-align:center}' +
      '#cfbio-login .bb{width:100%;display:flex;align-items:center;justify-content:center;gap:8px;padding:12px;border-radius:14px;border:1.5px solid #3B1F7A;background:#fff;color:#3B1F7A;font-size:15px;font-weight:700;font-family:inherit}' +
      '#cfbio-login .bm{font-size:12.5px;color:#a11;min-height:16px;margin-top:6px}' +
      '#cfbio-login .bx{background:none;border:0;color:#777;font-size:12px;margin-top:4px;text-decoration:underline;font-family:inherit}' +
      '#cfbio-sheet{position:fixed;inset:0;z-index:2147482000;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center;direction:rtl;font-family:Cairo,system-ui,sans-serif}' +
      '#cfbio-sheet .box{background:#fff;color:#17302E;width:100%;max-width:480px;border-radius:18px 18px 0 0;padding:20px 18px calc(18px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:10px;text-align:center}' +
      '#cfbio-sheet .h{font-size:18px;font-weight:800}' +
      '#cfbio-sheet .d{font-size:13.5px;line-height:1.7;color:#444}' +
      '#cfbio-sheet button{padding:13px;border:0;border-radius:12px;font-size:15px;font-weight:700;font-family:inherit}' +
      '#cfbio-sheet .on{background:#3B1F7A;color:#fff}' +
      '#cfbio-sheet .cl{background:#eee;color:#222}';
    document.head.appendChild(css);

    var ICON = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">' +
      '<path d="M5 10a7 7 0 0 1 14 0"/><path d="M8 20c-1-2-1-4-1-6a5 5 0 0 1 10 0c0 2 0 4 1 6"/>' +
      '<path d="M12 11v3c0 2 .4 3.6 1.2 5"/><path d="M9.5 14c0 2 .3 3.5 1 5"/><path d="M15 14.5c0 1.5.2 2.7.6 3.7"/></svg>';

    /* ---------- التحقق بالبصمة ---------- */
    async function verify() {
      var id = lget(KC); if (!id) return false;
      var r = await navigator.credentials.get({
        publicKey: {
          challenge: rnd(32),
          allowCredentials: [{ type: 'public-key', id: unb64(id), transports: ['internal'] }],
          userVerification: 'required', timeout: 60000
        }
      });
      return !!r;
    }

    /* ---------- إيجاد شاشة الدخول ---------- */
    function findLogin() {
      var pws = [].slice.call(document.querySelectorAll('input[type=password]')).filter(vis);
      if (pws.length !== 1) return null;           /* شاشة الدخول فيها باسورد واحد بس */
      var pw = pws[0], c = pw.parentElement;
      for (var i = 0; i < 6 && c; i++, c = c.parentElement) {
        var ins = [].slice.call(c.querySelectorAll('input')).filter(function (x) {
          return x !== pw && vis(x) && /^(email|text|tel)$/.test(x.type);
        });
        var btns = [].slice.call(c.querySelectorAll('button')).filter(function (b) {
          return vis(b) && /دخول/.test(b.textContent || '') && !b.closest('#cfbio-login');
        });
        if (ins.length && btns.length) {
          if (ins.length > 2) return null;          /* ده غالبًا نموذج إنشاء حساب */
          return { pw: pw, em: ins[0], btn: btns[0], box: c };
        }
      }
      return null;
    }

    function setVal(inp, v) {
      var d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
      d.set.call(inp, v);
      inp.dispatchEvent(new Event('input', { bubbles: true }));
      inp.dispatchEvent(new Event('change', { bubbles: true }));
    }

    /* ---------- زرار البصمة تحت زرار الدخول ---------- */
    function inject(li) {
      if (document.getElementById('cfbio-login')) return;
      var w = document.createElement('div');
      w.id = 'cfbio-login';
      w.innerHTML = '<button type="button" class="bb">' + ICON + '<span>الدخول بالبصمة</span></button>' +
        '<div class="bm" id="cfbio-m"></div><button type="button" class="bx">إلغاء الدخول بالبصمة</button>';
      li.btn.insertAdjacentElement('afterend', w);
      var busy = false;
      w.querySelector('.bb').onclick = async function () {
        if (busy) return; busy = true;
        var m = document.getElementById('cfbio-m');
        try {
          var acc = dec(lget(KA));
          if (!acc) { if (m) m.textContent = 'ادخل بالإيميل والباسورد وفعّل البصمة تاني'; busy = false; return; }
          if (await verify()) {
            var cur = findLogin() || li;
            setVal(cur.em, acc.e); setVal(cur.pw, acc.p);
            setTimeout(function () { try { cur.btn.click(); } catch (e) { } }, 150);
          } else if (m) m.textContent = 'لم يتم التحقق، جرّب تاني';
        } catch (e) { if (m) m.textContent = 'لم يتم التحقق، جرّب تاني'; }
        busy = false;
      };
      w.querySelector('.bx').onclick = function () {
        var ok = true; try { ok = confirm('إلغاء الدخول بالبصمة على الموبايل ده؟'); } catch (e) { }
        if (!ok) return;
        lset(KC, null); lset(KA, null); w.remove();
        say('تم إلغاء الدخول بالبصمة');
      };
    }

    /* ---------- سؤال التفعيل بعد الدخول ---------- */
    async function enable(email, pass) {
      try {
        var cred = await navigator.credentials.create({
          publicKey: {
            rp: { name: 'CosmoFast' },
            user: { id: rnd(16), name: 'cosmofast-user', displayName: 'CosmoFast' },
            challenge: rnd(32),
            pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
            authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' },
            timeout: 60000, attestation: 'none'
          }
        });
        if (cred && cred.rawId) {
          lset(KC, b64(cred.rawId)); lset(KA, enc({ e: email, p: pass }));
          say('تم تفعيل الدخول بالبصمة ✅');
        }
      } catch (e) {
        say('لم يتم التفعيل. اتأكد إن فيه بصمة أو قفل شاشة متفعّل على الموبايل');
      }
    }

    function askEnable(email, pass) {
      if (document.getElementById('cfbio-sheet')) return;
      var s = document.createElement('div');
      s.id = 'cfbio-sheet';
      s.innerHTML = '<div class="box"><div class="h">تفعيل الدخول بالبصمة؟</div>' +
        '<div class="d">المرة الجاية تدخل ببصمتك من غير ما تكتب الإيميل والباسورد. البيانات بتتحفظ على الموبايل ده بس، فاستخدمها على موبايلك الشخصي.</div>' +
        '<button type="button" class="on" data-a="on">تفعيل</button>' +
        '<button type="button" class="cl" data-a="x">مش دلوقتي</button></div>';
      s.addEventListener('click', async function (e) {
        var a = e.target.getAttribute && e.target.getAttribute('data-a');
        if (e.target === s || a === 'x') { s.remove(); return; }
        if (a === 'on') { s.remove(); await enable(email, pass); }
      });
      document.body.appendChild(s);
    }

    /* ---------- متابعة الشاشة ---------- */
    var last = { e: '', p: '' }, asked = false;
    function tick() {
      try {
        if (!supported) return;
        var li = findLogin();
        if (li) {
          asked = false;
          if (li.em.value) last.e = li.em.value;
          if (li.pw.value) last.p = li.pw.value;
          if (enabled()) inject(li);
          return;
        }
        var w = document.getElementById('cfbio-login'); if (w) w.remove();
        var logged = (typeof ME !== 'undefined' && ME);
        if (logged && last.p && last.e) {
          if (enabled()) {
            var acc = dec(lget(KA));            /* لو غيّرت الباسورد بنحدّثه */
            if (!acc || acc.e !== last.e || acc.p !== last.p) lset(KA, enc({ e: last.e, p: last.p }));
          } else if (!asked) {
            asked = true; askEnable(last.e, last.p);
          }
          last.p = '';
        }
      } catch (e) { }
    }
    setInterval(tick, 700);
  } catch (e) { }
})();
