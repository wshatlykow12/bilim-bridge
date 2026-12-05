// İletişim kanalları (resmi marka logoları) + "Öğrenciye özel fiyatı öğren" penceresi
// Adresler js/config.js (veya admin.html → İletişim ayarları) içinden gelir. Hiçbir adres uydurulmaz:
// boş olan kanal "henüz eklenmedi" olarak pasif görünür.
(function () {
  "use strict";
  var C = window.BB_CONFIG || {};
  var t = function (k, v) { return window.BB_t ? window.BB_t(k, v) : k; };
  var lang = function () { return document.documentElement.lang || "tk"; };
  function digits(s) { return String(s || "").replace(/[^\d]/g, ""); }
  function validNum(s) { return digits(s).length >= 8 && !/x/i.test(String(s || "")); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function isMobile() { try { return window.matchMedia("(pointer:coarse)").matches; } catch (e) { return false; } }

  // ---------- kanallar ----------
  var ORDER = ["whatsapp", "telegram", "imo", "instagram", "tiktok", "gmail"];
  function channels() {
    var wa = validNum(C.whatsappNumber), imo = validNum(C.imoNumber);
    return {
      whatsapp: { name: "WhatsApp", logo: "assets/brands/whatsapp.svg", ok: wa, val: C.whatsappNumber, hint: "ct_write",
        href: wa ? "https://wa.me/" + digits(C.whatsappNumber) : null },
      telegram: { name: "Telegram", logo: "assets/brands/telegram.svg", ok: !!C.telegramUser, val: C.telegramUser && "@" + C.telegramUser, hint: "ct_write",
        href: C.telegramUser ? "https://t.me/" + encodeURIComponent(C.telegramUser) : null },
      imo: { name: "IMO", logo: "assets/brands/imo.png", ok: imo, val: C.imoNumber, hint: "imo_hint", href: null },
      instagram: { name: "Instagram", logo: "assets/brands/instagram.png", ok: !!C.instagram, val: C.instagram && "@" + C.instagram, hint: "ct_follow",
        href: C.instagram ? "https://instagram.com/" + encodeURIComponent(C.instagram) : null },
      tiktok: { name: "TikTok", logo: "assets/brands/tiktok.svg", ok: !!C.tiktok, val: C.tiktok && "@" + C.tiktok, hint: "ct_follow",
        href: C.tiktok ? "https://www.tiktok.com/@" + encodeURIComponent(C.tiktok) : null },
      gmail: { name: "Gmail", logo: "assets/brands/gmail.png", ok: !!C.email, val: C.email, hint: "ct_write",
        href: C.email ? "mailto:" + C.email : null }
    };
  }
  function logo(c, size) {
    var s = el("span", "ch-logo"); var i = el("img"); i.src = c.logo; i.alt = c.name; i.width = size || 56; i.height = size || 56; i.decoding = "async"; s.appendChild(i); return s;
  }
  function copyText(txt) {
    return new Promise(function (res) {
      function fb() { var ta = document.createElement("textarea"); ta.value = txt; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); var ok = false; try { ok = document.execCommand("copy"); } catch (e) {} ta.remove(); res(ok); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { res(true); }, fb); else fb();
    });
  }
  function toast(m) { if (window.BB_toast) window.BB_toast(m); }

  // Bilgisayarda kurulu uygulamayı aç (whatsapp://, tg://); kurulu değilse web sürümünü aç.
  // Telefonda wa.me / t.me linkleri zaten uygulamayı açar.
  function openApp(appUrl, webUrl, onFail) {
    if (!appUrl || (isMobile() && webUrl)) { openWeb(webUrl); return; }
    var left = false, done = false;
    function gone() { left = true; }
    window.addEventListener("blur", gone, { once: true });
    document.addEventListener("visibilitychange", gone, { once: true });
    try { location.href = appUrl; } catch (e) {}
    setTimeout(function () {
      if (done) return; done = true;
      window.removeEventListener("blur", gone); document.removeEventListener("visibilitychange", gone);
      if (!left && document.hasFocus()) { if (webUrl) openWeb(webUrl); else if (onFail) onFail(); }   // uygulama açılmadı → web
    }, 2500);
  }
  function openWeb(url) {
    var w = window.open(url, "_blank");
    if (w) { try { w.opener = null; } catch (e) {} }
    else { var a = document.createElement("a"); a.href = url; a.target = "_blank"; a.rel = "noopener"; document.body.appendChild(a); a.click(); a.remove(); }
  }
  function isAndroid() { return /Android/i.test(navigator.userAgent); }
  // IMO'nun numaraya sohbet açan herkese açık bir linki yok: uygulamayı doğrudan açıyoruz,
  // numarayı sessizce panoya koyuyoruz (IMO'da arama kutusuna yapıştırılabilir).
  // IMO profil bağlantısı (config.imoLink) varsa: IMO doğrudan bizim sohbetimizle açılır, numara kopyalamaya gerek kalmaz
  function imoProfile() { return C.imoLink && /^https:\/\//.test(C.imoLink) ? C.imoLink : ""; }
  function inApp() { return /BilimBridgeApp/.test(navigator.userAgent); }
  // hazır mesajla IMO: mesaj panoya kopyalanır; IMO bizim sohbetle (profil bağlantısı) ya da mesaj yazılmış olarak (paylaş) açılır
  function imoSend(text) {
    if (text) copyText(text).then(function (okc) { if (okc) toast(t("imo_msg_ready")); });
    var pl = imoProfile();
    if (pl) {
      // Android: bağlantı doğrudan IMO uygulamasında açılır (tarayıcı araya girmez); IMO açamazsa profil sayfası açılır
      if (isAndroid()) {
        // IMO'nun kendi adresi (profil sayfasındaki "uygulamada aç" bağlantısıyla aynı): imo://profile.user/<paylaşım kimliği>
        var sid = (pl.match(/profileshare\/([^/?#]+)/) || [])[1];
        var it = sid
          ? "intent://profile.user/" + sid + "#Intent;scheme=imo;package=com.imo.android.imoim;S.browser_fallback_url=" + encodeURIComponent(pl) + ";end"
          : "intent://" + pl.replace(/^https:\/\//, "") + "#Intent;scheme=https;package=com.imo.android.imoim;S.browser_fallback_url=" + encodeURIComponent(pl) + ";end";
        setTimeout(function () { location.href = it; }, 250);
      } else if (/iPhone|iPad|iPod/i.test(navigator.userAgent) && /profileshare\//.test(pl)) {
        // iPhone: önce IMO uygulaması, açılmazsa profil sayfası
        var sid2 = pl.match(/profileshare\/([^/?#]+)/)[1];
        var left = false; document.addEventListener("visibilitychange", function () { if (document.hidden) left = true; }, { once: true });
        setTimeout(function () { location.href = "imo://profile.user/" + sid2; }, 250);
        setTimeout(function () { if (!left && !document.hidden) location.href = pl; }, 2000);
      } else if (inApp()) setTimeout(function () { location.href = pl; }, 250);
      else openWeb(pl);
      return;
    }
    if (text && inApp()) { location.href = "intent:#Intent;action=android.intent.action.SEND;type=text/plain;S.android.intent.extra.TEXT=" + encodeURIComponent(text) + ";package=com.imo.android.imoim;end"; return; }
    if (text && navigator.share && isMobile()) { navigator.share({ text: text }).catch(function () {}); return; }
    contactImo(text);
  }
  window.BB_imoSend = imoSend;
  function contactImo(msgCopied) {
    var num = C.imoNumber || "";
    if (imoProfile()) { imoSend(msgCopied || ""); return; }
    copyText(msgCopied || ("+" + digits(num)));
    if (isAndroid()) { location.href = "intent://#Intent;package=com.imo.android.imoim;S.browser_fallback_url=" + encodeURIComponent("https://play.google.com/store/apps/details?id=com.imo.android.imoim") + ";end"; return; }
    openApp("imo://", null, function () { imoInfo(num); });
  }
  function imoInfo(num) {
    var ov = el("div", "px-ov"), bx = el("div", "px-box imo-box"); ov.appendChild(bx);
    var x = el("button", "px-x", "×"); x.type = "button"; x.onclick = function () { ov.remove(); }; bx.appendChild(x);
    bx.appendChild(logo(channels().imo, 64));
    bx.appendChild(el("h2", null, "IMO"));
    bx.appendChild(el("p", "sub", t("imo_info")));
    var row = el("div", "nv-act");
    var cpn = el("button", "btn btn-gold btn-sm", t("imo_copy_num")); cpn.type = "button"; cpn.onclick = function () { copyText("+" + digits(num)); cpn.textContent = "✓ " + t("px_copied"); }; row.appendChild(cpn);
    var get = el("a", "btn btn-ghost-d btn-sm", t("imo_get")); get.href = "https://imo.im/"; get.target = "_blank"; get.rel = "noopener"; row.appendChild(get);
    if (validNum(C.whatsappNumber)) { var wb = el("button", "btn btn-sm", t("imo_wa")); wb.type = "button"; wb.onclick = function () { ov.remove(); var l = waLinks(""); openApp(l.app, l.web); }; row.appendChild(wb); }
    bx.appendChild(row);
    ov.addEventListener("click", function (e) { if (e.target === ov) ov.remove(); });
    document.body.appendChild(ov);
  }
  window.BB_contactImo = function () { contactImo(); };
  function waLinks(text) {
    var n = digits(C.whatsappNumber), q = text ? "&text=" + encodeURIComponent(text) : "";
    return { app: "whatsapp://send?phone=" + n + q, web: isMobile() ? "https://wa.me/" + n + (text ? "?text=" + encodeURIComponent(text) : "") : "https://web.whatsapp.com/send?phone=" + n + q };
  }
  function tgLinks(msg) { var u = encodeURIComponent(C.telegramUser), q = msg ? "&text=" + encodeURIComponent(msg) : ""; return { app: "tg://resolve?domain=" + u + q, web: "https://t.me/" + u + (msg ? "?text=" + encodeURIComponent(msg) : "") }; }
  function gmailCompose(subj, body) {
    if (isMobile()) return "mailto:" + C.email + "?subject=" + encodeURIComponent(subj || "") + "&body=" + encodeURIComponent(body || "");
    return "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(C.email) + (subj ? "&su=" + encodeURIComponent(subj) : "") + (body ? "&body=" + encodeURIComponent(body) : "");
  }

  // kart / ikon (İletişim sayfası, detay sayfası, footer)
  function node(id, c, kind) {
    var a = el(c.ok && c.href ? "a" : "button", (kind === "ico" ? "ch-ico " : kind === "mini" ? "ch-mini " : "ch-card ") + "ch-" + id + (c.ok ? "" : " off"));
    if (a.tagName === "A") {
      a.href = c.href; if (!/^mailto:/.test(c.href)) { a.target = "_blank"; a.rel = "noopener"; }
      if (id === "whatsapp") a.addEventListener("click", function (e) { e.preventDefault(); var l = waLinks(""); openApp(l.app, l.web); });
      if (id === "telegram") a.addEventListener("click", function (e) { e.preventDefault(); var l = tgLinks(); openApp(l.app, l.web); });
      if (id === "gmail") a.addEventListener("click", function (e) { e.preventDefault(); var g = gmailCompose("Bilim Bridge", ""); if (/^mailto:/.test(g)) location.href = g; else openWeb(g); });
    }
    else {
      a.type = "button";
      if (!c.ok) { a.disabled = true; a.setAttribute("aria-disabled", "true"); }
      else if (id === "imo") a.addEventListener("click", function () { contactImo(); });
    }
    a.setAttribute("aria-label", c.name + (c.ok ? " — " + t("ch_direct") : " — " + t("ch_not_set")));   // numara / e-posta ekranda gösterilmez
    a.appendChild(logo(c, kind === "ico" ? 28 : 56));
    if (kind !== "ico") {
      a.appendChild(el("b", null, c.name));
      a.appendChild(el("span", "ch-val", c.ok ? t("ch_direct") : t("ch_not_set")));
    }
    return a;
  }
  function render() {
    C = window.BB_CONFIG || {};
    var CH = channels();
    var g = document.getElementById("channels");
    if (g) { g.innerHTML = ""; ORDER.forEach(function (id) { g.appendChild(node(id, CH[id], "card")); }); }
    var f = document.getElementById("ftSoc");
    if (f) { f.innerHTML = ""; ORDER.forEach(function (id) { if (CH[id].ok) f.appendChild(node(id, CH[id], "ico")); }); }
  }
  // detay sayfası için kanal şeridi
  window.BB_channelStrip = function () {
    var CH = channels(), box = el("div", "ch-strip");
    ORDER.forEach(function (id) { box.appendChild(node(id, CH[id], "mini")); });
    return box;
  };

  // ---------- "Öğrenciye özel fiyatı öğren" ----------
  var LV = { associate: "lv_assoc", bachelor: "lv_bach", master: "lv_master", phd: "lv_phd" };
  function buildMsg(d) {
    var dash = "…", pr = d.uni && d.uni.partner;
    return [
      t("px_m_hello"),
      t("px_m_intl"),
      "",
      t("px_m_uni") + ": " + (d.uni ? d.uni.name + " (" + d.uni.city + ")" : dash),
      t("px_m_dep") + ": " + (d.dep || (d.depSet ? t("px_dep_any") : dash)),
      t("px_m_lvl") + ": " + (d.lvl ? t(LV[d.lvl]) : dash),
      d.dep && d.lng ? t("px_m_lng") + ": " + t(d.lng === "en" ? "pp_lng_en" : "pp_lng_tr") : "",
      t("px_m_year") + ": " + (d.year || dash),
      "",
      t("px_m_want"),
      "• " + t("px_m_q1"),
      "• " + t(pr ? "px_m_q2p" : "px_m_q2"),
      "• " + t("px_m_q3"),
      d.name ? "\n" + t("px_m_name") + ": " + d.name : ""
    ].filter(function (x, i) { return x !== "" || i === 2 || i === 8; }).join("\n").trim();
  }
  function subject(d) { return t("px_subject", { u: d.uni ? d.uni.name : "" }) + (d.year ? " (" + d.year + ")" : ""); }

  var dlg = null;
  function yearOpts() {
    var d = new Date(), y = d.getFullYear(), start = d.getMonth() >= 6 ? y + 1 : y;   // Temmuz'dan itibaren: gelecek güz dönemi
    return { list: [start - 1, start, start + 1].map(function (x) { return x + "-" + (x + 1); }), def: start + "-" + (start + 1) };
  }
  function openPrice(u0, opts) {
    opts = opts || {};
    C = window.BB_CONFIG || {};
    var CH = channels(), PN = window.BB_PROG_NAMES || [], U = (window.BB_UNIVERSITIES || []).slice().sort(function (a, b) { return a.name.localeCompare(b.name, "tr"); });
    var u = u0 || null;
    // Programlar sayfasından: yalnızca bu programı sunan üniversiteler listelenir, bölüm ve seviye hazır seçilir
    var PROG = opts.prog || "", PLV = opts.level || "", PLNG = opts.lang || "";
    if (opts.unis && opts.unis.length) U = U.filter(function (x) { return opts.unis.indexOf(x.id) > -1 || (u && x.id === u.id); });
    if (dlg) dlg.remove();
    dlg = el("div", "px-ov"); dlg.setAttribute("role", "dialog"); dlg.setAttribute("aria-modal", "true");
    var box = el("div", "px-box"); dlg.appendChild(box);
    var x = el("button", "px-x", "×"); x.type = "button"; x.setAttribute("aria-label", t("px_close")); x.onclick = close; box.appendChild(x);
    box.appendChild(el("h2", null, t("px_title")));
    box.appendChild(el("p", "px-free", "✓ " + t("px_free")));

    function lab(k, inp, cls, req) { var l = el("label", cls); var sp = el("span", null, t(k)); if (req) sp.appendChild(el("i", "req-star", " *")); l.appendChild(sp); l.appendChild(inp); return l; }
    var g = el("div", "px-grid");
    // 1) üniversite (zorunlu)
    var us = el("select"); us.required = true; us.appendChild(new Option(t("px_uni_ph"), ""));
    U.forEach(function (x2) { us.appendChild(new Option((window.BB_uname ? window.BB_uname(x2) : x2.name) + " — " + x2.city, x2.id)); });
    if (u) us.value = u.id;
    // 2) bölüm (zorunlu, "karar vermedim" seçilebilir)
    var ds = el("select"); ds.required = true;
    // 3) seviye (zorunlu)
    var ls = el("select"); ls.required = true;
    // 4) akademik yıl (zorunlu)
    var ys = el("select"); ys.required = true;
    var YO = yearOpts(); YO.list.forEach(function (v) { ys.appendChild(new Option(v, v)); }); ys.value = YO.def;
    var dt = el("input"); dt.type = "text"; dt.maxLength = 120; dt.placeholder = t("px_dep_text_ph"); dt.hidden = true;
    var nm = el("input"); nm.type = "text"; nm.placeholder = t("px_name_ph"); nm.autocomplete = "name"; nm.maxLength = 80;
    var me0 = window.BB_ACC && window.BB_ACC.me(); if (me0 && me0.name) nm.value = me0.name;   // giriş yapmış öğrencinin adı hazır
    function fillLevels() {
      var lv = ls.value; ls.innerHTML = ""; ls.appendChild(new Option(u ? t("px_lvl_ph") : t("px_pick_uni_first"), ""));
      ((u && u.levels && u.levels.length) ? u.levels : []).forEach(function (l) { if (LV[l]) ls.appendChild(new Option(t(LV[l]), l)); });
      ls.disabled = !u; if (lv && [].some.call(ls.options, function (o) { return o.value === lv; })) ls.value = lv;
      if (opts.level && u) { ls.value = opts.level; opts.level = null; }
      else if (PLV && u && !ls.value && [].some.call(ls.options, function (o) { return o.value === PLV; })) ls.value = PLV;
    }
    function fillDeps() {
      var lvl = ls.value, grad = lvl === "master" || lvl === "phd";
      dt.hidden = !grad; ds.hidden = grad;
      var pv = ds.value; ds.innerHTML = ""; ds.appendChild(new Option(!u ? t("px_pick_uni_first") : !lvl ? t("px_pick_lvl_first") : t("px_dep_ph"), ""));
      if (u && lvl && !grad) {
        ds.appendChild(new Option("— " + t("px_dep_any") + " —", "?"));
        (u.pl || []).filter(function (c) { return lvl === "associate" ? (c & 1) : !(c & 1); })
          .map(function (c) { return PN[c >> 2] + (c & 2 ? " (EN)" : ""); })
          .filter(function (n, i, a) { return n && a.indexOf(n) === i; })
          .sort(function (a, b) { return a.localeCompare(b, "tr"); }).forEach(function (n) { var b0 = n.replace(/ \(EN\)$/, ""), tn = window.BB_pname ? window.BB_pname(b0) : b0; ds.appendChild(new Option(tn + (tn !== b0 ? " — " + b0 : "") + (n !== b0 ? " (EN)" : ""), n)); });
      }
      ds.disabled = !u || !lvl; if (pv && [].some.call(ds.options, function (o) { return o.value === pv; })) ds.value = pv;
      if (opts.dep) { ds.value = opts.dep; opts.dep = null; }
      else if (PROG && u && lvl && !grad && !ds.value) {
        var want = PLNG === "en" ? [PROG + " (EN)", PROG] : [PROG, PROG + " (EN)"];
        for (var wi = 0; wi < want.length; wi++) if ([].some.call(ds.options, function (o) { return o.value === want[wi]; })) { ds.value = want[wi]; break; }
      }
      else if (PROG && grad && !dt.value) dt.value = PROG;
    }
    g.appendChild(lab("px_uni", us, "wide", true));
    g.appendChild(lab("px_lvl", ls, null, true));
    g.appendChild(lab("px_year", ys, null, true));
    var dl = lab("px_dep", ds, "wide", true); dl.appendChild(dt); g.appendChild(dl);
    g.appendChild(lab("px_name", nm, "wide"));
    box.appendChild(g);
    var err = el("p", "px-err"); err.hidden = true; box.appendChild(err);
    var pn = el("p", "px-pnote"); box.appendChild(pn);
    function pnote() { pn.hidden = !u; if (!u) return; pn.className = "px-pnote" + (u.partner ? " yes" : ""); pn.textContent = (u.partner ? "🤝 " : "ⓘ ") + t(u.partner ? "px_partner_yes" : "px_partner_no"); }

    // mesaj (seçtikçe otomatik yazılır)
    var ta = el("textarea", "px-msg"); ta.rows = 9;
    var edited = false; ta.addEventListener("input", function () { edited = true; });
    function depVal() { return dt.hidden ? ds.value : (dt.value.trim() || ""); }
    function data() { var dv = depVal(); return { uni: u, dep: dv === "?" ? "" : dv, depSet: !!dv, lng: dv && dv !== "?" ? (/ \(EN\)$/.test(dv) ? "en" : (dt.hidden ? "tr" : PLNG)) : "", lvl: ls.value, year: ys.value, name: nm.value.trim() }; }
    function refresh() { if (!edited) ta.value = buildMsg(data()); validate(false); pnote(); }
    us.addEventListener("change", function () { u = U.filter(function (z) { return z.id === us.value; })[0] || null; fillLevels(); fillDeps(); edited = false; refresh(); });
    ls.addEventListener("change", function () { fillDeps(); edited = false; refresh(); });
    [ds, ys].forEach(function (s2) { s2.addEventListener("change", function () { edited = false; refresh(); }); });
    dt.addEventListener("input", function () { edited = false; refresh(); });
    nm.addEventListener("input", function () { edited = false; refresh(); });
    box.appendChild(lab("px_preview", ta, "px-prev"));
    var cpb = el("button", "px-copy", "⧉ " + t("px_copy_btn")); cpb.type = "button";
    cpb.onclick = function () { if (!validate(true)) return; copyText(ta.value); cpb.textContent = "✓ " + t("px_copied"); setTimeout(function () { cpb.textContent = "⧉ " + t("px_copy_btn"); }, 2000); };
    box.appendChild(cpb);

    // kanal seçimi
    box.appendChild(el("p", "px-ch-t", t("px_choose")));
    var cg = el("div", "px-ch");
    var status = el("div", "px-status"); status.setAttribute("role", "status");
    function validate(show) {
      var miss = [];
      if (!us.value) miss.push([us, "px_uni"]); if (!ls.value) miss.push([ls, "px_lvl"]); if (!depVal()) miss.push([dt.hidden ? ds : dt, "px_dep"]); if (!ys.value) miss.push([ys, "px_year"]);
      [us, ds, ls, ys, dt].forEach(function (s2) { s2.classList.toggle("bad", show && miss.some(function (m) { return m[0] === s2; })); });
      cg.classList.toggle("locked", miss.length > 0);
      if (show && miss.length) { err.textContent = "⚠ " + t("px_required", { f: miss.map(function (m) { return t(m[1]); }).join(", ") }); err.hidden = false; miss[0][0].focus(); }
      else if (!miss.length) err.hidden = true;
      return !miss.length;
    }
    ORDER.forEach(function (id) {
      var c = CH[id];
      var b = el("button", "px-chb ch-" + id + (c.ok ? "" : " off")); b.type = "button";
      b.appendChild(logo(c, 40)); b.appendChild(el("b", null, c.name));
      if (!c.ok) { b.disabled = true; b.appendChild(el("small", null, t("ch_not_set"))); }
      b.onclick = function () { if (!validate(true)) return; send(id, c, ta.value, subject(data()), status); };   // hiçbir kanal otomatik göndermez: uygulama hazır mesajla açılır, gönder tuşuna öğrenci basar
      cg.appendChild(b);
    });
    box.appendChild(cg);
    box.appendChild(status);
    fillLevels(); fillDeps(); refresh();

    dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); });
    document.addEventListener("keydown", esc);
    document.body.appendChild(dlg); document.body.classList.add("px-open");
    setTimeout(function () { (u ? ls : us).focus(); }, 30);
  }
  function esc(e) { if (e.key === "Escape") close(); }
  function close() { if (dlg) { dlg.remove(); dlg = null; } document.body.classList.remove("px-open"); document.removeEventListener("keydown", esc); }
  function say(status, html) { status.innerHTML = ""; status.appendChild(html); status.hidden = false; }
  function send(id, c, msg, subj, status) {
    var enc = encodeURIComponent(msg);
    if (id === "whatsapp") { var l = waLinks(msg); openApp(l.app, l.web); say(status, el("p", null, "✓ " + t("px_opened", { app: c.name }))); return; }
    if (id === "gmail") {
      var g = gmailCompose(subj, msg);
      if (/^mailto:/.test(g)) location.href = g; else openWeb(g);
      var p0 = el("div"); p0.appendChild(el("p", null, "✓ " + t("px_opened", { app: "Gmail" })));
      if (!isMobile()) { var ml = el("a", "lnk", t("px_mailapp")); ml.href = "mailto:" + encodeURIComponent(C.email).replace("%40", "@") + "?subject=" + encodeURIComponent(subj) + "&body=" + enc; p0.appendChild(ml); }
      say(status, p0); return;
    }
    if (id === "telegram") {   // Telegram: t.me/kullanıcı?text= ile hazır mesaj; güvenlik için ayrıca panoya kopyalanır
      copyText(msg); var tl = tgLinks(msg); openApp(tl.app, tl.web);
      var pt = el("div"); pt.appendChild(el("p", null, "✓ " + t("px_opened", { app: "Telegram" }))); pt.appendChild(el("p", "px-small", t("px_tg_backup"))); say(status, pt); return;
    }
    if (id === "imo" && imoProfile()) {   // profil bağlantısı: IMO doğrudan bizim profilimizle açılır, mesaj panoda hazır
      imoSend(msg);
      var pp = el("div"); pp.appendChild(el("p", null, "✓ " + t("px_imo_prof")));
      var rr = el("div", "nv-act");
      var c2 = el("button", "btn btn-gold btn-sm", t("px_copy_btn")); c2.type = "button"; c2.onclick = function () { copyText(msg); c2.textContent = "✓ " + t("px_copied"); };
      var o2 = el("button", "btn btn-sm", "IMO ↗"); o2.type = "button"; o2.onclick = function () { imoSend(""); };
      rr.appendChild(c2); rr.appendChild(o2); pp.appendChild(rr); say(status, pp);
      return;
    }
    if (id === "imo") {   // IMO'da numaraya doğrudan sohbet linki yok: numara ekranda gösterilmeden panoya alınır, IMO açılır, mesaj tek tuşla kopyalanır
      var pi = el("div"); pi.appendChild(el("p", null, t("px_imo_open2")));
      var r2 = el("div", "nv-act");
      var b1 = el("button", "btn btn-sm", "1 · " + t("imo_copy_num")); b1.type = "button"; b1.onclick = function () { copyText("+" + digits(C.imoNumber)); b1.textContent = "✓ " + t("px_copied"); };
      var b2 = el("button", "btn btn-gold btn-sm", "2 · " + t("px_copy_btn")); b2.type = "button"; b2.onclick = function () { copyText(msg); b2.textContent = "✓ " + t("px_copied"); };
      // 3. adım: IMO'yu aç — öğrenci önce numarayı ve mesajı kopyalayabilsin diye otomatik açılmaz (Android'de sayfadan çıkar)
      var b3 = el("button", "btn btn-sm", "3 · IMO ↗"); b3.type = "button"; b3.onclick = function () { contactImo(); };
      r2.appendChild(b1); r2.appendChild(b2); r2.appendChild(b3); pi.appendChild(r2); say(status, pi);
      copyText("+" + digits(C.imoNumber)); b1.textContent = "✓ " + t("px_copied");
      return;
    }
    // Instagram / TikTok: hazır mesaj desteklenmiyor → mesaj panoya, profil/DM doğrudan açılır
    copyText(msg);
    var p = el("div");
    p.appendChild(el("p", null, t("px_paste", { app: c.name })));
    say(status, p);
    if (id === "instagram") openWeb("https://ig.me/m/" + encodeURIComponent(C.instagram));   // Instagram doğrudan mesaj (DM) ekranı
    if (id === "tiktok") openWeb("https://www.tiktok.com/@" + encodeURIComponent(C.tiktok));
  }
  window.BB_openPrice = function (u, o) { if (window.BB_gate) window.BB_gate("msg", function () { openPrice(u, o); }); else openPrice(u, o); };
  document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-price]"); if (b) { e.preventDefault(); openPrice(null); } });

  document.addEventListener("bb:lang", function () { render(); });
  document.addEventListener("bb:route", function () { close(); });
  render();
})();
