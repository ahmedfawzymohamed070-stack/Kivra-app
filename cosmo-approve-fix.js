/* cosmo-approve-fix.js v1 - يصلّح زرار موافقة/رفض في شاشة الحسابات (أدمن): بينادي الدالة مباشرة ويعرض نتيجة واضحة فوق الشاشة.
   للرجوع: امسح سطره من index.html. */
(function () {
  'use strict';
  if (window.__cfApprove) return; window.__cfApprove = 1;

  var busy = false, armed = null, armT = 0;

  function say(msg, bad) {
    var o = document.getElementById('cfap-msg');
    if (!o) {
      o = document.createElement('div'); o.id = 'cfap-msg';
      o.style.cssText = 'position:fixed;top:14px;left:12px;right:12px;z-index:2147483647;padding:14px 16px;border-radius:14px;font-size:16px;font-weight:700;text-align:center;box-shadow:0 6px 24px rgba(0,0,0,.3);direction:rtl';
      document.body.appendChild(o);
    }
    o.textContent = msg;
    o.style.background = bad ? '#c0392b' : '#1f7a4d';
    o.style.color = '#fff';
    o.style.display = 'block';
    clearTimeout(say.t);
    say.t = setTimeout(function () { o.style.display = 'none'; }, 5000);
  }

  function noLicense(btn) {
    var row = btn.closest('.item');
    return !!row && /لا توجد رخصة/.test(row.textContent || '');
  }

  window.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-act="setst"]') : null;
    if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation(); e.stopPropagation();
    if (busy) return;
    var id = b.getAttribute('data-id'), st = b.getAttribute('data-st');
    if (!id || !st) { say('الزرار ناقص بيانات', true); return; }

    // موافقة على حساب من غير رخصة: ضغطتين للتأكيد
    if (st === 'approved' && noLicense(b)) {
      if (armed !== b) {
        armed = b; clearTimeout(armT);
        var old = b.textContent; b.textContent = 'مفيش رخصة! اضغط تاني للتأكيد';
        armT = setTimeout(function () { armed = null; b.textContent = old; }, 5000);
        say('الحساب ده من غير رخصة. اضغط الزرار تاني لو متأكد.', true);
        return;
      }
    }
    armed = null;

    busy = true; b.disabled = true;
    say('جاري التنفيذ...');
    Promise.resolve(sb.rpc('set_account_status', { target: id, new_status: st })).then(function (r) {
      if (r && r.error) throw r.error;
      say(st === 'approved' ? 'تمت الموافقة ✅' : st === 'rejected' ? 'تم الرفض' : 'تم التحديث');
      try { if (typeof show === 'function') show('acct'); } catch (x) { }
    }).catch(function (err) {
      say('فشل: ' + ((err && (err.message || err.details)) || 'خطأ غير معروف'), true);
    }).then(function () { busy = false; b.disabled = false; });
  }, true);
})();
