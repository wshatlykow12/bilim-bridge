// =====================================================
//  BILIM BRIDGE — ÖĞRENCİ HESABI (#/account)
//  Her öğrencinin kendi giriş sayfası: kayıt ol / giriş yap / Hesabım.
//  Sunucu: backend/apps-script.gs (Ogrenciler sekmesi). Şifre sunucuda yalnızca tuzlu özet olarak saklanır.
//  Bu cihazda yalnızca oturum belirteci (30 gün) ve ad/telefon tutulur.
// =====================================================
(function () {
  "use strict";
  var C = window.BB_CONFIG || {}, TK = "bb_st", ME = "bb_st_me";
  var t = function (k, v) { return window.BB_t ? window.BB_t(k, v) : k; };
  function sget(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function sset(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function sdel(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function toast(m) { if (window.BB_toast) window.BB_toast(m); }

  var token = sget(TK) || "", me = null, apps = null, must = false;
  try { me = JSON.parse(sget(ME) || "null"); } catch (e) { me = null; }
  if (!token) me = null;

  function api(action, data) {
    if (!C.apiUrl) return Promise.reject("net");
    var body = data || {}; body.action = action; if (token) body.stToken = token;
    return fetch(C.apiUrl, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); }, function () { throw "net"; })
      .then(function (j) {
        if (j && j.ok) return j;
        var e = (j && j.error) || "gen";
        if (e === "st_auth") local(null);
        if (e === "must_change") { must = true; if (j.me) setMe(j.me); }
        throw e;
      });
  }
  function setMe(m) { me = m ? { id: m.id, name: m.name, phone: m.phone, email: m.email } : null; if (me) sset(ME, JSON.stringify(me)); else sdel(ME); }
  function local(tok, m) {
    token = tok || ""; if (token) sset(TK, token); else { sdel(TK); apps = null; must = false; }
    setMe(token ? m : null); header();
    document.dispatchEvent(new CustomEvent("bb:acc", { detail: { in: !!token } }));
  }
  function errMsg(e) {
    var k = { bad_login: 1, locked: 1, weak: 1, exists: 1, bad_phone: 1, bad_email: 1, bad_name: 1, bad_old: 1, net: 1, busy: 1, not_found: "acc_link_nf", taken: "acc_link_taken", bad_code: 1, code_exp: 1, too_many: 1, mail_fail: 1, no_email: 1 }[e];
    return t(typeof k === "string" ? k : k ? "acc_e_" + e : "acc_e_gen");
  }

  var A = {
    on: function () { return !!C.apiUrl; },
    token: function () { return token; },
    me: function () { return token ? me : null; },
    apps: function () { return apps; },
    signIn: function (ident, pw) {
      return api("stLogin", { ident: ident, password: pw }).then(function (j) { must = !!j.me.must; local(j.token, j.me); afterIn(j.list); return j; });
    },
    // kayıt: 1) bilgiler + e-postaya kod  2) kod ile hesabı aç
    signUpStart: function (d) { d.lang = document.documentElement.lang || "tr"; return api("stSignupStart", d); },
    signUpVerify: function (email, code) {
      return api("stSignupVerify", { email: email, code: code }).then(function (j) { must = false; local(j.token, j.me); afterIn(j.list); return j; });
    },
    // şifremi unuttum: 1) hesabın e-postasına kod  2) kod + yeni şifre
    resetStart: function (ident) { return api("stResetStart", { ident: ident, lang: document.documentElement.lang || "tr" }); },
    resetVerify: function (ident, code, pw) {
      return api("stResetVerify", { ident: ident, code: code, password: pw }).then(function (j) { must = false; local(j.token, j.me); afterIn(j.list); return j; });
    },
    signOut: function () { var tk = token; if (tk) api("stLogout", {}).catch(function () {}); local(null); },
    load: function () {
      if (!token) return Promise.resolve(null);
      return api("stMe", {}).then(function (j) { must = false; setMe(j.me); apps = j.apps || []; header(); return j; });
    },
    saveList: function (list) { if (!token || must) return Promise.resolve(); return api("stSaveList", { list: list }).catch(function () {}); },
    linkApp: function (id, phone) { return api("stLinkApp", { id: id, phone: phone }).then(function (j) { apps = j.apps; return j; }); },
    password: function (old, pw) { return api("stPassword", { old: old, password: pw }).then(function (j) { must = false; return j; }); },
    profile: function (name, email) { return api("stProfile", { name: name, email: email }).then(function (j) { setMe(j.me); header(); return j; }); },
    errMsg: errMsg
  };
  window.BB_ACC = A;

  // giriş sonrası: Listem'i hesapla birleştir, bu cihazda takip edilen başvuruları hesaba bağla
  function afterIn(list) {
    if (window.BB_MY && window.BB_MY.mergeRemote) window.BB_MY.mergeRemote(list || {});
    if (must) return;
    var ph = {}; try { ph = JSON.parse(sget("bb_trk") || "{}"); } catch (e) {}
    var ids = Object.keys(ph).filter(function (k) { return /^BB-[A-Z0-9]{6}$/.test(k); }).slice(0, 10);
    ids.reduce(function (p, id) { return p.then(function () { return A.linkApp(id, ph[id]).catch(function () {}); }); }, Promise.resolve())
      .then(function () { return A.load(); }).then(render, render);
  }

  // ---------------- üst menü düğmesi ----------------
  function header() {
    var a = document.getElementById("hdAcc"); if (!a) return;
    var m = A.me();
    a.querySelector("span").textContent = m ? (m.name || "").split(/\s+/)[0] : t("acc_nav_in");
    a.classList.toggle("in", !!m);
    a.title = m ? t("acc_my") : t("acc_nav_in");
  }

  // ---------------- sayfa ----------------
  var mode = "in", busy = false;
  function field(lbl, input, hint) {
    var l = el("label", "acc-f"); l.appendChild(el("span", null, lbl)); l.appendChild(input);
    if (hint) l.appendChild(el("small", null, hint)); return l;
  }
  function inp(type, ac, max) { var i = el("input"); i.type = type; if (ac) i.autocomplete = ac; if (max) i.maxLength = max; return i; }
  function pwInput(ac) {
    var w = el("div", "acc-pw"), i = inp("password", ac, 100); i.minLength = 8;
    var b = el("button", "lnk", "👁"); b.type = "button"; b.setAttribute("aria-label", t("acc_show"));
    b.onclick = function () { i.type = i.type === "password" ? "text" : "password"; };
    w.appendChild(i); w.appendChild(b); w.input = i; return w;
  }
  function msgBox() { var m = el("p", "acc-msg"); m.hidden = true; m.say = function (txt, ok) { m.hidden = false; m.className = "acc-msg" + (ok ? " ok" : ""); m.textContent = txt; }; return m; }
  function submitBtn(txt) { var b = el("button", "btn", txt); b.type = "submit"; return b; }
  function guard(b, p) { b.disabled = true; busy = true; return p.then(function (x) { b.disabled = false; busy = false; return x; }, function (e) { b.disabled = false; busy = false; throw e; }); }

  // telefon alanı: ülke seçimi (kodu hazır) + numara
  function phoneField() {
    var CC = window.BB_COUNTRIES, lang = document.documentElement.lang || "tk";
    var w = el("div", "acc-phone"), sel = el("select"), num = inp("tel", "tel-national", 20);
    sel.setAttribute("aria-label", t("acc_country")); num.inputMode = "tel"; num.required = true;
    var code = el("span", "acc-dial");
    function upd() { var d = CC ? CC.dialOf(sel.value) : ""; code.textContent = d ? "+" + d : ""; num.placeholder = sel.value === "TM" ? "6X XXXXXX" : t("acc_number"); }
    if (CC) { CC.fill(sel, lang, CC.defaultIso(lang)); sel.onchange = function () { upd(); num.focus(); }; }
    w.appendChild(sel); var r = el("div", "acc-num"); r.appendChild(code); r.appendChild(num); w.appendChild(r); upd();
    // numarayı +kod ile yapıştırırsa ülkeyi kendisi seç
    num.addEventListener("input", function () {
      var v = num.value.trim(); if (!CC || v.charAt(0) !== "+") return;
      var dg = v.replace(/\D/g, ""), best = null;
      CC.list.forEach(function (c) { if (dg.indexOf(c.dial) === 0 && (!best || c.dial.length > best.dial.length)) best = c; });
      if (best) { if (CC.dialOf(sel.value) !== best.dial) sel.value = best.iso; num.value = dg.slice(best.dial.length); upd(); }
    });
    w.value = function () { var d = CC ? CC.dialOf(sel.value) : ""; var n = num.value.replace(/\D/g, "").replace(/^0+/, ""); return n ? (d ? "+" + d + " " : "") + n : ""; };
    w.valid = function () { var n = num.value.replace(/\D/g, "").replace(/^0+/, ""); return n.length >= 6 && n.length <= 12; };
    w.input = num;
    return w;
  }

  // giriş / kayıt kartı — hem #/account sayfasında hem "önce kayıt ol" penceresinde kullanılır
  function authCard(onDone, startMode) {
    var card = el("div", "acc-card"), cur = startMode || mode, pend = null;
    function codeInput() { var c = inp("text", "one-time-code", 6); c.inputMode = "numeric"; c.pattern = "[0-9]*"; c.className = "acc-code"; c.placeholder = "• • • • • •"; c.required = true; return c; }
    function resendBtn(fn) {
      var b = el("button", "lnk", ""), left = 60, tm;
      function tick() { if (left > 0) { b.disabled = true; b.textContent = t("acc_resend_in", { s: left }); left--; tm = setTimeout(tick, 1000); } else { b.disabled = false; b.textContent = t("acc_resend"); } }
      b.type = "button"; b.onclick = function () { fn().then(function () { left = 60; tick(); toast(t("acc_code_again")); }, function (er) { toast(errMsg(er)); }); }; tick();
      return b;
    }
    // kayıt 2. adım: e-postaya gelen kod
    function codeStep(f, msg) {
      f.appendChild(el("h3", "acc-step-h", "✉️ " + t("acc_code_t")));
      f.appendChild(el("p", "acc-note", t("acc_code_sent", { e: pend.sent })));
      var c = codeInput(); f.appendChild(field(t("acc_code"), c));
      var sb = submitBtn(t("acc_verify")); f.appendChild(sb); f.appendChild(msg);
      var row = el("div", "nv-act acc-steprow");
      row.appendChild(resendBtn(function () { return A.signUpStart(pend.data); }));
      var bk = el("button", "lnk", "← " + t("acc_back")); bk.type = "button"; bk.onclick = function () { cur = "up"; draw(); }; row.appendChild(bk);
      f.appendChild(row);
      f.onsubmit = function (e) {
        e.preventDefault(); if (busy) return;
        guard(sb, A.signUpVerify(pend.email, c.value.trim())).then(function () { pend = null; toast(t("acc_welcome")); onDone(); }).catch(function (er) { msg.say(errMsg(er)); if (er === "code_exp" || er === "too_many") { c.value = ""; } });
      };
      setTimeout(function () { c.focus(); }, 50);
    }
    // şifremi unuttum: telefon/e-posta → kod → yeni şifre
    function forgotStep(f, msg, pre) {
      f.appendChild(el("h3", "acc-step-h", "🔑 " + t("acc_fg_t")));
      var stage = el("div", "acc-form"); f.appendChild(stage);
      var id = inp("text", "username", 120); id.required = true; id.value = pre || ""; id.placeholder = "+993 6X XXXXXX / ad@mail.com";
      stage.appendChild(el("p", "my-small", t("acc_fg_d")));
      stage.appendChild(field(t("acc_ident"), id));
      var sb = submitBtn(t("acc_send_code")); stage.appendChild(sb); f.appendChild(msg);
      var bk = el("button", "lnk", "← " + t("acc_back")); bk.type = "button"; bk.onclick = function () { cur = "in"; draw(); };
      var step2 = false, c, n1, n2, ident;
      f.onsubmit = function (e) {
        e.preventDefault(); if (busy) return; msg.hidden = true;
        if (!step2) {
          ident = id.value.trim();
          guard(sb, A.resetStart(ident)).then(function (j) {
            step2 = true; stage.innerHTML = "";
            stage.appendChild(el("p", "acc-note", t("acc_code_sent", { e: j.sent })));
            c = codeInput(); n1 = pwInput("new-password"); n2 = pwInput("new-password"); n1.input.required = n2.input.required = true;
            stage.appendChild(field(t("acc_code"), c)); stage.appendChild(field(t("acc_pw_new"), n1, t("acc_pw_rule"))); stage.appendChild(field(t("acc_pass2"), n2));
            sb = submitBtn(t("acc_save")); stage.appendChild(sb);
            stage.appendChild(resendBtn(function () { return A.resetStart(ident); }));
            setTimeout(function () { c.focus(); }, 50);
          }).catch(function (er) {
            msg.say(er === "not_found" ? t("acc_e_nf_acc") : errMsg(er));
            if (er === "no_email") { var cg = el("a", "btn btn-sm btn-ghost-d", t("acc_contact")); cg.href = "#/contact"; f.appendChild(cg); }
          });
        } else {
          if (n1.input.value !== n2.input.value) { msg.say(t("acc_e_match")); return; }
          guard(sb, A.resetVerify(ident, c.value.trim(), n1.input.value)).then(function () { toast(t("acc_new_pw_ok")); onDone(); }).catch(function (er) { msg.say(errMsg(er)); });
        }
      };
      f.appendChild(bk);
    }
    function draw() {
      card.innerHTML = "";
      if (cur === "in" || cur === "up") {
        var tabs = el("div", "ux-tabs acc-tabs"); tabs.setAttribute("role", "tablist");
        [["in", "acc_tab_in"], ["up", "acc_tab_up"]].forEach(function (x) {
          var b = el("button", cur === x[0] ? "on" : null, t(x[1])); b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("aria-selected", cur === x[0]);
          b.onclick = function () { cur = x[0]; mode = cur; draw(); }; tabs.appendChild(b);
        });
        card.appendChild(tabs);
      }
      var f = el("form", "acc-form"), msg = msgBox();
      if (cur === "code") { codeStep(f, msg); card.appendChild(f); return; }
      if (cur === "fg") { forgotStep(f, msg, arguments[0] || ""); card.appendChild(f); return; }
      if (cur === "in") {
        var id = inp("text", "username", 120); id.required = true; id.placeholder = "+993 6X XXXXXX / ad@mail.com";
        var pw = pwInput("current-password"); pw.input.required = true;
        f.appendChild(field(t("acc_ident"), id)); f.appendChild(field(t("acc_pass"), pw));
        var sb = submitBtn(t("acc_btn_in")); f.appendChild(sb); f.appendChild(msg);
        f.onsubmit = function (e) {
          e.preventDefault(); if (busy) return;
          guard(sb, A.signIn(id.value.trim(), pw.input.value)).then(function () { onDone(); }).catch(function (er) { msg.say(errMsg(er)); });
        };
        var fg = el("button", "lnk acc-fglink", t("acc_forgot")); fg.type = "button";
        fg.onclick = function () { cur = "fg"; draw(id.value.trim()); };
        f.appendChild(fg);
      } else {
        var nm = inp("text", "name", 80); nm.required = true;
        var ph = phoneField();
        var em = inp("email", "email", 120); em.required = true; if (pend) em.value = pend.email;
        var p1 = pwInput("new-password"), p2 = pwInput("new-password"); p1.input.required = p2.input.required = true;
        var ck = el("label", "chk acc-ck"), cb = el("input"); cb.type = "checkbox"; ck.appendChild(cb); ck.appendChild(el("span", null, t("acc_consent")));
        f.appendChild(field(t("acc_name"), nm)); f.appendChild(field(t("acc_phone"), ph, t("acc_phone_h")));
        f.appendChild(field(t("acc_email_req"), em, t("acc_email_h"))); f.appendChild(field(t("acc_pass"), p1, t("acc_pw_rule"))); f.appendChild(field(t("acc_pass2"), p2));
        f.appendChild(ck);
        var sb2 = submitBtn(t("acc_btn_up")); f.appendChild(sb2); f.appendChild(msg);
        f.onsubmit = function (e) {
          e.preventDefault(); if (busy) return;
          if (!ph.valid()) { msg.say(t("acc_e_bad_phone")); ph.input.focus(); return; }
          if (p1.input.value !== p2.input.value) { msg.say(t("acc_e_match")); return; }
          if (!cb.checked) { msg.say(t("acc_e_consent")); return; }
          var dd = { name: nm.value.trim(), phone: ph.value(), email: em.value.trim(), password: p1.input.value };
          guard(sb2, A.signUpStart(dd))
            .then(function (j) { pend = { email: dd.email, sent: j.sent, data: dd }; cur = "code"; draw(); })
            .catch(function (er) { msg.say(errMsg(er)); if (er === "exists") { cur = "in"; mode = "in"; setTimeout(draw, 1500); } });
        };
      }
      card.appendChild(f);
    }
    draw();
    return card;
  }

  function loginView(w) {
    w.appendChild(el("h1", "pg-h1", t("acc_title_out")));
    w.appendChild(el("p", "sub", t("acc_sub_out")));
    w.appendChild(authCard(function () { render(); }));
    w.appendChild(el("p", "my-small acc-priv", t("acc_priv")));
    w.appendChild(el("p", "my-small", t("acc_guest")));
  }

  // ---------------- "önce kayıt ol" penceresi ----------------
  // Üniversitelere bakmak serbest; mesaj göndermek, kaydetmek/hatırlatmak ve başvuru için hesap istenir.
  var gateOpen = null;
  function gate(kind, then) {
    if (!A.on() || (A.me() && !must)) { then && then(); return true; }
    if (gateOpen) gateOpen.close();
    var ov = el("div", "gate-ov"), bx = el("div", "gate-box"); ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    var x = el("button", "px-x", "×"); x.type = "button"; x.setAttribute("aria-label", t("px_close"));
    function close() { ov.remove(); document.body.classList.remove("gate-on"); document.removeEventListener("keydown", esc); gateOpen = null; }
    function esc(e) { if (e.key === "Escape") close(); }
    x.onclick = close; ov.addEventListener("click", function (e) { if (e.target === ov) close(); }); document.addEventListener("keydown", esc);
    bx.appendChild(x);
    var ic = { msg: "💬", save: "🔖", apply: "📝" }[kind] || "👤";
    bx.appendChild(el("div", "gate-ic", ic));
    bx.appendChild(el("h2", null, t("gate_" + kind + "_t")));
    bx.appendChild(el("p", "gate-d", t("gate_" + kind + "_d")));
    if (must) { bx.appendChild(el("p", "acc-note", "🔑 " + t("acc_must"))); var go = el("a", "btn", t("acc_pw_t")); go.href = "#/account"; go.onclick = close; bx.appendChild(go); }
    else bx.appendChild(authCard(function () { close(); if (then) setTimeout(then, 60); }, "up"));
    bx.appendChild(el("p", "my-small gate-free", "🔓 " + t("gate_free")));
    ov.appendChild(bx); document.body.appendChild(ov); document.body.classList.add("gate-on");
    setTimeout(function () { var f = bx.querySelector("input"); if (f && window.matchMedia("(min-width:861px)").matches) f.focus(); }, 50);
    gateOpen = { close: close };
    return false;
  }
  A.gate = gate;
  window.BB_gate = gate;
  // mesaj kanalları ve kaydet düğmeleri: giriş yapılmamışsa önce kayıt penceresi
  var MSG_SEL = "[data-price],[data-imo],.ch-card,.ch-ico,.ch-mini,#contacts a,#ftSoc a,#ftSoc button";
  var SAVE_SEL = ".ux-fav:not(.on),.ux-later:not(.on),.my-dbtns button:not(.on)";
  document.addEventListener("click", function (e) {
    if (!A.on() || (A.me() && !must) || !e.target.closest) return;
    var tg = e.target.closest(MSG_SEL + "," + SAVE_SEL);
    if (!tg || tg.closest(".gate-ov") || tg.disabled) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var card = tg.closest(".ux-card"), top = card && card.querySelector(".ux-top"), uid = top ? (top.getAttribute("href") || "").replace("#/uni/", "") : "";
    var list = tg.classList.contains("ux-fav") ? "fav" : tg.classList.contains("ux-later") ? "later" : "";
    gate(tg.matches(SAVE_SEL) ? "save" : "msg", function () {
      // kart giriş sonrası yeniden çizilmiş olabilir: kaydı doğrudan yap
      if (list && uid && window.BB_MY) { window.BB_MY.toggle(list, uid, true); toast(t(list === "fav" ? "my_fav_on" : "my_later_ok")); return; }
      if (tg.isConnected) tg.click();
    });
  }, true);

  function mustView(w) {
    w.appendChild(el("h1", "pg-h1", t("acc_pw_t")));
    var card = el("div", "acc-card"); card.appendChild(el("p", "acc-note", "🔑 " + t("acc_must")));
    var f = el("form", "acc-form"), msg = msgBox(), p1 = pwInput("new-password"), p2 = pwInput("new-password");
    p1.input.required = p2.input.required = true;
    f.appendChild(field(t("acc_pw_new"), p1, t("acc_pw_rule"))); f.appendChild(field(t("acc_pass2"), p2));
    var sb = submitBtn(t("acc_save")); f.appendChild(sb); f.appendChild(msg);
    f.onsubmit = function (e) {
      e.preventDefault(); if (busy) return;
      if (p1.input.value !== p2.input.value) { msg.say(t("acc_e_match")); return; }
      guard(sb, A.password("", p1.input.value)).then(function () { toast(t("acc_saved")); afterIn(null); }).catch(function (er) { msg.say(errMsg(er)); });
    };
    card.appendChild(f);
    var out = el("button", "lnk", t("acc_out")); out.type = "button"; out.onclick = function () { A.signOut(); mode = "in"; render(); }; card.appendChild(out);
    w.appendChild(card);
  }

  var SYS = ["new", "contacted", "docs", "applied", "accepted", "deposit", "enrolled"];
  var IC = { new: "📥", contacted: "💬", docs: "📄", applied: "📨", accepted: "🎉", deposit: "💳", enrolled: "🎓", rejected: "✖" };
  function stL(s) { return t("st_" + s).replace(/\s*(🎉|🎓)\s*$/u, ""); }
  function uniByName(n) { var U = window.BB_UNIVERSITIES || []; for (var i = 0; i < U.length; i++) if (U[i].name === n) return U[i]; return null; }
  function fmtD(v) { var d = new Date(v); return isNaN(d) ? "" : d.toLocaleDateString(document.documentElement.lang || "tr", { dateStyle: "medium" }); }
  function appCard(a) {
    var c = el("div", "acc-app st-" + a.status), u = uniByName(a.uni);
    var top = el(u ? "a" : "div", "acc-app-h"); if (u) top.href = "#/uni/" + u.id;
    var lg = el("span", "ux-logo my-lg");
    if (u && u.logo) { var im = el("img"); window.BB_fastImg ? window.BB_fastImg(im, u.logo, window.BB_logoSm) : (im.src = u.logo); im.alt = ""; lg.appendChild(im); lg.classList.add("img"); } else lg.textContent = "🎓";
    top.appendChild(lg);
    var tx = el("div"); tx.appendChild(el("b", null, a.uni || "—"));
    var sub = [a.program ? "📚 " + (window.BB_progLabel ? window.BB_progLabel(a.program) : a.program) : "", a.uni2 ? "2️⃣ " + a.uni2 : ""].filter(Boolean).join(" · ");
    if (sub) tx.appendChild(el("small", null, sub));
    top.appendChild(tx); c.appendChild(top);
    var bar = el("ol", "my-steps ro"), idx = SYS.indexOf(a.status);
    SYS.forEach(function (s, i) { bar.appendChild(el("li", a.status === "rejected" ? "" : i < idx ? "done" : i === idx ? "on" : "", IC[s] + " " + stL(s))); });
    c.appendChild(bar);
    var st = el("p", "acc-st"); st.appendChild(el("b", null, IC[a.status] + " " + stL(a.status))); st.appendChild(document.createTextNode(" · " + a.id + (a.t ? " · " + t("acc_applied_on", { d: fmtD(a.t) }) : "")));
    c.appendChild(st);
    if (a.note) c.appendChild(el("p", "my-sysnote", "💬 " + t("acc_note") + ": " + a.note));
    return c;
  }

  function homeView(w) {
    var m = A.me();
    var hd = el("div", "acc-hello");
    var av = el("span", "acc-av", (m.name || "?").trim().charAt(0).toUpperCase()); hd.appendChild(av);
    var hx = el("div"); hx.appendChild(el("h1", "pg-h1", t("acc_hi", { n: m.name }))); hx.appendChild(el("p", "sub", t("acc_id", { id: m.id }))); hd.appendChild(hx);
    var out = el("button", "btn btn-sm btn-ghost-d acc-out", "⎋ " + t("acc_out")); out.type = "button"; out.onclick = function () { A.signOut(); mode = "in"; render(); };
    hd.appendChild(out); w.appendChild(hd);

    // başvurular
    var sec = el("section", "acc-sec"), h = el("div", "acc-sec-h"); h.appendChild(el("h2", null, "📋 " + t("acc_apps")));
    var rf = el("button", "btn btn-sm btn-ghost-d", "↻ " + t("acc_refresh")); rf.type = "button";
    rf.onclick = function () { rf.disabled = true; A.load().then(render, function (e) { rf.disabled = false; toast(errMsg(e)); }); };
    h.appendChild(rf); sec.appendChild(h);
    if (apps === null) sec.appendChild(el("p", "my-small", t("acc_loading")));
    else if (!apps.length) sec.appendChild(el("p", "my-empty", t("acc_apps_none")));
    else apps.forEach(function (a) { sec.appendChild(appCard(a)); });
    var act = el("div", "nv-act");
    var ap = el("a", "btn btn-gold", t("acc_apply")); ap.href = "#/apply"; act.appendChild(ap);
    sec.appendChild(act);
    var lk = el("details", "my-link acc-link"); lk.appendChild(el("summary", null, t("acc_link_t")));
    lk.appendChild(el("p", "my-small", t("acc_link_d")));
    var li = inp("text", "off", 9); li.placeholder = "BB-XXXXXX"; li.autocapitalize = "characters";
    var lp = inp("tel", "tel", 30); lp.placeholder = t("my_phone_ph");
    var lb = el("button", "btn btn-sm btn-ghost-d", t("acc_link_btn")); lb.type = "button";
    lb.onclick = function () {
      var id = li.value.trim().toUpperCase(); if (!/^BB-[A-Z0-9]{6}$/.test(id)) { toast(t("my_link_bad")); return; }
      lb.disabled = true; A.linkApp(id, lp.value).then(function () { toast(t("acc_link_ok")); render(); }, function (e) { lb.disabled = false; toast(errMsg(e)); });
    };
    lk.appendChild(li); lk.appendChild(lp); lk.appendChild(lb); sec.appendChild(lk);
    w.appendChild(sec);

    // liste özeti
    if (window.BB_MY) {
      var D = window.BB_MY.data(), ls = el("section", "acc-sec");
      ls.appendChild(el("h2", null, "♥ " + t("acc_list")));
      ls.appendChild(el("p", null, t("acc_list_d", { f: D.fav.length, l: D.later.length, c: D.cmp.length })));
      var go = el("a", "btn btn-sm", t("acc_list_go")); go.href = "#/my"; ls.appendChild(go);
      w.appendChild(ls);
    }

    // profil
    var pf = el("section", "acc-sec"); pf.appendChild(el("h2", null, "👤 " + t("acc_profile")));
    var f = el("form", "acc-form acc-grid"), nm = inp("text", "name", 80), em = inp("email", "email", 120), msg = msgBox();
    nm.value = m.name || ""; em.value = m.email || ""; nm.required = true; em.required = true;
    var ph = inp("tel", null, 30); ph.value = m.phone || ""; ph.disabled = true;
    f.appendChild(field(t("acc_name"), nm)); f.appendChild(field(t("acc_phone"), ph, t("acc_phone_fixed"))); f.appendChild(field(t("acc_email_req"), em));
    var sb = submitBtn(t("acc_save")); sb.className = "btn btn-sm"; f.appendChild(sb); f.appendChild(msg);
    f.onsubmit = function (e) { e.preventDefault(); if (busy) return; guard(sb, A.profile(nm.value.trim(), em.value.trim())).then(function () { msg.say(t("acc_saved"), true); }).catch(function (er) { msg.say(errMsg(er)); }); };
    pf.appendChild(f);
    var pd = el("details", "acc-pwd"); pd.appendChild(el("summary", null, "🔑 " + t("acc_pw_t")));
    var f2 = el("form", "acc-form"), o = pwInput("current-password"), n1 = pwInput("new-password"), n2 = pwInput("new-password"), m2 = msgBox();
    o.input.required = n1.input.required = n2.input.required = true;
    f2.appendChild(field(t("acc_pw_old"), o)); f2.appendChild(field(t("acc_pw_new"), n1, t("acc_pw_rule"))); f2.appendChild(field(t("acc_pass2"), n2));
    var sb2 = submitBtn(t("acc_save")); sb2.className = "btn btn-sm"; f2.appendChild(sb2); f2.appendChild(m2);
    f2.onsubmit = function (e) {
      e.preventDefault(); if (busy) return;
      if (n1.input.value !== n2.input.value) { m2.say(t("acc_e_match")); return; }
      guard(sb2, A.password(o.input.value, n1.input.value)).then(function () { f2.reset(); m2.say(t("acc_saved"), true); }).catch(function (er) { m2.say(errMsg(er)); });
    };
    pd.appendChild(f2); pf.appendChild(pd);
    w.appendChild(pf);
    w.appendChild(el("p", "my-small acc-priv", t("acc_priv")));
  }

  function render() {
    var box = document.getElementById("accPage"); if (!box || box.hidden) return;
    box.innerHTML = ""; var w = el("div", "wrap acc-wrap"); box.appendChild(w);
    if (!A.on()) { w.appendChild(el("h1", "pg-h1", t("acc_title_out"))); w.appendChild(el("p", "sub", t("acc_e_net"))); return; }
    if (!A.me()) loginView(w); else if (must) mustView(w); else homeView(w);
  }

  document.addEventListener("bb:route", function (e) {
    if (e.detail.page !== "account") return;
    render();
    if (token) A.load().then(render, function (er) { if (er !== "must_change") { if (!token) render(); else toast(errMsg(er)); } else render(); });
  });
  document.addEventListener("bb:lang", function () { header(); render(); });
  document.addEventListener("DOMContentLoaded", header); header();
})();
