// =====================================================
//  BILIM BRIDGE — EĞİTİM PROGRAMLARI (#/programs, #/program/<slug>, #/pcompare)
//  Tek veri kaynağı: üniversite listesi (js/universities-all.js → u.pl, YÖK Atlas 2025) + program adları (BB_PROG_NAMES).
//  Program listesi çalışma anında bu veriden türetilir; üniversite bilgisi KOPYALANMAZ, #/uni/<id> sayfasına bağlanır.
//  Yönetim düzeltmeleri: Firestore "programs/<slug>" ve "progcats/<key>" (programlar-yonetim.html). Fiyat YOK.
// =====================================================
(function () {
  "use strict";
  var U = window.BB_UNIVERSITIES || [], PN = window.BB_PROG_NAMES || [], PC = window.BB_PROG_CATS || {};
  var CATS0 = window.BB_PCATS || [], ORDER = window.BB_PCAT_ORDER || [], FEAT = window.BB_PFEAT || {}, PDUR = window.BB_PDUR || {};
  var CAREERS = window.BB_PCAREERS || [], PADM = window.BB_PADM || { adm: [], docs: [] };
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
  function norm(s) {
    return String(s || "").toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim();
  }
  function slug(s) { return norm(s).replace(/[^a-z0-9а-я]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "p"; }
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
  var CATS = [], CBY = {}, P = [], BY = {}, CITIES = [];
  function cats() {
    CATS = CATS0.slice(); CBY = {};
    Object.keys(XC).forEach(function (k) {   // yönetimin eklediği/düzenlediği alanlar
      var x = XC[k] || {}; if (x.deleted) return;
      var base = null; for (var i = 0; i < CATS.length; i++) if (CATS[i].k === k) base = CATS[i];
      var c = { k: k, src: base ? base.src : [], n: x.names || (base && base.n) || { tr: k }, d: x.desc || (base && base.d) || {}, i: base ? base.i : CATS0[CATS0.length - 1].i, img: safeUrl(x.img), custom: !base };
      if (base) CATS[CATS.indexOf(base)] = c; else CATS.splice(CATS.length - 1, 0, c);
    });
    CATS.forEach(function (c) { CBY[c.k] = c; });
  }
  function primaryCat(ix) {
    for (var i = 0; i < ORDER.length; i++) { var l = PC[ORDER[i]]; if (l && l.indexOf(ix) > -1) {
      for (var j = 0; j < CATS0.length; j++) if (CATS0[j].src.indexOf(ORDER[i]) > -1) return CATS0[j].k;
    } }
    return "other";
  }
  function durOf(name, lvl) { return lvl === "associate" ? 2 : lvl === "bachelor" ? (PDUR[name] || 4) : 0; }
  function build() {
    cats();
    var map = {}, uById = {};
    U.forEach(function (u) { uById[u.id] = u; });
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
        add(get(ix, name), u, c & 1 ? "associate" : "bachelor", c & 2 ? "en" : "tr");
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
        var id = typeof x === "string" ? x : x && x.id, u = uById[id]; if (!u) return;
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
      p.ov = o; p.feat = FEAT[p.name] || null;
      p.cat = (o.cat && CBY[o.cat]) ? o.cat : (p.ix > -1 ? primaryCat(p.ix) : "other");
      p.durs = {}; for (var l in p.lv) { var d = durOf(p.name, l); if (d) p.durs[d] = 1; }
      if (Number(o.dur) > 0 && Number(o.dur) < 13) { p.durs = {}; p.durs[Number(o.dur)] = 1; }
      p.n = p.unis.length; p.ncity = Object.keys(p.cities).length;
      p.sch = o.schOk === true ? "yes" : o.schOk === false ? "unv" : (p.unis.some(function (e) { return (e.u.features || []).indexOf("scholarship") > -1; }) ? "yes" : "unv");
      p.featured = o.featured != null ? !!o.featured : !!p.feat;
      p.key = norm(p.name);
      P.push(p); BY[s] = p;
    });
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
  function descOf(p) { var o = p.ov || {}; return (o.short && pick(o.short)) || (p.feat && pick(p.feat.d)) || (catName(p.cat) + " · " + t("pp_in_unis", { n: p.n })); }
  function icon(p, big) {
    var c = CBY[p ? p.cat : "other"] || CBY.other, w = el("span", "pp-ic" + (big ? " big" : "")), img = p && safeUrl((p.ov || {}).img) || (c && c.img);
    if (img) { var im = el("img"); im.src = img; im.alt = ""; im.loading = "lazy"; im.decoding = "async"; im.width = 64; im.height = 64; w.appendChild(im); w.classList.add("ph"); return w; }
    w.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + (c ? c.i : "") + "</svg>";
    return w;
  }
  function catIcon(c) { var w = el("span", "pp-ic"); if (c.img) { var im = el("img"); im.src = c.img; im.alt = ""; im.loading = "lazy"; w.appendChild(im); w.classList.add("ph"); } else w.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + c.i + "</svg>"; return w; }
  function MY() { return window.BB_MY; }
  function isFav(s) { var m = MY(); return !!(m && m.has("pfav", s)); }
  function inCmp(s) { var m = MY(); return !!(m && m.has("pcmp", s)); }
  function toggleFav(s, btn) {
    var m = MY(); if (!m) return;
    function go() { m.toggle("pfav", s); paintFav(); }
    if (!isFav(s) && window.BB_gate) window.BB_gate("save", go); else go();
  }
  function toggleCmp(s) {
    var m = MY(); if (!m) return;
    if (!inCmp(s) && m.data().pcmp.length >= 3) { window.BB_toast && window.BB_toast(t("pp_cmp_max")); return; }
    m.toggle("pcmp", s); paintFav(); tray();
  }
  function paintFav() {
    document.querySelectorAll("[data-pfav]").forEach(function (b) { var on = isFav(b.getAttribute("data-pfav")); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", t(on ? "pp_fav_rm" : "pp_fav_add")); b.title = t(on ? "pp_fav_rm" : "pp_fav_add"); });
    document.querySelectorAll("[data-pcmp]").forEach(function (b) { var on = inCmp(b.getAttribute("data-pcmp")); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); var s = b.querySelector("span"); if (s) s.textContent = t(on ? "pp_cmp_on" : "pp_cmp_add"); });
    var n = $("#ppFavN"); if (n) { var k = MY() ? MY().data().pfav.filter(function (s) { return BY[s]; }).length : 0; n.textContent = k ? "(" + k + ")" : ""; }
  }
  function favBtn(s) {
    var b = el("button", "pp-fav"); b.type = "button"; b.setAttribute("data-pfav", s);
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2Z"/></svg>';
    b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); toggleFav(s, b); };
    return b;
  }
  function cmpBtn(s) {
    var b = el("button", "pp-cmpb"); b.type = "button"; b.setAttribute("data-pcmp", s);
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h11M4 7l3-3M4 7l3 3M20 17H9m11 0-3-3m3 3-3 3"/></svg>';
    b.appendChild(el("span", null, t("pp_cmp_add")));
    b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); toggleCmp(s); };
    return b;
  }
  function chip(txt, cls) { return el("span", "pp-chip" + (cls ? " " + cls : ""), txt); }

  // ---------------- liste: durum ↔ adres (#/programs?cat=it&lvl=bachelor …) ----------------
  var KEYS = ["q", "cat", "lvl", "lng", "type", "city", "dur", "sch", "sort", "fav", "uni", "career"];
  var st = {}, page = 1, PER = 24;
  function readHash() {
    var h = location.hash || "", i = h.indexOf("?"); st = { sort: "pop" };
    if (i > -1) { var q = new URLSearchParams(h.slice(i + 1)); KEYS.forEach(function (k) { var v = q.get(k); if (v) st[k] = v.slice(0, 80); }); }
  }
  function writeHash() {
    var q = new URLSearchParams(); KEYS.forEach(function (k) { if (st[k] && !(k === "sort" && st[k] === "pop")) q.set(k, st[k]); });
    var s = q.toString(), h = "#/programs" + (s ? "?" + s : "");
    if (location.hash !== h) history.replaceState(null, "", h);
  }
  function entryOk(e) {
    var u = e.u;
    if (st.type && u.type !== st.type) return false;
    if (st.city && u.city !== st.city) return false;
    if (st.uni && u.id !== st.uni) return false;
    if (st.lvl && !e.lv[st.lvl]) return false;
    if (st.lng && !e.lg[st.lng]) return false;
    return true;
  }
  var CIDX = null;
  function careerOf(k) { for (var i = 0; i < CAREERS.length; i++) if (CAREERS[i].k === k) return CAREERS[i]; return null; }
  function textMatch(p, q) {
    if (p.key.indexOf(q) > -1) return 3;
    var o = p.ov || {}, pr = (window.BB_PNAMES || {})[p.name], names = [o.names, p.feat && p.feat.n, pr && { tk: pr[0], en: pr[1], ru: pr[2], ar: pr[3] }];
    for (var i = 0; i < names.length; i++) if (names[i]) for (var l in names[i]) if (norm(names[i][l]).indexOf(q) > -1) return 3;
    var c = CBY[p.cat]; if (c) for (var l2 in c.n) if (norm(c.n[l2]).indexOf(q) > -1) return 2;
    for (var j = 0; j < CAREERS.length; j++) { var cr = CAREERS[j]; if (cr.p.indexOf(p.name) > -1) for (var l3 in cr.n) if (norm(cr.n[l3]).indexOf(q) > -1) return 2; }
    return 0;
  }
  function uniMatches(q) { if (q.length < 3) return []; return U.filter(function (u) { return norm(u.name).indexOf(q) > -1 || norm(un(u)).indexOf(q) > -1; }); }
  function cityMatch(q) { if (q.length < 3) return ""; for (var i = 0; i < CITIES.length; i++) if (norm(CITIES[i]) === q || (q.length >= 4 && norm(CITIES[i]).indexOf(q) === 0)) return CITIES[i]; return ""; }
  function filtered() {
    var q = norm(st.q || ""), favs = MY() ? MY().data().pfav : [], cr = st.career ? careerOf(st.career) : null;
    var um = {}, cm = q ? cityMatch(q) : ""; uniMatches(q).forEach(function (u) { um[u.id] = 1; });
    var out = [];
    P.forEach(function (p) {
      if (st.cat && p.cat !== st.cat) return;
      if (st.fav && favs.indexOf(p.slug) < 0) return;
      if (cr && cr.p.indexOf(p.name) < 0) return;
      if (st.dur) { if (st.dur === "other") { if (Object.keys(p.durs).some(function (d) { return [2, 4, 5, 6].indexOf(+d) > -1; }) || !Object.keys(p.durs).length) return; } else if (!p.durs[st.dur]) return; }
      if (st.sch && p.sch !== st.sch) return;
      if ((st.lvl === "master" || st.lvl === "phd") && !p.lv[st.lvl]) return;
      var es = p.unis.filter(entryOk);
      var uniLevel = st.type || st.city || st.uni || (st.lvl && st.lvl !== "master" && st.lvl !== "phd") || st.lng;
      if (uniLevel && !es.length && !(st.lng && !st.type && !st.city && !st.uni && !st.lvl && p.lg[st.lng] && !p.unis.length)) return;
      var score = 1;
      if (q) {
        score = textMatch(p, q);
        if (!score) { var hit = es.filter(function (e) { return um[e.u.id] || (cm && e.u.city === cm); }); if (hit.length) { es = hit; score = 1; } }
        if (!score) return;
      }
      out.push({ p: p, n: uniLevel || (q && score === 1) ? es.length : p.n, s: score });
    });
    out.sort(function (a, b) {
      if (st.sort === "az") return nameOf(a.p).localeCompare(nameOf(b.p), lang() === "tk" ? "tr" : lang());
      return (b.s - a.s) || (b.n - a.n) || a.p.name.localeCompare(b.p.name, "tr");
    });
    return out;
  }

  // ---------------- sayfa iskeleti ----------------
  var built = false;
  function shell() {
    var root = $("#ppRoot"); if (!root || built) return; built = true;
    root.innerHTML = "";
    // HERO
    var hero = el("section", "pp-hero");
    hero.innerHTML = '<div class="pp-hbg"><picture><source type="image/webp" srcset="assets/hero-640.webp?v=4 640w, assets/hero.webp?v=4 1220w" sizes="100vw"><img src="assets/hero.jpg?v=3" alt="" width="1220" height="956" decoding="async"></picture></div>';
    var hw = el("div", "wrap pp-hin");
    hw.appendChild(el("p", "pp-kick", "Study • Connect • Succeed"));
    hw.appendChild(el("h1", null, "")).setAttribute("data-t", "pp_h1");
    hw.appendChild(el("p", "pp-hsub")).setAttribute("data-t", "pp_sub");
    var f = el("form", "pp-search"); f.setAttribute("role", "search"); f.id = "ppSearch";
    f.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
    var qi = el("input"); qi.type = "search"; qi.id = "ppQ"; qi.autocomplete = "off"; qi.setAttribute("data-tp", "pp_ph"); qi.setAttribute("data-ta", "pp_ph");
    qi.setAttribute("role", "combobox"); qi.setAttribute("aria-autocomplete", "list"); qi.setAttribute("aria-controls", "ppSug"); qi.setAttribute("aria-expanded", "false");
    var sb = el("button", "btn btn-gold"); sb.type = "submit"; sb.appendChild(el("span")).setAttribute("data-t", "pp_go");
    f.appendChild(qi); f.appendChild(sb);
    var sug = el("ul", "pp-sug"); sug.id = "ppSug"; sug.setAttribute("role", "listbox"); sug.hidden = true; f.appendChild(sug);
    hw.appendChild(f);
    var stats = el("ul", "pp-stats"); stats.id = "ppStats"; hw.appendChild(stats);
    hero.appendChild(hw); root.appendChild(hero);

    // ALANLAR
    var cs = el("section", "pp-sec"); var cw = el("div", "wrap");
    cw.appendChild(el("h2", null)).setAttribute("data-t", "pp_cats");
    var cg = el("div", "pp-cats"); cg.id = "ppCats"; cg.setAttribute("role", "list"); cw.appendChild(cg);
    cs.appendChild(cw); root.appendChild(cs);

    // MESLEĞE GÖRE
    var ks = el("section", "pp-sec pp-alt"); var kw = el("div", "wrap");
    kw.appendChild(el("h2", null)).setAttribute("data-t", "pp_career_t");
    kw.appendChild(el("p", "pp-lead")).setAttribute("data-t", "pp_career_sub");
    var kc = el("div", "pp-careers"); kc.id = "ppCareers"; kw.appendChild(kc);
    var kp = el("div", "pp-cpanel"); kp.id = "ppCPanel"; kp.hidden = true; kp.setAttribute("aria-live", "polite"); kw.appendChild(kp);
    ks.appendChild(kw); root.appendChild(ks);

    // LİSTE + FİLTRE
    var ls = el("section", "pp-sec"); ls.id = "ppList"; var lw = el("div", "wrap pp-layout");
    var fb = el("aside", "pp-filters"); fb.id = "ppFilters"; fb.setAttribute("aria-labelledby", "ppFt");
    var fh = el("div", "pp-fhead"); var ft = el("h2", null); ft.id = "ppFt"; ft.setAttribute("data-t", "pp_filters"); fh.appendChild(ft);
    var fx = el("button", "pp-fx", "×"); fx.type = "button"; fx.setAttribute("data-ta", "px_close"); fx.onclick = function () { drawer(false); }; fh.appendChild(fx);
    fb.appendChild(fh);
    function sel(id, lab) { var l = el("label", "pp-f"); l.appendChild(el("span")).setAttribute("data-t", lab); var s = el("select"); s.id = id; l.appendChild(s); fb.appendChild(l); s.addEventListener("change", function () { read(); }); return s; }
    sel("ppfLvl", "pp_lvl"); sel("ppfLng", "pp_lng"); sel("ppfType", "pp_type"); sel("ppfCity", "pp_city"); sel("ppfDur", "pp_dur"); sel("ppfSch", "pp_sch"); sel("ppfSort", "pp_sort");
    var fv = el("label", "pp-chk"); var fvi = el("input"); fvi.type = "checkbox"; fvi.id = "ppfFav"; fvi.onchange = read; fv.appendChild(fvi); var fvs = el("span"); fvs.appendChild(el("span")).setAttribute("data-t", "pp_fav_only"); var fvn = el("b"); fvn.id = "ppFavN"; fvs.appendChild(document.createTextNode(" ")); fvs.appendChild(fvn); fv.appendChild(fvs); fb.appendChild(fv);
    var rb = el("button", "pp-reset"); rb.type = "button"; rb.setAttribute("data-t", "pp_reset"); rb.onclick = function () { st = { sort: "pop" }; page = 1; sync(); renderList(); }; fb.appendChild(rb);
    var fa = el("button", "btn pp-fapply"); fa.type = "button"; fa.id = "ppFApply"; fa.onclick = function () { drawer(false); var r = $("#ppRes"); if (r) window.scrollTo({ top: r.getBoundingClientRect().top + window.pageYOffset - 100, behavior: "smooth" }); }; fb.appendChild(fa);
    lw.appendChild(fb);
    var main = el("div", "pp-main");
    var bar = el("div", "pp-bar"); var rc = el("p", "pp-count"); rc.id = "ppRes"; rc.setAttribute("aria-live", "polite"); bar.appendChild(rc);
    var ftg = el("button", "pp-ftog"); ftg.type = "button"; ftg.id = "ppFTog"; ftg.setAttribute("aria-controls", "ppFilters"); ftg.setAttribute("aria-expanded", "false");
    ftg.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>'; ftg.appendChild(el("span")).setAttribute("data-t", "pp_filters"); ftg.onclick = function () { drawer(true); };
    bar.appendChild(ftg); main.appendChild(bar);
    var act = el("div", "pp-active"); act.id = "ppActive"; main.appendChild(act);
    var wn = el("div", "pp-wait"); wn.id = "ppWait"; wn.hidden = true; main.appendChild(wn);
    var grid = el("div", "pp-grid"); grid.id = "ppGrid"; main.appendChild(grid);
    var more = el("button", "btn pp-more"); more.type = "button"; more.id = "ppMore"; more.hidden = true; more.onclick = function () { page++; renderGrid(true); }; main.appendChild(more);
    lw.appendChild(main); ls.appendChild(lw); root.appendChild(ls);
    var back = el("div", "pp-fback"); back.id = "ppFBack"; back.onclick = function () { drawer(false); }; root.appendChild(back);

    // ULUSLARARASI ÖĞRENCİ
    var is = el("section", "pp-sec pp-alt"); var iw = el("div", "wrap");
    iw.appendChild(el("h2", null)).setAttribute("data-t", "pp_intl_t");
    var ig = el("div", "pp-intl");
    [["#/guide", "pp_intl_1", '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>'],
     ["#/programs?lng=en", "pp_intl_2", '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3Z"/>'],
     ["#/universities", "pp_intl_3", '<path d="m9 12 2 2 4-4"/><path d="M12 3 4 6v6c0 4.4 3.4 8.5 8 9 4.6-.5 8-4.6 8-9V6Z"/>'],
     ["#/support", "pp_intl_4", '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z"/>']].forEach(function (x) {
      var a = el("a", "pp-icard"); a.href = x[0]; var s = el("span", "pp-ic sm"); s.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + x[2] + "</svg>"; a.appendChild(s); a.appendChild(el("b")).setAttribute("data-t", x[1]); ig.appendChild(a);
    });
    iw.appendChild(ig); is.appendChild(iw); root.appendChild(is);

    qi.addEventListener("input", function () { suggest(qi.value); });
    qi.addEventListener("keydown", function (e) {
      var items = [].slice.call(sug.querySelectorAll("[role=option]")), i = items.indexOf(document.activeElement);
      if (e.key === "ArrowDown" && items.length) { e.preventDefault(); items[0].focus(); }
      if (e.key === "Escape") { sug.hidden = true; qi.setAttribute("aria-expanded", "false"); }
      void i;
    });
    sug.addEventListener("keydown", function (e) {
      var items = [].slice.call(sug.querySelectorAll("[role=option]")), i = items.indexOf(document.activeElement);
      if (e.key === "ArrowDown") { e.preventDefault(); (items[i + 1] || items[0]).focus(); }
      if (e.key === "ArrowUp") { e.preventDefault(); if (i <= 0) qi.focus(); else items[i - 1].focus(); }
      if (e.key === "Escape") { sug.hidden = true; qi.focus(); }
    });
    document.addEventListener("click", function (e) { if (!e.target.closest || !e.target.closest("#ppSearch")) { sug.hidden = true; qi.setAttribute("aria-expanded", "false"); } });
    applyT(root);
    f.addEventListener("submit", function (e) {
      e.preventDefault(); sug.hidden = true; st.q = qi.value.trim(); st.uni = ""; page = 1; writeHash(); renderList();
      var r = $("#ppList"); if (r) window.scrollTo({ top: r.getBoundingClientRect().top + window.pageYOffset - 90, behavior: "smooth" });
    });
  }
  function applyT(r) {
    r.querySelectorAll("[data-t]").forEach(function (x) { x.textContent = t(x.getAttribute("data-t")); });
    r.querySelectorAll("[data-tp]").forEach(function (x) { x.placeholder = t(x.getAttribute("data-tp")); });
    r.querySelectorAll("[data-ta]").forEach(function (x) { x.setAttribute("aria-label", t(x.getAttribute("data-ta"))); });
  }
  function drawer(open) {
    var fb = $("#ppFilters"); if (!fb) return;
    fb.classList.toggle("open", open); document.body.classList.toggle("pp-fopen", open);
    var tg = $("#ppFTog"); if (tg) tg.setAttribute("aria-expanded", open);
    if (open) { var s = fb.querySelector("select"); if (s) s.focus(); }
  }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && document.body.classList.contains("pp-fopen")) drawer(false); });

  function fillSelects() {
    function fill(id, list, cur) { var s = $(id); if (!s) return; s.innerHTML = ""; list.forEach(function (x) { s.appendChild(opt(x[0], x[1])); }); s.value = cur || ""; }
    fill("#ppfLvl", [["", t("pp_any")]].concat(LVS.map(function (l) { return [l, t(LV[l]) + ((l === "master" || l === "phd") && !P.some(function (p) { return p.lv[l]; }) ? " — " + t("pp_wait") : "")]; })), st.lvl);
    fill("#ppfLng", [["", t("pp_any")], ["tr", t("pp_lng_tr")], ["en", t("pp_lng_en")], ["other", t("pp_lng_other") + (P.some(function (p) { return p.lg.other; }) ? "" : " — " + t("pp_wait"))]], st.lng);
    fill("#ppfType", [["", t("pp_any")], ["devlet", t("pp_devlet")], ["vakif", t("pp_vakif")]], st.type);
    fill("#ppfCity", [["", t("pp_all_cities")]].concat(CITIES.map(function (c) { return [c, c]; })), st.city);
    fill("#ppfDur", [["", t("pp_any")], ["2", t("pp_dur_n", { n: 2 })], ["4", t("pp_dur_n", { n: 4 })], ["5", t("pp_dur_n", { n: 5 })], ["6", t("pp_dur_n", { n: 6 })], ["other", t("pp_dur_other")]], st.dur);
    fill("#ppfSch", [["", t("pp_any")], ["yes", t("pp_sch_yes")], ["unv", t("pp_sch_unv")]], st.sch);
    fill("#ppfSort", [["pop", t("pp_sort_pop")], ["az", t("pp_sort_az")]], st.sort || "pop");
  }
  function sync() {
    fillSelects();
    var qi = $("#ppQ"); if (qi && document.activeElement !== qi) qi.value = st.q || "";
    var fv = $("#ppfFav"); if (fv) fv.checked = !!st.fav;
    writeHash();
  }
  function read() {
    var g = function (id) { var s = $(id); return s ? s.value : ""; };
    st.lvl = g("#ppfLvl"); st.lng = g("#ppfLng"); st.type = g("#ppfType"); st.city = g("#ppfCity"); st.dur = g("#ppfDur"); st.sch = g("#ppfSch"); st.sort = g("#ppfSort") || "pop";
    st.fav = $("#ppfFav") && $("#ppfFav").checked ? "1" : "";
    page = 1; writeHash(); renderList(true);
  }

  // ---------------- hero arama önerileri ----------------
  function suggest(v) {
    var sug = $("#ppSug"), qi = $("#ppQ"); if (!sug) return;
    var q = norm(v); sug.innerHTML = "";
    if (q.length < 2) { sug.hidden = true; qi.setAttribute("aria-expanded", "false"); return; }
    var rows = P.map(function (p) { return { p: p, s: textMatch(p, q) }; }).filter(function (x) { return x.s; })
      .sort(function (a, b) { return (b.s - a.s) || (b.p.n - a.p.n); }).slice(0, 7);
    function row(main, sub, fn, ic) {
      var li = el("li"); var b = el("button", "pp-sg"); b.type = "button"; b.setAttribute("role", "option");
      if (ic) b.appendChild(ic);
      var tx = el("span", "pp-sgt"); tx.appendChild(el("b", null, main)); tx.appendChild(el("small", null, sub)); b.appendChild(tx);
      b.onclick = fn; li.appendChild(b); sug.appendChild(li);
    }
    rows.forEach(function (x) {
      var p = x.p;
      row(nameOf(p), catName(p.cat) + " · " + t("pp_unis_n", { n: p.n }) + " · " + durText(p), function () { location.hash = "#/program/" + p.slug; }, icon(p));
    });
    uniMatches(q).slice(0, 3).forEach(function (u) {
      row(t("pp_by_uni", { u: un(u) }), u.city, function () { st = { sort: "pop", uni: u.id }; page = 1; sync(); renderList(); scrollList(); });
    });
    var cm = cityMatch(q); if (cm) row(t("pp_by_city", { c: cm }), t("pp_city"), function () { st = { sort: "pop", city: cm }; page = 1; sync(); renderList(); scrollList(); });
    sug.hidden = !sug.children.length; qi.setAttribute("aria-expanded", String(!sug.hidden));
  }
  function scrollList() { var sug = $("#ppSug"); if (sug) sug.hidden = true; var r = $("#ppList"); if (r) window.scrollTo({ top: r.getBoundingClientRect().top + window.pageYOffset - 90, behavior: "smooth" }); }

  // ---------------- liste çizimi ----------------
  function renderStats() {
    var s = $("#ppStats"); if (!s) return; s.innerHTML = "";
    [[P.length, "pp_stat_p"], [U.length, "pp_stat_u"], [CITIES.length, "pp_stat_c"]].forEach(function (x) { var li = el("li"); li.appendChild(el("b", null, String(x[0]))); li.appendChild(el("span", null, t(x[1]))); s.appendChild(li); });
    var li2 = el("li", "src"); li2.appendChild(el("span", null, t("pp_src_line"))); s.appendChild(li2);
  }
  function renderCats() {
    var g = $("#ppCats"); if (!g) return; g.innerHTML = "";
    var cnt = {}; P.forEach(function (p) { cnt[p.cat] = (cnt[p.cat] || 0) + 1; });
    function card(k, c, label, n, desc) {
      var b = el("button", "pp-cat" + ((st.cat || "") === k ? " on" : "")); b.type = "button"; b.setAttribute("role", "listitem"); b.setAttribute("aria-pressed", (st.cat || "") === k);
      b.appendChild(c ? catIcon(c) : (function () { var w = el("span", "pp-ic"); w.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h18M12 3v18"/><circle class="a" cx="12" cy="12" r="8"/></svg>'; return w; })());
      var tx = el("span", "pp-ctx"); tx.appendChild(el("b", null, label)); if (desc) tx.appendChild(el("small", "pp-cdesc", desc)); tx.appendChild(el("small", "pp-cn", t("pp_cat_n", { n: n }))); b.appendChild(tx);
      b.onclick = function () { st.cat = (st.cat === k || !k) ? "" : k; page = 1; writeHash(); renderList(); scrollList(); };
      g.appendChild(b);
    }
    card("", null, t("pp_all"), P.length, "");
    CATS.forEach(function (c) { if (cnt[c.k]) card(c.k, c, pick(c.n), cnt[c.k], pick(c.d)); });
  }
  function renderCareers() {
    var g = $("#ppCareers"); if (!g) return; g.innerHTML = "";
    CAREERS.forEach(function (c) {
      var ps = c.p.filter(function (n) { return BY[slug(n)]; }); if (!ps.length) return;
      var b = el("button", "pp-career" + (st.career === c.k ? " on" : "")); b.type = "button"; b.setAttribute("aria-pressed", st.career === c.k);
      b.appendChild(catIcon(CBY[c.ic] || CBY.other)); b.appendChild(el("span", null, pick(c.n)));
      b.onclick = function () { st.career = st.career === c.k ? "" : c.k; writeHash(); renderCareers(); renderCareerPanel(); };
      g.appendChild(b);
    });
    renderCareerPanel();
  }
  function renderCareerPanel() {
    var box = $("#ppCPanel"); if (!box) return; box.innerHTML = "";
    var c = st.career && careerOf(st.career); box.hidden = !c; if (!c) return;
    var ps = c.p.map(function (n) { return BY[slug(n)]; }).filter(Boolean);
    box.appendChild(el("h3", null, pick(c.n)));
    var main = ps[0], f = c.note && FEAT[c.note];
    if (f && f.l) { var n = el("div", "pp-note"); n.appendChild(el("b", null, "⚠ " + t("pp_imp") + ": ")); n.appendChild(document.createTextNode(pick(f.l))); box.appendChild(n); }
    box.appendChild(el("h4", null, t(c.note ? "pp_cr_main" : "pp_cr_rel")));
    var g = el("div", "pp-grid sm"); (c.note ? [main] : ps).forEach(function (p) { g.appendChild(card(p, p.n)); }); box.appendChild(g);
    if (c.note && ps.length > 1) { box.appendChild(el("h4", null, t("pp_cr_rel"))); var g2 = el("div", "pp-grid sm"); ps.slice(1).forEach(function (p) { g2.appendChild(card(p, p.n)); }); box.appendChild(g2); }
    if (c.note && main) {
      box.appendChild(el("h4", null, t("pp_unis_t") + " — " + nameOf(main)));
      var ul = el("ul", "pp-mini");
      sortUnis(main.unis).slice(0, 8).forEach(function (e) { var li = el("li"); var a = el("a", null, un(e.u)); a.href = "#/uni/" + e.u.id; li.appendChild(a); li.appendChild(el("small", null, " — " + e.u.city + (e.u.tmRecognized ? " · ✓ " + t("pp_tm_rec") : ""))); ul.appendChild(li); });
      box.appendChild(ul);
      var all = el("a", "pp-link", t("pp_show_all", { n: main.n }) + " →"); all.href = "#/program/" + main.slug + "/unis"; box.appendChild(all);
    }
  }
  function card(p, n) {
    var a = el("article", "pp-card"); a.setAttribute("data-slug", p.slug);
    var top = el("div", "pp-ctop"); top.appendChild(icon(p)); top.appendChild(favBtn(p.slug)); a.appendChild(top);
    var h = el("h3"); var lk = el("a", null, nameOf(p)); lk.href = "#/program/" + p.slug; h.appendChild(lk); a.appendChild(h);
    if (nameOf(p) !== p.name) a.appendChild(el("p", "pp-tr", p.name));
    a.appendChild(el("p", "pp-desc", descOf(p)));
    var m = el("ul", "pp-meta");
    [["⏱", durText(p)], ["🗣", lgText(p.lg)], ["🎓", lvText(p)], ["🏛", t("pp_unis_n", { n: n != null ? n : p.n })]].forEach(function (x) { var li = el("li"); li.appendChild(el("span", "pp-mi", x[0])).setAttribute("aria-hidden", "true"); li.appendChild(el("span", null, x[1])); m.appendChild(li); });
    a.appendChild(m);
    var ac = el("div", "pp-cact");
    var d = el("a", "btn pp-b1", t("pp_details")); d.href = "#/program/" + p.slug; ac.appendChild(d);
    var u = el("a", "btn pp-b2", t("pp_see_unis")); u.href = "#/program/" + p.slug + "/unis"; ac.appendChild(u);
    a.appendChild(ac);
    a.appendChild(cmpBtn(p.slug));
    return a;
  }
  function renderActive() {
    var box = $("#ppActive"); if (!box) return; box.innerHTML = "";
    function tag(txt, k) { var b = el("button", "pp-tag"); b.type = "button"; b.appendChild(el("span", null, txt)); b.appendChild(el("i", null, "×")).setAttribute("aria-hidden", "true"); b.setAttribute("aria-label", txt + " ×"); b.onclick = function () { st[k] = ""; page = 1; sync(); renderList(); }; box.appendChild(b); }
    if (st.q) tag("“" + st.q + "”", "q");
    if (st.cat) tag(catName(st.cat), "cat");
    if (st.uni) { var u = U.filter(function (x) { return x.id === st.uni; })[0]; if (u) tag(un(u), "uni"); }
    if (st.career) { var c = careerOf(st.career); if (c) tag(pick(c.n), "career"); }
  }
  var LAST = [];
  function renderList(keepCats) {
    if (!$("#ppGrid")) return;
    if (!keepCats) { renderCats(); }
    renderActive();
    LAST = filtered();
    $("#ppRes").textContent = t("pp_found", { n: LAST.length });
    var fa = $("#ppFApply"); if (fa) fa.textContent = t("pp_found", { n: LAST.length });
    var w = $("#ppWait");
    var gradAsked = st.lvl === "master" || st.lvl === "phd";
    w.hidden = !(gradAsked && !LAST.length);
    if (!w.hidden) { w.innerHTML = ""; w.appendChild(el("b", null, "⏳ " + t("pp_wait"))); w.appendChild(el("p", null, t("pp_wait_note"))); var pb = el("button", "btn btn-gold", t("pp_price_btn")); pb.type = "button"; pb.onclick = function () { priceFor(null, st.lvl); }; w.appendChild(pb); }
    renderGrid(false);
    paintFav(); tray();
  }
  function renderGrid(append) {
    var g = $("#ppGrid"); if (!append) g.innerHTML = "";
    var from = append ? (page - 1) * PER : 0, to = page * PER;
    if (!LAST.length && !append) {
      var gradAsked = st.lvl === "master" || st.lvl === "phd";
      if (!gradAsked) g.appendChild(el("p", "pp-empty", st.fav ? t("pp_fav_none") : t("pp_none")));
    }
    LAST.slice(from, to).forEach(function (x) { g.appendChild(card(x.p, x.n)); });
    var m = $("#ppMore"); m.hidden = LAST.length <= to; m.textContent = t("pp_more") + " (" + (LAST.length - Math.min(to, LAST.length)) + ")";
    paintFav();
  }

  // ---------------- karşılaştırma tepsisi ----------------
  function tray() {
    var tr = $("#ppTray"); if (!tr) { tr = el("div", "pp-tray"); tr.id = "ppTray"; tr.setAttribute("role", "region"); document.body.appendChild(tr); }
    var pg = document.body.getAttribute("data-route"), list = MY() ? MY().data().pcmp.filter(function (s) { return BY[s]; }) : [];
    tr.hidden = !(list.length && (pg === "programs" || pg === "program")); document.body.classList.toggle("pp-tray-on", !tr.hidden); if (tr.hidden) return;
    tr.innerHTML = "";
    var names = el("div", "pp-tnames"); list.forEach(function (s) { var b = el("button", "pp-tn"); b.type = "button"; b.appendChild(el("span", null, nameOf(BY[s]))); b.appendChild(el("i", null, "×")); b.setAttribute("aria-label", nameOf(BY[s]) + " ×"); b.onclick = function () { toggleCmp(s); }; names.appendChild(b); });
    tr.appendChild(names);
    var go = el("a", "btn btn-gold", t("pp_cmp_go") + " (" + list.length + ")"); go.href = "#/pcompare";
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
    var o = p.ov || {}, f = p.feat || {}, nm = nameOf(p);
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
    hw.appendChild(acts); hw.appendChild(el("p", "pp-free", "✓ " + t("pp_free")));
    hd.appendChild(hw); root.appendChild(hd);

    var nav = el("nav", "pp-dnav"); nav.setAttribute("aria-label", nm); var nw = el("div", "wrap");
    [["ppAbout", "pp_about"], ["ppAdm", "pp_adm_gen"], ["ppUnis", "pp_unis_t"], ["ppSch", "pp_sch_t"], ["ppCar", "pp_careers"]].forEach(function (x) {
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
    b1.appendChild(el("h3", null, t("pp_courses")));
    var courses = lines(o.courses); if (!courses.length && f.c) courses = pick(f.c) || [];
    if (courses.length) { b1.appendChild(listBox(courses)); b1.appendChild(el("p", "pp-small", t("pp_courses_note"))); } else b1.appendChild(verifying());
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
    if (car.length) b5.appendChild(listBox(car)); else b5.appendChild(verifying());
    var lic = pick(o.licence) || pick(f.l);
    if (lic) { var n = el("div", "pp-note"); n.appendChild(el("b", null, "⚠ " + t("pp_imp") + ": ")); n.appendChild(document.createTextNode(lic)); b5.appendChild(n); }
    body.appendChild(b5);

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
    if (list.length < 2) { w.appendChild(el("p", "pp-empty", list.length ? t("pp_cmp_need") : t("pp_cmp_empty"))); var b = el("a", "btn", t("pp_back")); b.href = "#/programs"; w.appendChild(b); root.appendChild(w); return; }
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
    rowOf("pp_cat", function (p) { return catName(p.cat); });
    rowOf("pp_duration", durText); rowOf("pp_level", lvText); rowOf("pp_language", function (p) { return lgText(p.lg); });
    rowOf("pp_courses", function (p) { var c = lines((p.ov || {}).courses); if (!c.length && p.feat) c = pick(p.feat.c) || []; return ulOr(c.slice(0, 8)); });
    rowOf("pp_unis_t", function (p) {
      var d = el("div"); d.appendChild(el("b", null, t("pp_unis_n", { n: p.n }) + " · " + p.ncity + " " + t("pp_stat_c")));
      var top = {}; p.unis.forEach(function (e) { top[e.u.city] = (top[e.u.city] || 0) + 1; });
      d.appendChild(el("p", "pp-small", Object.keys(top).sort(function (a, b) { return top[b] - top[a]; }).slice(0, 4).map(function (c) { return c + " (" + top[c] + ")"; }).join(", ")));
      var a = el("a", null, t("pp_see_unis") + " →"); a.href = "#/program/" + p.slug + "/unis"; d.appendChild(a); return d;
    });
    rowOf("pp_adm_gen", function (p) { var d = el("div"); var x = lines((p.ov || {}).admission); d.appendChild(el("p", "pp-small", t("pp_adm_gen_note"))); if (x.length) d.appendChild(listBox(x)); return d; });
    rowOf("pp_careers", function (p) { var c = lines((p.ov || {}).careers); if (!c.length && p.feat) c = pick(p.feat.k) || []; return ulOr(c); });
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
    if (pg === "programs") { shell(); readHash(); sync(); renderStats(); renderCareers(); renderList(); }
    else if (pg === "program") { var x = parts(); renderDetail(decodeURIComponent(x[1] || ""), x[2]); }
    else if (pg === "pcompare") renderCompare();
    tray();
  }
  var lastSlug = "", TITLE0 = document.title, DESC0 = (document.querySelector('meta[name="description"]') || {}).content || "";
  document.addEventListener("bb:route", function (e) {
    var pg = e.detail.page;
    if (pg !== "program" && pg !== "pcompare" && document.title !== TITLE0) { document.title = TITLE0; var md0 = document.querySelector('meta[name="description"]'); if (md0) md0.setAttribute("content", DESC0); }
    if (pg === "programs") { shell(); readHash(); page = 1; sync(); renderStats(); renderCareers(); renderList(); }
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
