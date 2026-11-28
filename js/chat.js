// =====================================================
//  BILIM BRIDGE — DESTEK (#/support) ve SOHBET (#/chat)
//  Öğrenci (hesaplı) ya da misafir (hesapsız) Bilim Bridge ile yazışır. Sunucu: Firebase Firestore
//  (Türkmenistan'dan VPN'siz açılıyor). Mesajlar: chats/{uid}/msgs. Yönetici cevabı sohbet.html'den yazar.
// =====================================================
(function () {
  "use strict";
  var FB = window.BB_FB;
  var t = function (k, v) { return window.BB_t ? window.BB_t(k, v) : k; };
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function toast(m) { if (window.BB_toast) window.BB_toast(m); }
  function lang() { return document.documentElement.lang || "tk"; }
  function acc() { return window.BB_ACC && window.BB_ACC.me ? window.BB_ACC.me() : null; }
  function ts(v) { var d = new Date(v); return isNaN(d) ? 0 : d.getTime(); }
  function hm(v) { var d = new Date(v); if (isNaN(d)) return ""; var same = new Date().toDateString() === d.toDateString(); return same ? d.toLocaleTimeString(lang(), { hour: "2-digit", minute: "2-digit" }) : d.toLocaleString(lang(), { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); }

  // ---------------- sohbet verisi ----------------
  var chat = null, msgs = [], lastT = 0, timer = null, onPage = false, box = null;
  function cid() { return FB ? FB.uid() : ""; }
  function ensureChat(name, phone, kind) {   // sohbet belgesi yoksa oluştur
    return FB.get("chats/" + cid()).then(function (d) {
      if (d) { chat = d; return d; }
      var doc = { uid: cid(), name: name || "", phone: phone || "", kind: kind || "student", lang: lang(), created: new Date(), updated: new Date(), last: "", lastFrom: "user", seenUser: new Date() };
      return FB.set("chats/" + cid(), doc).then(function () { chat = doc; return doc; });
    });
  }
  function pull() {
    if (!FB || !cid()) return Promise.resolve([]);
    return FB.query("chats/" + cid(), "msgs", { orderBy: "t", after: lastT ? new Date(lastT) : null, limit: 200 }).then(function (rows) {
      rows.forEach(function (m) { if (!msgs.some(function (x) { return x._id === m._id; })) msgs.push(m); lastT = Math.max(lastT, ts(m.t)); });
      if (rows.length) { msgs.sort(function (a, b) { return ts(a.t) - ts(b.t); }); draw(); markSeen(); }
      return rows;
    });
  }
  function markSeen() {
    if (!chat || !onPage) return;
    var lastAdmin = msgs.filter(function (m) { return m.from === "admin"; }).pop();
    if (lastAdmin && ts(lastAdmin.t) > ts(chat.seenUser)) { chat.seenUser = new Date(); FB.set("chats/" + cid(), { seenUser: chat.seenUser }, ["seenUser"]).catch(function () {}); }
    unread(false);
  }
  function send(text) {
    text = String(text || "").trim().slice(0, 2000); if (!text) return Promise.resolve();
    var tmp = { _id: "tmp" + Date.now(), from: "user", text: text, t: new Date().toISOString(), pending: true };
    msgs.push(tmp); draw();
    var me = acc();
    return ensureChat(me ? me.name : "", me ? me.phone : "", me ? "student" : "guest").then(function () {
      return FB.add("chats/" + cid() + "/msgs", { from: "user", text: text, t: new Date() });
    }).then(function (m) {
      msgs = msgs.filter(function (x) { return x !== tmp; }); msgs.push(m); lastT = Math.max(lastT, ts(m.t));
      draw();
      return FB.set("chats/" + cid(), { updated: new Date(), last: text.slice(0, 140), lastFrom: "user" }, ["updated", "last", "lastFrom"]).catch(function () {});
    }).catch(function () { tmp.pending = false; tmp.failed = true; draw(); toast(t("ch_err")); });
  }
  function startPoll() {
    stopPoll();
    var tick = function () { pull().catch(function () {}).then(function () { timer = setTimeout(tick, document.hidden ? 30000 : 6000); }); };
    timer = setTimeout(tick, 6000);
  }
  function stopPoll() { if (timer) clearTimeout(timer); timer = null; }

  // ---------------- sohbet sayfası ----------------
  var list = null;
  function draw() {
    if (!list) return;
    var atBottom = list.scrollHeight - list.scrollTop - list.clientHeight < 80;
    list.innerHTML = "";
    var w = el("div", "chx-msg in sys"); w.appendChild(el("p", null, t("ch_welcome"))); list.appendChild(w);
    msgs.forEach(function (m) {
      var mine = m.from === "user";
      var b = el("div", "chx-msg " + (mine ? "out" : "in") + (m.failed ? " fail" : ""));
      if (!mine) b.appendChild(el("b", "chx-who", "Bilim Bridge"));
      b.appendChild(el("p", null, m.text));
      b.appendChild(el("small", null, m.failed ? "⚠ " + t("ch_failed") : m.pending ? t("ch_sending") : hm(m.t)));
      list.appendChild(b);
    });
    if (atBottom || msgs.length && msgs[msgs.length - 1].from === "user") list.scrollTop = list.scrollHeight;
  }
  function chatView(w) {
    var card = el("div", "chx-card");
    list = el("div", "chx-list"); list.setAttribute("aria-live", "polite"); card.appendChild(list);
    var f = el("form", "chx-form");
    var ta = el("textarea"); ta.rows = 1; ta.maxLength = 2000; ta.placeholder = t("ch_ph"); ta.setAttribute("aria-label", t("ch_ph"));
    var sb = el("button", "btn chx-send", "➤"); sb.type = "submit"; sb.setAttribute("aria-label", t("ch_send"));
    ta.addEventListener("input", function () { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 140) + "px"; });
    ta.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey && window.matchMedia("(min-width:861px)").matches) { e.preventDefault(); f.requestSubmit ? f.requestSubmit() : sb.click(); } });
    f.onsubmit = function (e) { e.preventDefault(); var v = ta.value; if (!v.trim()) return; ta.value = ""; ta.style.height = "auto"; send(v); ta.focus(); };
    f.appendChild(ta); f.appendChild(sb); card.appendChild(f);
    w.appendChild(card);
    draw();
    pull().catch(function () {}); startPoll();
  }
  // hesabı olmayan: ad + telefon → misafir oturumu
  function guestView(w) {
    var card = el("div", "acc-card");
    card.appendChild(el("h3", "acc-step-h", t("ch_guest_t")));
    card.appendChild(el("p", "my-small", t("ch_guest_d")));
    var f = el("form", "acc-form"), msg = el("p", "acc-msg"); msg.hidden = true;
    var nm = el("input"); nm.type = "text"; nm.autocomplete = "name"; nm.maxLength = 80; nm.required = true;
    var ph = el("input"); ph.type = "tel"; ph.autocomplete = "tel"; ph.maxLength = 30; ph.placeholder = "+993 6X XXXXXX"; ph.required = true;
    [[t("acc_name"), nm], [t("acc_phone"), ph]].forEach(function (x) { var l = el("label", "acc-f"); l.appendChild(el("span", null, x[0])); l.appendChild(x[1]); f.appendChild(l); });
    var sb = el("button", "btn", t("ch_start")); sb.type = "submit"; f.appendChild(sb); f.appendChild(msg);
    f.onsubmit = function (e) {
      e.preventDefault();
      var n = nm.value.trim(), p = ph.value.trim();
      if (n.length < 2) { msg.hidden = false; msg.textContent = t("acc_e_bad_name"); return; }
      if (p.replace(/\D/g, "").length < 6) { msg.hidden = false; msg.textContent = t("acc_e_bad_phone"); return; }
      sb.disabled = true;
      FB.anon().then(function () { return ensureChat(n, p, "guest"); }).then(function () { render(); }, function (er) {
        sb.disabled = false; msg.hidden = false; msg.textContent = window.BB_ACC ? window.BB_ACC.errMsg(er) : String(er);
      });
    };
    card.appendChild(f);
    var go = el("a", "lnk", "👤 " + t("ch_have_acc")); go.href = "#/account"; card.appendChild(go);
    w.appendChild(card);
  }
  function render() {
    var page = document.getElementById("chatPage"); if (!page || page.hidden) return;
    stopPoll(); list = null;
    page.innerHTML = ""; var w = el("div", "wrap acc-wrap chx-wrap"); page.appendChild(w);
    w.appendChild(el("h1", "pg-h1", "💬 " + t("ch_t")));
    w.appendChild(el("p", "sub", t("ch_d")));
    if (!FB) { w.appendChild(el("p", "acc-msg", t("acc_e_net"))); return; }
    var me = acc();
    if (!me && !(FB.isAnon() && FB.uid())) { guestView(w); return; }
    if (!chat || chat.uid !== cid()) { chat = null; msgs = []; lastT = 0; }
    var pre = chat ? Promise.resolve(chat) : (me ? ensureChat(me.name, me.phone, "student") : FB.get("chats/" + cid()).then(function (d) { chat = d; return d; }));
    pre.catch(function () { return null; }).then(function (d) {
      if (!d && !me) { FB.signOut(); guestView(w); return; }   // misafir oturumu var ama sohbet yok
      chatView(w);
    });
  }

  // ---------------- destek sayfası ----------------
  function supportView() {
    var page = document.getElementById("supportPage"); if (!page || page.hidden) return;
    page.innerHTML = ""; var w = el("div", "wrap acc-wrap sp-wrap"); page.appendChild(w);
    w.appendChild(el("h1", "pg-h1", "🆘 " + t("sp_t")));
    w.appendChild(el("p", "sub", t("sp_d")));
    var g = el("div", "sp-grid"); w.appendChild(g);
    function card(ic, title, desc, btn) { var c = el("div", "sp-card"); c.appendChild(el("div", "sp-ic", ic)); c.appendChild(el("h3", null, title)); c.appendChild(el("p", null, desc)); if (btn) c.appendChild(btn); g.appendChild(c); return c; }
    var a1 = el("a", "btn", "💬 " + t("sp_chat_btn")); a1.href = "#/chat";
    card("💬", t("sp_chat_t"), t("sp_chat_d"), a1);
    var b2 = el("button", "btn btn-imo", "IMO ↗"); b2.type = "button";
    b2.onclick = function () { if (window.BB_imoSend) window.BB_imoSend(t("acc_help_msg")); };
    card("📱", t("sp_imo_t"), t("sp_imo_d"), b2);
    var c3 = card("🔑", t("sp_pw_t"), t("sp_pw_d"), null);
    var f = el("form", "sp-form"), em = el("input"), sb = el("button", "btn btn-sm", t("acc_send_link")), ms = el("p", "acc-msg");
    em.type = "email"; em.placeholder = "ad@gmail.com"; em.setAttribute("aria-label", t("acc_email_req")); sb.type = "submit"; ms.hidden = true;
    f.appendChild(em); f.appendChild(sb); f.appendChild(ms); c3.appendChild(f);
    f.onsubmit = function (e) {
      e.preventDefault(); var v = em.value.trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { ms.hidden = false; ms.className = "acc-msg"; ms.textContent = t("acc_e_bad_email"); return; }
      if (!window.BB_ACC || !window.BB_ACC.sendReset) return;
      sb.disabled = true;
      window.BB_ACC.sendReset(v).then(function () { ms.hidden = false; ms.className = "acc-msg ok"; ms.textContent = t("acc_fg_sent", { e: v }); }, function (er) { ms.hidden = false; ms.className = "acc-msg"; ms.textContent = window.BB_ACC.errMsg(er); }).then(function () { sb.disabled = false; });
    };
    var a4 = el("a", "btn btn-ghost-d", "👤 " + t("sp_acc_btn")); a4.href = "#/account";
    card("👤", t("sp_acc_t"), t("sp_acc_d"), a4);
  }

  // ---------------- okunmamış cevap bildirimi ----------------
  var notified = false;
  function unread(on) {
    var b = document.getElementById("chUnread");
    if (!on) { if (b) b.hidden = true; return; }
    if (!b) {
      b = el("a", "chx-unread", t("ch_new")); b.id = "chUnread"; b.href = "#/chat"; document.body.appendChild(b);
    }
    b.textContent = t("ch_new"); b.hidden = false;
    if (!notified) { notified = true; toast(t("ch_new")); }
  }
  function checkUnread() {
    if (!FB || !cid() || onPage) return;
    if (!acc() && !FB.isAnon()) return;
    FB.get("chats/" + cid()).then(function (d) {
      if (d) chat = d;
      unread(!!(d && d.lastFrom === "admin" && ts(d.updated) > ts(d.seenUser)));
    }).catch(function () {});
  }
  setTimeout(checkUnread, 4000);
  setInterval(function () { if (!document.hidden) checkUnread(); }, 90000);

  document.addEventListener("bb:route", function (e) {
    onPage = e.detail.page === "chat";
    if (onPage) { unread(false); render(); } else stopPoll();
    if (e.detail.page === "support") supportView();
  });
  document.addEventListener("bb:acc", function () { chat = null; msgs = []; lastT = 0; if (onPage) render(); });
  document.addEventListener("bb:lang", function () { if (onPage) render(); supportView(); var b = document.getElementById("chUnread"); if (b) b.textContent = t("ch_new"); });
  window.BB_CHAT = { send: send, pull: pull };
})();
