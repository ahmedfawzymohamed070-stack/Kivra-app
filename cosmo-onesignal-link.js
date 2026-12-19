/* cosmo-onesignal-link.js — بيربط الجهاز بحساب المستخدم في OneSignal (External ID = id الحساب، وtag اسمه role).
   عشان نقدر نبعت لصيدلية معينة أو لكل المخازن أو لكل العملاء. ما بيغيّر أي حاجة تانية في التطبيق.
   لو حصل أي خطأ بيتجاهله والتطبيق يكمل عادي. */
(function () {
  'use strict';
  if (window.__cfOsLink) return; window.__cfOsLink = 1;

  var last = null;

  function me() { try { return ME; } catch (e) { return null; } }

  function withOS(fn) {
    window.OneSignalDeferred = window.OneSignalDeferred || [];
    window.OneSignalDeferred.push(function (OS) { try { fn(OS); } catch (e) { } });
  }

  function sync() {
    var m = me();
    var id = m && m.id ? String(m.id) : '';
    if (id === last) return;
    if (last === null && !id) { last = id; return; }
    var role = m && m.role ? String(m.role) : '';
    last = id;
    withOS(async function (OS) {
      try {
        if (id) {
          await OS.login(id);
          OS.User.addTags({ role: role });
        } else {
          await OS.logout();
        }
      } catch (e) { }
    });
  }

  setTimeout(sync, 2500);
  setInterval(sync, 3000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) sync(); });
})();
