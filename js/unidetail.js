// Üniversite detay sayfası (#/uni/okan) + haberler
(function () {
  "use strict";
  var U = window.BB_UNIVERSITIES, NEWS = window.BB_NEWS || [];
  var t = function (k, v) { return window.BB_t(k, v); };
  var lang = function () { return document.documentElement.lang || "tk"; };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function pick(o) { return window.BB_pick(o, lang()); }
  function safeUrl(u) { return /^https?:\/\//.test(u || "") ? u : null; }
  function fmtDate(d) {
    if (!d) return "";
    if (/^\d{4}$/.test(d)) return d;
    try { return new Date(d + "T00:00:00").toLocaleDateString(lang() === "tk" ? "tr" : lang(), { day: "numeric", month: "long", year: "numeric" }); }
    catch (e) { return d; }
  }
  function sortedNews(filterUni) {
    return NEWS.filter(function (n) { return filterUni === undefined || n.uni === filterUni; })
      .slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
  }
  function uniName(id) { var u = U.filter(function (x) { return x.id === id; })[0]; return u ? (window.BB_uname ? window.BB_uname(u) : u.name) : ""; }

  function newsCard(n, showUni) {
    var a = el("a", "news-card"); var href = safeUrl(n.url);
    if (href) { a.href = href; a.target = "_blank"; a.rel = "noopener"; }
    var meta = el("div", "n-meta");
    meta.appendChild(el("span", "n-date", fmtDate(n.date)));
    if (showUni && n.uni) {
      var u = el("span", "n-uni", uniName(n.uni)); meta.appendChild(u);
    }
    a.appendChild(meta);
    a.appendChild(el("h3", null, pick(n.title)));
    if (n.summary) a.appendChild(el("p", "n-sum", pick(n.summary)));
    var f = el("div", "n-foot");
    f.appendChild(el("span", "n-src", t("news_src") + ": " + (n.source || "")));
    f.appendChild(el("span", "n-read", t("news_read") + " ↗"));
    a.appendChild(f);
    return a;
  }

  function renderNewsList(page) {
    var box = document.getElementById("newsList"); if (!box) return;
    box.innerHTML = "";
    var list = sortedNews();
    if (page !== "news") list = list.slice(0, 3);
    list.forEach(function (n) { box.appendChild(newsCard(n, true)); });
    var more = document.querySelector("#news .more-link"); if (more) more.hidden = page === "news";
  }

  var FACT_LABELS = { founded: "u_founded", students: "u_students", intl: "u_intl", faculties: "u_faculties",
    programsCount: "u_programs", englishPrograms: "u_engprog", partners: "u_partners", dormCap: "u_dormcap",
    labs: "u_labs", hospitals: "u_hospitals", hospitalBeds: "u_beds" };
  var FEAT_ICON = { hospital: "🏥", dorm: "🏠", dormPartner: "🛏️", english: "🇬🇧", erasmus: "🇪🇺", scholarship: "🎓",
    prep: "📘", residence: "🛂", health: "🩺", labs: "🔬", lowFee: "💸" };

  var S = window.BB_SOURCES || {};
  function fmtD(d) { return window.BB_fmtDate ? window.BB_fmtDate(d) : d; }
  function srcNote(list) {
    var p = el("p", "hint ud-src");
    list.filter(Boolean).forEach(function (x, i) {
      if (i) p.appendChild(document.createTextNode(" · "));
      p.appendChild(document.createTextNode(t("ux_src") + ": "));
      var a = el("a", null, x.name); if (safeUrl(x.url)) { a.href = x.url; a.target = "_blank"; a.rel = "noopener"; } p.appendChild(a);
      if (x.checked) p.appendChild(document.createTextNode(" — " + t("ux_checked", { d: fmtD(x.checked) })));
    });
    return p;
  }
  function textOf(d, box) { var tx = window.BB_pick ? window.BB_pick(d.text) : ""; if (tx) tx.split(/\n+/).forEach(function (line) { box.appendChild(el("p", null, line)); }); }
  function listOf(items, box) {
    if (!items || !items.length) return;
    var ul = el("ul", "ud-list"); items.forEach(function (x) { ul.appendChild(el("li", null, window.BB_pick(x))); }); box.appendChild(ul);
  }
  function feeTable(d, box) {
    var items = (d.items || []).slice().sort(function (a, b) { return String(b.year).localeCompare(String(a.year)); });
    var years = items.map(function (x) { return x.year; }).filter(function (y, i, a) { return a.indexOf(y) === i; });
    years.forEach(function (y) {
      box.appendChild(el("h4", "ud-yr", t("ux_year") + " " + y));
      var sc = el("div", "cmp-scroll"); var tb = el("table", "fee-table");
      var hr = el("tr"); ["srch_level", "fl_prog", "ux_amount", "ux_note"].forEach(function (k) { hr.appendChild(el("th", null, t(k))); }); tb.appendChild(hr);
      items.filter(function (x) { return x.year === y; }).forEach(function (x) {
        var tr = el("tr");
        tr.appendChild(el("td", null, x.level ? t({ associate: "lv_assoc", bachelor: "lv_bach", master: "lv_master", phd: "lv_phd", prep: "ux_prep" }[x.level] || x.level) : "—"));
        tr.appendChild(el("td", null, x.program || "—"));
        tr.appendChild(el("td", "amt", x.amount ? Number(x.amount).toLocaleString("tr") + " " + (x.currency || "USD") + (x.period === "semester" ? " / " + t("ux_semester") : " / " + t("ux_yearly")) : "—"));
        tr.appendChild(el("td", null, window.BB_pick(x.note) || ""));
        tb.appendChild(tr);
      });
      sc.appendChild(tb); box.appendChild(sc);
    });
  }
  function infoBlock(u, id, titleKey, data, fill) {
    var sec = el("section", "ud-info"); sec.id = id;
    sec.appendChild(el("h2", "ud-h", t(titleKey)));
    var box = el("div", "ud-ibox");
    if (data && (data.text || (data.items && data.items.length) || data.deadline || data.url)) {
      fill(data, box);
      box.appendChild(srcNote([{ name: data.sourceName || data.source || "—", url: data.source, checked: data.checked }]));
    } else {
      box.classList.add("nv");
      box.appendChild(el("p", "nv-t", "ⓘ " + t("ux_nv_title")));
      box.appendChild(el("p", "nv-d", t("ux_nv_text")));
      var act = el("div", "nv-act");
      var ws = safeUrl(u.intlSite) || safeUrl(u.website);
      if (ws) { var a = el("a", "btn btn-sm btn-ghost-d", t("u_site") + " ↗"); a.href = ws; a.target = "_blank"; a.rel = "noopener"; act.appendChild(a); }
      var im = el("button", "btn btn-sm btn-gold", t("px_btn")); im.type = "button";
      im.onclick = function () { if (window.BB_openPrice) window.BB_openPrice(u); }; act.appendChild(im);
      box.appendChild(act);
    }
    sec.appendChild(box);
    return sec;
  }
  function gallery(u) {
    var g = el("div", "ud-gal");
    var ph = u.photos || [];
    if (!ph.length) { g.appendChild(window.BB_uniMedia(u, true)); g.appendChild(el("p", "hint", t("ux_no_photo"))); return g; }
    var fig = el("figure", "ud-photo"); var im = el("img"); im.alt = u.name; im.decoding = "async"; fig.appendChild(im);
    var cap = el("figcaption"); fig.appendChild(cap); g.appendChild(fig);
    function show(i) {
      var p = ph[i]; im.src = p.src; cap.innerHTML = "";
      var txt = "© " + (p.author || "?") + (p.license ? " · " + p.license : "") + " · Wikimedia Commons";
      var a = el("a", null, txt); if (safeUrl(p.url)) { a.href = p.url; a.target = "_blank"; a.rel = "noopener"; } cap.appendChild(a);
      Array.prototype.forEach.call(g.querySelectorAll(".ud-thumbs button"), function (b, j) { b.classList.toggle("on", j === i); });
    }
    if (ph.length > 1) {
      var th = el("div", "ud-thumbs");
      ph.forEach(function (p, i) { var b = el("button"); b.type = "button"; var ti = el("img"); ti.src = p.src; ti.alt = ""; ti.loading = "lazy"; b.appendChild(ti); b.onclick = function () { show(i); }; th.appendChild(b); });
      g.appendChild(th);
    }
    show(0);
    return g;
  }

  function renderDetail(id) {
    var box = document.getElementById("uniDetail"); box.innerHTML = "";
    var u = U.filter(function (x) { return x.id === id; })[0];
    var wrap = el("div", "wrap"); box.appendChild(wrap);
    if (!u) { wrap.appendChild(el("p", "empty", t("no_unis"))); return; }
    var YK = { name: u.src === "admin" ? "Bilim Bridge" : "YÖK Atlas", url: u.srcUrl || (S.yok && S.yok.url), checked: u.checked || (S.yok && S.yok.checked) };

    // header
    var head = el("div", "ud-head");
    var left = el("div");
    var back = el("a", "ud-back", (document.documentElement.dir === "rtl" ? "→ " : "← ") + t("nav_unis")); back.href = "#/universities"; left.appendChild(back);
    var h1 = el("h1", "ud-title");
    if (u.logo) { var lgi = el("img", "ud-logo"); lgi.src = u.logo; lgi.alt = ""; h1.appendChild(lgi); }
    h1.appendChild(document.createTextNode((window.BB_uname ? window.BB_uname(u) : u.name))); if ((window.BB_uname ? window.BB_uname(u) : u.name) !== u.name) h1.title = u.name; left.appendChild(h1);
    left.appendChild(el("p", "meta", "📍 " + u.city + (u.campus ? " · " + u.campus : "") + " · " + t(u.type === "devlet" ? "type_devlet" : "type_vakif")));
    var tags = el("div", "tags");
    if (window.BB_isMyo && window.BB_isMyo(u)) tags.appendChild(el("span", "tag myo", "🎓 " + t("ux_myo")));
    if (u.tmRecognized === true) tags.appendChild(el("span", "tag", t("badge_rec")));
    else tags.appendChild(el("span", "tag warn", "⚠ " + t("u_tm_no")));
    if (u.tmPayment) tags.appendChild(el("span", "tag pay", t("badge_pay")));
    if (u.agreement) tags.appendChild(el("span", "tag gold", t("badge_agr")));
    left.appendChild(tags);
    head.appendChild(left);
    var cta = el("div", "ud-cta");
    var pxb = el("button", "btn btn-gold px-btn", t("px_btn")); pxb.type = "button";
    pxb.onclick = function () { if (window.BB_openPrice) window.BB_openPrice(u); };
    cta.appendChild(pxb);
    var ap = el("a", "btn", t("u_apply")); ap.href = "#/apply";
    ap.onclick = function () { var s = document.getElementById("uni1"); s.value = u.id; s.dispatchEvent(new Event("change")); };
    var calc = el("a", "btn btn-ghost-d", t("u_calc")); calc.href = "#/cost";
    calc.onclick = function () { var s = document.getElementById("cUni"); s.value = u.id; s.dispatchEvent(new Event("change")); };
    cta.appendChild(ap); cta.appendChild(calc);
    if (window.BB_cmpToggle) cta.appendChild(window.BB_cmpToggle(u));
    head.appendChild(cta);
    wrap.appendChild(head);

    // gallery
    wrap.appendChild(gallery(u));

    // section nav
    var sn = el("div", "ud-nav");
    [["ud-facs", "ux_s_facs"], ["ud-adm", "ux_adm"], ["ud-docs", "ux_docs"], ["ud-fees", "ux_fees"], ["ud-sch", "ux_sch"], ["ud-app", "ux_app"], ["ud-contact", "ux_contact"]].forEach(function (x) {
      var b = el("button", null, t(x[1])); b.type = "button";
      b.onclick = function () { var tg = document.getElementById(x[0]); if (tg) window.scrollTo({ top: tg.getBoundingClientRect().top + window.pageYOffset - 90, behavior: "smooth" }); };
      sn.appendChild(b);
    });
    wrap.appendChild(sn);

    // about
    if (u.about) wrap.appendChild(el("p", "ud-about", pick(u.about)));

    // facts
    var facts = {}; var uf = u.facts || {};
    for (var fk0 in uf) facts[fk0] = uf[fk0];
    if (facts.founded == null && u.founded) facts.founded = u.founded;
    if (facts.students == null && u.students) facts.students = u.students;
    if (facts.programsCount == null && u.progCount) facts.programsCount = u.progCount;
    if (facts.faculties == null && u.faculties && u.faculties.length) facts.faculties = u.faculties.length;
    var fk = Object.keys(facts).filter(function (k) { return FACT_LABELS[k] && facts[k] != null; });
    if (fk.length) {
      wrap.appendChild(el("h2", "ud-h", t("u_facts")));
      var g = el("div", "ud-facts");
      fk.forEach(function (k) {
        var c = el("div", "fact"); c.appendChild(el("b", null, String(facts[k]))); c.appendChild(el("span", null, t(FACT_LABELS[k]))); g.appendChild(c);
      });
      wrap.appendChild(g);
    }

    // levels + languages
    var ll = el("div", "ud-ll");
    var lv = el("div"); lv.appendChild(el("span", "ux-lbl", t("srch_level") + ": "));
    lv.appendChild(document.createTextNode((u.levels || []).map(function (l) { return t({ associate: "lv_assoc", bachelor: "lv_bach", master: "lv_master", phd: "lv_phd" }[l]); }).join(" · ") || "—"));
    ll.appendChild(lv);
    var lg = el("div", "ux-langs"); lg.appendChild(el("span", "ux-lbl", t("ux_langs") + ":")); if (window.BB_langChips) window.BB_langChips(u, lg); ll.appendChild(lg);
    wrap.appendChild(ll);

    // features
    if (u.features && u.features.length) {
      wrap.appendChild(el("h2", "ud-h", t("u_features")));
      var fg = el("div", "ud-feats");
      u.features.forEach(function (f) {
        var c = el("div", "feat"); c.appendChild(el("span", "fi", FEAT_ICON[f] || "✓")); c.appendChild(el("span", null, t("ft_" + f))); fg.appendChild(c);
      });
      wrap.appendChild(fg);
    }

    // campuses & faculties
    if (u.campuses && u.campuses.length) {
      wrap.appendChild(el("h2", "ud-h", t("u_campuses")));
      var cg = el("div", "ud-campuses");
      u.campuses.forEach(function (c) {
        var card = el("div", "campus");
        card.appendChild(el("h3", null, "📍 " + c.name));
        if (c.note) card.appendChild(el("p", "c-note", pick(c.note)));
        if (c.faculties && c.faculties.length) {
          card.appendChild(el("div", "c-lbl", t("u_here") + ":"));
          var ul = el("ul", "c-facs");
          c.faculties.forEach(function (f) { ul.appendChild(el("li", null, t(f))); });
          card.appendChild(ul);
        }
        if (c.address) {
          var ad = el("div", "c-addr");
          ad.appendChild(el("span", "c-lbl", t("u_address") + ": "));
          ad.appendChild(el("span", null, c.address));
          card.appendChild(ad);
          var act = el("div", "c-act");
          var mp = el("a", "btn btn-sm btn-ghost-d", "🗺️ " + t("u_map"));
          mp.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(c.address);
          mp.target = "_blank"; mp.rel = "noopener";
          var cp = el("button", "btn btn-sm btn-ghost-d", "📋 " + t("u_copy_addr")); cp.type = "button";
          cp.onclick = function () {
            var done = function () { cp.textContent = "✓ " + t("copied"); };
            if (navigator.clipboard) navigator.clipboard.writeText(c.address).then(done, done); else done();
          };
          act.appendChild(mp); act.appendChild(cp); card.appendChild(act);
        }
        cg.appendChild(card);
      });
      wrap.appendChild(cg);
    }

    // faculties (YÖK)
    var fh = el("h2", "ud-h", t("ux_s_facs")); fh.id = "ud-facs"; wrap.appendChild(fh);
    if (u.faculties && u.faculties.length && !(u.campuses && u.campuses.length)) {
      wrap.appendChild(el("h3", "ud-h3", t("u_facs")));
      var fl = el("ul", "fac-list");
      u.faculties.forEach(function (f) { fl.appendChild(el("li", null, f)); });
      wrap.appendChild(fl);
    }

    // programs
    wrap.appendChild(el("h3", "ud-h3", t("u_programs_list")));
    var pg = el("div", "tags big");
    u.programs.forEach(function (p) { pg.appendChild(el("span", "tag", t("p_" + p))); });
    wrap.appendChild(pg);
    // tüm bölümler (YÖK)
    var PN = window.BB_PROG_NAMES || [];
    if (u.pl && u.pl.length) {
      [[0, "lv_bach"], [1, "lv_assoc"]].forEach(function (lv) {
        var rows = u.pl.filter(function (c) { return (c & 1) === lv[0]; });
        if (!rows.length) return;
        var det = el("details", "allprogs"); if (!lv[0]) det.open = rows.length <= 40;
        det.appendChild(el("summary", null, t(lv[1]) + " — " + t("u_progcount", { n: rows.length })));
        var ul = el("ul", "fac-list");
        rows.forEach(function (c) { var nm = PN[c >> 2] || "", tn = window.BB_pname ? window.BB_pname(nm) : nm; var li = el("li", null, tn + (c & 2 ? " · EN" : "")); if (tn !== nm) li.title = nm; else li.lang = "tr"; ul.appendChild(li); });
        det.appendChild(ul); wrap.appendChild(det);
      });
    }

    wrap.appendChild(srcNote([YK]));

    // verified info blocks
    wrap.appendChild(infoBlock(u, "ud-adm", "ux_adm", u.admission, function (d, box) { textOf(d, box); listOf(d.items, box); }));
    (function () {
      var sec = el("section", "ud-info"); sec.id = "ud-docs";
      sec.appendChild(el("h2", "ud-h", t("ux_docs")));
      var box = el("div", "ud-ibox"); var D = u.application && u.application.docs;
      if (D && D.length) {
        var ul = el("ul", "ud-docs"); D.forEach(function (x) { ul.appendChild(el("li", null, window.BB_pick(x))); }); box.appendChild(ul);
        box.appendChild(srcNote([{ name: u.application.sourceName || u.application.source || "—", url: u.application.source, checked: u.application.checked }]));
      } else {
        box.appendChild(el("p", "nv-t", "ⓘ " + t("ux_docs_gen")));
        var ul2 = el("ul", "ud-docs"); [1, 2, 3, 4, 5, 6, 7].forEach(function (i) { ul2.appendChild(el("li", null, t("ux_doc" + i))); }); box.appendChild(ul2);
        box.appendChild(el("p", "nv-d", t("ux_docs_note")));
      }
      sec.appendChild(box); wrap.appendChild(sec);
    })();
    (function () {
      var sec = el("section", "ud-info"); sec.id = "ud-fees";
      sec.appendChild(el("h2", "ud-h", t("ux_fees")));
      var box = el("div", "ud-ibox nv");
      box.appendChild(el("p", "nv-t", (u.partner ? "🤝 " : "ⓘ ") + t("px_only_t")));
      if (u.partner) box.appendChild(el("p", "nv-d", t("px_partner_yes")));
      box.appendChild(el("p", "nv-d", t("px_only_d")));
      var act = el("div", "nv-act"); var im = el("button", "btn btn-sm btn-gold", t("px_btn")); im.type = "button";
      im.onclick = function () { if (window.BB_openPrice) window.BB_openPrice(u); }; act.appendChild(im); box.appendChild(act);
      sec.appendChild(box); wrap.appendChild(sec);
    })();
    wrap.appendChild(infoBlock(u, "ud-sch", "ux_sch", u.scholarships, function (d, box) { textOf(d, box); listOf(d.items, box); }));
    wrap.appendChild(infoBlock(u, "ud-app", "ux_app", u.application, function (d, box) {
      if (d.deadline) { var dl = el("p", "ud-dl"); dl.appendChild(el("b", null, t("ux_deadline") + ": ")); dl.appendChild(document.createTextNode(d.deadline)); box.appendChild(dl); }
      textOf(d, box); listOf(d.items, box);
      var au = safeUrl(d.url); if (au) { var a = el("a", "btn btn-sm", t("ux_apply_portal") + " ↗"); a.href = au; a.target = "_blank"; a.rel = "noopener"; box.appendChild(a); }
    }));

    // contact
    var ch = el("h2", "ud-h", t("ux_contact")); ch.id = "ud-contact"; wrap.appendChild(ch);
    var cb = el("div", "ud-contact");
    var ct = u.contact || {};
    if (ct.address) { var ad2 = el("div"); ad2.appendChild(el("span", "ux-lbl", t("u_address") + ": ")); ad2.appendChild(document.createTextNode(ct.address.replace(/\s+/g, " ").trim()));
      var mp2 = el("a", "lnk", " 🗺️ " + t("u_map")); mp2.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(u.name + " " + ct.address); mp2.target = "_blank"; mp2.rel = "noopener"; ad2.appendChild(mp2); cb.appendChild(ad2); }
    if (ct.phone) { var ph2 = el("div"); ph2.appendChild(el("span", "ux-lbl", "☎ ")); var pa = el("a", null, ct.phone); pa.href = "tel:" + ct.phone.replace(/\s/g, ""); ph2.appendChild(pa); cb.appendChild(ph2); }
    if (ct.email) { var em2 = el("div"); em2.appendChild(el("span", "ux-lbl", "✉ ")); var ea = el("a", null, ct.email); ea.href = "mailto:" + ct.email; em2.appendChild(ea); cb.appendChild(em2); }
    var ws = safeUrl(u.website); if (ws) { var w2 = el("div"); w2.appendChild(el("span", "ux-lbl", "🌐 ")); var wa = el("a", null, ws.replace(/^https?:\/\//, "")); wa.href = ws; wa.target = "_blank"; wa.rel = "noopener"; w2.appendChild(wa); cb.appendChild(w2); }
    if (!cb.childNodes.length) cb.appendChild(el("p", "sub", "—"));
    wrap.appendChild(cb);
    if (u.contact) wrap.appendChild(srcNote([YK]));

    // Bilim Bridge iletişim kanalları
    if (window.BB_channelStrip) {
      wrap.appendChild(el("h2", "ud-h", t("ct_title")));
      var chb = el("div", "ud-ch");
      chb.appendChild(el("p", "sub", t("px_free")));
      chb.appendChild(window.BB_channelStrip());
      var pb2 = el("button", "btn btn-gold", t("px_btn")); pb2.type = "button";
      pb2.onclick = function () { if (window.BB_openPrice) window.BB_openPrice(u); };
      chb.appendChild(pb2);
      wrap.appendChild(chb);
    }

    // news
    wrap.appendChild(el("h2", "ud-h", t("u_news")));
    var nl = el("div", "news-list");
    var items = sortedNews(u.id);
    if (items.length) items.forEach(function (n) { nl.appendChild(newsCard(n, false)); });
    else nl.appendChild(el("p", "sub", t("u_no_news")));
    wrap.appendChild(nl);

    // links
    var links = el("div", "ud-links");
    [[u.website, "u_site"], [u.intlSite, "u_intl_site"]].forEach(function (x) {
      var href = safeUrl(x[0]); if (!href) return;
      var a = el("a", "btn btn-ghost-d", "🌐 " + t(x[1]) + " ↗"); a.href = href; a.target = "_blank"; a.rel = "noopener"; links.appendChild(a);
    });
    wrap.appendChild(links);
    wrap.appendChild(el("p", "hint ud-note", t("u_note")));
    // all sources
    var sh = el("h2", "ud-h", t("ux_sources")); wrap.appendChild(sh);
    var sl = el("ul", "ud-srcs");
    var srcs = [[t("ux_src_basic"), YK], [t("ux_src_tm"), S.tm]];
    (u.photos || []).forEach(function (p, i) { if (p.url) srcs.push([t("ux_src_photo") + (u.photos.length > 1 ? " " + (i + 1) : ""), { name: (p.author ? p.author + " · " : "") + (p.license || "") + " · Wikimedia Commons", url: p.url, checked: p.checked || (S.commons && S.commons.checked) }]); });
    if (u.logo && u.logoSrc) srcs.push([t("ux_src_logo"), { name: u.logoSrc.official ? t("ux_src_official") : "Wikimedia Commons (Wikidata)", url: u.logoSrc.url, checked: u.logoSrc.checked }]);
    [["ux_adm", u.admission], ["ux_sch", u.scholarships], ["ux_app", u.application]].forEach(function (x) {
      if (x[1] && x[1].source) srcs.push([t(x[0]), { name: x[1].sourceName || x[1].source, url: x[1].source, checked: x[1].checked }]);
    });
    srcs.forEach(function (x) {
      if (!x[1]) return; var li = el("li"); li.appendChild(el("b", null, x[0] + ": "));
      var a = el("a", null, x[1].name); if (safeUrl(x[1].url)) { a.href = x[1].url; a.target = "_blank"; a.rel = "noopener"; } li.appendChild(a);
      if (x[1].checked) li.appendChild(document.createTextNode(" — " + t("ux_checked", { d: fmtD(x[1].checked) })));
      sl.appendChild(li);
    });
    wrap.appendChild(sl);
  }

  var current = { page: "home", param: null };
  function onRoute(e) {
    current = e.detail;
    if (current.page === "uni") renderDetail(current.param);
    renderNewsList(current.page);
  }
  document.addEventListener("bb:route", onRoute);
  document.addEventListener("bb:lang", function () { onRoute({ detail: current }); });
})();
