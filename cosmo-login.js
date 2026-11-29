(function () {
  var Y = "#FBBC0E", Y2 = "#F7A91B", P = "#3B1F7A", P2 = "#5B3AA6";
  var svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 800" preserveAspectRatio="none" style="width:100%;height:100%;display:block">' +
    '<rect width="400" height="800" fill="#FAF8F3"/>' +
    '<path d="M0 0H400V120C330 170 270 80 200 120C130 160 70 90 0 140Z" fill="' + Y + '"/>' +
    '<path d="M0 0H400V80C330 130 270 40 200 80C130 120 70 50 0 100Z" fill="' + Y2 + '"/>' +
    '<path d="M0 690C70 650 130 730 200 690C270 650 330 720 400 680V800H0Z" fill="' + P2 + '" opacity=".55"/>' +
    '<path d="M0 730C70 690 130 770 200 730C270 690 330 760 400 720V800H0Z" fill="' + P + '"/>' +
    '<path d="M0 775C80 745 140 800 220 770C300 740 350 790 400 765V800H0Z" fill="' + Y + '"/>' +
    '</svg>';

  function visible(el) {
    return !!(el && el.offsetParent !== null && el.offsetWidth > 0);
  }

  function findCard(inp) {
    var el = inp.parentElement, best = null, i = 0;
    while (el && el !== document.body && i < 8) {
      var cs = getComputedStyle(el);
      if (parseFloat(cs.borderTopLeftRadius) >= 16 && el.offsetWidth > 250) { best = el; break; }
      el = el.parentElement; i++;
    }
    return best || inp.closest("form") || inp.parentElement;
  }

  function on(card) {
    if (!document.getElementById("cosmo-login-bg")) {
      var bg = document.createElement("div");
      bg.id = "cosmo-login-bg";
      bg.style.cssText = "position:fixed;inset:0;z-index:0;pointer-events:none;";
      bg.innerHTML = svg;
      document.body.insertBefore(bg, document.body.firstChild);
    }
    card.style.position = "relative";
    card.style.zIndex = "1";
    card.style.overflow = "visible";
    card.style.maxHeight = "none";
    card.style.height = "auto";
    card.style.setProperty("background", "rgba(255,255,255,.96)", "important");
    card.style.setProperty("margin-top", "0", "important");
    if (!document.getElementById("cosmo-login-logo")) {
      var w = document.createElement("div");
      w.id = "cosmo-login-logo";
      w.style.cssText = "position:relative;z-index:1;text-align:center;margin:28px 0 16px;";
      w.innerHTML = '<img src="/icon-192.png" alt="CosmoFast" style="width:96px;height:96px;border-radius:24px;box-shadow:0 8px 24px rgba(59,31,122,.25)">';
      card.parentElement.insertBefore(w, card);
    }
    document.documentElement.style.setProperty("overflow-y", "auto", "important");
    document.body.style.setProperty("overflow-y", "auto", "important");
    document.body.style.setProperty("background", "transparent", "important");
  }

  function off() {
    var a = document.getElementById("cosmo-login-bg");
    if (a) a.remove();
    var b = document.getElementById("cosmo-login-logo");
    if (b) b.remove();
    document.body.style.removeProperty("background");
  }

  function tick() {
    try {
      var inp = document.querySelector('input[type="password"]');
      if (visible(inp)) on(findCard(inp)); else off();
    } catch (e) {}
  }

  setInterval(tick, 600);
  tick();
    var st = document.createElement("style");
  st.id = "cosmo-login-fix";
  st.textContent =
    "#cosmo-login-bg{z-index:0!important}" +
    "input[type=password]{position:relative}" +
    "#cosmo-login-logo~*,#cosmo-login-logo+*{position:relative;z-index:2}" +
    "#cosmo-login-logo+* a,#cosmo-login-logo+* button:not([type=submit]),#cosmo-login-logo+* span,#cosmo-login-logo+* label{color:#3B1F7A!important;opacity:1!important;visibility:visible!important}" +
    "#cosmo-login-logo+*{background:#fff!important;opacity:1!important}";
  document.head.appendChild(st);
})();
