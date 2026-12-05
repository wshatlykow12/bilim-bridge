// Sayfa geçişleri (#/universities, #/how ...), reklam bannerları ve iletişim kartları
(function () {
  "use strict";
  var C = window.BB_CONFIG, PR = window.BB_PROMOS || [];
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var lang = function () { return document.documentElement.lang || "tk"; };

  // ---------------- ROUTER ----------------
  var PAGES = ["home", "universities", "programs", "scholarships", "guide", "life", "about", "matcher", "apply", "track", "agent", "contact", "news", "uni", "compare", "my", "account", "chat", "support", "program", "pcompare"];
  var ALIAS = { login: "account", giris: "account", destek: "support", help: "support", komek: "support", sohbet: "chat", hat: "chat", soz: "chat", programlar: "programs", bolumler: "programs", hunarler: "programs", program: "program", how: "guide", docs: "guide", faq: "guide", cost: "life", services: "life" };
  function parse() {
    var h = (location.hash || "").replace(/^#\/?/, "").split(/[?#]/)[0];
    var parts = h.split("/");
    if (ALIAS[parts[0]]) parts[0] = ALIAS[parts[0]];
    var page = PAGES.indexOf(parts[0]) > -1 ? parts[0] : "home";
    return { page: page, param: parts[1] || null };
  }
  function current() { return parse().page; }
  function route() {
    var page = current();
    $$("section[data-page]").forEach(function (s) {
      s.hidden = s.getAttribute("data-page").split(" ").indexOf(page) === -1;
    });
    var ha = document.getElementById("hdAcc"); if (ha) ha.classList.toggle("on", page === "account");
    $$("#nav a").forEach(function (a) {
      var on = a.getAttribute("href") === "#/" + (page === "home" ? "" : (page === "uni" || page === "compare") ? "universities" : (page === "program" || page === "pcompare") ? "programs" : page); a.classList.toggle("on", on); if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    document.body.setAttribute("data-route", page);
    window.scrollTo(0, 0);
    if (page === "home") startPromo(); else stopPromo();
    document.dispatchEvent(new CustomEvent("bb:route", { detail: parse() }));
  }
  // old-style anchors (#apply) -> new routes
  var legacy = { "#apply": "#/apply", "#unis": "#/universities", "#how": "#/how", "#cost": "#/cost", "#docs": "#/docs",
                 "#services": "#/services", "#faq": "#/faq", "#track": "#/track", "#agent": "#/agent", "#contact": "#/contact" };
  if (legacy[location.hash]) history.replaceState(null, "", legacy[location.hash]);
  window.addEventListener("hashchange", function () {
    if (legacy[location.hash]) { location.replace(legacy[location.hash]); return; }
    route();
  });

  // ---------------- PROMO CAROUSEL ----------------
  var idx = 0, timer = null;
  function pick(o) { return window.BB_pick(o, lang()); }
  function renderPromo() {
    var box = $("#promo"), dots = $("#promoDots");
    if (!box) return;
    if (!PR.length) { box.parentNode.parentNode.hidden = true; return; }
    box.innerHTML = ""; dots.innerHTML = "";
    PR.forEach(function (p, i) {
      var a = document.createElement("a");
      a.className = "slide " + (p.color || "green") + (i === idx ? " on" : "");
      a.href = p.link || "#/apply";
      var ic = document.createElement("span"); ic.className = "p-ico"; ic.textContent = p.icon || "⭐";
      var tx = document.createElement("div"); tx.className = "p-tx";
      var h = document.createElement("h3"); h.textContent = pick(p.title);
      var d = document.createElement("p"); d.textContent = pick(p.text);
      tx.appendChild(h); tx.appendChild(d);
      var c = document.createElement("span"); c.className = "p-cta"; c.textContent = pick(p.cta) + (document.documentElement.dir === "rtl" ? " ←" : " →");
      a.appendChild(ic); a.appendChild(tx); a.appendChild(c);
      box.appendChild(a);
      var dot = document.createElement("button"); dot.type = "button"; dot.setAttribute("aria-label", String(i + 1));
      if (i === idx) dot.className = "on";
      dot.onclick = function () { show(i); startPromo(); };
      dots.appendChild(dot);
    });
  }
  function show(i) {
    idx = (i + PR.length) % PR.length;
    $$("#promo .slide").forEach(function (s, j) { s.classList.toggle("on", j === idx); });
    $$("#promoDots button").forEach(function (d, j) { d.className = j === idx ? "on" : ""; });
  }
  function startPromo() { stopPromo(); if (!$("#promo")) return; if (PR.length > 1) timer = setInterval(function () { show(idx + 1); }, 5000); }
  function stopPromo() { if (timer) clearInterval(timer); timer = null; }
  // swipe on phones
  (function () {
    var x0 = null, box = $("#promo"); if (!box) return;
    box.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener("touchend", function (e) {
      if (x0 == null) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) { var rtl = document.documentElement.dir === "rtl"; show(idx + ((dx < 0) !== rtl ? 1 : -1)); startPromo(); }
    });
  })();

  // ---------------- CONTACT CARDS ----------------
  function fillContact() {
    $$("[data-cfg]").forEach(function (el) { el.textContent = C[el.getAttribute("data-cfg")] || ""; });
    if (!$("#ctTg")) return;
    $("#ctTg").href = "https://t.me/" + C.telegramUser; $("#ctTgV").textContent = "Telegram";
    $("#ctIg").href = "https://instagram.com/" + C.instagram; $("#ctIgV").textContent = "Instagram";
    $("#ctEm").href = "mailto:" + C.email; $("#ctEmV").textContent = "Gmail";
  }

  // privacy link must not change page
  var pv = $("#pvOpen");
  if (pv) pv.addEventListener("click", function (e) { e.preventDefault(); $("#privacy").open = true; $("#privacy").scrollIntoView({ behavior: "smooth" }); });

  document.addEventListener("bb:lang", function () { renderPromo(); fillContact(); });
  renderPromo(); fillContact(); route();
})();
