// =====================================================
//  BILIM BRIDGE — YÖNETİCİ SOHBET PANELİ (sohbet.html)
//  Öğrenci/misafir mesajlarını görür ve cevaplar. Giriş: Firebase e-posta + şifre (yalnızca onaylı yönetici
//  e-postası; erişimi firestore.rules → isAdmin() denetler, sayfa değil).
// =====================================================
(function () {
  "use strict";
  var FB = window.BB_FB, $ = function (s) { return document.querySelector(s); };
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function ts(v) { var d = new Date(v); return isNaN(d) ? 0 : d.getTime(); }
  function when(v) { var d = new Date(v); if (isNaN(d)) return ""; return new Date().toDateString() === d.toDateString() ? d.toLocaleTimeString("tr", { hour: "2-digit", minute: "2-digit" }) : d.toLocaleString("tr", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); }
  var app = $("#app"), chats = [], cur = null, msgs = [], lastT = 0, tList = null, tMsg = null, filter = "";
  if (!FB) { app.textContent = "Firebase ayarı bulunamadı."; return; }

  function unreadOf(c) { return c.lastFrom === "user" && ts(c.updated) > ts(c.seenAdmin); }
  function setTitle() { var n = chats.filter(unreadOf).length; document.title = (n ? "(" + n + ") " : "") + "Sohbet — Bilim Bridge yönetim"; }

  // ---------------- giriş ----------------
  function login(msg) {
    stop(); app.innerHTML = "";
    var c = el("div", "card login"); app.appendChild(c);
    c.appendChild(el("h1", null, "💬 Bilim Bridge — Sohbet paneli"));
    c.appendChild(el("p", "muted", "Yalnızca yönetici. Gmail adresin ve bu panel için belirlediğin şifreyle gir."));
    var f = el("form"), em = el("input"), pw = el("input"), b = el("button", "btn", "Giriş yap"), out = el("p", "msg");
    em.type = "email"; em.autocomplete = "username"; em.placeholder = "wshatlykow12@gmail.com"; em.required = true;
    pw.type = "password"; pw.autocomplete = "current-password"; pw.placeholder = "Şifre"; pw.required = true; b.type = "submit";
    f.appendChild(em); f.appendChild(pw); f.appendChild(b); c.appendChild(f); c.appendChild(out);
    if (msg) out.textContent = msg;
    f.onsubmit = function (e) {
      e.preventDefault(); b.disabled = true; out.textContent = "";
      FB.signIn(em.value.trim().toLowerCase(), pw.value).then(main, function (er) {
        b.disabled = false;
        out.textContent = er === "bad_login" ? "E-posta ya da şifre hatalı. Panel hesabın yoksa aşağıdan oluştur." : er === "locked" ? "Çok fazla deneme. Biraz bekle." : "Bağlanılamadı (" + er + ").";
      });
    };
    // ilk kurulum: yönetici hesabını oluştur + e-posta onayı
    var d = el("details", "setup"); d.appendChild(el("summary", null, "İlk kez mi? Panel hesabını oluştur"));
    d.appendChild(el("p", "muted", "Gmail adresini yaz ve bu panel için yeni bir şifre belirle (Gmail şifren değil). Gmail'ine gelen onay bağlantısına bas, sonra yukarıdan giriş yap."));
    var f2 = el("form"), e2 = el("input"), p2 = el("input"), p3 = el("input"), b2 = el("button", "btn btn-ghost", "Hesabı oluştur ve onay e-postası gönder"), o2 = el("p", "msg");
    e2.type = "email"; e2.placeholder = "Gmail adresin"; e2.required = true;
    p2.type = "password"; p2.autocomplete = "new-password"; p2.placeholder = "Yeni panel şifresi (en az 10 karakter)"; p2.required = true;
    p3.type = "password"; p3.autocomplete = "new-password"; p3.placeholder = "Şifre (tekrar)"; p3.required = true; b2.type = "submit";
    [e2, p2, p3, b2].forEach(function (x) { f2.appendChild(x); }); d.appendChild(f2); d.appendChild(o2); c.appendChild(d);
    f2.onsubmit = function (e) {
      e.preventDefault();
      if (p2.value.length < 10) { o2.textContent = "Şifre en az 10 karakter olsun."; return; }
      if (p2.value !== p3.value) { o2.textContent = "Şifreler aynı değil."; return; }
      b2.disabled = true;
      FB.signUp(e2.value.trim().toLowerCase(), p2.value).then(function () { return FB.sendVerify("tr"); }).then(function () {
        FB.signOut(); o2.textContent = "✓ Onay e-postası gönderildi. Gmail'ini aç (Spam'e de bak), bağlantıya bas, sonra yukarıdan giriş yap.";
      }, function (er) { b2.disabled = false; o2.textContent = er === "exists" ? "Bu e-postayla hesap zaten var — yukarıdan giriş yap." : "Olmadı (" + er + ")."; });
    };
  }

  // ---------------- ana ekran ----------------
  function main() {
    app.innerHTML = "";
    var top = el("div", "top"); top.appendChild(el("b", null, "💬 Sohbetler"));
    var q = el("input"); q.type = "search"; q.placeholder = "Ara: ad / telefon"; q.oninput = function () { filter = q.value.trim().toLowerCase(); drawList(); };
    top.appendChild(q);
    var lo = el("button", "btn btn-ghost btn-sm", "Çıkış"); lo.type = "button"; lo.onclick = function () { FB.signOut(); login(); }; top.appendChild(lo);
    app.appendChild(top);
    var body = el("div", "body"); body.appendChild(el("div", "list", "Yükleniyor…")); body.appendChild(el("div", "conv")); app.appendChild(body);
    loadList(true);
  }
  function loadList(first) {
    clearTimeout(tList);
    return FB.query("", "chats", { orderBy: "updated", desc: true, limit: 150 }).then(function (rows) {
      chats = rows; drawList(); setTitle();
      if (first && !cur) $(".conv").innerHTML = '<p class="muted pad">Soldan bir sohbet seç.</p>';
    }, function (er) {
      if (er === "denied") { FB.signOut(); login("Bu hesap yönetici değil ya da e-postası henüz onaylanmadı. Gmail'deki onay bağlantısına basıp tekrar giriş yap."); return; }
      if (er === "st_auth") { login("Oturum süresi doldu, tekrar giriş yap."); return; }
    }).then(function () { tList = setTimeout(loadList, document.hidden ? 60000 : 12000); });
  }
  function drawList() {
    var L = $(".list"); if (!L) return; L.innerHTML = "";
    var rows = chats.filter(function (c) { return !filter || (String(c.name) + " " + String(c.phone)).toLowerCase().indexOf(filter) > -1; });
    if (!rows.length) { L.appendChild(el("p", "muted pad", chats.length ? "Sonuç yok." : "Henüz mesaj yok.")); return; }
    rows.forEach(function (c) {
      var r = el("button", "row" + (unreadOf(c) ? " unread" : "") + (cur && cur._id === c._id ? " on" : "")); r.type = "button";
      var h = el("div", "rh"); h.appendChild(el("b", null, c.name || "(adsız)")); h.appendChild(el("small", null, when(c.updated))); r.appendChild(h);
      r.appendChild(el("span", "ph", (c.phone || "") + " · " + (c.kind === "guest" ? "misafir" : "hesaplı") + " · " + String(c.lang || "").toUpperCase()));
      r.appendChild(el("span", "last", (c.lastFrom === "admin" ? "Sen: " : "") + (c.last || "")));
      r.onclick = function () { open(c); };
      L.appendChild(r);
    });
  }
  function open(c) {
    cur = c; msgs = []; lastT = 0; clearTimeout(tMsg);
    document.body.classList.add("conv-open");
    var C = $(".conv"); C.innerHTML = "";
    var hd = el("div", "ch"); var bk = el("button", "back", "←"); bk.type = "button"; bk.onclick = function () { document.body.classList.remove("conv-open"); cur = null; clearTimeout(tMsg); drawList(); };
    hd.appendChild(bk);
    var info = el("div"); info.appendChild(el("b", null, c.name || "(adsız)"));
    info.appendChild(el("small", null, (c.phone || "") + " · " + (c.kind === "guest" ? "misafir (hesapsız)" : "öğrenci hesabı") + " · dil: " + String(c.lang || "").toUpperCase()));
    hd.appendChild(info);
    var dg = String(c.phone || "").replace(/\D/g, "");
    if (dg.length >= 8) { var wa = el("a", "btn btn-ghost btn-sm", "WhatsApp"); wa.href = "https://wa.me/" + dg; wa.target = "_blank"; wa.rel = "noopener"; hd.appendChild(wa); }
    C.appendChild(hd);
    var L = el("div", "msgs"); C.appendChild(L);
    var f = el("form", "reply"), ta = el("textarea"), sb = el("button", "btn", "Gönder");
    ta.rows = 2; ta.maxLength = 2000; ta.placeholder = "Cevabını yaz… (Enter = gönder, Shift+Enter = yeni satır)"; sb.type = "submit";
    ta.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sb.click(); } });
    f.appendChild(ta); f.appendChild(sb); C.appendChild(f);
    f.onsubmit = function (e) {
      e.preventDefault(); var v = ta.value.trim(); if (!v) return; ta.value = ""; sb.disabled = true;
      FB.add("chats/" + c._id + "/msgs", { from: "admin", text: v.slice(0, 2000), t: new Date() }).then(function (m) {
        msgs.push(m); lastT = Math.max(lastT, ts(m.t)); drawMsgs();
        c.updated = new Date().toISOString(); c.last = v.slice(0, 140); c.lastFrom = "admin";
        return FB.set("chats/" + c._id, { updated: new Date(), last: v.slice(0, 140), lastFrom: "admin", seenAdmin: new Date() }, ["updated", "last", "lastFrom", "seenAdmin"]);
      }).then(function () { drawList(); }, function () { ta.value = v; alert("Gönderilemedi. İnterneti kontrol et."); }).then(function () { sb.disabled = false; ta.focus(); });
    };
    pullMsgs(true); drawList();
  }
  function pullMsgs(first) {
    if (!cur) return;
    var c = cur;
    FB.query("chats/" + c._id, "msgs", { orderBy: "t", after: lastT ? new Date(lastT) : null, limit: 300 }).then(function (rows) {
      if (cur !== c) return;
      rows.forEach(function (m) { if (!msgs.some(function (x) { return x._id === m._id; })) msgs.push(m); lastT = Math.max(lastT, ts(m.t)); });
      msgs.sort(function (a, b) { return ts(a.t) - ts(b.t); });
      if (rows.length || first) drawMsgs();
      if (unreadOf(c) || first) { c.seenAdmin = new Date().toISOString(); FB.set("chats/" + c._id, { seenAdmin: new Date() }, ["seenAdmin"]).catch(function () {}); drawList(); setTitle(); }
    }).catch(function () {}).then(function () { if (cur === c) tMsg = setTimeout(pullMsgs, document.hidden ? 30000 : 5000); });
  }
  function drawMsgs() {
    var L = $(".msgs"); if (!L) return;
    L.innerHTML = "";
    if (!msgs.length) L.appendChild(el("p", "muted pad", "Mesaj yok."));
    msgs.forEach(function (m) {
      var b = el("div", "m " + (m.from === "admin" ? "out" : "in"));
      b.appendChild(el("p", null, m.text)); b.appendChild(el("small", null, (m.from === "admin" ? "Sen · " : "") + when(m.t)));
      L.appendChild(b);
    });
    L.scrollTop = L.scrollHeight;
  }
  function stop() { clearTimeout(tList); clearTimeout(tMsg); }

  if (FB.uid() && !FB.isAnon()) main(); else { if (FB.isAnon()) FB.signOut(); login(); }
})();
