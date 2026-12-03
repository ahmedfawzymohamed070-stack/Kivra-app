(function () {
  function isC(c) {
    return c && typeof c === "object" && typeof c.rpc === "function" && c.auth && typeof c.from === "function";
  }

  function client() {
    var names = ["sb", "supabaseClient", "supa", "db", "_sb", "client", "sbClient", "supabaseClient2", "SB", "supabase", "kv", "app"];
    for (var i = 0; i < names.length; i++) {
      try {
        var c = new Function("try{return " + names[i] + "}catch(e){return null}")();
        if (isC(c)) return c;
      } catch (e) {}
      try { if (isC(window[names[i]])) return window[names[i]]; } catch (e) {}
    }
    for (var k in window) {
      try { if (isC(window[k])) return window[k]; } catch (e) {}
    }
    return null;
  }

  var map = null, loading = false;

  function load(cb) {
    var c = client();
    if (!c || loading) return;
    loading = true;
    c.rpc("admin_wh_commissions").then(function (r) {
      loading = false;
      if (r && !r.error && Array.isArray(r.data)) { map = r.data; if (cb) cb(); }
    }, function () { loading = false; });
  }

  function findCard() {
    var els = document.querySelectorAll("h1,h2,h3,h4,b,strong,div,span");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.children.length === 0 && (el.textContent || "").indexOf("حسابات المخازن") > -1) {
        var p = el.parentElement, n = 0;
        while (p && n < 4 && p.offsetWidth < 250) { p = p.parentElement; n++; }
        return p || el.parentElement;
      }
    }
    return null;
  }

  function inject() {
    try {
      var card = findCard();
      if (!card || !map) return;
      map.forEach(function (w) {
        if (!w.business_name) return;
        if (card.querySelector('[data-cc="' + w.id + '"]')) return;
        var leaf = null, all = card.querySelectorAll("*");
        for (var i = 0; i < all.length; i++) {
          if (all[i].children.length === 0 && (all[i].textContent || "").trim() === w.business_name) { leaf = all[i]; break; }
        }
        if (!leaf) return;
        var box = document.createElement("div");
        box.setAttribute("data-cc", w.id);
        box.style.cssText = "display:flex;gap:8px;align-items:center;margin:8px 0;direction:rtl";
        var lab = document.createElement("span");
        lab.textContent = "نسبة خاصة %";
        lab.style.cssText = "font-size:14px;color:#241947";
        var inp = document.createElement("input");
        inp.type = "number"; inp.step = "0.1"; inp.min = "0"; inp.max = "100";
        inp.placeholder = "العامة";
        inp.value = w.pct === null || w.pct === undefined ? "" : w.pct;
        inp.style.cssText = "width:90px;padding:8px;border:1px solid #d9d3ee;border-radius:10px;font-size:16px";
        var btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = "حفظ";
        btn.style.cssText = "padding:8px 16px;border:0;border-radius:10px;background:#3B1F7A;color:#fff;font-size:15px";
        btn.onclick = function () {
          var c = client();
          if (!c) { alert("مفيش اتصال"); return; }
          var v = inp.value.trim();
          var num = v === "" ? null : Number(v);
          if (num !== null && (isNaN(num) || num < 0 || num > 100)) { alert("اكتب رقم من 0 لـ 100"); return; }
          btn.disabled = true;
          c.rpc("admin_set_wh_commission", { p_wh: w.id, p_pct: num }).then(function (r) {
            btn.disabled = false;
            if (r && r.error) { alert("حصل خطأ: " + r.error.message); return; }
            w.pct = num;
            alert(num === null ? "رجع للنسبة العامة" : "اتحفظت النسبة " + num + "%");
          }, function () { btn.disabled = false; alert("حصل خطأ في الاتصال"); });
        };
        box.appendChild(lab); box.appendChild(inp); box.appendChild(btn);
        var anchor = leaf.parentElement && leaf.parentElement !== card ? leaf.parentElement : leaf;
        anchor.parentElement.insertBefore(box, anchor.nextSibling);
      });
    } catch (e) {}
  }

  var tries = 0;
  setInterval(function () {
    tries++;
    if (!map) {
      if (!client() && tries === 8 && findCard() && !document.getElementById("cc-warn")) {
        var d = document.createElement("div");
        d.id = "cc-warn";
        d.textContent = "CC: مفيش اتصال بقاعدة البيانات";
        d.style.cssText = "background:#fee;color:#900;padding:6px;text-align:center;font-size:13px";
        var cd = findCard(); cd.insertBefore(d, cd.firstChild);
      }
      load(inject);
    } else inject();
  }, 1500);
})();
