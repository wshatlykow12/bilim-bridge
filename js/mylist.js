// =====================================================
//  BILIM BRIDGE — LİSTEM (favoriler, sonra incele, karşılaştırma, başvuru takibi)
//  Misafir: liste yalnızca bu cihazda (localStorage) saklanır.
//  Hesap: öğrenci #/account sayfasından giriş yapınca liste hesabına (Google Sheets → Ogrenciler) kaydedilir.
// =====================================================
(function () {
  "use strict";
  var KEY = "bb_my", CMP = "bb_cmp", OLD_FAV = "bb_fav";
  var STAGES = ["research", "docs", "applied", "waiting", "accepted", "enrolled", "rejected"];
  // Sistem (Bilim Bridge) tarafından yönetilen durumlar — backend/apps-script.gs "Durum" sütunu ile aynı
  var SYS = ["new", "contacted", "docs", "applied", "accepted", "deposit", "enrolled", "rejected"];
  var PH = "bb_trk";   // takip için telefonun SON 6 hanesi — yalnızca bu cihazda, hesaba/sunucuya kopyalanmaz
  function sget(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function sset(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function sdel(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function arr(x) { return Array.isArray(x) ? x.filter(function (v) { return typeof v === "string" && v.length < 80; }) : []; }
  function uniq(a) { return a.filter(function (v, i) { return a.indexOf(v) === i; }); }
  function clean(d) {
    d = d && typeof d === "object" ? d : {};
    var apps = {};
    if (d.apps && typeof d.apps === "object") Object.keys(d.apps).slice(0, 60).forEach(function (id) {
      var a = d.apps[id] || {};
      apps[id] = {
        stage: STAGES.indexOf(a.stage) > -1 ? a.stage : "research",
        dep: String(a.dep || "").slice(0, 120), deadline: /^20[2-4]\d-\d{2}-\d{2}$/.test(a.deadline || "") ? a.deadline : "",
        note: String(a.note || "").slice(0, 1000), t: Number(a.t) || 0,
        appId: /^BB-[A-Z0-9]{6}$/.test(a.appId || "") ? a.appId : "",
        sys: SYS.indexOf(a.sys) > -1 ? a.sys : "", sysNote: String(a.sysNote || "").slice(0, 500), sysT: Number(a.sysT) || 0
      };
    });
    return { v: 1, fav: uniq(arr(d.fav)).slice(0, 200), later: uniq(arr(d.later)).slice(0, 200), cmp: uniq(arr(d.cmp)).slice(0, 3),
      pfav: uniq(arr(d.pfav)).slice(0, 200), pcmp: uniq(arr(d.pcmp)).slice(0, 3), apps: apps, t: Number(d.t) || 0 };
  }
  function load() {
    var d = null; try { d = JSON.parse(sget(KEY) || "null"); } catch (e) { d = null; }
    if (!d) { // eski favorileri taşı
      var f = []; try { f = JSON.parse(sget(OLD_FAV) || "[]"); } catch (e) {}
      d = { fav: f };
    }
    var c = []; try { c = JSON.parse(sget(CMP) || "[]"); } catch (e) {}
    d.cmp = c;
    return clean(d);
  }
  var D = load();
  function save(silent) {
    D.t = Date.now();
    sset(KEY, JSON.stringify({ v: 1, fav: D.fav, later: D.later, pfav: D.pfav, pcmp: D.pcmp, apps: D.apps, t: D.t }));
    sset(OLD_FAV, JSON.stringify(D.fav)); sset(CMP, JSON.stringify(D.cmp));
    if (!silent) { document.dispatchEvent(new CustomEvent("bb:my")); cloudPush(); }
    badge();
  }
  function has(list, id) { return D[list].indexOf(id) > -1; }
  function toggle(list, id, on) {
    var i = D[list].indexOf(id), want = on == null ? i < 0 : !!on;
    if (want && i < 0) { if ((list === "cmp" || list === "pcmp") && D[list].length >= 3) return false; D[list].push(id); }
    if (!want && i > -1) D[list].splice(i, 1);
    save(); return true;
  }
  function track(id, patch) {
    if (patch === null) { delete D.apps[id]; save(); return; }
    var a = D.apps[id] || { stage: "research", dep: "", deadline: "", note: "", t: 0 };
    for (var k in (patch || {})) a[k] = patch[k];
    a.t = Date.now(); D.apps[id] = a; D.apps = clean(D).apps; save();
  }
  function badge() {
    var n = uniq(D.fav.concat(D.later, Object.keys(D.apps))).length, b = document.getElementById("myN");
    if (b) { b.textContent = n || ""; b.hidden = !n; }
  }
  // unipage'deki karşılaştırma değişince (bb_cmp) senkron kal
  document.addEventListener("bb:cmp", function () { var c = []; try { c = JSON.parse(sget(CMP) || "[]"); } catch (e) {} D.cmp = uniq(arr(c)).slice(0, 3); cloudPush(); badge(); });

  // ---------------- HESAP (Bilim Bridge öğrenci hesabı — js/account.js) ----------------
  var pushT = null, applying = false;
  function ACC() { return window.BB_ACC; }
  function merge(a, b) {   // iki listeyi birleştir (hiçbir şey kaybolmaz; başvuru kaydında en yenisi kalır)
    var apps = {}; [a.apps || {}, b.apps || {}].forEach(function (x) { Object.keys(x).forEach(function (id) { if (!apps[id] || (x[id].t || 0) > (apps[id].t || 0)) apps[id] = x[id]; }); });
    return clean({ fav: uniq((a.fav || []).concat(b.fav || [])), later: uniq((a.later || []).concat(b.later || [])), cmp: uniq((a.cmp || []).concat(b.cmp || [])).slice(0, 3),
      pfav: uniq((a.pfav || []).concat(b.pfav || [])), pcmp: uniq((a.pcmp || []).concat(b.pcmp || [])).slice(0, 3), apps: apps });
  }
  function mergeRemote(list) {
    D = merge(D, list || {}); applying = true; save(true); applying = false; cloudPush(true);
    document.dispatchEvent(new CustomEvent("bb:my"));
  }
  function cloudPush(now) {
    var A = ACC(); if (!A || !A.me() || applying) return;
    clearTimeout(pushT);
    pushT = setTimeout(function () { A.saveList({ v: 1, fav: D.fav, later: D.later, cmp: D.cmp, pfav: D.pfav, pcmp: D.pcmp, apps: D.apps, t: D.t || Date.now() }); }, now ? 0 : 1500);
  }
  var account = {
    enabled: function () { var A = ACC(); return !!(A && A.on()); },
    user: function () { var A = ACC(), m = A && A.me(); return m ? { email: m.name, name: m.name } : null; },
    signOut: function (wipe) {
      var A = ACC(); if (A && A.me()) A.signOut();
      if (wipe) { D = clean({}); sdel(KEY); sdel(OLD_FAV); sdel(CMP); save(); }
      return Promise.resolve();
    }
  };
  document.addEventListener("bb:acc", function () { document.dispatchEvent(new CustomEvent("bb:my")); });

  // ---------------- taşıma kodu (hesap olmadan cihaz değiştirme) ----------------
  function exportCode() {
    var s = JSON.stringify({ f: D.fav, l: D.later, a: D.apps });
    return "BB1-" + btoa(unescape(encodeURIComponent(s)));
  }
  function importCode(code) {
    code = String(code || "").trim(); if (code.indexOf("BB1-") !== 0) throw new Error("bad");
    var o = JSON.parse(decodeURIComponent(escape(atob(code.slice(4)))));
    D = merge(D, { fav: o.f, later: o.l, apps: o.a }); save();
  }

  // ---------------- başvuru durumu: sistemden (Google Sheets) otomatik ----------------
  // tablodaki Türkçe durum yazısını (veya eski İngilizce kodu) site koduna çevir
  var TR = { "yeni başvuru": "new", "iletişime geçildi": "contacted", "belgeler hazırlanıyor": "docs", "belgeler toplanıyor": "docs",
    "üniversiteye başvuruldu": "applied", "kabul edildi": "accepted", "depozito bekleniyor": "deposit", "kayıt tamamlandı": "enrolled", "reddedildi": "rejected" };
  function toCode(v) {
    v = String(v || "").trim(); var l = v.toLocaleLowerCase("tr").replace(/\s+/g, " ");
    if (SYS.indexOf(v.toLowerCase()) > -1) return v.toLowerCase();
    return TR[l] || "new";
  }
  function phones() { try { return JSON.parse(sget(PH) || "{}"); } catch (e) { return {}; } }
  function phoneOf(appId) { return phones()[appId] || ""; }
  function apiOn() { return !!(window.BB_CONFIG && window.BB_CONFIG.apiUrl); }
  function link(uniId, appId, phone) {
    appId = String(appId || "").trim().toUpperCase();
    var last6 = String(phone || "").replace(/\D/g, "").slice(-6);
    if (!/^BB-[A-Z0-9]{6}$/.test(appId) || last6.length < 4) return false;
    var p = phones(); p[appId] = last6; sset(PH, JSON.stringify(p));
    var a = D.apps[uniId] || {}; track(uniId, { appId: appId, sys: a.appId === appId ? a.sys : "", sysNote: a.appId === appId ? a.sysNote : "" });
    return true;
  }
  function refresh(uniId) {
    var a = D.apps[uniId], C2 = window.BB_CONFIG || {};
    if (!a || !a.appId || !apiOn()) return Promise.resolve(null);
    var ph = phoneOf(a.appId); if (!ph) return Promise.resolve(null);
    return fetch(C2.apiUrl, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "track", id: a.appId, phone: ph }) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || !j.ok) return { err: (j && j.error) || "api" };
        var st = toCode(j.status);
        var changed = st !== a.sys || String(j.note || "") !== a.sysNote;
        a.sys = st; a.sysNote = String(j.note || "").slice(0, 500); a.sysT = Date.now();
        if (changed) save(); else sset(KEY, JSON.stringify({ v: 1, fav: D.fav, later: D.later, pfav: D.pfav, pcmp: D.pcmp, apps: D.apps, t: D.t }));
        return { ok: true, changed: changed };
      }).catch(function () { return { err: "net" }; });
  }
  var lastAll = 0;
  function refreshAll(force) {
    if (!apiOn() || (!force && Date.now() - lastAll < 60000)) return Promise.resolve();
    lastAll = Date.now();
    return Promise.all(Object.keys(D.apps).filter(function (id) { return D.apps[id].appId; }).map(refresh));
  }
  // arka planda: sayfa açılınca, sekmeye dönülünce ve her 10 dakikada bir durumu kontrol et
  if (apiOn()) {
    setTimeout(function () { refreshAll(true); }, 1500);
    setInterval(function () { if (!document.hidden) refreshAll(true); }, 10 * 60 * 1000);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) refreshAll(false); });
  }

  window.BB_MY = {
    STAGES: STAGES,
    data: function () { return D; },
    has: has, toggle: toggle, track: track,
    isFav: function (id) { return has("fav", id); }, toggleFav: function (id) { return toggle("fav", id); },
    account: account, mergeRemote: mergeRemote, exportCode: exportCode, importCode: importCode, badge: badge,
    SYS: SYS, toCode: toCode, link: link, refresh: refresh, refreshAll: refreshAll, apiOn: apiOn, phoneOf: phoneOf
  };
  document.addEventListener("DOMContentLoaded", badge); badge();
})();
