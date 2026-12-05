// =====================================================
//  BILIM BRIDGE — ÖĞRENCİ HESABI (#/account)
//  Her öğrencinin kendi giriş sayfası: kayıt ol / giriş yap / Hesabım.
//  Sunucu: Firebase Auth + Firestore (js/fb.js). Şifreyi yalnızca Firebase görür (özet olarak saklar).
//  Bu cihazda yalnızca oturum belirteci ve ad/telefon tutulur.
// =====================================================
(function () {
  "use strict";
  var C = window.BB_CONFIG || {}, ME = "bb_st_me";
  var t = function (k, v) { return window.BB_t ? window.BB_t(k, v) : k; };
  function sget(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function sset(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function sdel(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function toast(m) { if (window.BB_toast) window.BB_toast(m); }
  sdel("bb_st");   // eski (Apps Script) oturum belirteci artık kullanılmıyor

  // Sunucu: Firebase (js/fb.js). Telefon numarası giriş adıdır: +993 65 123456 → 99365123456@tel.bilimbridge.app
  var FB = window.BB_FB;
  var token = FB && !FB.isAnon() ? FB.uid() : "", me = null, apps = null, must = false;   // misafir (sohbet) oturumu hesap sayılmaz
  try { me = JSON.parse(sget(ME) || "null"); } catch (e) { me = null; }
  if (!token) me = null;
  function digitsOf(p) { return String(p || "").replace(/\D/g, "").replace(/^00/, ""); }
  function telMail(p) { var d = String(p || "").replace(/\D/g, "").replace(/^00/, ""); return d.length >= 6 ? d + "@tel.bilimbridge.app" : ""; }
  function shortId(uid) { return "OG-" + String(uid || "").slice(0, 8).toUpperCase(); }
  function setMe(m) { me = m ? { id: m.id, name: m.name, phone: m.phone, email: m.email } : null; if (me) sset(ME, JSON.stringify(me)); else sdel(ME); }
  function local(tok, m) {
    token = tok || ""; if (!token) { apps = null; must = false; }
    setMe(token ? m : null); header();
    document.dispatchEvent(new CustomEvent("bb:acc", { detail: { in: !!token } }));
  }
  function errMsg(e) {
    var k = { bad_login: 1, locked: 1, weak: 1, exists: 1, bad_phone: 1, bad_email: 1, bad_name: 1, bad_old: 1, net: 1, busy: 1, not_found: "acc_link_nf", taken: "acc_link_taken", fg_imo: "acc_fg_imo", use_email: "acc_use_email" }[e];
    return t(typeof k === "string" ? k : k ? "acc_e_" + e : "acc_e_gen");
  }
  function myList() { var D = window.BB_MY && window.BB_MY.data ? window.BB_MY.data() : {}; return { fav: (D.fav || []).slice(0, 200), later: (D.later || []).slice(0, 200), cmp: (D.cmp || []).slice(0, 3), pfav: (D.pfav || []).slice(0, 200), pcmp: (D.pcmp || []).slice(0, 3) }; }
  function profileOf(uid, doc, fallback) {
    doc = doc || {}; fallback = fallback || {};
    return { id: shortId(uid), name: doc.name || fallback.name || "", phone: doc.phone || fallback.phone || "", email: doc.email || fallback.email || "" };
  }
  var STATUS = { new: 1, contacted: 1, docs: 1, applied: 1, accepted: 1, deposit: 1, enrolled: 1, rejected: 1 };
  function appOf(a) { return { uni: a.uni1Name || "", uni2: a.uni2Name || "", program: a.program || "", status: STATUS[a.status] ? a.status : "new", date: a.created || "", t: a.created || "", note: a.note || "", id: a.id || "" }; }

  var A = {
    on: function () { return !!FB; },
    token: function () { return token; },
    me: function () { return token ? me : null; },
    apps: function () { return apps; },
    telMail: telMail,
    // giriş: telefon (e-postasız hesap) ya da e-posta (e-postayla açılmış hesap)
    signIn: function (ident, pw) {
      var isMail = String(ident).indexOf("@") > -1, em = isMail ? String(ident).trim().toLowerCase() : telMail(ident);
      if (!em) return Promise.reject(isMail ? "bad_email" : "bad_phone");
      var pre = isMail ? Promise.resolve(null) : FB.getAnon("phones/" + digitsOf(ident)).catch(function () { return null; });
      return pre.then(function (ph) {
        if (ph && ph.mail) throw "use_email";   // bu numara e-postayla kayıtlı
        return FB.signIn(em, pw);
      }).then(function (s) {
        return FB.get("students/" + s.uid).catch(function () { return null; }).then(function (doc) {
          local(s.uid, profileOf(s.uid, doc, { phone: isMail ? "" : ident, email: isMail ? em : "" })); afterIn(doc && doc.list); return doc;
        });
      });
    },
    // kodsuz kayıt: ad + telefon + şifre; e-posta yazılırsa hesap e-postayla açılır ve onay bağlantısı gider
    signUp: function (d) {
      var em = d.email ? d.email.trim().toLowerCase() : telMail(d.phone), key = digitsOf(d.phone);
      if (!em || key.length < 6) return Promise.reject("bad_phone");
      var lang = document.documentElement.lang || "tr";
      return FB.getAnon("phones/" + key).catch(function () { return null; }).then(function (ph) {
        if (ph) throw "exists";   // her numaraya tek hesap
        return FB.signUp(em, d.password);
      }).then(function (s) {
        var doc = { uid: s.uid, name: d.name, phone: d.phone, email: d.email || "", lang: lang, created: new Date(), updated: new Date(), list: myList() };
        local(s.uid, profileOf(s.uid, doc)); apps = [];
        return Promise.all([
          FB.set("students/" + s.uid, doc).catch(function () {}),
          FB.set("phones/" + key, { uid: s.uid, mail: !!d.email }).catch(function () {}),
          d.email ? FB.sendVerify(lang).then(function () { return true; }, function () { return false; }) : Promise.resolve(false)
        ]).then(function (r) { return { verify: r[2] ? d.email : "" }; });
      });
    },
    sendReset: function (email) { return FB.sendReset(String(email).trim().toLowerCase(), document.documentElement.lang || "tr"); },
    resetStart: function () { return Promise.reject("fg_imo"); },
    resetVerify: function () { return Promise.reject("fg_imo"); },
    signOut: function () { if (FB) FB.signOut(); local(null); },
    load: function () {
      if (!token) return Promise.resolve(null);
      return Promise.all([FB.get("students/" + token), FB.mine("applications").catch(function () { return []; })]).then(function (r) {
        var doc = r[0];
        if (!doc && me) FB.set("students/" + token, { uid: token, name: me.name, phone: me.phone, email: me.email || "", lang: document.documentElement.lang || "tr", created: new Date(), updated: new Date(), list: myList() }).catch(function () {});
        setMe(profileOf(token, doc, me));
        apps = r[1].map(appOf).sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
        header(); return { me: me, apps: apps };
      }, function (e) { if (e === "st_auth") local(null); throw e; });
    },
    saveList: function (list) {
      if (!token) return Promise.resolve();
      var l = { fav: (list.fav || []).slice(0, 200), later: (list.later || []).slice(0, 200), cmp: (list.cmp || []).slice(0, 3),
        pfav: (list.pfav || []).slice(0, 200), pcmp: (list.pcmp || []).slice(0, 3) };
      return FB.set("students/" + token, { list: l, updated: new Date() }, ["list", "updated"]).catch(function () {});
    },
    linkApp: function () { return Promise.reject("not_found"); },
    password: function (old, pw) {
      if (!me) return Promise.reject("st_auth");
      return FB.signIn(FB.email() || telMail(me.phone), old).catch(function (e) { throw e === "bad_login" ? "bad_old" : e; })
        .then(function () { return FB.setPassword(pw); });
    },
    profile: function (name, email) {
      if (name.length < 2) return Promise.reject("bad_name");
      if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return Promise.reject("bad_email");
      return FB.set("students/" + token, { name: name, email: email, updated: new Date() }, ["name", "email", "updated"])
        .then(function () { setMe({ id: me.id, name: name, phone: me.phone, email: email }); header(); return {}; });
    },
    errMsg: errMsg
  };
  window.BB_ACC = A;

  // giriş sonrası: Listem'i hesapla birleştir, başvuruları yükle
  function afterIn(list) {
    if (window.BB_MY && window.BB_MY.mergeRemote) window.BB_MY.mergeRemote(list || {});
    A.load().then(render, render);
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
    // aynı numara her yazılışta aynı hesaba gitsin: baştaki 0, ülke kodu ve Türkmenistan'daki 8 öneki atılır
    function nat() {
      var d = CC ? CC.dialOf(sel.value) : "", n = num.value.replace(/\D/g, "").replace(/^0+/, "");
      if (d && n.length > 10 && n.indexOf(d) === 0) n = n.slice(d.length);
      if (sel.value === "TM" && n.length === 9 && n.charAt(0) === "8") n = n.slice(1);
      return n;
    }
    w.value = function () { var d = CC ? CC.dialOf(sel.value) : "", n = nat(); return n ? (d ? "+" + d + " " : "") + n : ""; };
    w.valid = function () { var n = nat(); return n.length >= 6 && n.length <= 12; };
    w.input = num;
    return w;
  }

  // giriş / kayıt kartı — hem #/account sayfasında hem "önce kayıt ol" penceresinde kullanılır
  function authCard(onDone, startMode) {
    var card = el("div", "acc-card"), cur = startMode || mode, loginBy = "phone";
    function pwOk(p) { return p.length >= 8 && /[0-9]/.test(p) && /[^0-9\s]/.test(p); }
    // destek: hazır mesaj + IMO (numara kopyalamadan)
    function helpBox(name, phone) {
      var hb = el("div", "acc-help");
      hb.appendChild(el("h4", null, "🆘 " + t("acc_help_t")));
      hb.appendChild(el("p", "my-small", t("acc_help_d")));
      var ta = el("textarea", "acc-help-msg"); ta.rows = 3; ta.maxLength = 500;
      ta.value = t("acc_help_msg", { n: name || "…", p: phone || "…" });
      hb.appendChild(ta);
      var im = el("button", "btn btn-imo", "💬 " + t("acc_help_btn")); im.type = "button";
      im.onclick = function () { if (window.BB_imoSend) window.BB_imoSend(ta.value); else if (window.BB_contactImo) window.BB_contactImo(ta.value); };
      hb.appendChild(im);
      var ch = el("a", "btn btn-ghost-d acc-help-chat", "💬 " + t("sp_chat_btn")); ch.href = "#/chat";
      hb.appendChild(ch);
      return hb;
    }
    // giriş/kayıt yapılamadıysa (internet, kilit, bilinmeyen hata) destek kutusu formun altında açılır
    function showHelp(f, er) {
      if (["net", "locked", "gen", "denied", "bad_login"].indexOf(er) < 0 || f.querySelector(".acc-help")) return;
      f.appendChild(helpBox("", ""));
    }
    // şifremi unuttum: e-postayla kayıtlıysa sıfırlama bağlantısı; değilse / gelmezse IMO'dan destek
    function forgotStep(f, msg) {
      f.appendChild(el("h3", "acc-step-h", "🔑 " + t("acc_fg_t")));
      f.appendChild(el("p", "my-small", t("acc_fg_mail_d")));
      var em = inp("email", "email", 120); em.placeholder = "ad@gmail.com";
      f.appendChild(field(t("acc_email_req"), em));
      var sb = submitBtn(t("acc_send_link")); f.appendChild(sb); f.appendChild(msg);
      f.onsubmit = function (e) {
        e.preventDefault(); if (busy) return;
        var v = em.value.trim();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { msg.say(t("acc_e_bad_email")); em.focus(); return; }
        guard(sb, A.sendReset(v)).then(function () { msg.say(t("acc_fg_sent", { e: v }), true); }).catch(function (er) { msg.say(errMsg(er)); });
      };
      f.appendChild(helpBox("", ""));
      var bk = el("button", "lnk", "← " + t("acc_back")); bk.type = "button"; bk.onclick = function () { cur = "in"; draw(); };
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
      if (cur === "fg") { forgotStep(f, msg); card.appendChild(f); return; }
      if (cur === "in") {
        var byMail = loginBy === "mail";
        var lp = phoneField(), le = inp("email", "email", 120); le.placeholder = "ad@gmail.com";
        var pw = pwInput("current-password"); pw.input.required = true;
        if (byMail) f.appendChild(field(t("acc_email_req"), le)); else f.appendChild(field(t("acc_phone"), lp));
        var sw = el("button", "lnk acc-swap", byMail ? "📱 " + t("acc_login_phone") : "✉️ " + t("acc_login_email")); sw.type = "button";
        sw.onclick = function () { loginBy = byMail ? "phone" : "mail"; draw(); };
        f.appendChild(sw);
        f.appendChild(field(t("acc_pass"), pw));
        var sb = submitBtn(t("acc_btn_in")); f.appendChild(sb); f.appendChild(msg);
        f.onsubmit = function (e) {
          e.preventDefault(); if (busy) return;
          var who;
          if (byMail) { who = le.value.trim(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(who)) { msg.say(t("acc_e_bad_email")); le.focus(); return; } }
          else { if (!lp.valid()) { msg.say(t("acc_e_bad_phone")); lp.input.focus(); return; } who = lp.value(); }
          guard(sb, A.signIn(who, pw.input.value)).then(function () { onDone(); }).catch(function (er) {
            msg.say(errMsg(er)); showHelp(f, er);
            if (er === "use_email") { loginBy = "mail"; setTimeout(draw, 1800); }
          });
        };
        var fg = el("button", "lnk acc-fglink", t("acc_forgot") + " · " + t("acc_help_t")); fg.type = "button";
        fg.onclick = function () { cur = "fg"; draw(); };
        f.appendChild(fg);
      } else {
        var nm = inp("text", "name", 80); nm.required = true;
        var ph = phoneField();
        var em = inp("email", "email", 120);
        var p1 = pwInput("new-password"), p2 = pwInput("new-password"); p1.input.required = p2.input.required = true;
        var ck = el("label", "chk acc-ck"), cb = el("input"); cb.type = "checkbox"; ck.appendChild(cb); ck.appendChild(el("span", null, t("acc_consent")));
        f.appendChild(field(t("acc_name"), nm)); f.appendChild(field(t("acc_phone"), ph, t("acc_phone_h")));
        f.appendChild(field(t("acc_email_opt"), em, t("acc_email_opt_h"))); f.appendChild(field(t("acc_pass"), p1, t("acc_pw_rule"))); f.appendChild(field(t("acc_pass2"), p2));
        f.appendChild(ck);
        var sb2 = submitBtn(t("acc_btn_up")); f.appendChild(sb2); f.appendChild(msg);
        var hl = el("button", "lnk acc-fglink", "🆘 " + t("acc_help_t")); hl.type = "button";
        hl.onclick = function () { cur = "fg"; draw(); };
        f.appendChild(hl);
        f.onsubmit = function (e) {
          e.preventDefault(); if (busy) return;
          var dd = { name: nm.value.trim(), phone: ph.value(), email: em.value.trim(), password: p1.input.value };
          if (dd.name.length < 2) { msg.say(t("acc_e_bad_name")); nm.focus(); return; }
          if (!ph.valid()) { msg.say(t("acc_e_bad_phone")); ph.input.focus(); return; }
          if (dd.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(dd.email)) { msg.say(t("acc_e_bad_email")); em.focus(); return; }
          if (!pwOk(dd.password)) { msg.say(t("acc_e_weak")); p1.input.focus(); return; }
          if (p1.input.value !== p2.input.value) { msg.say(t("acc_e_match")); return; }
          if (!cb.checked) { msg.say(t("acc_e_consent")); return; }
          guard(sb2, A.signUp(dd))
            .then(function (r) { toast(r && r.verify ? t("acc_verify_sent", { e: r.verify }) : t("acc_welcome")); onDone(); })
            .catch(function (er) { msg.say(errMsg(er)); showHelp(f, er); if (er === "exists") { cur = "in"; mode = "in"; setTimeout(draw, 1500); } });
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
    document.addEventListener("bb:route", close, { once: true });   // sayfa değişince pencere kapanır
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
    nm.value = m.name || ""; em.value = m.email || ""; nm.required = true;
    var ph = inp("tel", null, 30); ph.value = m.phone || ""; ph.disabled = true;
    f.appendChild(field(t("acc_name"), nm)); f.appendChild(field(t("acc_phone"), ph, t("acc_phone_fixed"))); f.appendChild(field(t("acc_email_opt"), em));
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
