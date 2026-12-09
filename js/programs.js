// =====================================================
//  BILIM BRIDGE — EĞİTİM PROGRAMLARI (#/programs, #/program/<slug>, #/pcompare)
//  Tek veri kaynağı: üniversite listesi (js/universities-all.js → u.pl, YÖK Atlas 2025) + program adları (BB_PROG_NAMES).
//  Tüm sayılar (program, üniversite, şehir, alan, dil) çalışma anında bu veriden HESAPLANIR — sabit sayı yoktur.
//  Meslek ≠ program: meslekler BB_PCAREERS (programs-content.js), programlar bu dosyada türetilir.
//  Yönetim düzeltmeleri: Firestore "programs/<slug>" ve "progcats/<key>" (programlar-yonetim.html). Fiyat YOK.
// =====================================================
(function () {
  "use strict";
  var U = window.BB_UNIVERSITIES || [], PN = window.BB_PROG_NAMES || [];
  var CATS0 = window.BB_PCATS || [], RULES = window.BB_PCAT_RULES || [], FIX = window.BB_PCAT_FIX || {}, ALIAS = window.BB_PALIAS || {};
  var FEAT = window.BB_PFEAT || {}, INFO = window.BB_PINFO || {}, PDUR = window.BB_PDUR || {};
  var CAREERS = window.BB_PCAREERS || [], PADM = window.BB_PADM || { adm: [], docs: [] };
  var PCATX = window.BB_PCATX || {}, QUIZ = window.BB_PQUIZ || { interest: [] };
  var FULL_LANGS = ["tr", "tk", "ru", "en", "ar"];   // program bölümü bu dillerde tam çevrili
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var t = function (k, v) { return window.BB_t ? window.BB_t(k, v) : k; };
  var lang = function () { return document.documentElement.lang || "tk"; };
  var pick = function (o) { return window.BB_pick(o, lang()); };
  function un(u) { return window.BB_uname ? window.BB_uname(u, lang()) : u.name; }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function opt(v, txt) { var o = document.createElement("option"); o.value = v; o.textContent = txt; return o; }
  function sget(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function sset(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function safeUrl(v) { return typeof v === "string" && /^https:\/\/[^\s"'<>]+$/i.test(v.trim()) ? v.trim() : ""; }
  function norm(s) { return String(s || "").toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim(); }
  function slug(s) { return norm(s).replace(/[^a-z0-9а-я]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "p"; }
  function plist(o) { var v = o ? pick(o) : ""; return v ? String(v).split("|").map(function (x) { return x.trim(); }).filter(Boolean) : []; }
  function svg(d, cls) { return '<svg viewBox="0 0 24 24" aria-hidden="true"' + (cls ? ' class="' + cls + '"' : "") + ">" + d + "</svg>"; }
  var IC = {   // arayüz ikonları (tek çizgi stili)
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    lang: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.6 3.6 5.4 3.6 8.5s-1.2 5.9-3.6 8.5c-2.4-2.6-3.6-5.4-3.6-8.5s1.2-5.9 3.6-8.5Z"/>',
    cap: '<path d="M2.5 9 12 4.5 21.5 9 12 13.5 2.5 9Z"/><path d="M6.5 11v4.5c0 1.5 2.5 2.8 5.5 2.8s5.5-1.3 5.5-2.8V11"/>',
    uni: '<path d="M3 20.5h18M5 20.5v-9M9.7 20.5v-9M14.3 20.5v-9M19 20.5v-9"/><path d="M2.5 9 12 3.5 21.5 9Z"/>',
    heart: '<path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2Z"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    cmp: '<path d="M4 7h11M4 7l3-3M4 7l3 3M20 17H9m11 0-3-3m3 3-3 3"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    filter: '<path d="M4 5h16l-6 7.5V19l-4 1.5v-8L4 5Z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    headset: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4" height="6" rx="1.5"/><rect x="17" y="13" width="4" height="6" rx="1.5"/><path d="M19 19c0 1.5-2 2.5-5 2.5"/>',
    shield: '<path d="m9 12 2 2 4-4"/><path d="M12 3 4 6v6c0 4.4 3.4 8.5 8 9 4.6-.5 8-4.6 8-9V6Z"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5v17"/>',
    award: '<circle cx="12" cy="9" r="5.5"/><path d="m8.5 13.5-1.5 7 5-2.5 5 2.5-1.5-7"/>',
    chevL: '<path d="m15 5-7 7 7 7"/>', chevR: '<path d="m9 5 7 7-7 7"/>',
    reset: '<path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5"/><path d="M4 4v4.5h4.5"/>',
    pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>',
    brief: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8.5 7V5a1.5 1.5 0 0 1 1.5-1.5h4A1.5 1.5 0 0 1 15.5 5v2M3 12.5h18"/>'
  };
  var LV = { associate: "lv_assoc", bachelor: "lv_bach", master: "lv_master", phd: "lv_phd" };
  var LVS = ["associate", "bachelor", "master", "phd"];

  // ---------------- yönetim düzeltmeleri (Firestore, herkese açık okuma) ----------------
  var OVK = "bb_prog_ov", OV = {}, XC = {};
  try { var c0 = JSON.parse(sget(OVK) || "null"); if (c0) { OV = c0.p || {}; XC = c0.c || {}; } } catch (e) {}
  function loadRemote() {
    var FB = window.BB_FB; if (!FB || !FB.list) return;
    Promise.all([FB.list("programs", 300), FB.list("progcats", 100)]).then(function (r) {
      var p = {}, c = {};
      r[0].forEach(function (d) { p[d._id] = d; }); r[1].forEach(function (d) { c[d._id] = d; });
      var s = JSON.stringify({ p: p, c: c });
      if (s !== sget(OVK)) { sset(OVK, s); OV = p; XC = c; build(); rerender(); }
    }, function () {});
  }

  // ---------------- veri: programlar (çalışma anında) ----------------
  var CATS = [], CBY = {}, P = [], BY = {}, CITIES = [], UBY = {};
  function cats() {
    CATS = CATS0.map(function (c) { return { k: c.k, n: c.n, d: c.d, i: c.i }; }); CBY = {};
    Object.keys(XC).forEach(function (k) {   // yönetimin eklediği/düzenlediği alanlar
      var x = XC[k] || {}; if (x.deleted) return;
      var base = null; for (var i = 0; i < CATS.length; i++) if (CATS[i].k === k) base = CATS[i];
      var c = { k: k, n: x.names || (base && base.n) || { tr: k }, d: x.desc || (base && base.d) || {}, i: base ? base.i : CATS0[CATS0.length - 1].i, img: safeUrl(x.img), custom: !base };
      if (base) CATS[CATS.indexOf(base)] = c; else CATS.splice(CATS.length - 1, 0, c);
    });
    CATS.forEach(function (c) { CBY[c.k] = c; });
  }
  function classify(name) {
    if (FIX[name]) return FIX[name];
    for (var i = 0; i < RULES.length; i++) if (RULES[i][1].test(name)) return RULES[i][0];
    return "other";
  }
  function durOf(name, lvl) { return lvl === "associate" ? 2 : lvl === "bachelor" ? (PDUR[name] || 4) : 0; }
  function build() {
    cats();
    var map = {}; UBY = {};
    U.forEach(function (u) { UBY[u.id] = u; });
    function get(ix, name) {
      var s = slug(name);
      if (!map[s]) map[s] = { name: name, slug: s, ix: ix, lv: {}, lg: {}, unis: [], uset: {}, cities: {} };
      return map[s];
    }
    function add(p, u, lvl, lng) {
      var e = p.uset[u.id];
      if (!e) { e = { u: u, lv: {}, lg: {} }; p.uset[u.id] = e; p.unis.push(e); p.cities[u.city] = 1; }
      e.lv[lvl] = 1; e.lg[lng] = 1; p.lv[lvl] = 1; p.lg[lng] = 1;
    }
    U.forEach(function (u) {
      (u.pl || []).forEach(function (c) {
        var ix = c >> 2, name = PN[ix]; if (!name) return;
        name = ALIAS[name] || name;   // aynı programın iki yazımı → tek program
        add(get(PN.indexOf(name), name), u, c & 1 ? "associate" : "bachelor", c & 2 ? "en" : "tr");
      });
    });
    // yönetim: yeni program / ek üniversite bağlantısı / gizleme
    Object.keys(OV).forEach(function (s) {
      var o = OV[s] || {}; if (o.deleted) { delete map[s]; return; }
      var p = map[s];
      if (!p) { if (!o.name) return; p = map[s] = { name: String(o.name).slice(0, 120), slug: s, ix: -1, lv: {}, lg: {}, unis: [], uset: {}, cities: {}, custom: true }; }
      (Array.isArray(o.unisOff) ? o.unisOff : []).forEach(function (id) {
        if (!p.uset[id]) return; p.unis = p.unis.filter(function (e) { return e.u.id !== id; }); delete p.uset[id];
      });
      (Array.isArray(o.unis) ? o.unis : []).forEach(function (x) {
        var id = typeof x === "string" ? x : x && x.id, u = UBY[id]; if (!u) return;
        var lv = (x && LV[x.lvl]) ? x.lvl : "bachelor", lg = (x && ["tr", "en", "other"].indexOf(x.lng) > -1) ? x.lng : "tr";
        add(p, u, lv, lg);
      });
      if (p.unis.length) { p.lv = {}; p.lg = {}; p.cities = {}; p.unis.forEach(function (e) { for (var a in e.lv) p.lv[a] = 1; for (var b in e.lg) p.lg[b] = 1; p.cities[e.u.city] = 1; }); }
      (Array.isArray(o.levels) ? o.levels : []).forEach(function (l) { if (LV[l]) p.lv[l] = 1; });
      (Array.isArray(o.langs) ? o.langs : []).forEach(function (l) { if (["tr", "en", "other"].indexOf(l) > -1) p.lg[l] = 1; });
    });
    P = []; BY = {};
    Object.keys(map).forEach(function (s) {
      var p = map[s], o = OV[s] || {};
      if (o.hidden) return;
      p.ov = o; p.feat = FEAT[p.name] || INFO[p.name] || null;
      p.cat = (o.cat && CBY[o.cat]) ? o.cat : classify(p.name);
      if (!CBY[p.cat]) p.cat = "other";
      p.durs = {}; for (var l in p.lv) { var d = durOf(p.name, l); if (d) p.durs[d] = 1; }
      if (Number(o.dur) > 0 && Number(o.dur) < 13) { p.durs = {}; p.durs[Number(o.dur)] = 1; }
      p.n = p.unis.length; p.ncity = Object.keys(p.cities).length;
      p.sch = o.schOk === true ? "yes" : o.schOk === false ? "unv" : (p.unis.some(function (e) { return (e.u.features || []).indexOf("scholarship") > -1; }) ? "yes" : "unv");
      p.featured = o.featured != null ? !!o.featured : !!FEAT[p.name];
      p.key = norm(p.name);
      P.push(p); BY[s] = p;
    });
    Object.keys(ALIAS).forEach(function (a) { var to = BY[slug(ALIAS[a])]; if (to && !BY[slug(a)]) BY[slug(a)] = to; });   // eski adres → yeni kart
    var cs = {}; U.forEach(function (u) { if (u.city) cs[u.city] = 1; });
    CITIES = Object.keys(cs).sort(function (a, b) { return a.localeCompare(b, "tr"); });
    var keep = window.BB_PROGS || {};
    window.BB_PROGS = { all: P, bySlug: BY, cats: CATS, slug: slug, render: keep.render, setOv: keep.setOv, feat: FEAT };
  }

  // ---------------- yardımcılar ----------------
  function nameOf(p) { var o = p.ov || {}; return (o.names && pick(o.names)) || (p.feat && pick(p.feat.n)) || (window.BB_pname ? window.BB_pname(p.name, lang()) : p.name); }
  function catName(k) { var c = CBY[k] || CBY.other; return c ? pick(c.n) : k; }
  function lvList(p) { return LVS.filter(function (l) { return p.lv[l]; }); }
  function lvText(p) { var a = lvList(p).map(function (l) { return t(LV[l]); }); return a.length ? a.join(" · ") : t("pp_verifying"); }
  function lgText(lg) { var a = []; if (lg.tr) a.push(t("pp_lng_tr")); if (lg.en) a.push(t("pp_lng_en")); if (lg.other) a.push(t("pp_lng_other")); return a.length ? a.join(" · ") : t("pp_verifying"); }
  function durText(p) { var d = Object.keys(p.durs).map(Number).sort(); return d.length ? d.map(function (n) { return t("pp_dur_n", { n: n }); }).join(" / ") : t("pp_verifying"); }
  function descOf(p) { var o = p.ov || {}; return (o.short && pick(o.short)) || (p.feat && pick(p.feat.d)) || t("pp_auto_short", { lvl: lvText(p), c: p.ncity }); }
  function icon(p, big) {
    var c = CBY[p ? p.cat : "other"] || CBY.other, w = el("span", "pp-ic" + (big ? " big" : "")), img = p && safeUrl((p.ov || {}).img) || (c && c.img);
    if (img) { var im = el("img"); im.src = img; im.alt = ""; im.loading = "lazy"; im.decoding = "async"; im.width = 64; im.height = 64; w.appendChild(im); w.classList.add("ph"); return w; }
    w.innerHTML = svg(c ? c.i : "");
    return w;
  }
  function catIcon(c) { var w = el("span", "pp-ic"); if (c.img) { var im = el("img"); im.src = c.img; im.alt = ""; im.loading = "lazy"; w.appendChild(im); w.classList.add("ph"); } else w.innerHTML = svg(c.i); return w; }
  function MY() { return window.BB_MY; }
  function isFav(s) { var m = MY(); return !!(m && m.has("pfav", s)); }
  function inCmp(s) { var m = MY(); return !!(m && m.has("pcmp", s)); }
  function toggleFav(s) {
    var m = MY(); if (!m) return;
    function go() { m.toggle("pfav", s); paintFav(); }
    if (!isFav(s) && window.BB_gate) window.BB_gate("save", go); else go();
  }
  function toggleCmp(s) {
    var m = MY(); if (!m) return;
    if (!inCmp(s) && m.data().pcmp.length >= 3) { window.BB_toast && window.BB_toast(t("pp_cmp_max")); paintFav(); return; }
    m.toggle("pcmp", s); paintFav(); tray();
  }
  function paintFav() {
    document.querySelectorAll("[data-pfav]").forEach(function (b) { var on = isFav(b.getAttribute("data-pfav")); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", t(on ? "pp_fav_rm" : "pp_fav_add")); b.title = t(on ? "pp_fav_rm" : "pp_fav_add"); });
    document.querySelectorAll("[data-pcmp]").forEach(function (b) {
      var on = inCmp(b.getAttribute("data-pcmp"));
      if (b.tagName === "INPUT") b.checked = on;
      else { b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); var s = b.querySelector("span"); if (s) s.textContent = t(on ? "pp_cmp_on" : "pp_cmp_add"); }
    });
    var n = $("#ppFavN"); if (n) { var k = MY() ? MY().data().pfav.filter(function (s) { return BY[s]; }).length : 0; n.textContent = k ? "(" + k + ")" : ""; }
  }
  function favBtn(s) {
    var b = el("button", "pp-fav"); b.type = "button"; b.setAttribute("data-pfav", s); b.innerHTML = svg(IC.heart);
    b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); toggleFav(s); };
    return b;
  }
  function cmpBtn(s) {   // detay sayfası için düğme
    var b = el("button", "pp-cmpb"); b.type = "button"; b.setAttribute("data-pcmp", s); b.innerHTML = svg(IC.cmp);
    b.appendChild(el("span", null, t("pp_cmp_add")));
    b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); toggleCmp(s); };
    return b;
  }
  function cmpCheck(s) {  // kart için onay kutusu
    var l = el("label", "pp-cmpc"); var i = el("input"); i.type = "checkbox"; i.setAttribute("data-pcmp", s); i.checked = inCmp(s);
    i.onchange = function () { toggleCmp(s); };
    l.appendChild(i); l.appendChild(el("span", null, t("pp_cmp_add"))); return l;
  }
  function chip(txt, cls) { return el("span", "pp-chip" + (cls ? " " + cls : ""), txt); }
  function metaItem(ic, txt) { var li = el("li"); var s = el("span", "pp-mi"); s.innerHTML = svg(IC[ic]); li.appendChild(s); li.appendChild(el("span", null, txt)); return li; }

  // ---------------- liste durumu ↔ adres (#/programs?cat=it&lvl=bachelor,associate …) ----------------
  var MULTI = ["cats", "lvl", "lng", "dur", "fee", "type", "sch"];
  var KEYS = ["q", "cat", "city", "uni", "sort", "fav", "career", "view"].concat(MULTI);
  var st = {}, page = 1, PER = 24;
  function blank() { var o = { sort: "pop", view: "grid" }; MULTI.forEach(function (k) { o[k] = []; }); return o; }
  function readHash() {
    var h = location.hash || "", i = h.indexOf("?"); var keepView = st.view; st = blank(); if (keepView) st.view = keepView;
    try { var v0 = sget("bb_pview"); if (v0 === "list" || v0 === "grid") st.view = v0; } catch (e) {}
    if (i > -1) { var q = new URLSearchParams(h.slice(i + 1)); KEYS.forEach(function (k) { var v = q.get(k); if (!v) return; v = v.slice(0, 120); st[k] = MULTI.indexOf(k) > -1 ? v.split(",").filter(Boolean) : v; }); }
  }
  function writeHash() {
    var q = new URLSearchParams(); KEYS.forEach(function (k) {
      var v = st[k]; if (k === "view") return; if (Array.isArray(v)) v = v.join(","); if (v && !(k === "sort" && v === "pop")) q.set(k, v);
    });
    var s = q.toString(), h = "#/programs" + (s ? "?" + s : "");
    if (location.hash !== h) history.replaceState(null, "", h);
  }
  function anyIn(obj, list) { for (var i = 0; i < list.length; i++) if (obj[list[i]]) return true; return false; }
  // ücret düzeyi: kesin fiyat YOK. "low/high" üniversite türünden; f1–f3 yalnızca doğrulanmış feeFrom (USD/yıl) varsa
  function feeOk(u, f) {
    if (f === "low") return u.type === "devlet" || (u.features || []).indexOf("lowFee") > -1;
    if (f === "high") return u.type === "vakif";
    var v = Number(u.feeFrom); if (!(v > 0)) return false;
    return f === "f1" ? v <= 3000 : f === "f2" ? v > 3000 && v <= 6000 : f === "f3" ? v > 6000 : false;
  }
  function careerOf(k) { for (var i = 0; i < CAREERS.length; i++) if (CAREERS[i].k === k) return CAREERS[i]; return null; }
  function careerProgs(c) { return c.req.concat(c.rel).map(function (n) { return BY[slug(n)]; }).filter(Boolean); }
  function textMatch(p, q) {
    if (p.key.indexOf(q) > -1) return 3;
    var o = p.ov || {}, pr = (window.BB_PNAMES || {})[p.name], names = [o.names, p.feat && p.feat.n, pr && { tk: pr[0], en: pr[1], ru: pr[2], ar: pr[3] }];
    for (var i = 0; i < names.length; i++) if (names[i]) for (var l in names[i]) if (norm(names[i][l]).indexOf(q) > -1) return 3;
    var c = CBY[p.cat]; if (c) for (var l2 in c.n) if (norm(c.n[l2]).indexOf(q) > -1) return 2;
    for (var j = 0; j < CAREERS.length; j++) { var cr = CAREERS[j]; if (cr.req.concat(cr.rel).indexOf(p.name) > -1) for (var l3 in cr.job) if (norm(cr.job[l3]).indexOf(q) > -1) return cr.req.indexOf(p.name) > -1 ? 2 : 1; }
    return 0;
  }
  function uniMatches(q) { if (q.length < 3) return []; return U.filter(function (u) { return norm(u.name).indexOf(q) > -1 || norm(un(u)).indexOf(q) > -1; }); }
  function cityMatch(q) { if (q.length < 3) return ""; for (var i = 0; i < CITIES.length; i++) if (norm(CITIES[i]) === q || (q.length >= 4 && norm(CITIES[i]).indexOf(q) === 0)) return CITIES[i]; return ""; }
  // s: filtre durumu (st ya da seçenek sayımı için değiştirilmiş kopyası)
  function filtered(s) {
    s = s || st;
    var q = norm(s.q || ""), favs = MY() ? MY().data().pfav : [], cr = s.career ? careerOf(s.career) : null, crSet = {};
    if (cr) cr.req.concat(cr.rel).forEach(function (n) { crSet[n] = 1; });
    var um = {}, cm = q ? cityMatch(q) : ""; uniMatches(q).forEach(function (u) { um[u.id] = 1; });
    var ulv = s.lvl.filter(function (l) { return l === "associate" || l === "bachelor"; }), glv = s.lvl.filter(function (l) { return l === "master" || l === "phd"; });
    var uniLevel = !!(s.type.length || s.fee.length || s.city || s.uni || ulv.length || s.lng.length);
    var out = [];
    P.forEach(function (p) {
      if (s.cat && p.cat !== s.cat) return;
      if (s.cats.length && s.cats.indexOf(p.cat) < 0) return;
      if (s.fav && favs.indexOf(p.slug) < 0) return;
      if (cr && !crSet[p.name]) return;
      if (s.dur.length) {
        var ds = Object.keys(p.durs), okd = s.dur.some(function (d) { return d === "other" ? ds.some(function (x) { return [2, 4, 5, 6].indexOf(+x) < 0; }) : !!p.durs[d]; });
        if (!okd) return;
      }
      if (s.sch.length && s.sch.indexOf(p.sch) < 0) return;
      if (s.lvl.length && !ulv.length && !anyIn(p.lv, glv)) return;
      var es = p.unis;
      if (uniLevel) {
        es = p.unis.filter(function (e) {
          var u = e.u;
          return (!s.type.length || s.type.indexOf(u.type) > -1) && (!s.fee.length || s.fee.some(function (f) { return feeOk(u, f); })) && (!s.city || u.city === s.city) && (!s.uni || u.id === s.uni)
            && (!ulv.length || anyIn(e.lv, ulv) || (glv.length && anyIn(e.lv, glv))) && (!s.lng.length || anyIn(e.lg, s.lng));
        });
        if (!es.length) {
          // yalnızca dil seçiliyse ve program yöneticiden ek dil almışsa (üniversite bağı olmadan) yine göster
          if (!(s.lng.length && !s.type.length && !s.fee.length && !s.city && !s.uni && !ulv.length && anyIn(p.lg, s.lng) && !p.unis.length)) return;
        }
      }
      if (glv.length && !ulv.length && !anyIn(p.lv, glv)) return;
      var score = 1;
      if (q) {
        score = textMatch(p, q);
        if (!score) { var hit = es.filter(function (e) { return um[e.u.id] || (cm && e.u.city === cm); }); if (hit.length) { es = hit; score = 1; } }
        if (!score) return;
      }
      out.push({ p: p, n: (uniLevel || (q && score === 1)) ? es.length : p.n, s: score, req: cr && cr.req.indexOf(p.name) > -1 });
    });
    if (s === st) out.sort(function (a, b) {
      if (a.req !== b.req) return a.req ? -1 : 1;
      if (st.sort === "az") return nameOf(a.p).localeCompare(nameOf(b.p), lang() === "tk" ? "tr" : lang());
      if (st.sort === "dur") return (Math.min.apply(null, Object.keys(a.p.durs).map(Number).concat([99])) - Math.min.apply(null, Object.keys(b.p.durs).map(Number).concat([99]))) || (b.n - a.n);
      return (b.s - a.s) || (b.n - a.n) || a.p.name.localeCompare(b.p.name, "tr");
    });
    return out;
  }
  function countWith(key, val) {   // bu seçenek tek başına seçilse kaç program kalır (diğer filtreler korunur)
    var s = {}; for (var k in st) s[k] = Array.isArray(st[k]) ? st[k].slice() : st[k];
    if (MULTI.indexOf(key) > -1) s[key] = [val]; else s[key] = val;
    return filtered(s).length;
  }

  // ---------------- sayfa iskeleti ----------------
  var built = false;
  function shell() {
    var root = $("#ppRoot"); if (!root || built) return; built = true;
    root.innerHTML = "";
    // HERO (mevcut kampüs fotoğrafı)
    var hero = el("section", "pp-hero");
    hero.innerHTML = '<div class="pp-hbg"><picture><source type="image/webp" srcset="assets/hero-640.webp?v=4 640w, assets/hero.webp?v=4 1220w" sizes="100vw"><img src="assets/hero.jpg?v=3" alt="" width="1220" height="956" decoding="async" fetchpriority="high"></picture></div>';
    var hw = el("div", "wrap pp-hin");
    var kick = el("p", "pp-kick"); kick.innerHTML = svg(IC.cap); kick.appendChild(el("span")).setAttribute("data-t", "pp_kick"); hw.appendChild(kick);
    hw.appendChild(el("h1")).setAttribute("data-t", "pp_h1");
    hw.appendChild(el("p", "pp-hsub")).setAttribute("data-t", "pp_sub");
    var f = el("form", "pp-search"); f.setAttribute("role", "search"); f.id = "ppSearch";
    var si = el("span", "pp-sic"); si.innerHTML = svg(IC.search); f.appendChild(si);
    var qi = el("input"); qi.type = "search"; qi.id = "ppQ"; qi.autocomplete = "off"; qi.setAttribute("data-tp", "pp_ph"); qi.setAttribute("data-ta", "pp_ph");
    qi.setAttribute("role", "combobox"); qi.setAttribute("aria-autocomplete", "list"); qi.setAttribute("aria-controls", "ppSug"); qi.setAttribute("aria-expanded", "false");
    f.appendChild(qi);
    var cs = el("select", "pp-scat"); cs.id = "ppSCat"; cs.setAttribute("data-ta", "pp_cats"); f.appendChild(cs);
    var sb = el("button", "btn btn-gold pp-go"); sb.type = "submit"; sb.innerHTML = svg(IC.search); sb.appendChild(el("span")).setAttribute("data-t", "pp_go");
    f.appendChild(sb);
    var sug = el("ul", "pp-sug"); sug.id = "ppSug"; sug.setAttribute("role", "listbox"); sug.hidden = true; f.appendChild(sug);
    hw.appendChild(f);
    var qcta = el("button", "pp-qcta"); qcta.type = "button"; qcta.innerHTML = svg(IC.award); qcta.appendChild(el("span")).setAttribute("data-t", "pp_quiz_cta");
    qcta.onclick = function () { var q = $("#ppQuizSec"); if (q) window.scrollTo({ top: q.getBoundingClientRect().top + window.pageYOffset - 84, behavior: "smooth" }); };
    hw.appendChild(qcta);
    var stats = el("ul", "pp-stats"); stats.id = "ppStats"; hw.appendChild(stats);
    hero.appendChild(hw); root.appendChild(hero);

    // ALAN ŞERİDİ
    var cb = el("nav", "pp-cbarw"); cb.setAttribute("data-ta", "pp_cats");
    var cw = el("div", "wrap pp-cbarin");
    var pl = el("button", "pp-cnav prev"); pl.type = "button"; pl.innerHTML = svg(IC.chevL); pl.setAttribute("data-ta", "pp_prev"); pl.onclick = function () { scrollCats(-1); };
    var cg = el("div", "pp-cbar"); cg.id = "ppCats"; cg.setAttribute("role", "list"); cg.tabIndex = 0;
    var pr = el("button", "pp-cnav next"); pr.type = "button"; pr.innerHTML = svg(IC.chevR); pr.setAttribute("data-ta", "pp_next"); pr.onclick = function () { scrollCats(1); };
    cw.appendChild(pl); cw.appendChild(cg); cw.appendChild(pr); cb.appendChild(cw);
    var dots = el("div", "wrap pp-cdots"); dots.id = "ppCDots"; dots.setAttribute("aria-hidden", "true"); cb.appendChild(dots); root.appendChild(cb);
    cg.addEventListener("scroll", function () { clearTimeout(fitT); fitT = setTimeout(navState, 60); }, { passive: true });
    window.addEventListener("resize", function () { clearTimeout(fitT); fitT = setTimeout(navState, 120); });

    // LİSTE + FİLTRE
    var ls = el("section", "pp-sec pp-listsec"); ls.id = "ppList"; var lw = el("div", "wrap pp-layout");
    var fb = el("aside", "pp-filters"); fb.id = "ppFilters"; fb.setAttribute("aria-labelledby", "ppFt");
    var fh = el("div", "pp-fhead"); var ft = el("h2"); ft.id = "ppFt"; ft.innerHTML = svg(IC.filter); ft.appendChild(el("span")).setAttribute("data-t", "pp_filters"); fh.appendChild(ft);
    var rb = el("button", "pp-reset"); rb.type = "button"; rb.appendChild(el("span")).setAttribute("data-t", "pp_reset_s"); var rbi = el("i"); rbi.innerHTML = svg(IC.reset); rb.appendChild(rbi);
    rb.onclick = function () { var v = st.view; st = blank(); st.view = v; page = 1; sync(); renderList(); };
    fh.appendChild(rb);
    var fx = el("button", "pp-fx", "×"); fx.type = "button"; fx.setAttribute("data-ta", "px_close"); fx.onclick = function () { drawer(false); }; fh.appendChild(fx);
    fb.appendChild(fh);
    var fsw = el("label", "pp-fsearch"); var fsi = el("span", "pp-sic"); fsi.innerHTML = svg(IC.search); fsw.appendChild(fsi);
    var fq = el("input"); fq.type = "search"; fq.id = "ppfQ"; fq.autocomplete = "off"; fq.setAttribute("data-tp", "pp_fsearch"); fq.setAttribute("data-ta", "pp_fsearch"); fsw.appendChild(fq); fb.appendChild(fsw);
    var fqT = 0; fq.addEventListener("input", function () { clearTimeout(fqT); fqT = setTimeout(function () { st.q = fq.value.trim(); st.uni = ""; page = 1; writeHash(); var hq = $("#ppQ"); if (hq) hq.value = st.q; renderList(true); }, 250); });
    var fbody = el("div", "pp-fbody"); fbody.id = "ppFBody"; fb.appendChild(fbody);
    var fa = el("button", "btn pp-fapply"); fa.type = "button"; fa.id = "ppFApply"; fa.innerHTML = svg(IC.filter); fa.appendChild(el("span"));
    fa.onclick = function () { drawer(false); scrollList(); }; fb.appendChild(fa);
    lw.appendChild(fb);
    var main = el("div", "pp-main");
    var bar = el("div", "pp-bar");
    var rc = el("p", "pp-count"); rc.id = "ppRes"; rc.setAttribute("aria-live", "polite"); bar.appendChild(rc);
    var tools = el("div", "pp-tools");
    var ftg = el("button", "pp-ftog"); ftg.type = "button"; ftg.id = "ppFTog"; ftg.setAttribute("aria-controls", "ppFilters"); ftg.setAttribute("aria-expanded", "false");
    ftg.innerHTML = svg(IC.filter); ftg.appendChild(el("span")).setAttribute("data-t", "pp_filters"); var fnb = el("b", "pp-fn"); fnb.id = "ppFN"; ftg.appendChild(fnb); ftg.onclick = function () { drawer(true); };
    tools.appendChild(ftg);
    var sl = el("label", "pp-sort"); sl.appendChild(el("span")).setAttribute("data-t", "pp_sort"); var ss = el("select"); ss.id = "ppfSort"; ss.onchange = function () { st.sort = ss.value; page = 1; writeHash(); renderList(true); }; sl.appendChild(ss); tools.appendChild(sl);
    var vt = el("div", "pp-view"); vt.setAttribute("role", "group"); vt.setAttribute("data-ta", "pp_view");
    [["grid", "pp_view_grid"], ["list", "pp_view_list"]].forEach(function (x) {
      var b = el("button"); b.type = "button"; b.id = "ppV" + x[0]; b.innerHTML = svg(IC[x[0]]); b.setAttribute("data-ta", x[1]); b.title = "";
      b.onclick = function () { st.view = x[0]; sset("bb_pview", x[0]); paintView(); }; vt.appendChild(b);
    });
    tools.appendChild(vt); bar.appendChild(tools); main.appendChild(bar);
    var act = el("div", "pp-active"); act.id = "ppActive"; main.appendChild(act);
    var cpan = el("div", "pp-cpanel"); cpan.id = "ppCPanel"; cpan.hidden = true; cpan.setAttribute("aria-live", "polite"); main.appendChild(cpan);
    var wn = el("div", "pp-wait"); wn.id = "ppWait"; wn.hidden = true; main.appendChild(wn);
    var rec = el("div", "pp-recent"); rec.id = "ppRecent"; rec.hidden = true; main.appendChild(rec);
    var grid = el("div", "pp-grid"); grid.id = "ppGrid"; main.appendChild(grid);
    var more = el("button", "btn pp-more"); more.type = "button"; more.id = "ppMore"; more.hidden = true; more.onclick = function () { page++; renderGrid(true); }; main.appendChild(more);
    // GÜVEN ŞERİDİ
    lw.appendChild(main); ls.appendChild(lw);
    var tw = el("div", "wrap"); var tr = el("div", "pp-trust"); tr.id = "ppTrust"; tw.appendChild(tr); ls.appendChild(tw);
    root.appendChild(ls);
    var back = el("div", "pp-fback"); back.id = "ppFBack"; back.onclick = function () { drawer(false); }; root.appendChild(back);

    // SANA UYGUN BÖLÜMÜ BUL (test)
    var qs = el("section", "pp-sec pp-quizsec"); qs.id = "ppQuizSec"; var qw = el("div", "wrap");
    var qh = el("div", "pp-sechead"); qh.appendChild(el("h2")).setAttribute("data-t", "pp_quiz_t"); qh.appendChild(el("p", "pp-lead")).setAttribute("data-t", "pp_quiz_sub"); qw.appendChild(qh);
    var qb = el("div", "pp-quiz"); qb.id = "ppQuiz"; qb.setAttribute("aria-live", "polite"); qw.appendChild(qb); qs.appendChild(qw); root.appendChild(qs);

    // MESLEĞE GÖRE PROGRAM
    var ks = el("section", "pp-sec pp-alt pp-carsec"); ks.id = "ppCareerSec"; var kw = el("div", "wrap");
    var kh = el("div", "pp-sechead"); kh.appendChild(el("h2")).setAttribute("data-t", "pp_career_t"); kh.appendChild(el("p", "pp-lead")).setAttribute("data-t", "pp_career_sub"); kw.appendChild(kh);
    var kc = el("div", "pp-careers"); kc.id = "ppCareers"; kc.setAttribute("role", "list"); kw.appendChild(kc);
    ks.appendChild(kw); root.appendChild(ks);

    applyT(root);
    qi.addEventListener("input", function () { suggest(qi.value); });
    qi.addEventListener("keydown", function (e) {
      var items = [].slice.call(sug.querySelectorAll("[role=option]"));
      if (e.key === "ArrowDown" && items.length) { e.preventDefault(); items[0].focus(); }
      if (e.key === "Escape") { sug.hidden = true; qi.setAttribute("aria-expanded", "false"); }
    });
    sug.addEventListener("keydown", function (e) {
      var items = [].slice.call(sug.querySelectorAll("[role=option]")), i = items.indexOf(document.activeElement);
      if (e.key === "ArrowDown") { e.preventDefault(); (items[i + 1] || items[0]).focus(); }
      if (e.key === "ArrowUp") { e.preventDefault(); if (i <= 0) qi.focus(); else items[i - 1].focus(); }
      if (e.key === "Escape") { sug.hidden = true; qi.focus(); }
    });
    document.addEventListener("click", function (e) { if (!e.target.closest || !e.target.closest("#ppSearch")) { sug.hidden = true; qi.setAttribute("aria-expanded", "false"); } });
    f.addEventListener("submit", function (e) {
      e.preventDefault(); sug.hidden = true; st.q = qi.value.trim(); st.uni = ""; st.cat = cs.value; page = 1; writeHash(); renderList(); scrollList();
    });
    cs.addEventListener("change", function () { st.cat = cs.value; page = 1; writeHash(); renderList(); });
  }
  function applyT(r) {
    r.querySelectorAll("[data-t]").forEach(function (x) { x.textContent = t(x.getAttribute("data-t")); });
    r.querySelectorAll("[data-tp]").forEach(function (x) { x.placeholder = t(x.getAttribute("data-tp")); });
    r.querySelectorAll("[data-ta]").forEach(function (x) { x.setAttribute("aria-label", t(x.getAttribute("data-ta"))); if (x.tagName === "BUTTON" && !x.textContent) x.title = t(x.getAttribute("data-ta")); });
  }
  var fitT = 0;
  function scrollCats(dir) {
    var g = $("#ppCats"); if (!g) return;
    var rtl = document.documentElement.dir === "rtl";
    // bir "sayfa" kaydır: ekranda tam görünen kart sayısı kadar (yarım kart kalmaz — CSS scroll-snap)
    g.scrollBy({ left: dir * (rtl ? -1 : 1) * (g.clientWidth + 10), behavior: "smooth" });
  }
  function navState() {
    var g = $("#ppCats"); if (!g) return;
    var max = g.scrollWidth - g.clientWidth - 2, x = Math.abs(g.scrollLeft);
    var p = $(".pp-cnav.prev"), n = $(".pp-cnav.next");
    if (p) p.disabled = x <= 2; if (n) n.disabled = x >= max;
    // sayfa noktaları (kaç ekranlık alan var, hangisindesin)
    var d = $("#ppCDots"); if (d) {
      var pages = Math.max(1, Math.ceil((g.scrollWidth + 10) / (g.clientWidth + 10) - 0.01)), cur = max > 0 ? Math.round(x / max * (pages - 1)) : 0;
      if (d.children.length !== pages) { d.innerHTML = ""; for (var i = 0; i < pages; i++) d.appendChild(el("i")); }
      [].forEach.call(d.children, function (c, i) { c.classList.toggle("on", i === cur); });
      d.hidden = pages < 2;
    }
  }
  function drawer(open) {
    var fb = $("#ppFilters"); if (!fb) return;
    fb.classList.toggle("open", open); document.body.classList.toggle("pp-fopen", open);
    var tg = $("#ppFTog"); if (tg) tg.setAttribute("aria-expanded", open);
    if (open) { var s = fb.querySelector("input,select"); if (s) s.focus(); } else if (tg && tg.offsetParent) tg.focus();
  }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && document.body.classList.contains("pp-fopen")) drawer(false); });
  function paintView() {
    var g = $("#ppGrid"); if (!g) return;
    g.classList.toggle("list", st.view === "list");
    ["grid", "list"].forEach(function (v) { var b = $("#ppV" + v); if (b) { b.classList.toggle("on", st.view === v); b.setAttribute("aria-pressed", st.view === v); } });
  }

  // ---------------- filtre paneli (onay kutuları + seçeneklerin canlı sayıları) ----------------
  function renderFilters() {
    var box = $("#ppFBody"); if (!box) return;
    var open = {}; box.querySelectorAll("details").forEach(function (d) { open[d.getAttribute("data-k")] = d.open; });
    box.innerHTML = "";
    var anyGrad = P.some(function (p) { return p.lv.master || p.lv.phd; }), anyOther = P.some(function (p) { return p.lg.other; });
    function group(key, title, opts) {
      var d = el("details", "pp-fg"); d.setAttribute("data-k", key); d.open = open[key] != null ? open[key] : true;
      var sm = el("summary"); sm.appendChild(el("span", null, t(title))); var sel = (st[key] || []).length; if (sel) sm.appendChild(el("b", "pp-fsel", String(sel))); d.appendChild(sm);
      var ul = el("ul", "pp-fopts");
      opts.forEach(function (o) {
        var li = el("li"), lab = el("label", "pp-chk"), i = el("input"); i.type = "checkbox"; i.value = o[0]; i.checked = st[key].indexOf(o[0]) > -1;
        var n = o[2] != null ? o[2] : countWith(key, o[0]);
        i.onchange = function () { var a = st[key], ix = a.indexOf(o[0]); if (i.checked && ix < 0) a.push(o[0]); if (!i.checked && ix > -1) a.splice(ix, 1); page = 1; writeHash(); renderList(true); };
        lab.appendChild(i); lab.appendChild(el("span", "pp-cl", o[1]));
        lab.appendChild(el("small", "pp-cn" + (n ? "" : " z"), o[3] || String(n)));
        if (!n && !i.checked) lab.classList.add("dim");
        li.appendChild(lab); ul.appendChild(li);
      });
      d.appendChild(ul); box.appendChild(d);
    }
    // 1) eğitim alanı (çoklu; üstteki alan şeridiyle birlikte çalışır)
    var catOpts = CATS.filter(function (c) { return P.some(function (p) { return p.cat === c.k; }); }).map(function (c) { return [c.k, pick(c.n)]; });
    if (open.cats == null && !st.cats.length) open.cats = false;
    group("cats", "pp_field", catOpts);
    // 2) düzey, dil, süre
    group("lvl", "pp_lvl", LVS.map(function (l) { var w = (l === "master" || l === "phd") && !anyGrad; return [l, t(LV[l]), w ? 0 : null, w ? t("pp_wait_s") : null]; }));
    group("lng", "pp_lng", [["tr", t("pp_lng_tr")], ["en", t("pp_lng_en")], ["other", t("pp_lng_other"), anyOther ? null : 0, anyOther ? null : t("pp_wait_s")]]);
    group("dur", "pp_dur", [["2", t("pp_dur_n", { n: 2 })], ["4", t("pp_dur_n", { n: 4 })], ["5", t("pp_dur_n", { n: 5 })], ["6", t("pp_dur_n", { n: 6 })], ["other", t("pp_dur_other")]]);
    // 3) ücret düzeyi — kesin fiyat gösterilmez; doğrulanmış ücret verisi eklendikçe aralıklar kendiliğinden açılır
    var anyFee = U.some(function (u) { return Number(u.feeFrom) > 0; });
    var feeOpts = [["low", t("pp_fee_low")], ["high", t("pp_fee_high")]];
    if (anyFee) feeOpts = feeOpts.concat([["f1", t("pp_fee_r1")], ["f2", t("pp_fee_r2")], ["f3", t("pp_fee_r3")]]);
    group("fee", "pp_fee", feeOpts);
    var fgFee = box.querySelector('details[data-k="fee"]');
    if (fgFee) { if (!anyFee) { var vr = el("p", "pp-fnote"); vr.appendChild(el("b", null, t("pp_fee_ver") + ": ")); vr.appendChild(document.createTextNode(t("pp_wait_s"))); fgFee.appendChild(vr); } fgFee.appendChild(el("p", "pp-fnote", "ⓘ " + t("pp_fee_note"))); }
    // 4) burs, üniversite türü
    group("sch", "pp_sch", [["yes", t("pp_sch_yes")], ["unv", t("pp_sch_unv")]]);
    group("type", "pp_type", [["devlet", t("pp_devlet")], ["vakif", t("pp_vakif")]]);
    // 5) şehir + üniversite (üniversiteye göre program arama)
    var sd = el("div", "pp-fg pp-fsel2");
    function sel(id, title, list, cur, onch) {
      var l = el("label", "pp-f"); l.appendChild(el("span", null, t(title)));
      var w = el("span", "pp-selw"); var s = el("select"); s.id = id; list.forEach(function (x) { s.appendChild(opt(x[0], x[1])); }); s.value = cur || ""; s.onchange = function () { onch(s.value); };
      w.appendChild(s); l.appendChild(w); sd.appendChild(l);
    }
    sel("ppfCity", "pp_city", [["", t("pp_all_cities") + " (" + CITIES.length + ")"]].concat(CITIES.map(function (c) { return [c, c]; })), st.city, function (v) { st.city = v; page = 1; writeHash(); renderList(true); });
    var us = U.filter(function (u) { return (u.pl || []).length && (!st.city || u.city === st.city); }).sort(function (a, b) { return un(a).localeCompare(un(b), lang() === "tk" ? "tr" : lang()); });
    sel("ppfUni", "pp_uni", [["", t("pp_all_unis") + " (" + us.length + ")"]].concat(us.map(function (u) { return [u.id, un(u)]; })), st.uni, function (v) { st.uni = v; page = 1; writeHash(); renderList(true); });
    box.appendChild(sd);
    var fv = el("label", "pp-chk pp-favf"); var fvi = el("input"); fvi.type = "checkbox"; fvi.id = "ppfFav"; fvi.checked = !!st.fav;
    fvi.onchange = function () { st.fav = fvi.checked ? "1" : ""; page = 1; writeHash(); renderList(true); };
    fv.appendChild(fvi); var fvs = el("span", "pp-cl"); fvs.appendChild(document.createTextNode(t("pp_fav_only") + " ")); var fvn = el("b"); fvn.id = "ppFavN"; fvs.appendChild(fvn); fv.appendChild(fvs);
    box.appendChild(fv);
    var nsel = MULTI.reduce(function (a, k) { return a + st[k].length; }, 0) + (st.city ? 1 : 0) + (st.uni ? 1 : 0) + (st.fav ? 1 : 0);
    var fn = $("#ppFN"); if (fn) fn.textContent = nsel ? String(nsel) : "";
  }
  function sync() {
    var qi = $("#ppQ"); if (qi && document.activeElement !== qi) qi.value = st.q || "";
    var fq = $("#ppfQ"); if (fq && document.activeElement !== fq) fq.value = st.q || "";
    var cs = $("#ppSCat"); if (cs) { cs.innerHTML = ""; cs.appendChild(opt("", t("pp_all"))); CATS.forEach(function (c) { if (P.some(function (p) { return p.cat === c.k; })) cs.appendChild(opt(c.k, pick(c.n))); }); cs.value = st.cat || ""; }
    var ss = $("#ppfSort"); if (ss) { ss.innerHTML = ""; [["pop", t("pp_sort_pop")], ["az", t("pp_sort_az")], ["dur", t("pp_sort_dur")]].forEach(function (x) { ss.appendChild(opt(x[0], x[1])); }); ss.value = st.sort || "pop"; }
    paintView(); writeHash();
  }

  // ---------------- hero arama önerileri ----------------
  function suggest(v) {
    var sug = $("#ppSug"), qi = $("#ppQ"); if (!sug) return;
    var q = norm(v); sug.innerHTML = "";
    if (q.length < 2) { sug.hidden = true; qi.setAttribute("aria-expanded", "false"); return; }
    function row(main, sub, fn, ic, kind) {
      var li = el("li"); var b = el("button", "pp-sg"); b.type = "button"; b.setAttribute("role", "option");
      if (ic) b.appendChild(ic); else { var s0 = el("span", "pp-ic sm2"); s0.innerHTML = svg(IC[kind || "uni"]); b.appendChild(s0); }
      var tx = el("span", "pp-sgt"); tx.appendChild(el("b", null, main)); tx.appendChild(el("small", null, sub)); b.appendChild(tx);
      b.onclick = fn; li.appendChild(b); sug.appendChild(li);
    }
    // meslek → program
    CAREERS.forEach(function (c) {
      for (var l in c.job) if (norm(c.job[l]).indexOf(q) > -1) {
        row(pick(c.job), t("pp_job") + " → " + c.req.map(function (n) { var p = BY[slug(n)]; return p ? nameOf(p) : n; }).join(", "), function () { setCareer(c.k, true); }, null, "brief");
        return;
      }
    });
    P.map(function (p) { return { p: p, s: textMatch(p, q) }; }).filter(function (x) { return x.s >= 2; })
      .sort(function (a, b) { return (b.s - a.s) || (b.p.n - a.p.n); }).slice(0, 6).forEach(function (x) {
        var p = x.p; row(nameOf(p), catName(p.cat) + " · " + t("pp_unis_n", { n: p.n }) + " · " + durText(p), function () { location.hash = "#/program/" + p.slug; }, icon(p));
      });
    uniMatches(q).slice(0, 3).forEach(function (u) {
      row(t("pp_by_uni", { u: un(u) }), u.city, function () { var v = st.view; st = blank(); st.view = v; st.uni = u.id; page = 1; sync(); renderList(); scrollList(); }, null, "uni");
    });
    var cm = cityMatch(q); if (cm) row(t("pp_by_city", { c: cm }), t("pp_city"), function () { var v = st.view; st = blank(); st.view = v; st.city = cm; page = 1; sync(); renderList(); scrollList(); }, null, "pin");
    sug.hidden = !sug.children.length; qi.setAttribute("aria-expanded", String(!sug.hidden));
  }
  function scrollList() { var sug = $("#ppSug"); if (sug) sug.hidden = true; var r = $("#ppList"); if (r) window.scrollTo({ top: r.getBoundingClientRect().top + window.pageYOffset - 84, behavior: "smooth" }); }

  // ---------------- liste çizimi ----------------
  function renderStats() {
    var s = $("#ppStats"); if (!s) return; s.innerHTML = "";
    var ncat = CATS.filter(function (c) { return P.some(function (p) { return p.cat === c.k; }); }).length;
    [[P.length, "pp_stat_p"], [U.filter(function (u) { return (u.pl || []).length; }).length, "pp_stat_u"], [CITIES.length, "pp_stat_c"], [ncat, "pp_stat_f"]].forEach(function (x) {
      var li = el("li"); li.appendChild(el("b", null, String(x[0]))); li.appendChild(el("span", null, t(x[1]))); s.appendChild(li);
    });
  }
  function renderCats() {
    var g = $("#ppCats"); if (!g) return; var sx = g.scrollLeft; g.innerHTML = "";
    var cnt = {}; P.forEach(function (p) { cnt[p.cat] = (cnt[p.cat] || 0) + 1; });
    function card(k, c, label, n) {
      var b = el("button", "pp-cat" + ((st.cat || "") === k ? " on" : "")); b.type = "button"; b.setAttribute("role", "listitem"); b.setAttribute("aria-pressed", (st.cat || "") === k);
      if (c) b.title = pick(c.d) || "";
      if (c) b.appendChild(catIcon(c)); else { var w = el("span", "pp-ic"); w.innerHTML = svg(IC.grid); b.appendChild(w); }
      var tx = el("span", "pp-ctx"); tx.appendChild(el("b", null, label)); tx.appendChild(el("small", "pp-cn", t("pp_cat_n", { n: n }))); b.appendChild(tx);
      b.onclick = function () { st.cat = (st.cat === k || !k) ? "" : k; page = 1; writeHash(); var cs = $("#ppSCat"); if (cs) cs.value = st.cat; renderList(); };
      g.appendChild(b);
    }
    card("", null, t("pp_all"), P.length);
    CATS.forEach(function (c) { if (cnt[c.k]) card(c.k, c, pick(c.n), cnt[c.k]); });
    g.scrollLeft = sx; setTimeout(navState, 0);
  }
  function setCareer(k, scroll) {
    st.career = st.career === k ? "" : k; page = 1; writeHash(); renderCareers(); renderList(true);
    if (scroll && st.career) scrollList();
  }
  function renderCareers() {
    var g = $("#ppCareers"); if (!g) return; g.innerHTML = "";
    CAREERS.forEach(function (c) {
      var ps = careerProgs(c); if (!ps.length) return;
      var b = el("button", "pp-career" + (st.career === c.k ? " on" : "")); b.type = "button"; b.setAttribute("role", "listitem"); b.setAttribute("aria-pressed", st.career === c.k);
      b.appendChild(catIcon(CBY[c.ic] || CBY.other));
      var tx = el("span", "pp-ctx"); tx.appendChild(el("b", null, pick(c.job)));
      tx.appendChild(el("small", null, t("pp_req_short") + ": " + c.req.map(function (n) { var p = BY[slug(n)]; return p ? nameOf(p) : null; }).filter(Boolean).slice(0, 2).join(", ")));
      b.appendChild(tx);
      b.onclick = function () { setCareer(c.k, true); };
      g.appendChild(b);
    });
  }
  function licOf(c) { if (!c.lic) return ""; if (typeof c.lic === "string") { var f = FEAT[c.lic]; return f && f.l ? pick(f.l) : ""; } return pick(c.lic); }
  function renderCareerPanel() {
    var box = $("#ppCPanel"); if (!box) return; box.innerHTML = "";
    var c = st.career && careerOf(st.career); box.hidden = !c; if (!c) return;
    var hd = el("div", "pp-cphead");
    var ic = catIcon(CBY[c.ic] || CBY.other); hd.appendChild(ic);
    var tx = el("div"); tx.appendChild(el("small", "pp-eyebrow", t("pp_job"))); tx.appendChild(el("h3", null, pick(c.job))); hd.appendChild(tx);
    var x = el("button", "pp-cpx", "×"); x.type = "button"; x.setAttribute("aria-label", t("pp_cmp_clear")); x.onclick = function () { setCareer(c.k); }; hd.appendChild(x);
    box.appendChild(hd);
    var dl = el("dl", "pp-cpdl");
    var req = c.req.map(function (n) { return BY[slug(n)]; }).filter(Boolean), rel = c.rel.map(function (n) { return BY[slug(n)]; }).filter(Boolean);
    function row(lbl, list) {
      if (!list.length) return; var d = el("div"); d.appendChild(el("dt", null, t(lbl)));
      var dd = el("dd"); list.forEach(function (p) { var a = el("a", "pp-plink", nameOf(p)); a.href = "#/program/" + p.slug; dd.appendChild(a); }); d.appendChild(dd); dl.appendChild(d);
    }
    row("pp_cr_main", req); row("pp_cr_rel", rel); box.appendChild(dl);
    var lic = licOf(c);
    if (lic) { var n = el("div", "pp-note"); n.appendChild(el("b", null, t("pp_imp") + ": ")); n.appendChild(document.createTextNode(lic)); box.appendChild(n); }
    box.appendChild(el("p", "pp-small", t("pp_cr_list")));
  }
  function card(p, n) {
    var a = el("article", "pp-card c-" + p.cat); a.setAttribute("data-slug", p.slug);
    var c = CBY[p.cat] || CBY.other;
    var cov = el("div", "pp-cov"); var img = safeUrl((p.ov || {}).img), pim = (window.BB_PIMG || {})[p.name];
    if (!img && pim) img = pim.card;
    if (img) { var im = el("img"); im.src = img; im.alt = nameOf(p); im.loading = "lazy"; im.decoding = "async"; im.width = 740; im.height = 370; if (pim && !safeUrl((p.ov || {}).img)) { if (pim.full) { cov.classList.add("full"); cov.style.aspectRatio = pim.w + " / " + pim.h; im.width = pim.w; im.height = pim.h; } else if (pim.pos) im.style.objectPosition = pim.pos; } cov.appendChild(im); cov.classList.add("img"); }
    else { var art = el("span", "pp-covart"); art.innerHTML = svg(c ? c.i : ""); cov.appendChild(art); }
    cov.appendChild(el("span", "pp-covcat", catName(p.cat)));
    cov.appendChild(favBtn(p.slug)); a.appendChild(cov);
    var bd = el("div", "pp-cbody");
    var hr = el("div", "pp-ttl"); var si = el("span", "pp-tic"); si.innerHTML = svg(c ? c.i : ""); hr.appendChild(si);
    var h = el("h3"); var lk = el("a", null, nameOf(p)); lk.href = "#/program/" + p.slug; h.appendChild(lk); hr.appendChild(h); bd.appendChild(hr);
    if (nameOf(p) !== p.name) bd.appendChild(el("p", "pp-tr", p.name));
    bd.appendChild(el("p", "pp-desc", descOf(p)));
    var m = el("ul", "pp-meta");
    m.appendChild(metaItem("clock", durText(p))); m.appendChild(metaItem("lang", lgText(p.lg))); m.appendChild(metaItem("cap", lvText(p)));
    m.appendChild(metaItem("uni", t("pp_unis_n", { n: n != null ? n : p.n })));
    bd.appendChild(m);
    var ac = el("div", "pp-cact");
    var d = el("a", "btn pp-b2"); d.href = "#/program/" + p.slug; d.appendChild(el("span", null, t("pp_details"))); var i1 = el("i"); i1.innerHTML = svg(IC.arrow); d.appendChild(i1); ac.appendChild(d);
    var u = el("a", "btn pp-b1"); u.href = "#/program/" + p.slug + "/unis"; u.appendChild(el("span", null, t("pp_see_unis"))); var i2 = el("i"); i2.innerHTML = svg(IC.arrow); u.appendChild(i2); ac.appendChild(u);
    bd.appendChild(ac);
    bd.appendChild(cmpCheck(p.slug));
    a.appendChild(bd);
    return a;
  }
  function renderActive() {
    var box = $("#ppActive"); if (!box) return; box.innerHTML = "";
    function tag(txt, fn) { var b = el("button", "pp-tag"); b.type = "button"; b.appendChild(el("span", null, txt)); b.appendChild(el("i", null, "×")).setAttribute("aria-hidden", "true"); b.setAttribute("aria-label", txt + " ×"); b.onclick = function () { fn(); page = 1; sync(); renderList(); }; box.appendChild(b); }
    if (st.q) tag("“" + st.q + "”", function () { st.q = ""; });
    if (st.cat) tag(catName(st.cat), function () { st.cat = ""; });
    if (st.career) { var c = careerOf(st.career); if (c) tag(t("pp_job") + ": " + pick(c.job), function () { st.career = ""; renderCareers(); }); }
    if (st.city) tag(st.city, function () { st.city = ""; });
    if (st.uni && UBY[st.uni]) tag(un(UBY[st.uni]), function () { st.uni = ""; });
    var lab = { cats: function (v) { return catName(v); }, fee: function (v) { return t({ low: "pp_fee_low", high: "pp_fee_high", f1: "pp_fee_r1", f2: "pp_fee_r2", f3: "pp_fee_r3" }[v] || v); }, lvl: function (v) { return t(LV[v]); }, lng: function (v) { return t("pp_lng_" + v); }, type: function (v) { return t(v === "devlet" ? "pp_devlet" : "pp_vakif"); }, dur: function (v) { return v === "other" ? t("pp_dur_other") : t("pp_dur_n", { n: v }); }, sch: function (v) { return t(v === "yes" ? "pp_sch_yes" : "pp_sch_unv"); } };
    MULTI.forEach(function (k) { st[k].forEach(function (v) { tag(lab[k](v), function () { st[k] = st[k].filter(function (x) { return x !== v; }); }); }); });
    if (st.fav) tag(t("pp_fav_only"), function () { st.fav = ""; });
    if (box.children.length > 1) { var r = el("button", "pp-tag clr", t("pp_reset")); r.type = "button"; r.onclick = function () { var v = st.view; st = blank(); st.view = v; page = 1; sync(); renderCareers(); renderList(); }; box.appendChild(r); }
  }
  function renderTrust() {
    var box = $("#ppTrust"); if (!box) return; box.innerHTML = "";
    var dates = U.map(function (u) { return u.checked || ""; }).filter(Boolean).sort(), last = dates[dates.length - 1] || "";
    var langs = (window.BB_LANGS || []).filter(function (l) { return FULL_LANGS.indexOf(l.code) > -1; }).map(function (l) { return l.label || l.code; });
    function item(ic, title, sub, href) {
      var a = el(href ? "a" : "div", "pp-titem"); if (href) a.href = href;
      var s = el("span", "pp-tic2"); s.innerHTML = svg(IC[ic]); a.appendChild(s);
      var tx = el("span"); tx.appendChild(el("b", null, title)); tx.appendChild(el("small", null, sub)); a.appendChild(tx); box.appendChild(a);
    }
    item("headset", t("pp_tr1_t"), t("pp_tr1_s"), "#/support");
    item("shield", t("pp_tr2_t"), t("pp_tr2_s", { d: last }), null);
    item("award", t("pp_tr3_t"), t("pp_tr3_s"), "#/scholarships");
    item("globe", t("pp_tr4_t", { n: langs.length || FULL_LANGS.length }), langs.join(", "), null);
    var cmp = el("a", "btn btn-gold pp-tcmp"); cmp.href = "#/pcompare"; cmp.innerHTML = svg(IC.cmp); cmp.appendChild(el("span", null, t("pp_cmp_strip")));
    cmp.onclick = function (e) { var k = MY() ? MY().data().pcmp.filter(function (s) { return BY[s]; }).length : 0; if (k < 2) { e.preventDefault(); window.BB_toast && window.BB_toast(t("pp_cmp_need")); } };
    box.appendChild(cmp);
  }
  // ---------------- küçük kart (benzer bölümler, test sonuçları, son bakılanlar) ----------------
  function miniCard(p) {
    var a = el("a", "pp-mini-c"); a.href = "#/program/" + p.slug;
    var th = el("span", "pp-mth"), pim = (window.BB_PIMG || {})[p.name], img = safeUrl((p.ov || {}).img) || (pim && pim.card);
    if (img) { var im = el("img"); im.src = img; im.alt = ""; im.loading = "lazy"; im.decoding = "async"; im.width = 160; im.height = 90; th.appendChild(im); }
    else { var c = CBY[p.cat] || CBY.other; th.innerHTML = svg(c ? c.i : ""); th.classList.add("art"); }
    a.appendChild(th);
    var tx = el("span", "pp-mtx"); tx.appendChild(el("b", null, nameOf(p))); tx.appendChild(el("small", null, catName(p.cat) + " · " + t("pp_unis_n", { n: p.n }))); a.appendChild(tx);
    return a;
  }
  // ---------------- son bakılan bölümler (yalnızca bu tarayıcıda) ----------------
  var RK = "bb_precent";
  function recentGet() { try { var a = JSON.parse(sget(RK) || "[]"); return Array.isArray(a) ? a.filter(function (s) { return typeof s === "string" && BY[s]; }) : []; } catch (e) { return []; } }
  function recentPush(s) { var a = recentGet().filter(function (x) { return x !== s; }); a.unshift(s); sset(RK, JSON.stringify(a.slice(0, 8))); }
  function renderRecent() {
    var box = $("#ppRecent"); if (!box) return; var a = recentGet(); box.innerHTML = ""; box.hidden = !a.length; if (!a.length) return;
    var h = el("div", "pp-rhead"); h.appendChild(el("b", null, t("pp_recent")));
    var c = el("button", "pp-rclr", t("pp_recent_clr")); c.type = "button"; c.onclick = function () { sset(RK, "[]"); renderRecent(); }; h.appendChild(c); box.appendChild(h);
    var row = el("div", "pp-rrow"); a.forEach(function (s) { row.appendChild(miniCard(BY[s])); }); box.appendChild(row);
  }
  // ---------------- "Sana uygun bölümü bul" testi (sonuçlar gerçek veriden) ----------------
  var qz = { i: 0, a: {} };
  function quizState() {
    var s = blank(), a = qz.a, it = (QUIZ.interest || []).filter(function (x) { return x[0] === a.interest; })[0];
    if (it) s.cats = it[1].slice();
    if (a.dur === "2") s.dur = ["2"]; else if (a.dur === "4") s.dur = ["4", "5", "6"];
    if (a.lng === "tr" || a.lng === "en") s.lng = [a.lng];
    if (a.type === "devlet" || a.type === "vakif") s.type = [a.type];
    return s;
  }
  function renderQuiz() {
    var box = $("#ppQuiz"); if (!box) return; box.innerHTML = "";
    var Q = [
      ["interest", "pp_q1", (QUIZ.interest || []).map(function (x) { return [x[0], t("pp_qa_" + x[0])]; })],
      ["dur", "pp_q2", [["2", t("pp_qd_2")], ["4", t("pp_qd_4")], ["", t("pp_q_any")]]],
      ["lng", "pp_q3", [["tr", t("pp_lng_tr")], ["en", t("pp_lng_en")], ["", t("pp_q_any")]]],
      ["type", "pp_q4", [["devlet", t("pp_fee_low")], ["vakif", t("pp_fee_high")], ["", t("pp_q_any")]]]
    ];
    if (qz.i < Q.length) {
      var q = Q[qz.i];
      box.appendChild(el("p", "pp-qstep", t("pp_q_step", { i: qz.i + 1, n: Q.length })));
      var bar = el("div", "pp-qbar"); var fill = el("i"); fill.style.width = ((qz.i) / Q.length * 100) + "%"; bar.appendChild(fill); box.appendChild(bar);
      box.appendChild(el("h3", "pp-qh", t(q[1])));
      var g = el("div", "pp-qopts" + (q[2].length > 4 ? " many" : ""));
      q[2].forEach(function (o) {
        var b = el("button", "pp-qopt" + (qz.a[q[0]] === o[0] ? " on" : ""), o[1]); b.type = "button";
        b.onclick = function () { qz.a[q[0]] = o[0]; qz.i++; renderQuiz(); };
        g.appendChild(b);
      });
      box.appendChild(g);
      if (qz.i > 0) { var bk = el("button", "pp-qback", (document.documentElement.dir === "rtl" ? "→ " : "← ") + t("pp_q_back")); bk.type = "button"; bk.onclick = function () { qz.i--; renderQuiz(); }; box.appendChild(bk); }
      return;
    }
    var s = quizState(), res = filtered(s).sort(function (a, b) { return b.n - a.n; });
    box.appendChild(el("h3", "pp-qh", res.length ? t("pp_quiz_res", { n: res.length }) : t("pp_quiz_none")));
    if (res.length) { var row = el("div", "pp-qres"); res.slice(0, 6).forEach(function (x) { row.appendChild(miniCard(x.p)); }); box.appendChild(row); }
    var ac = el("div", "pp-qact");
    if (res.length) { var all = el("button", "btn btn-gold", t("pp_quiz_all")); all.type = "button"; all.onclick = function () { var v = st.view; st = quizState(); st.view = v; page = 1; sync(); renderCareers(); renderList(); scrollList(); }; ac.appendChild(all); }
    var ag = el("button", "btn pp-b2", t("pp_quiz_again")); ag.type = "button"; ag.onclick = function () { qz = { i: 0, a: {} }; renderQuiz(); }; ac.appendChild(ag);
    var hp = el("button", "btn pp-b1", t("pp_quiz_help")); hp.type = "button"; hp.onclick = function () { priceFor(null); }; ac.appendChild(hp);
    box.appendChild(ac);
  }
  var LAST = [];
  function renderList(keepCats) {
    if (!$("#ppGrid")) return;
    if (!keepCats) renderCats(); else { $("#ppCats").querySelectorAll(".pp-cat").forEach(function (b) { b.classList.remove("on"); b.setAttribute("aria-pressed", "false"); }); renderCats(); }
    LAST = filtered();
    renderFilters(); renderActive(); renderCareerPanel();
    var res = $("#ppRes"); res.innerHTML = ""; res.appendChild(el("b", null, String(LAST.length))); res.appendChild(document.createTextNode(" " + t("pp_found_w", { n: LAST.length })));
    var fa = $("#ppFApply"); if (fa) fa.querySelector("span").textContent = t("pp_show_n", { n: LAST.length });
    var w = $("#ppWait"), glv = st.lvl.filter(function (l) { return l === "master" || l === "phd"; });
    w.hidden = !(glv.length && !LAST.length);
    if (!w.hidden) { w.innerHTML = ""; w.appendChild(el("b", null, t("pp_wait"))); w.appendChild(el("p", null, t("pp_wait_note"))); var pb = el("button", "btn btn-gold", t("pp_price_btn")); pb.type = "button"; pb.onclick = function () { priceFor(null, glv[0]); }; w.appendChild(pb); }
    renderGrid(false); renderTrust(); renderRecent();
    paintFav(); paintView(); tray();
  }
  function renderGrid(append) {
    var g = $("#ppGrid"); if (!append) g.innerHTML = "";
    var from = append ? (page - 1) * PER : 0, to = page * PER;
    if (!LAST.length && !append && $("#ppWait").hidden) {
      var e = el("div", "pp-empty"); e.appendChild(el("p", null, st.fav ? t("pp_fav_none") : t("pp_none")));
      var r = el("button", "btn pp-b2", t("pp_reset")); r.type = "button"; r.onclick = function () { var v = st.view; st = blank(); st.view = v; page = 1; sync(); renderCareers(); renderList(); }; e.appendChild(r);
      g.appendChild(e);
    }
    LAST.slice(from, to).forEach(function (x) { g.appendChild(card(x.p, x.n)); });
    var m = $("#ppMore"); m.hidden = LAST.length <= to; m.textContent = t("pp_more") + " (" + (LAST.length - Math.min(to, LAST.length)) + ")";
    paintFav();
  }

  // ---------------- karşılaştırma tepsisi ----------------
  function tray() {
    var tr = $("#ppTray"); if (!tr) { tr = el("div", "pp-tray"); tr.id = "ppTray"; tr.setAttribute("role", "region"); document.body.appendChild(tr); }
    tr.setAttribute("aria-label", t("pp_cmp_t"));
    var pg = document.body.getAttribute("data-route"), list = MY() ? MY().data().pcmp.filter(function (s) { return BY[s]; }) : [];
    tr.hidden = !(list.length && (pg === "programs" || pg === "program")); document.body.classList.toggle("pp-tray-on", !tr.hidden); if (tr.hidden) return;
    tr.innerHTML = "";
    var names = el("div", "pp-tnames"); list.forEach(function (s) { var b = el("button", "pp-tn"); b.type = "button"; b.appendChild(el("span", null, nameOf(BY[s]))); b.appendChild(el("i", null, "×")); b.setAttribute("aria-label", nameOf(BY[s]) + " ×"); b.onclick = function () { toggleCmp(s); }; names.appendChild(b); });
    tr.appendChild(names);
    var go = el("a", "btn btn-gold", t("pp_cmp_go") + " (" + list.length + "/3)"); go.href = "#/pcompare";
    go.onclick = function (e) { if (list.length < 2) { e.preventDefault(); window.BB_toast && window.BB_toast(t("pp_cmp_need")); } };
    tr.appendChild(go);
    var cl = el("button", "pp-tclr", t("pp_cmp_clear")); cl.type = "button"; cl.onclick = function () { list.forEach(function (s) { MY().toggle("pcmp", s, false); }); paintFav(); tray(); }; tr.appendChild(cl);
  }

  // ---------------- fiyat düğmesi (taslak mesaj; hiçbir şey otomatik gönderilmez) ----------------
  function priceFor(p, lvl, u, lng) {
    if (!window.BB_openPrice) return;
    var o = { level: lvl || (p ? (p.lv.bachelor ? "bachelor" : lvList(p)[0]) : "") || "", lang: lng || (p && !p.lg.tr && p.lg.en ? "en" : "") };
    if (p) { o.prog = p.name; o.unis = p.unis.map(function (e) { return e.u.id; }); }
    window.BB_openPrice(u || null, o);
  }

  // ---------------- detay sayfası ----------------
  function sortUnis(list) {
    return list.slice().sort(function (a, b) {
      return ((b.u.partner ? 1 : 0) - (a.u.partner ? 1 : 0)) || ((b.u.tmRecognized ? 1 : 0) - (a.u.tmRecognized ? 1 : 0)) || ((b.u.curated ? 1 : 0) - (a.u.curated ? 1 : 0)) || a.u.name.localeCompare(b.u.name, "tr");
    });
  }
  function lines(v) { var s = pick(v); return s ? String(s).split(/\n+/).map(function (x) { return x.replace(/^[-•*]\s*/, "").trim(); }).filter(Boolean) : []; }
  function listBox(arr) { var ul = el("ul", "pp-list"); arr.forEach(function (x) { ul.appendChild(el("li", null, x)); }); return ul; }
  function badge(k) { return el("span", "pp-badge " + (k === "pp_general" ? "gen" : "uni"), t(k)); }
  function block(id, title, tag) { var s = el("section", "pp-blk"); s.id = id; var h = el("h2"); h.appendChild(document.createTextNode(title)); if (tag) h.appendChild(badge(tag)); s.appendChild(h); return s; }
  function verifying(txt) { return el("p", "pp-verif", "ⓘ " + (txt || t("pp_verifying"))); }
  var dUf = { q: "", city: "", type: "", lng: "", lvl: "", all: false };
  function renderDetail(s, sub) {
    var root = $("#ppDetail"); if (!root) return; root.innerHTML = "";
    var p = BY[s];
    if (!p) {
      var w0 = el("div", "wrap pp-nf"); w0.appendChild(el("h1", null, t("pp_not_found"))); var b0 = el("a", "btn", "← " + t("pp_back")); b0.href = "#/programs"; w0.appendChild(b0); root.appendChild(w0);
      document.title = t("pp_not_found") + " | Bilim Bridge"; return;
    }
    var o = p.ov || {}, f = p.feat || {}, nm = nameOf(p), X = PCATX[p.cat] || PCATX.other || {};
    recentPush(p.slug);
    document.title = t("pp_seo_t", { p: nm });
    var md = document.querySelector('meta[name="description"]'); if (md) md.setAttribute("content", nm + " — " + t("pp_unis_n", { n: p.n }) + ", " + durText(p) + ", " + lgText(p.lg) + ". " + t("pp_free"));
    dUf = { q: "", city: "", type: "", lng: "", lvl: "", all: false };

    var hd = el("section", "pp-dhead"); var hw = el("div", "wrap");
    var bc = el("nav", "pp-bc"); bc.setAttribute("aria-label", "breadcrumb"); var ba = el("a", null, (document.documentElement.dir === "rtl" ? "→ " : "← ") + t("pp_back")); ba.href = "#/programs"; bc.appendChild(ba);
    var ca = el("a", null, catName(p.cat)); ca.href = "#/programs?cat=" + p.cat; bc.appendChild(el("span", null, " / ")); bc.appendChild(ca); hw.appendChild(bc);
    var row = el("div", "pp-dtop"); row.appendChild(icon(p, true));
    var tx = el("div"); tx.appendChild(el("h1", null, nm)); if (nm !== p.name) tx.appendChild(el("p", "pp-tr", t("pp_name_tr") + ": " + p.name));
    tx.appendChild(el("p", "pp-dsub", descOf(p))); row.appendChild(tx); hw.appendChild(row);
    var facts = el("dl", "pp-facts");
    [["pp_duration", durText(p)], ["pp_level", lvText(p)], ["pp_language", lgText(p.lg)], ["pp_unis_t", t("pp_unis_n", { n: p.n })], ["pp_cities", String(p.ncity)]].forEach(function (x) { var d = el("div"); d.appendChild(el("dt", null, t(x[0]))); d.appendChild(el("dd", null, x[1])); facts.appendChild(d); });
    hw.appendChild(facts);
    var acts = el("div", "pp-dact");
    var pb = el("button", "btn btn-gold", t("pp_price_btn")); pb.type = "button"; pb.onclick = function () { priceFor(p); }; acts.appendChild(pb);
    var fv = favBtn(p.slug); fv.classList.add("lg"); acts.appendChild(fv); acts.appendChild(cmpBtn(p.slug));
    hw.appendChild(acts);
    var sh = el("div", "pp-share"); sh.appendChild(el("span", "pp-shl", t("pp_share") + ":"));
    var url = location.origin + location.pathname + "#/program/" + p.slug, msg = nm + " — Bilim Bridge";
    function shareLink(cls, label, href) { var a = el("a", "pp-shb " + cls, label); a.href = href; a.target = "_blank"; a.rel = "noopener"; sh.appendChild(a); }
    shareLink("wa", "WhatsApp", "https://wa.me/?text=" + encodeURIComponent(msg + " " + url));
    shareLink("tg", "Telegram", "https://t.me/share/url?url=" + encodeURIComponent(url) + "&text=" + encodeURIComponent(msg));
    var cpb = el("button", "pp-shb cp", t("pp_copy")); cpb.type = "button";
    cpb.onclick = function () { function ok() { window.BB_toast && window.BB_toast(t("pp_copied")); } if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, function () {}); else { var ta = el("textarea"); ta.value = url; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); ok(); } catch (e) {} ta.remove(); } };
    sh.appendChild(cpb);
    if (navigator.share) { var nb = el("button", "pp-shb ns", t("pp_share") + " (IMO…)"); nb.type = "button"; nb.onclick = function () { navigator.share({ title: msg, url: url }).catch(function () {}); }; sh.appendChild(nb); }
    hw.appendChild(sh);
    hw.appendChild(el("p", "pp-free", "✓ " + t("pp_free")));
    var pimg = (window.BB_PIMG || {})[p.name];
    if (pimg && pimg.tall) {   // görseli olan programlarda: solda bilgiler, sağda fotoğraf
      var grid = el("div", "pp-dgrid"), left = el("div", "pp-dleft");
      [].slice.call(hw.children).forEach(function (c, i) { if (i > 0) left.appendChild(c); });
      var fig = el("figure", "pp-dimg" + (pimg.full ? " wide" : "")), di = el("img"); di.src = pimg.tall; di.alt = nm; di.decoding = "async"; di.width = pimg.w || 580; di.height = pimg.h || 825;
      if (pimg.full) { fig.style.aspectRatio = pimg.w + " / " + pimg.h; grid.classList.add("wide"); }
      fig.appendChild(di); grid.appendChild(left); grid.appendChild(fig); hw.appendChild(grid); hd.classList.add("has-img");
    }
    hd.appendChild(hw); root.appendChild(hd);

    var nav = el("nav", "pp-dnav"); nav.setAttribute("aria-label", nm); var nw = el("div", "wrap");
    [["ppAbout", "pp_about"], ["ppAdm", "pp_adm_gen"], ["ppUnis", "pp_unis_t"], ["ppSch", "pp_sch_t"], ["ppCar", "pp_careers"], ["ppSim", "pp_similar"]].forEach(function (x) {
      var a = el("a", null, t(x[1])); a.href = "#/program/" + p.slug + "/" + x[0]; a.onclick = function (e) { e.preventDefault(); jump(x[0]); }; nw.appendChild(a);
    });
    nav.appendChild(nw); root.appendChild(nav);

    var body = el("div", "wrap pp-dbody");
    // 1) program hakkında (genel)
    var b1 = block("ppAbout", t("pp_about"), "pp_general");
    var about = pick(o.about) || pick(f.a);
    b1.appendChild(el("p", null, about || t("pp_about_auto", { p: p.name, n: p.n, c: p.ncity, lvl: lvText(p).toLocaleLowerCase(lang() === "tk" ? "tr" : lang()) })));
    if (!about) b1.appendChild(verifying(t("pp_auto")));
    var g = el("dl", "pp-kv");
    [["pp_duration", durText(p) + " — " + t("pp_std_dur")], ["pp_level", lvText(p)], ["pp_language", lgText(p.lg)], ["pp_cat", catName(p.cat)]].forEach(function (x) { var d = el("div"); d.appendChild(el("dt", null, t(x[0]))); d.appendChild(el("dd", null, x[1])); g.appendChild(d); });
    b1.appendChild(g);
    if (pick(o.durNote)) b1.appendChild(el("p", "pp-small", pick(o.durNote)));
    b1.appendChild(el("p", "pp-small", "ⓘ " + t("pp_prep")));
    if (!p.lv.master && !p.lv.phd) b1.appendChild(el("p", "pp-small", "⏳ " + t("lv_master") + " / " + t("lv_phd") + ": " + t("pp_wait")));
    var content = pick(o.content); if (content) { b1.appendChild(el("h3", null, t("pp_content"))); b1.appendChild(el("p", null, content)); }
    var courses = lines(o.courses); if (!courses.length && f.c) courses = pick(f.c) || [];
    if (courses.length) { b1.appendChild(el("h3", null, t("pp_courses"))); b1.appendChild(listBox(courses)); b1.appendChild(el("p", "pp-small", t("pp_courses_note"))); }
    else { var tc = plist(X.c); b1.appendChild(el("h3", null, t(tc.length ? "pp_courses_typ" : "pp_courses"))); if (tc.length) { b1.appendChild(listBox(tc)); b1.appendChild(el("p", "pp-small", "ⓘ " + t("pp_courses_typ_note"))); } else b1.appendChild(verifying()); }
    body.appendChild(b1);

    // 2) kabul ve belgeler (genel ↔ üniversiteye özel ayrı)
    var b2 = block("ppAdm", t("pp_adm_gen"), "pp_general");
    b2.appendChild(el("p", "pp-small", t("pp_adm_gen_note")));
    b2.appendChild(listBox(PADM.adm.map(pick)));
    var extra = lines(o.admission); if (extra.length) b2.appendChild(listBox(extra));
    b2.appendChild(el("h3", null, t("pp_docs")));
    b2.appendChild(listBox(PADM.docs.map(pick).concat(lines(o.docs))));
    var us = el("div", "pp-uniadm"); us.appendChild(badge("pp_uni_specific")); us.appendChild(el("h3", null, t("pp_adm_uni"))); us.appendChild(el("p", null, t("pp_adm_uni_txt")));
    var ub = el("button", "btn", t("pp_price_btn")); ub.type = "button"; ub.onclick = function () { priceFor(p); }; us.appendChild(ub);
    b2.appendChild(us);
    body.appendChild(b2);

    // 3) üniversiteler (ortak veri — #/uni/<id>)
    var b3 = block("ppUnis", t("pp_unis_t") + " (" + p.n + ")", "pp_uni_specific");
    var tools = el("div", "pp-utools");
    var qi = el("input"); qi.type = "search"; qi.placeholder = t("pp_filter_unis"); qi.setAttribute("aria-label", t("pp_filter_unis"));
    function s2(lbl, list) { var s = el("select"); s.setAttribute("aria-label", t(lbl)); list.forEach(function (x) { s.appendChild(opt(x[0], x[1])); }); return s; }
    var cities = Object.keys(p.cities).sort(function (a, b) { return a.localeCompare(b, "tr"); });
    var sc = s2("pp_city", [["", t("pp_all_cities")]].concat(cities.map(function (c) { return [c, c]; })));
    var stp = s2("pp_type", [["", t("pp_type") + ": " + t("pp_any")], ["devlet", t("pp_devlet")], ["vakif", t("pp_vakif")]]);
    var sl = s2("pp_lng", [["", t("pp_lng") + ": " + t("pp_any")]].concat(["tr", "en", "other"].filter(function (l) { return p.lg[l]; }).map(function (l) { return [l, t("pp_lng_" + l)]; })));
    var sv = s2("pp_lvl", [["", t("pp_lvl") + ": " + t("pp_any")]].concat(lvList(p).map(function (l) { return [l, t(LV[l])]; })));
    [qi, sc, stp, sl, sv].forEach(function (x) { tools.appendChild(x); });
    b3.appendChild(tools);
    var cnt = el("p", "pp-count"); cnt.setAttribute("aria-live", "polite"); b3.appendChild(cnt);
    var ul = el("ul", "pp-unis"); b3.appendChild(ul);
    var mb = el("button", "btn pp-more"); mb.type = "button"; b3.appendChild(mb);
    function drawUnis() {
      var q = norm(qi.value);
      var es = sortUnis(p.unis).filter(function (e) {
        return (!q || norm(e.u.name + " " + un(e.u) + " " + e.u.city).indexOf(q) > -1) && (!sc.value || e.u.city === sc.value) && (!stp.value || e.u.type === stp.value) && (!sl.value || e.lg[sl.value]) && (!sv.value || e.lv[sv.value]);
      });
      cnt.textContent = t("pp_unis_n", { n: es.length });
      ul.innerHTML = "";
      var lim = dUf.all ? es.length : 30;
      es.slice(0, lim).forEach(function (e) {
        var u = e.u, li = el("li", "pp-uni");
        var h = el("div", "pp-uh"); var a = el("a", null, un(u)); if (un(u) !== u.name) a.title = u.name; a.href = "#/uni/" + u.id; h.appendChild(a);
        var bd = el("div", "pp-ubadges"); bd.appendChild(chip("📍 " + u.city)); bd.appendChild(chip(t(u.type === "devlet" ? "pp_devlet" : "pp_vakif")));
        if (u.tmRecognized) bd.appendChild(chip("✓ " + t("pp_tm_rec"), "ok")); if (u.partner) bd.appendChild(chip("🤝 " + t("pp_partner"), "gold"));
        h.appendChild(bd); li.appendChild(h);
        var m = el("ul", "pp-meta sm");
        var lvs = LVS.filter(function (l) { return e.lv[l]; });
        [["🗣", lgText(e.lg)], ["🎓", lvs.map(function (l) { return t(LV[l]); }).join(" · ")], ["⏱", lvs.map(function (l) { return durOf(p.name, l) || (Number(o.dur) || 0); }).filter(Boolean).map(function (n) { return t("pp_dur_n", { n: n }); }).join(" / ") || t("pp_verifying")]].forEach(function (x) { var l2 = el("li"); l2.appendChild(el("span", "pp-mi", x[0])).setAttribute("aria-hidden", "true"); l2.appendChild(el("span", null, x[1])); m.appendChild(l2); });
        li.appendChild(m);
        var ac = el("div", "pp-uact");
        var v = el("a", "btn pp-b2", t("pp_view_uni")); v.href = "#/uni/" + u.id; ac.appendChild(v);
        var pr = el("button", "btn pp-b1", t("pp_ask")); pr.type = "button"; pr.onclick = function () { priceFor(p, lvs[0] === "associate" && lvs.length > 1 ? "bachelor" : lvs[0], u, e.lg.en && !e.lg.tr ? "en" : ""); }; ac.appendChild(pr);
        li.appendChild(ac); ul.appendChild(li);
      });
      if (!es.length) ul.appendChild(el("li", "pp-empty", t("pp_none")));
      mb.hidden = es.length <= lim; mb.textContent = t("pp_show_all", { n: es.length });
    }
    mb.onclick = function () { dUf.all = true; drawUnis(); };
    [qi].forEach(function (x) { x.addEventListener("input", function () { dUf.all = false; drawUnis(); }); });
    [sc, stp, sl, sv].forEach(function (x) { x.addEventListener("change", function () { dUf.all = false; drawUnis(); }); });
    drawUnis();
    body.appendChild(b3);

    // 4) burs ve ücret
    var b4 = block("ppSch", t("pp_sch_t"));
    if (pick(o.sch)) { b4.appendChild(badge("pp_general")); b4.appendChild(el("p", null, pick(o.sch))); }
    var tb = el("div", "pp-info"); tb.appendChild(el("b", null, t("pp_tbs"))); tb.appendChild(el("p", null, t("pp_tbs_txt")));
    var tl = el("a", null, "turkiyeburslari.gov.tr ↗"); tl.href = "https://www.turkiyeburslari.gov.tr/"; tl.target = "_blank"; tl.rel = "noopener"; tb.appendChild(tl); b4.appendChild(tb);
    var schU = p.unis.filter(function (e) { return (e.u.features || []).indexOf("scholarship") > -1; });
    if (schU.length) { b4.appendChild(el("h3", null, t("pp_uni_sch"))); var su = el("ul", "pp-mini"); schU.forEach(function (e) { var li = el("li"); var a = el("a", null, un(e.u)); a.href = "#/uni/" + e.u.id; li.appendChild(a); su.appendChild(li); }); b4.appendChild(su); }
    else if (!pick(o.sch)) b4.appendChild(verifying());
    b4.appendChild(el("h3", null, t("pp_fee_t")));
    if (pick(o.fees)) b4.appendChild(el("p", null, pick(o.fees)));
    b4.appendChild(el("p", null, t("pp_fee_txt")));
    var fb2 = el("button", "btn btn-gold", t("pp_price_btn")); fb2.type = "button"; fb2.onclick = function () { priceFor(p); }; b4.appendChild(fb2);
    b4.appendChild(el("p", "pp-free", "✓ " + t("pp_free")));
    body.appendChild(b4);

    // 5) kariyer
    var b5 = block("ppCar", t("pp_careers"), "pp_general");
    var car = lines(o.careers); if (!car.length && f.k) car = pick(f.k) || [];
    var jobs = CAREERS.filter(function (c) { return c.req.indexOf(p.name) > -1 || c.rel.indexOf(p.name) > -1; });
    if (jobs.length) {
      b5.appendChild(el("h3", null, t("pp_car_jobs")));
      var jw = el("div", "pp-jobs"); jobs.forEach(function (c) { var a = el("a", "pp-job" + (c.req.indexOf(p.name) > -1 ? " main" : ""), pick(c.job)); a.href = "#/programs?career=" + c.k; jw.appendChild(a); }); b5.appendChild(jw);
    }
    if (car.length) b5.appendChild(listBox(car));
    else { var ta = plist(X.j); if (ta.length) { b5.appendChild(el("h3", null, t("pp_car_areas"))); b5.appendChild(listBox(ta)); } else if (!jobs.length) b5.appendChild(verifying()); }
    var lic = pick(o.licence) || pick(f.l);
    if (lic) { var n = el("div", "pp-note"); n.appendChild(el("b", null, "⚠ " + t("pp_imp") + ": ")); n.appendChild(document.createTextNode(lic)); b5.appendChild(n); }
    body.appendChild(b5);

    // 6) benzer bölümler (aynı alan, en çok okutulanlar)
    var sim = P.filter(function (q) { return q.cat === p.cat && q !== p; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 6);
    if (sim.length) { var b6 = block("ppSim", t("pp_similar")); var sr = el("div", "pp-qres"); sim.forEach(function (q) { sr.appendChild(miniCard(q)); }); b6.appendChild(sr); var more6 = el("a", null, catName(p.cat) + " →"); more6.href = "#/programs?cat=" + p.cat; b6.appendChild(more6); body.appendChild(b6); }

    // kaynak
    var src = el("footer", "pp-src");
    var srcName = o.src || t("pp_src_yok"), srcUrl = safeUrl(o.srcUrl) || "https://yokatlas.yok.gov.tr/";
    var sp = el("p"); sp.appendChild(el("b", null, t("pp_src") + ": ")); var sa = el("a", null, srcName); sa.href = srcUrl; sa.target = "_blank"; sa.rel = "noopener"; sp.appendChild(sa); src.appendChild(sp);
    var ver = /^\d{4}-\d{2}-\d{2}$/.test(o.verified || "") ? o.verified : p.unis.reduce(function (m, e) { return e.u.checked && e.u.checked > m ? e.u.checked : m; }, "");
    src.appendChild(el("p", null, t("pp_verified") + ": " + (ver || t("pp_na"))));
    body.appendChild(src);
    root.appendChild(body);
    paintFav(); tray();
    if (sub) setTimeout(function () { jump(sub === "unis" ? "ppUnis" : sub); }, 30);
  }
  function jump(id) { var x = document.getElementById(id); if (x) window.scrollTo({ top: x.getBoundingClientRect().top + window.pageYOffset - 130, behavior: "smooth" }); }

  // ---------------- karşılaştırma sayfası ----------------
  function renderCompare() {
    var root = $("#ppCompare"); if (!root) return; root.innerHTML = "";
    var w = el("div", "wrap");
    var ba = el("a", "pp-backl", (document.documentElement.dir === "rtl" ? "→ " : "← ") + t("pp_back")); ba.href = "#/programs"; w.appendChild(ba);
    w.appendChild(el("h1", null, t("pp_cmp_t")));
    var list = MY() ? MY().data().pcmp.map(function (s) { return BY[s]; }).filter(Boolean) : [];
    document.title = t("pp_cmp_t") + " | Bilim Bridge";
    function picker() {
      var bx = el("div", "pp-cmpadd"); var lb = el("label"); lb.appendChild(el("b", null, t("pp_cmp_add2") + " (" + list.length + "/3)"));
      var inp = el("input"); inp.type = "search"; inp.setAttribute("list", "ppCmpDL"); inp.placeholder = t("pp_cmp_add_ph"); inp.setAttribute("aria-label", t("pp_cmp_add2")); lb.appendChild(inp); bx.appendChild(lb);
      var dl = el("datalist"); dl.id = "ppCmpDL"; var map = {};
      P.slice().sort(function (a, b) { return b.n - a.n; }).forEach(function (p) { if (list.indexOf(p) > -1) return; var n = nameOf(p); if (map[n]) return; map[n] = p.slug; dl.appendChild(opt(n, catName(p.cat))); });
      bx.appendChild(dl);
      function pickIt() { var sl = map[inp.value.trim()]; if (sl && !inCmp(sl)) { toggleCmp(sl); renderCompare(); } }
      inp.addEventListener("input", pickIt); inp.addEventListener("change", pickIt);
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); pickIt(); } });
      return bx;
    }
    if (list.length < 2) { w.appendChild(el("p", "pp-empty", list.length ? t("pp_cmp_need") : t("pp_cmp_empty"))); if (MY()) w.appendChild(picker()); var b = el("a", "btn", t("pp_back")); b.href = "#/programs"; w.appendChild(b); root.appendChild(w); return; }
    if (list.length < 3 && MY()) w.appendChild(picker());
    var sc = el("div", "pp-cmpwrap"); sc.setAttribute("tabindex", "0"); sc.setAttribute("role", "region"); sc.setAttribute("aria-label", t("pp_cmp_t"));
    var tb = el("table", "pp-cmp"); var th = el("thead"), tr0 = el("tr"); tr0.appendChild(el("th", null, ""));
    list.forEach(function (p) {
      var c = el("th"); c.scope = "col"; c.appendChild(icon(p)); var a = el("a", null, nameOf(p)); a.href = "#/program/" + p.slug; c.appendChild(a);
      var x = el("button", "pp-cx", "×"); x.type = "button"; x.setAttribute("aria-label", nameOf(p) + " ×"); x.onclick = function () { MY().toggle("pcmp", p.slug, false); renderCompare(); }; c.appendChild(x);
      tr0.appendChild(c);
    });
    th.appendChild(tr0); tb.appendChild(th);
    var bd = el("tbody");
    function rowOf(label, fn) { var r = el("tr"); var h = el("th", null, t(label)); h.scope = "row"; r.appendChild(h); list.forEach(function (p) { var d = el("td"); var v = fn(p); if (typeof v === "string") d.textContent = v; else d.appendChild(v); r.appendChild(d); }); bd.appendChild(r); }
    function ulOr(arr) { return arr && arr.length ? listBox(arr) : verifying(); }
    rowOf("pp_photo", function (p) { var pim = (window.BB_PIMG || {})[p.name], img = safeUrl((p.ov || {}).img) || (pim && pim.card); if (!img) { var sp = el("span", "pp-cmpart"); sp.innerHTML = svg((CBY[p.cat] || CBY.other || {}).i || ""); return sp; } var im = el("img", "pp-cmpimg"); im.src = img; im.alt = nameOf(p); im.loading = "lazy"; return im; });
    rowOf("pp_cat", function (p) { return catName(p.cat); });
    rowOf("pp_duration", durText); rowOf("pp_level", lvText); rowOf("pp_language", function (p) { return lgText(p.lg); });
    rowOf("pp_courses", function (p) { var c = lines((p.ov || {}).courses); if (!c.length && p.feat) c = pick(p.feat.c) || []; if (c.length) return ulOr(c.slice(0, 8)); var tc = plist((PCATX[p.cat] || {}).c); if (!tc.length) return verifying(); var d = el("div"); d.appendChild(listBox(tc)); d.appendChild(el("p", "pp-small", "ⓘ " + t("pp_courses_typ"))); return d; });
    rowOf("pp_unis_t", function (p) {
      var d = el("div"); d.appendChild(el("b", null, t("pp_unis_n", { n: p.n }) + " · " + p.ncity + " " + t("pp_stat_c")));
      var top = {}; p.unis.forEach(function (e) { top[e.u.city] = (top[e.u.city] || 0) + 1; });
      d.appendChild(el("p", "pp-small", Object.keys(top).sort(function (a, b) { return top[b] - top[a]; }).slice(0, 4).map(function (c) { return c + " (" + top[c] + ")"; }).join(", ")));
      var a = el("a", null, t("pp_see_unis") + " →"); a.href = "#/program/" + p.slug + "/unis"; d.appendChild(a); return d;
    });
    rowOf("pp_adm_gen", function (p) { var d = el("div"); var x = lines((p.ov || {}).admission); d.appendChild(el("p", "pp-small", t("pp_adm_gen_note"))); if (x.length) d.appendChild(listBox(x)); return d; });
    rowOf("pp_careers", function (p) {
      var c = lines((p.ov || {}).careers); if (!c.length && p.feat) c = pick(p.feat.k) || [];
      var jobs = CAREERS.filter(function (k) { return k.req.indexOf(p.name) > -1 || k.rel.indexOf(p.name) > -1; }).map(function (k) { return pick(k.job); });
      var all = c.concat(jobs.filter(function (j) { return c.indexOf(j) < 0; })); if (!all.length) all = plist((PCATX[p.cat] || {}).j);
      return ulOr(all);
    });
    rowOf("pp_imp", function (p) { var l = pick((p.ov || {}).licence) || (p.feat && pick(p.feat.l)); return l ? el("p", "pp-small", l) : el("p", "pp-small", "—"); });
    tb.appendChild(bd); sc.appendChild(tb); w.appendChild(sc);
    var pb = el("button", "btn btn-gold", t("pp_price_btn")); pb.type = "button"; pb.onclick = function () { priceFor(null); }; w.appendChild(pb);
    w.appendChild(el("p", "pp-free", "✓ " + t("pp_free")));
    root.appendChild(w);
  }

  // ---------------- yönlendirme ----------------
  function parts() { var h = (location.hash || "").replace(/^#\/?/, "").split("?")[0]; return h.split("/"); }
  function rerender() {
    var pg = document.body.getAttribute("data-route");
    if (pg === "programs") { shell(); readHash(); sync(); renderStats(); renderCareers(); renderQuiz(); renderList(); }
    else if (pg === "program") { var x = parts(); renderDetail(decodeURIComponent(x[1] || ""), x[2]); }
    else if (pg === "pcompare") renderCompare();
    tray();
  }
  var lastSlug = "", TITLE0 = document.title, DESC0 = (document.querySelector('meta[name="description"]') || {}).content || "";
  document.addEventListener("bb:route", function (e) {
    var pg = e.detail.page;
    if (pg !== "program" && pg !== "pcompare" && document.title !== TITLE0) { document.title = TITLE0; var md0 = document.querySelector('meta[name="description"]'); if (md0) md0.setAttribute("content", DESC0); }
    if (pg === "programs") { shell(); readHash(); page = 1; sync(); renderStats(); renderCareers(); renderQuiz(); renderList(); }
    if (pg === "program") { var x = parts(), s = decodeURIComponent(x[1] || ""); if (s !== lastSlug || !$("#ppDetail").children.length) { renderDetail(s, x[2]); lastSlug = s; } else if (x[2]) jump(x[2] === "unis" ? "ppUnis" : x[2]); }
    else lastSlug = "";
    if (pg === "pcompare") renderCompare();
    tray();
  });
  document.addEventListener("bb:lang", function () { built = false; rerender(); });
  document.addEventListener("bb:my", function () { paintFav(); tray(); var pg = document.body.getAttribute("data-route"); if (pg === "pcompare") renderCompare(); if (pg === "programs" && st.fav) renderList(true); });

  build();
  window.BB_PROGS.render = rerender;
  // yönetim paneli (programlar-yonetim.html): arayüz çizilmez, yalnızca veri
  window.BB_PROGS.setOv = function (p, c) { OV = p || {}; XC = c || {}; build(); return window.BB_PROGS; };
  window.BB_PROGS.feat = FEAT;
  if (window.BB_PROGS_NO_UI) return;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { rerender(); loadRemote(); });
  else { rerender(); loadRemote(); }
})();
