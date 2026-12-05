(function () {
  "use strict";
  var PN = window.BB_PROG_NAMES || [], PUSED = {};
  window.BB_UNIVERSITIES.forEach(function (u) { (u.pl || []).forEach(function (c) { PUSED[c >> 2] = 1; }); });
  // bölüm etiketi: "n:12" → gerçek bölüm adı, "med" → çeviri
  function progLabel(v) { if (v && v.indexOf("n:") === 0) { var n0 = PN[+v.slice(2)] || v; return window.BB_pname ? window.BB_pname(n0) : n0; } return t("p_" + v); }
  window.BB_progLabel = function (v) { return progLabel(v); };
  var C = window.BB_CONFIG, U = window.BB_UNIVERSITIES, P = window.BB_PROGRAMS,
      T = window.BB_T, LANGS = window.BB_LANGS;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // ---------- storage (safe) ----------
  function sget(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function sset(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  // ---------- referral (?ref=AGENTCODE) ----------
  var ref = new URLSearchParams(location.search).get("ref");
  if (ref) sset("bb_ref", ref.slice(0, 40));
  ref = sget("bb_ref") || "";

  // ---------- language ----------
  var lang = (function () {
    var q = new URLSearchParams(location.search).get("lang");
    var saved = sget("bb_lang");
    var nav = (navigator.language || "tk").slice(0, 2);
    var ok = function (c) { return c && T[c]; };
    return ok(q) ? q : ok(saved) ? saved : ok(nav) ? nav : "tk";
  })();

  function t(key, vars) {
    var s = (T[lang] && T[lang][key]);
    if (s == null) { var fb = (window.BB_LANG_FB && window.BB_LANG_FB[lang]) || ["tr"]; for (var i = 0; i < fb.length && s == null; i++) s = T[fb[i]] && T[fb[i]][key]; }
    if (s == null) s = key;
    vars = vars || {};
    vars.h = vars.h || C.responseHours;
    return s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
  }

  function applyLang() {
    var L = LANGS.filter(function (l) { return l.code === lang; })[0];
    document.documentElement.lang = lang;
    // Google: her dilin kendi adresi (?lang=xx); asıl adres firebaseapp.com (Türkmenistan'dan açılan)
    var cn = document.getElementById("canon");
    if (cn) cn.href = "https://bilim-bridge.firebaseapp.com/" + (new URLSearchParams(location.search).get("lang") ? "?lang=" + lang : "");
    document.documentElement.dir = L && L.rtl ? "rtl" : "ltr";
    $$("[data-t]").forEach(function (el) { el.textContent = t(el.getAttribute("data-t")); });
    $$("[data-tp]").forEach(function (el) { el.placeholder = t(el.getAttribute("data-tp")); });
    $$("[data-ta]").forEach(function (el) { el.setAttribute("aria-label", t(el.getAttribute("data-ta"))); });
    $("#founderText").textContent = t("fd_text", { n: C.founderName });
    fillSelects();
    document.dispatchEvent(new CustomEvent("bb:lang", { detail: lang }));
  }

  // ---------- selects ----------
  function opt(v, txt) { var o = document.createElement("option"); o.value = v; o.textContent = txt; return o; }
  function fillSelects() {
    ["#uni1", "#uni2"].forEach(function (id) {
      var s = $(id), v = s.value;
      s.innerHTML = ""; s.appendChild(opt("", t("none")));
      U.slice().sort(function (a, b) { return a.name.localeCompare(b.name, "tr"); })
        .forEach(function (u) { s.appendChild(opt(u.id, (window.BB_uname ? window.BB_uname(u) : u.name) + " — " + u.city)); });
      s.appendChild(opt("other", t("p_other")));
      s.value = v;
    });
    var ps = $("#progSel"), pv2 = ps.value;
    ps.innerHTML = ""; ps.appendChild(opt("", t("none")));
    P.forEach(function (p) { ps.appendChild(opt(p, t("p_" + p))); });
    ps.value = pv2;

    var ls = $("#lang");
    if (!ls.options.length) LANGS.forEach(function (l) { ls.appendChild(opt(l.code, l.label)); });
    ls.value = lang;
  }

  // ---------- helpers ----------
  function toast(msg) {
    var el = $("#toast"); el.textContent = msg; el.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(function () { el.hidden = true; }, 3200);
  }
  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    var ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch (e) {} document.body.removeChild(ta);
    return Promise.resolve();
  }
  function newId() {
    var a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", s = "";
    for (var i = 0; i < 6; i++) s += a[Math.floor(Math.random() * a.length)];
    return "BB-" + s;
  }
  function uniName(id) { var u = U.filter(function (x) { return x.id === id; })[0]; return u ? u.name : (id || "-"); }
  // Başvuru / temsilci / bülten: önce Firebase (Türkmenistan'dan VPN'siz açılıyor), olmazsa Apps Script
  var FB_COLL = { apply: "applications", agent: "agents", newsletter: "subs" };
  function fbSave(payload) {
    var FB = window.BB_FB, coll = FB_COLL[payload.action];
    if (!FB || !coll) return Promise.reject("no-fb");
    var o = {}; Object.keys(payload).forEach(function (k) { if (k !== "action" && k !== "stToken" && payload[k] != null) o[k] = String(payload[k]).slice(0, k === "message" ? 1000 : 200); });
    o.created = new Date(); o.synced = false;
    if (coll === "applications") { o.uid = FB.uid(); o.status = "new"; }
    return FB.add(coll, o, coll !== "applications").then(function () { return { ok: true, id: payload.id }; });
  }
  window.BB_send = function (payload) { return api(payload); };
  function api(payload) {
    if (FB_COLL[payload.action] && window.BB_FB) return fbSave(payload).catch(function () { return gas(payload); });
    return gas(payload);
  }
  function gas(payload) {
    if (!C.apiUrl) return Promise.reject(new Error("no-api"));
    // text/plain avoids CORS preflight with Google Apps Script
    return fetch(C.apiUrl, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j || !j.ok) throw new Error((j && j.error) || "api"); return j; });
  }

  // ---------- IMO buttons ----------
  function bindImo() {
    $$("[data-imo]").forEach(function (b) {
      b.addEventListener("click", function () {
        if (window.BB_contactImo) window.BB_contactImo();
      });
    });
  }

  // ---------- apply form ----------
  function bindApply() {
    var f = $("#applyForm");
    f.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (f.website.value) return; // bot
      var bad = false;
      $$("[required]", f).forEach(function (el) {
        var empty = el.type === "checkbox" ? !el.checked : !String(el.value).trim();
        el.classList.toggle("bad", empty);
        if (empty) bad = true;
      });
      if (bad) { toast(t("err_req")); var first = $(".bad", f); if (first) first.focus(); return; }
      if (window.BB_ACC && window.BB_ACC.on() && !window.BB_ACC.me()) {   // başvuru için hesap gerekir
        window.BB_gate("apply", function () { var m = window.BB_ACC.me(); if (m && !f.email.value && m.email) f.email.value = m.email; f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event("submit", { cancelable: true })); });
        return;
      }

      var d = {};
      new FormData(f).forEach(function (v, k) { if (k !== "website" && k !== "consent") d[k] = String(v).trim(); });
      d.uni1Name = uniName(d.uni1); d.uni2Name = d.uni2 ? uniName(d.uni2) : "";
      d.lang = lang; d.ref = ref; d.id = newId(); d.action = "apply";
      if (window.BB_ACC && window.BB_ACC.me() && !window.BB_FB) d.stToken = window.BB_ACC.token();   // başvuru öğrencinin hesabına bağlanır
      var btn = $("button[type=submit]", f); btn.disabled = true; btn.textContent = t("sending");

      function linkMy(appId) {   // başvuru "Listem → Başvurularım"a bağlanır; durum bundan sonra sistemden gelir
        if (window.BB_MY && d.uni1) { window.BB_MY.link(d.uni1, appId, d.phone); if (d.program) window.BB_MY.track(d.uni1, { dep: progLabel(d.program) }); }
      }
      api(d).then(function (j) {
        linkMy(j.id || d.id);
        f.hidden = true;
        $("#okText").textContent = t("ok_text", { id: j.id || d.id });
        var oa = $("#okAcc"); if (oa) oa.hidden = !(d.stToken || (window.BB_FB && window.BB_FB.uid()));
        $("#applyOk").hidden = false;
        $("#applyOk").scrollIntoView({ behavior: "smooth", block: "center" });
      }).catch(function () {
        // fallback: ready-made message for IMO / Telegram
        var txt = [
          "Bilim Bridge — " + d.id,
          t("fl_name") + ": " + d.name,
          t("fl_byear") + ": " + d.birthYear,
          t("fl_phone") + ": " + d.phone,
          t("fl_city") + ": " + d.city,
          t("fl_gyear") + ": " + d.gradYear + (d.gpa ? " / " + d.gpa : ""),
          t("fl_level") + ": " + t({ bachelor: "lv_bach", associate: "lv_assoc", master: "lv_master" }[d.level]),
          t("fl_uni1") + ": " + d.uni1Name,
          d.uni2Name ? t("fl_uni2") + ": " + d.uni2Name : "",
          t("fl_prog") + ": " + progLabel(d.program),
          t("fl_prev") + " " + t(d.prevApplied === "yes" ? "yes" : "no"),
          d.message ? "📝 " + d.message : "",
          ref ? "ref: " + ref : ""
        ].filter(Boolean).join("\n");
        linkMy(d.id);
        f.hidden = true;
        $("#fbText").value = txt;
        if (C.telegramUser) $("#fbTg").href = "https://t.me/" + C.telegramUser; else $("#fbTg").hidden = true;
        $("#applyFb").hidden = false;
        $("#applyFb").scrollIntoView({ behavior: "smooth", block: "center" });
      }).then(function () { btn.disabled = false; btn.textContent = t("fl_submit"); });
    });
    $("#fbCopy").addEventListener("click", function () { copy($("#fbText").value).then(function () { toast(t("copied")); }); });
  }

  // ---------- track ----------
  function bindTrack() {
    var f = $("#trackForm"), out = $("#trackOut");
    f.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var id = f.id.value.trim().toUpperCase(), phone = f.phone.value.trim();
      if (!id || !phone) { toast(t("err_req")); return; }
      out.hidden = false; out.textContent = t("sending");
      api({ action: "track", id: id, phone: phone }).then(function (j) {
        out.innerHTML = "";
        var code = window.BB_MY && window.BB_MY.toCode ? window.BB_MY.toCode(j.status) : (j.status || "new");
        var st = document.createElement("div"); st.className = "st"; st.textContent = t("st_" + code);
        var p = document.createElement("p"); p.textContent = id + " · " + (j.uni || "");
        out.appendChild(st); out.appendChild(p);
        if (j.note) { var n = document.createElement("p"); n.textContent = j.note; out.appendChild(n); }
      }).catch(function (e) {
        out.textContent = e.message === "not_found" ? t("trk_nf") : t("trk_off");
      });
    });
  }

  // ---------- agent ----------
  function bindAgent() {
    var f = $("#agentForm");
    f.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var d = { action: "agent", name: f.name.value.trim(), city: f.city.value.trim(), phone: f.phone.value.trim(), lang: lang };
      if (!d.name || !d.city || !d.phone) { toast(t("err_req")); return; }
      var done = function () { f.hidden = true; $("#agentOk").hidden = false; };
      api(d).then(done).catch(function () {
        copy("Bilim Bridge agent: " + d.name + " / " + d.city + " / " + d.phone).then(function () {
          toast(t("copied"));
        });
        done();
      });
    });
  }

  // uzun dillerde üst menü sığmıyorsa açılır menüye (☰) geç
  function fitNav() {
    var h = $(".hd-in"); if (!h) return;
    var B = document.body.classList; B.remove("nav-tight"); B.remove("nav-c1");
    if (window.innerWidth <= 1180) return;
    if (h.scrollWidth > h.clientWidth + 1) B.add("nav-c1");
    if (h.scrollWidth > h.clientWidth + 1) { B.remove("nav-c1"); B.add("nav-tight"); }
  }
  // ---------- misc ----------
  function bindMisc() {
    $("#lang").addEventListener("change", function () { lang = this.value; sset("bb_lang", lang); applyLang(); fitNav(); });
    var ft; window.addEventListener("resize", function () { clearTimeout(ft); ft = setTimeout(fitNav, 150); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitNav);
    setTimeout(fitNav, 0);
    var bg = $("#burger");
    bg.addEventListener("click", function () { var o = $("#nav").classList.toggle("open"); bg.setAttribute("aria-expanded", o ? "true" : "false"); document.body.classList.toggle("nav-open", o); });
    $$("#nav a").forEach(function (a) { a.addEventListener("click", function () { $("#nav").classList.remove("open"); bg.setAttribute("aria-expanded", "false"); document.body.classList.remove("nav-open"); }); });
    $("#yr").textContent = new Date().getFullYear();
    if ($("#statUnis")) $("#statUnis").textContent = U.length; if ($("#statProgs")) $("#statProgs").textContent = P.filter(function (p) { return p !== "other"; }).length;
    var c = $("#contacts"); c.innerHTML = "";
    // numara / e-posta / kullanıcı adı ekranda yazılmaz: sadece kanal adı, tıklayınca doğrudan bağlanır
    [[C.whatsappNumber && "WhatsApp", C.whatsappNumber ? "https://wa.me/" + C.whatsappNumber.replace(/\D/g, "") : null],
     [C.telegramUser && "Telegram", "https://t.me/" + C.telegramUser],
     [C.instagram && "Instagram", "https://ig.me/m/" + C.instagram],
     [C.tiktok && "TikTok", "https://www.tiktok.com/@" + C.tiktok],
     [C.email && "Gmail", "mailto:" + C.email]].filter(function (x) { return x[0]; })
      .forEach(function (x, i) {
        if (i) c.appendChild(document.createTextNode(" · "));
        var el = document.createElement(x[1] ? "a" : "span"); el.textContent = x[0]; if (x[1]) { el.href = x[1]; if (!/^mailto/.test(x[1])) { el.target = "_blank"; el.rel = "noopener"; } } c.appendChild(el);
      });
    var img = $("#founderImg"), probe = new Image();
    probe.onload = function () { img.src = C.founderPhoto; }; probe.src = C.founderPhoto;
  }

  // giriş yapmış öğrenci: başvuru formunu hesap bilgileriyle doldur
  document.addEventListener("bb:route", function (e) {
    if (e.detail.page !== "apply") return;
    var f = $("#applyForm"), m = window.BB_ACC && window.BB_ACC.me(), n = $("#apAcc");
    if (n) { n.hidden = !m; if (m) n.textContent = "👤 " + t("ap_logged", { n: m.name }); }
    if (!m || !f) return;
    [["name", m.name], ["phone", m.phone], ["email", m.email]].forEach(function (x) { if (f[x[0]] && !f[x[0]].value && x[1]) f[x[0]].value = x[1]; });
  });
  window.BB_progLabel = progLabel;
  window.BB_t = t; window.BB_toast = toast; window.BB_lang = function () { return lang; };
  window.BB_renderUnis = function () { if (window.BB_UP) window.BB_UP.render(); };
  fillSelects(); bindImo(); bindApply(); bindTrack(); bindAgent(); bindMisc(); applyLang();
})();
