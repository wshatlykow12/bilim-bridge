// Ana sayfa + Hünärler + Talyp haky + Saýlaýjy + Habarlar abunalygy
(function () {
  "use strict";
  var C = window.BB_CONFIG, U = window.BB_UNIVERSITIES, P = window.BB_PROGRAMS, TS = window.BB_TESTIMONIALS || [];
  var $ = function (s) { return document.querySelector(s); };
  var t = function (k, v) { return window.BB_t(k, v); };
  var lang = function () { return document.documentElement.lang || "tk"; };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function opt(v, txt) { var o = document.createElement("option"); o.value = v; o.textContent = txt; return o; }
  function pick(o) { return window.BB_pick(o, lang()); }
  var PROGS = P.filter(function (p) { return p !== "other"; });
  var LEVELS = [["associate", "lv_assoc"], ["bachelor", "lv_bach"], ["master", "lv_master"]];
  var PALETTE = [["#0B7A4B", "#05462B"], ["#1C6E8C", "#0E3A4D"], ["#7A5A12", "#3E2D08"], ["#5B3F8C", "#2C1E47"], ["#8C2F39", "#47171D"], ["#2F6B3A", "#16361C"]];

  // ---------- university artwork (used when no photo) ----------
  var SVGNS = "http://www.w3.org/2000/svg", artSeq = 0;
  function svgEl(tag, attrs) { var e = document.createElementNS(SVGNS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); return e; }
  function uniArt(u, i) {
    if (u.photo) { var img = el("img"); img.alt = u.name; img.width = 640; img.height = 360; if (window.BB_fastImg) window.BB_fastImg(img, u.photo, window.BB_thumb); else { img.src = u.photo; img.loading = "lazy"; } return img; }
    var c = PALETTE[i % PALETTE.length], gid = "ug" + u.id + "_" + (++artSeq);
    var s = svgEl("svg", { viewBox: "0 0 300 170", "aria-hidden": "true", preserveAspectRatio: "xMidYMid slice" });
    var d = svgEl("defs", {}), g = svgEl("linearGradient", { id: gid, x1: "0", y1: "0", x2: "1", y2: "1" });
    g.appendChild(svgEl("stop", { offset: "0", "stop-color": c[0] })); g.appendChild(svgEl("stop", { offset: "1", "stop-color": c[1] }));
    d.appendChild(g); s.appendChild(d);
    s.appendChild(svgEl("rect", { width: "300", height: "170", fill: "url(#" + gid + ")" }));
    s.appendChild(svgEl("circle", { cx: "240", cy: "40", r: "60", fill: "#fff", opacity: ".06" }));
    // campus silhouette
    s.appendChild(svgEl("path", { fill: "#fff", opacity: ".16", d: "M0 170V120h30V95h40v25h20V70l30-22 30 22v50h25V88h45v32h20v-20h30v20h30v50Z" }));
    s.appendChild(svgEl("path", { fill: "#fff", opacity: ".28", d: "M110 170v-62l40-28 40 28v62Zm24 0v-26h32v26Z" }));
    var badge = svgEl("g", { transform: "translate(150 148)" });
    badge.appendChild(svgEl("circle", { r: "24", fill: "#fff" }));
    badge.appendChild(svgEl("path", { d: "M0 -11 15 -4 0 3 -15 -4Z", fill: c[1] }));
    badge.appendChild(svgEl("path", { d: "M-8 0v6c0 3 16 3 16 0V0L0 3Z", fill: c[1] }));
    badge.appendChild(svgEl("path", { d: "M-15 12h30", stroke: "#D9A928", "stroke-width": "3", "stroke-linecap": "round" }));
    s.appendChild(badge);
    return s;
  }

  // ---------- hero search ----------
  function fillSearch() {
    var d = $("#sDept"), l = $("#sLevel"), dv = d.value, lv = l.value;
    d.innerHTML = ""; d.appendChild(opt("", t("srch_dept")));
    PROGS.forEach(function (p) { d.appendChild(opt(p, t("p_" + p))); }); d.value = dv;
    l.innerHTML = ""; l.appendChild(opt("", t("srch_level")));
    LEVELS.forEach(function (x) { l.appendChild(opt(x[0], t(x[1]))); }); l.value = lv;
  }
  $("#heroSearch").addEventListener("submit", function (e) {
    e.preventDefault();
    window.BB_UP.set({ q: $("#sq").value, prog: $("#sDept").value, level: $("#sLevel").value });
    location.hash = "#/universities";
  });

  // ---------- featured carousel ----------
  function photoCard(u, i) {
    var a = el("a", "pc"); a.href = "#/uni/" + u.id;
    var m = el("div", "pc-media"); m.appendChild(uniArt(u, i));
    if (u.tmRecognized === true) m.appendChild(el("span", "pc-badge", t("badge_rec")));
    if (u.photo && u.photoCredit) { var cr = el("span", "pc-cred", "© " + u.photoCredit.author + " · " + u.photoCredit.license); m.title = cr.textContent; m.appendChild(cr); }
    a.appendChild(m);
    var b = el("div", "pc-body");
    b.appendChild(el("h3", null, (window.BB_uname ? window.BB_uname(u) : u.name)));
    b.appendChild(el("span", "pc-city", "📍 " + u.city));
    b.appendChild(el("span", "pc-more", t("u_more") + (document.documentElement.dir === "rtl" ? " ←" : " →")));
    a.appendChild(b);
    return a;
  }
  function renderFeatured() {
    var box = $("#featList"); box.innerHTML = "";
    U.filter(function (u) { return u.curated; }).sort(function (a, b) {
      return (!!b.photo * 4 + !!b.agreement * 2 + !!b.tmPayment) - (!!a.photo * 4 + !!a.agreement * 2 + !!a.tmPayment);
    }).forEach(function (u, i) { box.appendChild(photoCard(u, i)); });
  }
  function scrollCar(dir) {
    var box = $("#featList"), card = box.querySelector(".pc"); if (!card) return;
    var rtl = document.documentElement.dir === "rtl";
    box.scrollBy({ left: (card.offsetWidth + 16) * dir * (rtl ? -1 : 1), behavior: "smooth" });
  }
  document.querySelector(".fu .prev").addEventListener("click", function () { scrollCar(-1); });
  document.querySelector(".fu .next").addEventListener("click", function () { scrollCar(1); });

  // ---------- testimonials (real only) ----------
  function renderTestimonials() {
    var box = $("#tsList"); box.innerHTML = "";
    if (!TS.length) {
      var e = el("div", "ts-empty");
      e.appendChild(el("div", "ts-empty-ico", "🎓"));
      var tx = el("div"); tx.appendChild(el("h3", null, t("ts_empty_t"))); tx.appendChild(el("p", null, t("ts_empty_d")));
      e.appendChild(tx);
      var b = el("a", "btn btn-gold", t("cta2_btn")); b.href = "#/apply"; e.appendChild(b);
      box.appendChild(e); return;
    }
    TS.forEach(function (x) {
      var c = el("figure", "ts-card");
      var head = el("figcaption", "ts-head");
      if (x.photo) { var img = el("img"); img.src = x.photo; img.alt = ""; img.width = 48; img.height = 48; head.appendChild(img); }
      else head.appendChild(el("span", "ts-av", (x.name || "?")[0]));
      var who = el("div"); who.appendChild(el("b", null, x.name || "")); who.appendChild(el("span", null, x.country || "")); head.appendChild(who);
      c.appendChild(el("blockquote", null, "“" + pick(x.text) + "”"));
      c.appendChild(head); box.appendChild(c);
    });
  }

  // ---------- programs page ----------
  var PICON = { med: "🩺", dent: "🦷", pharm: "💊", eng: "⚙️", it: "💻", bus: "📈", arch: "🏛️", law: "⚖️", psy: "🧠", nurse: "🏥",
    health: "❤️‍🩹", vet: "🐾", aviation: "✈️", maritime: "⚓", tech: "🔧", pol: "🌐", edu: "📚", lang: "🗣️", media: "🎙️",
    art: "🎨", tour: "🍽️", sport: "⚽", sci: "🔬", agri: "🌾", social: "📜", theo: "🕌" };
  function renderPrograms() {
    var box = $("#progGrid"); if (!box) return; box.innerHTML = "";   // Programlar sayfası artık js/programs.js
    PROGS.forEach(function (p) {
      var n = U.filter(function (u) { return u.programs.indexOf(p) > -1; }).length;
      var a = el("a", "pg-card"); a.href = "#/universities";
      a.appendChild(el("span", "pg-ico", PICON[p] || "🎓"));
      a.appendChild(el("b", null, t("p_" + p)));
      a.appendChild(el("span", "pg-n", t("pg_count", { n: n })));
      a.addEventListener("click", function () {
        window.BB_UP.set({ prog: p });
      });
      box.appendChild(a);
    });
  }

  // ---------- scholarships page ----------
  function renderScholarUnis() {
    var box = $("#scUnis"); box.innerHTML = "";
    U.filter(function (u) { return u.curated && u.features && (u.features.indexOf("scholarship") > -1 || u.features.indexOf("lowFee") > -1); })
      .forEach(function (u) {
        var a = el("a", "sc-uni"); a.href = "#/uni/" + u.id;
        a.appendChild(el("b", null, (window.BB_uname ? window.BB_uname(u) : u.name)));
        a.appendChild(el("span", null, t(u.features.indexOf("lowFee") > -1 ? "ft_lowFee" : "ft_scholarship")));
        box.appendChild(a);
      });
  }

  // ---------- matcher ----------
  var PRI = [["rec", "pr_rec"], ["pay", "f_pay"], ["hospital", "ft_hospital"], ["dorm", "ft_dorm"], ["english", "ft_english"], ["scholarship", "ft_scholarship"], ["lowFee", "ft_lowFee"]];
  function fillMatcher() {
    var sp = $("#mtProg"), sc = $("#mtCity"), pv = sp.value, cv = sc.value;
    sp.innerHTML = ""; sp.appendChild(opt("", t("mt_any"))); PROGS.forEach(function (p) { sp.appendChild(opt(p, t("p_" + p))); }); sp.value = pv;
    sc.innerHTML = ""; sc.appendChild(opt("", t("mt_any")));
    U.map(function (u) { return u.city; }).filter(function (c, i, a) { return a.indexOf(c) === i; }).forEach(function (c) { sc.appendChild(opt(c, c)); });
    sc.value = cv;
    var box = $("#mtPri"), checked = {};
    Array.prototype.forEach.call(box.querySelectorAll("input:checked"), function (i) { checked[i.value] = true; });
    box.innerHTML = "";
    PRI.forEach(function (x) {
      var l = el("label", "chip"), i = el("input"); i.type = "checkbox"; i.value = x[0]; i.checked = !!checked[x[0]];
      l.appendChild(i); l.appendChild(el("span", null, t(x[1]))); box.appendChild(l);
    });
  }
  function runMatcher() {
    var prog = $("#mtProg").value, city = $("#mtCity").value;
    var pri = Array.prototype.map.call(document.querySelectorAll("#mtPri input:checked"), function (i) { return i.value; });
    var max = (prog ? 3 : 0) + (city ? 2 : 0) + pri.length;
    var res = U.map(function (u) {
      var s = 0;
      if (prog && u.programs.indexOf(prog) > -1) s += 3;
      if (city && u.city === city) s += 2;
      pri.forEach(function (p) {
        if (p === "rec" ? u.tmRecognized === true : p === "pay" ? u.tmPayment === true : (u.features || []).indexOf(p) > -1) s += 1;
      });
      return { u: u, pct: max ? Math.round(s / max * 100) : 100, must: !prog || u.programs.indexOf(prog) > -1 };
    }).filter(function (r) { return r.must; }).sort(function (a, b) { return b.pct - a.pct || (b.u.curated - a.u.curated) || (b.u.students || 0) - (a.u.students || 0); }).slice(0, 12);
    var list = $("#mtList"); list.innerHTML = "";
    res.forEach(function (r, i) {
      var c = photoCard(r.u, i);
      var badge = el("span", "mt-pct", t("mt_match", { x: r.pct }));
      c.querySelector(".pc-body").insertBefore(badge, c.querySelector(".pc-body").firstChild);
      list.appendChild(c);
    });
    if (!res.length) list.appendChild(el("p", "empty", t("no_unis")));
    $("#mtOut").hidden = false;
    $("#mtOut").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  $("#mtForm").addEventListener("submit", function (e) { e.preventDefault(); runMatcher(); });

  // ---------- footer: socials + newsletter ----------
  function fillSocial() {
    // sosyal bağlantılar: js/channels.js
  }
  $("#nlForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var em = $("#nlEmail").value.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { $("#nlEmail").focus(); return; }
    var done = function () { $("#nlOk").hidden = false; $("#nlEmail").value = ""; };
    if (window.BB_send) { window.BB_send({ action: "newsletter", email: em, lang: lang() }).then(done, done); return; }
    if (!C.apiUrl) { done(); return; }
    fetch(C.apiUrl, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "newsletter", email: em, lang: lang() }) })
      .then(done, done);
  });

  // ---------- header shadow on scroll ----------
  var hd = document.querySelector(".hd");
  window.addEventListener("scroll", function () { hd.classList.toggle("scrolled", window.scrollY > 8); }, { passive: true });

  function render() {
    fillSearch(); renderFeatured(); renderTestimonials(); renderPrograms(); renderScholarUnis(); fillMatcher(); fillSocial();
  }
  document.addEventListener("bb:lang", render);
  render();
})();
