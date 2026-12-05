// =====================================================
//  BILIM BRIDGE — "Listem" sayfası (#/my) ve detay sayfası liste butonları
// =====================================================
(function () {
  "use strict";
  var MY = window.BB_MY, U = window.BB_UNIVERSITIES || [];
  var t = function (k, v) { return window.BB_t ? window.BB_t(k, v) : k; };
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function byId(id) { for (var i = 0; i < U.length; i++) if (U[i].id === id) return U[i]; return null; }
  function initials(n) { return n.replace(/Üniversitesi|University|Enstitüsü/gi, "").trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0); }).join("").toUpperCase(); }
  var tab = "fav", quiet = false;   // quiet: öğrenci yazarken sayfa yeniden çizilmesin
  var ST_ICON = { research: "🔎", docs: "📄", applied: "📨", waiting: "⏳", accepted: "🎉", enrolled: "🎓", rejected: "✖" };

  function logo(u) {
    var s = el("span", "ux-logo my-lg");
    if (u.logo) { var i = el("img"); window.BB_fastImg ? window.BB_fastImg(i, u.logo, window.BB_logoSm) : (i.src = u.logo); i.alt = ""; s.appendChild(i); s.classList.add("img"); } else s.textContent = initials(u.name);
    return s;
  }
  function btn(cls, txt, fn, title) { var b = el("button", "btn btn-sm " + cls, txt); b.type = "button"; b.onclick = fn; if (title) { b.title = title; b.setAttribute("aria-label", title); } return b; }

  function row(u, list) {
    var r = el("div", "my-row");
    var a = el("a", "my-main"); a.href = "#/uni/" + u.id; a.appendChild(logo(u));
    var tx = el("div"); tx.appendChild(el("b", null, (window.BB_uname ? window.BB_uname(u) : u.name)));
    tx.appendChild(el("small", null, "📍 " + u.city + " · " + t(u.type === "devlet" ? "ux_public_s" : "ux_private_s")));
    a.appendChild(tx); r.appendChild(a);
    var act = el("div", "my-act");
    if (list === "fav") act.appendChild(btn("btn-ghost-d", "🔖", function () { MY.toggle("later", u.id, true); MY.toggle("fav", u.id, false); window.BB_toast(t("my_moved_later")); }, t("my_to_later")));
    if (list === "later") act.appendChild(btn("btn-ghost-d", "♥", function () { MY.toggle("fav", u.id, true); MY.toggle("later", u.id, false); window.BB_toast(t("my_moved_fav")); }, t("my_to_fav")));
    if (list !== "cmp") act.appendChild(btn("btn-ghost-d", MY.has("cmp", u.id) ? "⇄ ✓" : "⇄", function () {
      if (!MY.toggle("cmp", u.id)) window.BB_toast(t("ux_cmp_max")); }, t("my_to_cmp")));
    if (!MY.data().apps[u.id]) act.appendChild(btn("btn-ghost-d", "📋", function () { MY.track(u.id, {}); tab = "apps"; render(); }, t("my_track")));
    act.appendChild(btn("btn-gold", t("px_btn_s"), function () { window.BB_openPrice && window.BB_openPrice(u); }));
    act.appendChild(btn("my-x", "✕", function () { if (list === "apps") { if (confirmDel()) MY.track(u.id, null); } else MY.toggle(list, u.id, false); }, t("my_remove")));
    r.appendChild(act);
    return r;
  }
  function confirmDel() { return window.confirm(t("my_del_q")); }

  function stL(s) { return t("st_" + s).replace(/\s*(🎉|🎓)\s*$/u, ""); }
  var SYS_IC = { new: "📥", contacted: "💬", docs: "📄", applied: "📨", accepted: "🎉", deposit: "💳", enrolled: "🎓", rejected: "✖" };
  function appCard(u, a) {
    var linked = !!a.appId, cur = a.sys || (linked ? "new" : "");
    var c = el("div", "my-app" + (cur ? " st-" + cur : ""));
    c.appendChild(row(u, "apps"));
    // aşama çubuğu: öğrenci değiştiremez — Bilim Bridge ekibinin tablodaki "Durum" sütunundan otomatik gelir
    var steps = ["research"].concat(MY.SYS.filter(function (s) { return s !== "rejected"; }));
    var idx = !linked ? 0 : steps.indexOf(cur);
    var bar = el("ol", "my-steps ro"); bar.setAttribute("aria-label", t("my_stage"));
    steps.forEach(function (s, i) {
      var lab = s === "research" ? "🔎 " + t("my_st_research") : SYS_IC[s] + " " + stL(s);
      bar.appendChild(el("li", cur === "rejected" ? "" : i < idx ? "done" : i === idx ? "on" : "", lab));
    });
    c.appendChild(bar);
    var sysBox = el("div", "my-sys");
    if (!linked) {
      sysBox.appendChild(el("p", null, "ⓘ " + t("my_sys_unlinked")));
      var r = el("div", "nv-act");
      r.appendChild(btn("btn-gold", t("my_apply_now"), function () {
        location.hash = "#/apply"; setTimeout(function () { var s1 = document.getElementById("uni1"); if (s1) { s1.value = u.id; s1.dispatchEvent(new Event("change")); } }, 150);
      }));
      var lk = el("details", "my-link"); lk.appendChild(el("summary", null, t("my_have_id")));
      var idI = el("input"); idI.placeholder = "BB-XXXXXX"; idI.maxLength = 9; idI.autocapitalize = "characters";
      var phI = el("input"); phI.type = "tel"; phI.placeholder = t("my_phone_ph"); phI.autocomplete = "tel";
      var ok = btn("btn-ghost-d", t("my_link_btn"), function () {
        if (!MY.link(u.id, idI.value, phI.value)) { window.BB_toast(t("my_link_bad")); return; }
        window.BB_toast(t("my_link_ok")); MY.refresh(u.id);
      });
      lk.appendChild(idI); lk.appendChild(phI); lk.appendChild(ok); lk.appendChild(el("p", "my-small", t("my_phone_priv")));
      r.appendChild(lk); sysBox.appendChild(r);
    } else {
      var head = el("p", null); head.appendChild(el("b", null, (SYS_IC[cur] || "") + " " + stL(cur)));
      head.appendChild(document.createTextNode(" · " + a.appId)); sysBox.appendChild(head);
      if (a.sysNote) sysBox.appendChild(el("p", "my-sysnote", "💬 " + a.sysNote));
      if (!MY.apiOn()) sysBox.appendChild(el("p", "my-small", t("my_sys_off")));
      else {
        var info = el("p", "my-small", a.sysT ? t("my_sys_t", { d: new Date(a.sysT).toLocaleString(document.documentElement.lang || "tr", { dateStyle: "short", timeStyle: "short" }) }) : t("my_sys_wait"));
        sysBox.appendChild(info);
        if (!MY.phoneOf(a.appId)) sysBox.appendChild(el("p", "my-small", t("my_sys_nophone")));
        var rf = btn("btn-ghost-d", "↻ " + t("my_sys_refresh"), function () {
          rf.disabled = true; MY.refresh(u.id).then(function (res) { rf.disabled = false;
            if (res && res.err === "not_found") window.BB_toast(t("my_sys_nf")); else if (res && res.err) window.BB_toast(t("trk_off")); else render(); });
        });
        sysBox.appendChild(rf);
      }
      sysBox.appendChild(el("p", "my-small", "🔒 " + t("my_sys_by_team")));
    }
    c.appendChild(sysBox);
    var g = el("div", "my-fields");
    var dp = el("input"); dp.type = "text"; dp.maxLength = 120; dp.value = a.dep; dp.placeholder = t("my_dep_ph");
    var dl = el("input"); dl.type = "date"; dl.value = a.deadline; var yy = new Date().getFullYear(); dl.min = (yy - 1) + "-01-01"; dl.max = (yy + 4) + "-12-31";
    var nt = el("textarea"); nt.rows = 2; nt.maxLength = 1000; nt.value = a.note; nt.placeholder = t("my_note_ph");
    var tm; function later(f) { clearTimeout(tm); tm = setTimeout(function () { quiet = true; f(); quiet = false; }, 600); }
    dp.oninput = function () { later(function () { MY.track(u.id, { dep: dp.value }); }); };
    dl.onchange = function () { if (dl.value && (dl.value < dl.min || dl.value > dl.max)) { dl.value = ""; window.BB_toast(t("my_date_bad")); return; } MY.track(u.id, { deadline: dl.value }); };
    nt.oninput = function () { later(function () { MY.track(u.id, { note: nt.value }); }); };
    [["my_dep", dp], ["my_deadline", dl], ["my_note", nt]].forEach(function (x) { var l = el("label", x[0] === "my_note" ? "wide" : null); l.appendChild(el("span", null, t(x[0]))); l.appendChild(x[1]); g.appendChild(l); });
    if (a.deadline && (!linked || ["new", "contacted", "docs"].indexOf(cur) > -1)) {
      var days = Math.ceil((new Date(a.deadline + "T23:59:59") - new Date()) / 864e5);
      if (days >= 0 && days <= 14) c.appendChild(el("p", "my-warn", "⚠ " + t("my_soon", { n: days })));
    }
    c.appendChild(g);
    return c;
  }

  function accountBox() {
    var A = MY.account, box = el("div", "my-acc"), u = A.user();
    if (u) {
      box.classList.add("in");
      box.appendChild(el("b", null, "✓ " + t("my_acc_in", { n: (window.BB_uname ? window.BB_uname(u) : u.name) })));
      box.appendChild(el("p", null, t("my_in_d")));
      var r = el("div", "nv-act"), g = el("a", "btn btn-sm", "👤 " + t("acc_my")); g.href = "#/account"; r.appendChild(g);
      box.appendChild(r);
      return box;
    }
    box.appendChild(el("b", null, "📱 " + t("my_guest_t")));
    box.appendChild(el("p", null, t("my_guest_d")));
    if (A.enabled()) {
      box.appendChild(el("p", null, t("my_acc_cta_d")));
      var r2 = el("div", "nv-act"), li = el("a", "btn btn-sm btn-gold", "👤 " + t("my_acc_cta")); li.href = "#/account"; r2.appendChild(li); box.appendChild(r2);
    }
    box.appendChild(transfer());
    var wipe = el("button", "lnk my-wipe", "🗑 " + t("my_wipe")); wipe.type = "button";
    wipe.onclick = function () { if (window.confirm(t("my_wipe_q"))) A.signOut(true); };
    box.appendChild(wipe);
    return box;
  }
  function transfer() {
    var d = el("details", "my-transfer"); d.appendChild(el("summary", null, "⇆ " + t("my_tr_t")));
    d.appendChild(el("p", "my-small", t("my_tr_d")));
    var r = el("div", "nv-act");
    r.appendChild(btn("btn-ghost-d", t("my_tr_copy"), function () {
      var c = MY.exportCode();
      (navigator.clipboard ? navigator.clipboard.writeText(c) : Promise.reject()).then(function () { window.BB_toast(t("px_copied")); }).catch(function () { window.prompt(t("my_tr_copy"), c); });
    }));
    var inp = el("input"); inp.placeholder = "BB1-…"; inp.className = "my-code";
    r.appendChild(inp);
    r.appendChild(btn("btn-ghost-d", t("my_tr_load"), function () { try { MY.importCode(inp.value); inp.value = ""; window.BB_toast(t("my_tr_ok")); } catch (e) { window.BB_toast(t("my_tr_bad")); } }));
    d.appendChild(r);
    return d;
  }

  function render() {
    var box = document.getElementById("myPage"); if (!box || box.hidden) return;
    U = window.BB_UNIVERSITIES || U;
    var D = MY.data(); box.innerHTML = "";
    var w = el("div", "wrap"); box.appendChild(w);
    w.appendChild(el("h1", "pg-h1", t("my_title")));
    w.appendChild(el("p", "sub", t("my_sub")));
    w.appendChild(accountBox());
    var lists = { fav: D.fav, later: D.later, cmp: D.cmp, apps: Object.keys(D.apps) };
    var tabs = el("div", "ux-tabs my-tabs"); tabs.setAttribute("role", "tablist");
    [["fav", "♥"], ["later", "🔖"], ["cmp", "⇄"], ["apps", "📋"]].forEach(function (x) {
      var b = el("button", tab === x[0] ? "on" : null); b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("aria-selected", tab === x[0]);
      b.appendChild(el("span", null, x[1] + " " + t("my_tab_" + x[0]) + " ")); b.appendChild(el("small", null, "(" + lists[x[0]].filter(byId).length + (x[0] === "cmp" ? "/3" : "") + ")"));
      b.onclick = function () { tab = x[0]; render(); }; tabs.appendChild(b);
    });
    w.appendChild(tabs);
    var ids = lists[tab].filter(byId), body = el("div", "my-list");
    if (!ids.length) {
      body.appendChild(el("p", "my-empty", t("my_empty_" + tab)));
      var go = el("a", "btn", t("my_browse")); go.href = "#/universities"; body.appendChild(go);
    } else if (tab === "apps") {
      ids.sort(function (a, b) { return (D.apps[b].t || 0) - (D.apps[a].t || 0); }).forEach(function (id) { body.appendChild(appCard(byId(id), D.apps[id])); });
    } else {
      ids.forEach(function (id) { body.appendChild(row(byId(id), tab)); });
      if (tab === "cmp" && ids.length >= 2) { var cg = el("a", "btn btn-gold", t("ux_cmp_go", { n: ids.length })); cg.href = "#/compare"; body.appendChild(cg); }
    }
    w.appendChild(body);
    w.appendChild(el("p", "my-small my-priv", "🔒 " + t(MY.account.user() ? "my_priv_acc" : "my_priv_guest")));
  }

  // ---- detay sayfasına liste butonları ----
  function detailButtons(e) {
    if (!e.detail || e.detail.page !== "uni") return;
    setTimeout(function () {
      var cta = document.querySelector(".ud-cta"); if (!cta || cta.querySelector(".my-dbtns")) return;
      var u = byId(e.detail.param); if (!u) return;
      var g = el("div", "my-dbtns");
      function mk(list, on, off, ic) {
        var b = el("button", "btn btn-sm btn-ghost-d" + (MY.has(list, u.id) ? " on" : "")); b.type = "button";
        function lab() { var o = MY.has(list, u.id); b.textContent = ic + " " + t(o ? on : off); b.classList.toggle("on", o); b.setAttribute("aria-pressed", o); }
        b.onclick = function () { MY.toggle(list, u.id); lab(); }; lab(); return b;
      }
      g.appendChild(mk("fav", "my_fav_on", "ux_fav", "♥"));
      g.appendChild(mk("later", "my_later_on", "my_later_add", "🔖"));
      var tb = el("button", "btn btn-sm btn-ghost-d"); tb.type = "button";
      function tl() { var o = !!MY.data().apps[u.id]; tb.textContent = "📋 " + t(o ? "my_track_on" : "my_track"); tb.classList.toggle("on", o); }
      tb.onclick = function () { if (!MY.data().apps[u.id]) MY.track(u.id, {}); tab = "apps"; location.hash = "#/my"; }; tl();
      g.appendChild(tb);
      cta.appendChild(g);
    }, 60);
  }

  document.addEventListener("bb:route", function (e) { if (e.detail.page === "my") { U = window.BB_UNIVERSITIES || U; render(); MY.refreshAll(false).then(function () { render(); }); } detailButtons(e); });
  document.addEventListener("bb:my", function () { if (!quiet) render(); });
  document.addEventListener("bb:lang", render);
})();
