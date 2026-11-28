// Bilim Bridge — Yönetim paneli (admin.html)  v3
// Tüm veriler sunucuda (Google Sheets, backend/apps-script.gs). Giriş: e-posta + şifre. Roller: sahip / yonetici / editor / danisman.
// Gizli fiyatlar (partner/acente, öğrenciye sunulan) sunucudan YALNIZCA yetkili role gönderilir; bu dosyada saklanmaz.
(function () {
  "use strict";
  var C = window.BB_CONFIG || {}, API = C.apiUrl;
  var ALL = window.BB_UNIS_FULL || window.BB_UNIVERSITIES || [], PN = window.BB_PROG_NAMES || [];
  var LANGS = [["tk", "Türkmençe"], ["tr", "Türkçe"], ["ru", "Rusça"], ["en", "İngilizce"], ["uz", "Özbekçe"], ["kk", "Kazakça"], ["ky", "Kırgızca"], ["tg", "Tacikçe"], ["ar", "Arapça"]];
  var EDU_LANGS = [["tr", "Türkçe"], ["en", "İngilizce"], ["ar", "Arapça"], ["de", "Almanca"], ["fr", "Fransızca"], ["ru", "Rusça"], ["es", "İspanyolca"], ["it", "İtalyanca"]];
  var GROUPS = { med: "Tıp", dent: "Diş Hekimliği", pharm: "Eczacılık", nurse: "Hemşirelik", health: "Sağlık bilimleri", vet: "Veterinerlik", psy: "Psikoloji",
    eng: "Mühendislik", it: "Bilgisayar / IT", aviation: "Havacılık", maritime: "Denizcilik", arch: "Mimarlık", tech: "Teknik programlar", bus: "İşletme / Ekonomi",
    pol: "Uluslararası ilişkiler", law: "Hukuk", edu: "Öğretmenlik", lang: "Dil / Tercüme", media: "Medya", art: "Tasarım ve sanat", tour: "Turizm / Gastronomi",
    sport: "Spor", sci: "Temel bilimler", agri: "Ziraat / Gıda", social: "Sosyal bilimler", theo: "İlahiyat" };
  var LEVELS = [["associate", "Ön lisans"], ["bachelor", "Lisans"], ["master", "Yüksek lisans"], ["phd", "Doktora"]];
  var ROLE_TR = { sahip: "Sahip", yonetici: "Yönetici", editor: "Editör", danisman: "Danışman" };
  var PROVINCES = ["Adana","Adıyaman","Afyonkarahisar","Ağrı","Aksaray","Amasya","Ankara","Antalya","Ardahan","Artvin","Aydın","Balıkesir","Bartın","Batman","Bayburt","Bilecik","Bingöl","Bitlis","Bolu","Burdur","Bursa","Çanakkale","Çankırı","Çorum","Denizli","Diyarbakır","Düzce","Edirne","Elazığ","Erzincan","Erzurum","Eskişehir","Gaziantep","Giresun","Gümüşhane","Hakkari","Hatay","Iğdır","Isparta","İstanbul","İzmir","Kahramanmaraş","Karabük","Karaman","Kars","Kastamonu","Kayseri","Kırıkkale","Kırklareli","Kırşehir","Kilis","Kocaeli","Konya","Kütahya","Malatya","Manisa","Mardin","Mersin","Muğla","Muş","Nevşehir","Niğde","Ordu","Osmaniye","Rize","Sakarya","Samsun","Siirt","Sinop","Sivas","Şanlıurfa","Şırnak","Tekirdağ","Tokat","Trabzon","Tunceli","Uşak","Van","Yalova","Yozgat","Zonguldak"];
  var ERR = { auth: "Oturum süresi doldu, tekrar giriş yapın.", forbidden: "Bu işlem için yetkiniz yok.", bad_login: "E-posta veya şifre hatalı.", locked: "Çok fazla hatalı deneme. 15 dakika sonra tekrar deneyin.",
    weak: "Şifre en az 8 karakter olmalı, harf ve rakam içermeli.", bad_old: "Mevcut şifre hatalı.", must_change: "Önce şifrenizi değiştirin.", too_big: "Dosya/veri çok büyük.",
    bad_type: "Sadece PNG, JPG, WEBP veya SVG yüklenebilir.", self: "Kendi rolünüzü düşüremez veya kendinizi pasif yapamazsınız.", bad_email: "E-posta geçersiz.", not_found: "Kayıt bulunamadı.", net: "Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edin.", server: "Sunucu hatası. Tekrar deneyin." };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    for (var k in (attrs || {})) { if (k === "text") e.textContent = attrs[k]; else if (k === "cls") e.className = attrs[k]; else if (attrs[k] != null) e.setAttribute(k, attrs[k]); }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return e;
  }
  function today() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function errText(e) { return ERR[e] || ERR.server; }

  // ---------------- sunucu ----------------
  var TOKEN = sessionStorage.getItem("bb_adm_t") || "", ME = null, SRV = { overrides: {}, contacts: {}, prices: [] };
  function api(action, data) {
    if (!API) return Promise.reject("noapi");
    var body = data || {}; body.action = action; if (TOKEN) body.token = TOKEN;
    return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); }, function () { throw "net"; })
      .then(function (j) {
        if (j && j.ok) return j;
        var e = (j && j.error) || "server";
        if (e === "auth") { TOKEN = ""; sessionStorage.removeItem("bb_adm_t"); loginScreen(errText("auth")); }
        throw e;
      });
  }
  function can(p) { return !!(ME && ME.perms && ME.perms.indexOf(p) > -1); }

  // ---------------- giriş ----------------
  function gateBox(title, sub) {
    var old = $(".gate"); if (old) old.remove();
    var ov = el("div", { cls: "gate" }), bx = el("form", { cls: "gate-box" });
    bx.appendChild(el("h2", { text: title })); if (sub) bx.appendChild(el("p", { cls: "hint", text: sub }));
    ov.appendChild(bx); document.body.appendChild(ov); return { ov: ov, bx: bx };
  }
  function loginScreen(msgText) {
    $("#lay").hidden = true; $("#bar").hidden = true; $("#outBtn").hidden = true; $("#pwBtn").hidden = true; $("#who").textContent = "";
    if (!API) { gateBox("Sunucu bağlı değil", "js/config.js içinde apiUrl boş. Önce KURULUM.md 2. adımı tamamlayın."); return; }
    var g = gateBox("Yönetici girişi", "Bilim Bridge panel hesabınızla giriş yapın.");
    var em = el("input", { type: "email", autocomplete: "username", placeholder: "E-posta", required: "required" });
    var pw = el("input", { type: "password", autocomplete: "current-password", placeholder: "Şifre", required: "required" });
    var msg = el("p", { cls: "err", text: msgText || "" });
    var b = el("button", { cls: "btn", type: "submit", text: "Giriş yap" });
    [em, pw, b, msg, el("p", { cls: "hint", text: "İlk girişte, sahibin size verdiği geçici şifreyi kullanın; sistem yeni şifre belirlemenizi isteyecek." })].forEach(function (x) { g.bx.appendChild(x); });
    setTimeout(function () { em.focus(); }, 50);
    g.bx.onsubmit = function (e) {
      e.preventDefault(); b.disabled = true; msg.textContent = "";
      TOKEN = ""; api("login", { email: em.value.trim(), password: pw.value }).then(function (j) {
        TOKEN = j.token; sessionStorage.setItem("bb_adm_t", TOKEN); ME = j.me; g.ov.remove();
        if (ME.must) changePw(true); else boot();
      }).catch(function (er) { msg.textContent = errText(er); b.disabled = false; pw.value = ""; });
    };
  }
  function changePw(forced) {
    var g = gateBox(forced ? "Yeni şifre belirleyin" : "Şifre değiştir", forced ? "Geçici şifreyle giriş yaptınız. Devam etmek için kendi şifrenizi belirleyin (en az 8 karakter, harf ve rakam)." : "En az 8 karakter, harf ve rakam içermeli.");
    var old = el("input", { type: "password", autocomplete: "current-password", placeholder: "Mevcut şifre" });
    var p1 = el("input", { type: "password", autocomplete: "new-password", placeholder: "Yeni şifre", minlength: "8", required: "required" });
    var p2 = el("input", { type: "password", autocomplete: "new-password", placeholder: "Yeni şifre (tekrar)", required: "required" });
    var msg = el("p", { cls: "err" }), b = el("button", { cls: "btn", type: "submit", text: "Kaydet" });
    if (!forced) g.bx.appendChild(old); [p1, p2, b, msg].forEach(function (x) { g.bx.appendChild(x); });
    if (!forced) { var c = el("button", { cls: "btn ghost", type: "button", text: "Vazgeç" }); c.onclick = function () { g.ov.remove(); }; g.bx.appendChild(c); }
    g.bx.onsubmit = function (e) {
      e.preventDefault();
      if (p1.value !== p2.value) { msg.textContent = "Şifreler aynı değil."; return; }
      b.disabled = true;
      api("setPassword", { password: p1.value, old: old.value }).then(function (j) { ME = j.me; g.ov.remove(); if (forced) boot(); else $("#msg").textContent = "✓ Şifre değiştirildi."; })
        .catch(function (er) { msg.textContent = errText(er); b.disabled = false; });
    };
  }

  // ---------------- açılış ----------------
  var view = "unis", cur = null;
  function boot() {
    $("#msg").textContent = "Yükleniyor…";
    api("adminData").then(function (j) {
      ME = j.me; SRV = j;
      // herkese açık veriler siteyle aynı önbelleğe yazılır; değiştiyse sayfa bir kez yenilenir (universities.js yeniden kurar)
      var pub = JSON.stringify({ overrides: j.overrides, contacts: j.contacts });
      var old = null; try { old = localStorage.getItem("bb_pub_data"); } catch (e) {}
      if (old !== pub) { try { localStorage.setItem("bb_pub_data", pub); } catch (e) {} if (!sessionStorage.getItem("bb_adm_rl")) { sessionStorage.setItem("bb_adm_rl", "1"); location.reload(); return; } }
      sessionStorage.removeItem("bb_adm_rl");
      $("#lay").hidden = false; $("#outBtn").hidden = false; $("#pwBtn").hidden = false;
      $("#who").innerHTML = ""; $("#who").appendChild(document.createTextNode(ME.name + " · ")); $("#who").appendChild(el("b", { text: ROLE_TR[ME.role] || ME.role }));
      $("#newBtn").hidden = !can("uni.edit");
      tabs(); $("#msg").textContent = "";
      var h = location.hash.replace("#", ""); if (h) openUni(h); else empty();
    }).catch(function (e) { if (e !== "auth") { $("#msg").textContent = ""; gateBox("Hata", errText(e)); } });
  }
  function tabs() {
    var t = $("#tabs"); t.innerHTML = "";
    [["unis", "🎓 Üniversiteler", true], ["contacts", "☎ İletişim", can("contacts")], ["students", "🧑‍🎓 Öğrenciler", can("students")], ["history", "🕘 Geçmiş", can("history")], ["users", "👥 Ekip (panel)", can("users")]].forEach(function (x) {
      if (!x[2]) return; var b = el("button", { type: "button", cls: view === x[0] ? "on" : "", text: x[1] });
      b.onclick = function () { view = x[0]; tabs(); if (x[0] === "unis") { empty(); } else if (x[0] === "contacts") openContacts(); else if (x[0] === "history") openHistory(); else if (x[0] === "students") openStudents(); else openUsers(); };
      t.appendChild(b);
    });
    $("#uniSide").hidden = view !== "unis"; if (view === "unis") renderList();
  }
  function empty() { cur = null; $("#ed").hidden = true; $("#bar").hidden = true; $("#emptyMsg").hidden = false; $("#emptyMsg").textContent = "Soldan bir üniversite seçin." + (can("uni.edit") ? " Yeni üniversite için ＋ Yeni." : " (Sadece görüntüleme yetkiniz var.)"); renderList(); }
  function priceCount(id) { return (SRV.prices || []).filter(function (p) { return p.uni === id; }).length; }
  function renderList() {
    var q = ($("#q").value || "").trim().toLocaleLowerCase("tr"), f = $("#lf").value, box = $("#list"); box.innerHTML = "";
    ALL.slice().sort(function (a, b) { return a.name.localeCompare(b.name, "tr"); }).forEach(function (u) {
      var ov = SRV.overrides[u.id], del = !!(ov && ov.deleted);
      if (q && (u.name + " " + u.city).toLocaleLowerCase("tr").indexOf(q) < 0) return;
      if (f === "del" ? !del : del) return;
      if (f === "ed" && !ov) return;
      if (f === "price" && !priceCount(u.id)) return;
      if (f === "nophoto" && u.photos && u.photos.length) return;
      if (f === "nologo" && u.logo) return;
      var li = el("li", { cls: (cur && cur.id === u.id ? "on " : "") + (del ? "del" : "") }, [el("span", { text: u.name }), el("small", {}, [ov ? el("span", { cls: "ed", text: "● " }) : null, u.city])]);
      li.onclick = function () { location.hash = u.id; openUni(u.id); };
      box.appendChild(li);
    });
  }

  // ---------------- form yardımcıları ----------------
  function inp(name, label, val, type) { var i = el("input", { name: name, type: type || "text" }); i.value = val == null ? "" : val; return el("label", {}, [label, i]); }
  function sel(name, label, val, opts) {
    var s = el("select", { name: name }); opts.forEach(function (o) { var op = el("option", { value: o[0], text: o[1] }); if (String(o[0]) === String(val == null ? "" : val)) op.selected = true; s.appendChild(op); });
    return el("label", {}, [label, s]);
  }
  function chk(name, label, on) { var i = el("input", { type: "checkbox", name: name }); i.checked = !!on; return el("label", { cls: "chk" }, [i, label]); }
  function pick(o, l) { return o ? (typeof o === "string" ? (l === "tr" ? o : "") : (o[l] || "")) : ""; }
  function langTexts(prefix, obj, rows) {
    var g = el("div", { cls: "lt" });
    LANGS.forEach(function (l) { var ta = el("textarea", { name: prefix + "." + l[0], rows: rows || 3 }); ta.value = pick(obj, l[0]); g.appendChild(el("label", {}, [l[1], ta])); });
    return g;
  }
  function srcFields(prefix, d) {
    d = d || {};
    return el("div", { cls: "src" }, [inp(prefix + ".source", "Resmî kaynak bağlantısı", d.source, "url"), inp(prefix + ".sourceName", "Kaynak adı", d.sourceName), inp(prefix + ".checked", "Son doğrulama tarihi", d.checked, "date")]);
  }
  function sec(title, kids, open) { var d = el("details", { cls: "fs" }, [el("summary", { text: title }), el("div", {}, kids)]); if (open) d.open = true; return d; }
  function rowsTable(id, cols, rows, mk, canAdd) {
    var tb = el("table", { id: id }); var hr = el("tr"); cols.forEach(function (c) { hr.appendChild(el("th", { text: c })); }); hr.appendChild(el("th")); tb.appendChild(hr);
    function add(r) { var tr = mk(r || {}); var x = el("button", { type: "button", cls: "btn red sm", text: "✕" }); x.onclick = function () { tr.remove(); }; tr.appendChild(el("td", {}, [canAdd === false ? null : x])); tb.appendChild(tr); return tr; }
    (rows || []).forEach(add);
    var w = el("div", {}, [tb]);
    if (canAdd !== false) { var addBtn = el("button", { type: "button", cls: "btn ghost sm", text: "＋ Satır ekle" }); addBtn.onclick = function () { add(); }; w.appendChild(addBtn); }
    w.add = add; return w;
  }
  function td(child, cls) { return el("td", cls ? { cls: cls } : {}, [child]); }
  function tin(name, v, type, ph) { var i = el("input", { "data-k": name, type: type || "text", placeholder: ph || "" }); i.value = v == null ? "" : v; return i; }
  function tsel(name, v, opts) { var s = el("select", { "data-k": name }); opts.forEach(function (o) { var op = el("option", { value: o[0], text: o[1] }); if (o[0] === (v || "")) op.selected = true; s.appendChild(op); }); return s; }

  // ---------------- görsel yükleme (Google Drive) ----------------
  function resize(file, max, type) {
    return new Promise(function (ok, no) {
      if (file.type === "image/svg+xml") { var r0 = new FileReader(); r0.onload = function () { ok({ b64: String(r0.result).split(",")[1], mime: file.type }); }; r0.readAsDataURL(file); return; }
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas");
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        var d = c.toDataURL(type, 0.86); ok({ b64: d.split(",")[1], mime: type });
      };
      img.onerror = function () { no("bad_type"); }; img.src = url;
    });
  }
  function uploader(kind, onUrl) {
    var f = el("input", { type: "file", accept: "image/png,image/jpeg,image/webp,image/svg+xml", hidden: "hidden" });
    var b = el("button", { type: "button", cls: "btn ghost sm", text: kind === "logo" ? "⬆ Logo yükle" : "⬆ Fotoğraf yükle" });
    var st = el("span", { cls: "hint" });
    b.onclick = function () { f.click(); };
    f.onchange = function () {
      var file = f.files[0]; if (!file) return;
      if (file.size > 15e6) { st.textContent = errText("too_big"); return; }
      st.textContent = "Yükleniyor…"; b.disabled = true;
      resize(file, kind === "logo" ? 400 : 1600, kind === "logo" ? "image/png" : "image/jpeg")
        .then(function (r) { return api("upload", { b64: r.b64, mime: r.mime, name: (cur ? cur.id : "x") + "-" + kind + "-" + Date.now(), uni: cur && cur.id, kind: kind }); })
        .then(function (j) { st.textContent = "✓ Yüklendi"; onUrl(j.url); })
        .catch(function (e) { st.textContent = "⚠ " + errText(e); })
        .then(function () { b.disabled = false; f.value = ""; });
    };
    return el("span", { cls: "up" }, [b, f, st]);
  }

  // ---------------- üniversite formu ----------------
  function openUni(id) {
    var u = null; ALL.forEach(function (x) { if (x.id === id) u = x; }); if (!u) return;
    view = "unis"; cur = u; tabs();
    var ov = SRV.overrides[u.id] || {}, del = !!ov.deleted, edit = can("uni.edit");
    $("#emptyMsg").hidden = true; $("#bar").hidden = false; $("#msg").textContent = ""; $("#viewBtn").hidden = false;
    $("#viewBtn").href = "index.html#/uni/" + u.id;
    $("#saveBtn").hidden = !(edit || can("price.edit")); $("#saveBtn").textContent = "💾 Kaydet";
    $("#delBtn").hidden = !can("uni.delete"); $("#delBtn").textContent = del ? "↩ Geri al" : "🗑 Sil";
    var f = $("#ed"); f.hidden = false; f.innerHTML = ""; f.className = "";
    f.appendChild(el("h2", { text: u.name + (del ? " (silindi — sitede görünmüyor)" : "") }));
    var body = el("div", { cls: edit ? "" : "ro" }); f.appendChild(body);
    var c = u.contact || {};
    body.appendChild(sec("1. Temel bilgiler", [
      el("div", { cls: "g" }, [inp("name", "Resmî ad", u.name), sel("city", "İl", u.city, PROVINCES.map(function (p) { return [p, p]; })),
        sel("type", "Üniversite türü", u.type, [["devlet", "Devlet"], ["vakif", "Vakıf (özel)"]]), inp("founded", "Kuruluş yılı", u.founded, "number"),
        inp("website", "Resmî web sitesi", u.website, "url"), inp("intlSite", "Uluslararası ofis sayfası", u.intlSite, "url")]),
      el("div", { cls: "g2", style: "margin-top:10px" }, [inp("srcUrl", "Resmî kaynak bağlantısı (kayıt)", u.srcUrl, "url"), inp("checked", "Son doğrulama tarihi", u.checked, "date")]),
      el("div", { cls: "chks", style: "margin-top:12px" }, [chk("tmRecognized", "Türkmenistan listesinde (tanınıyor)", u.tmRecognized === true), chk("tmPayment", "Banka ile ödeme geçiyor", u.tmPayment)])
    ], true));
    // logo + fotoğraflar
    var logoIn = el("input", { name: "logo", type: "text" }); logoIn.value = u.logo || "";
    var logoPrev = el("img", { alt: "" }); if (u.logo) logoPrev.src = u.logo; else logoPrev.hidden = true;
    logoIn.oninput = function () { logoPrev.hidden = !logoIn.value; logoPrev.src = logoIn.value; };
    var phT = rowsTable("tPhotos", ["Görsel (link)", "Yazar / sahibi", "Lisans / izin", "Kaynak sayfası"], u.photos, function (p) {
      return el("tr", {}, [td(tin("src", p.src)), td(tin("author", p.author)), td(tin("license", p.license, "text", "örn. CC BY-SA 4.0 / üniversite izni")), td(tin("url", p.url, "url"))]);
    }, edit);
    body.appendChild(sec("2. Logo ve fotoğraflar", [
      el("label", {}, ["Logo (link)", logoIn]), el("div", { cls: "up" }, [logoPrev, edit ? uploader("logo", function (url) { logoIn.value = url; logoIn.oninput(); }) : null]),
      el("p", { cls: "hint", text: "Sadece gerçek, resmî veya kullanım izni olan görselleri yükleyin. Yüklenen dosyalar Google Drive'ınızda “Bilim Bridge Gorseller” klasörüne kaydedilir." }),
      phT, edit ? uploader("foto", function (url) { var tr = phT.add({ src: url, license: "Bilim Bridge / izinli" }); $("[data-k=author]", tr).focus(); }) : null
    ]));
    body.appendChild(sec("3. Eğitim düzeyi ve dili, bölüm grupları", [
      el("b", { cls: "h", text: "Eğitim düzeyleri" }), el("div", { cls: "chks" }, LEVELS.map(function (l) { return chk("lv." + l[0], l[1], (u.levels || []).indexOf(l[0]) > -1); })),
      el("br"), el("b", { cls: "h", text: "Eğitim dilleri" }), el("div", { cls: "chks" }, EDU_LANGS.map(function (l) { return chk("lg." + l[0], l[1], (u.langs || []).indexOf(l[0]) > -1); })),
      el("br"), el("b", { cls: "h", text: "Bölüm grupları (filtrede kullanılır)" }), el("div", { cls: "chks" }, Object.keys(GROUPS).map(function (g) { return chk("gr." + g, GROUPS[g], (u.programs || []).indexOf(g) > -1); }))
    ]));
    var pl = (u.pl || []).map(function (x) { return PN[x >> 2] + " | " + (x & 1 ? "önlisans" : "lisans") + (x & 2 ? " | EN" : ""); }).join("\n");
    var plT = el("textarea", { name: "progList", rows: 10 }); plT.value = pl;
    var faT = el("textarea", { name: "faculties", rows: 6 }); faT.value = (u.faculties || []).join("\n");
    body.appendChild(sec("4. Fakülteler ve bölümler", [
      el("label", {}, ["Fakülteler (her satıra bir tane)", faT]),
      el("label", { style: "margin-top:10px" }, [el("span", {}, ["Bölümler — her satır: ", el("code", { text: "Bölüm adı | lisans veya önlisans | EN" }), " (EN = İngilizce eğitim)"]), plT])
    ]));
    body.appendChild(sec("5. Tanıtım metni (çok dilli)", [langTexts("about", u.about, 3)]));
    var ad = u.admission || {};
    body.appendChild(sec("6. Uluslararası öğrenci kabul şartları (çok dilli)", [el("p", { cls: "hint", text: "Boş bırakılan dilde Türkçe metin gösterilir." }), langTexts("admission.text", ad.text, 4), srcFields("admission", ad)]));
    var sc = u.scholarships || {};
    body.appendChild(sec("7. Burslar (çok dilli)", [
      el("div", { cls: "chks" }, [chk("sct.full", "Tam burs (%100)", (sc.types || []).indexOf("full") > -1), chk("sct.partial", "Kısmi burs / indirim", (sc.types || []).indexOf("partial") > -1)]),
      el("br"), langTexts("scholarships.text", sc.text, 3), srcFields("scholarships", sc)]));
    var ap = u.application || {};
    body.appendChild(sec("8. Başvuru bilgileri (çok dilli)", [
      el("div", { cls: "g2" }, [inp("application.deadline", "Son başvuru tarihi (metin)", ap.deadline), inp("application.url", "Resmî başvuru sayfası", ap.url, "url")]),
      el("br"), langTexts("application.text", ap.text, 3), srcFields("application", ap)
    ]));
    // partner anlaşması (yalnızca gizli fiyatı görebilenler düzenler)
    if (can("price.partner")) {
      var pa = u.partner || {};
      body.appendChild(sec("9. Partner/acente anlaşması", [
        el("p", { cls: "hint", text: "Sadece YAZILI anlaşma varsa işaretleyin ve tarihi girin. Tarihsiz kayıt sitede partner olarak görünmez. İç not hiçbir zaman sitede yayınlanmaz." }),
        el("div", { cls: "chks" }, [chk("partner.on", "Yazılı partner anlaşması var", !!pa.since)]),
        el("div", { cls: "g2" }, [inp("partner.since", "Anlaşma tarihi", pa.since || "", "date")])
      ]));
    }
    if (can("price.official")) f.appendChild(priceSection(u));
    if (!edit) $$("input,select,textarea", body).forEach(function (i) { i.disabled = true; });
    renderList(); window.scrollTo(0, 0);
  }

  // ---------------- FİYATLAR: resmî / öğrenciye sunulan / partner (gizli) ----------------
  function priceSection(u) {
    var rows = (SRV.prices || []).filter(function (p) { return p.uni === u.id; });
    var stu = can("price.student"), par = can("price.partner"), ed = can("price.edit");
    var t = el("table", { id: "tPrices" });
    var g1 = el("tr"); g1.appendChild(el("th", { colspan: "3" }));
    g1.appendChild(el("th", { cls: "grp g-off", colspan: "5", text: "① Resmî üniversite ücreti" }));
    if (stu) g1.appendChild(el("th", { cls: "grp g-stu", text: "② Öğrenciye sunulan" }));
    if (par) g1.appendChild(el("th", { cls: "grp g-par", colspan: "2", text: "③ 🔒 Partner/acente (gizli)" }));
    g1.appendChild(el("th")); t.appendChild(g1);
    var hr = el("tr"); ["Akademik yıl", "Düzey", "Bölüm", "Ücret", "Para birimi", "Dönem", "Resmî kaynak bağlantısı", "Doğrulama tarihi"].concat(stu ? ["Fiyat"] : []).concat(par ? ["Fiyat", "İç not"] : []).concat([""]).forEach(function (h) { hr.appendChild(el("th", { text: h })); });
    t.appendChild(hr);
    function add(p) {
      p = p || {};
      var tr = el("tr", { "data-rid": p.rid || "" });
      tr.appendChild(td(tin("year", p.year, "text", "2027-2028"))); tr.appendChild(td(tsel("level", p.level, [["", "—"], ["prep", "Hazırlık"], ["associate", "Ön lisans"], ["bachelor", "Lisans"], ["master", "Y. lisans"], ["phd", "Doktora"]])));
      tr.appendChild(td(tin("program", p.program, "text", "Tümü / Tıp …")));
      tr.appendChild(td(tin("official", p.official, "number"))); tr.appendChild(td(tsel("currency", p.currency || "USD", [["USD", "USD"], ["EUR", "EUR"], ["TRY", "TRY"]])));
      tr.appendChild(td(tsel("period", p.period || "year", [["year", "Yıllık"], ["semester", "Dönemlik"], ["total", "Toplam"]])));
      tr.appendChild(td(tin("source", p.source, "url", "https://…"))); tr.appendChild(td(tin("checked", p.checked || "", "date")));
      if (stu) tr.appendChild(td(tin("student", p.student, "number"), "c-stu"));
      if (par) { tr.appendChild(td(tin("partner", p.partner, "number"), "c-par")); tr.appendChild(td(tin("note", p.note, "text"), "c-par")); }
      var x = el("button", { type: "button", cls: "btn red sm", text: "✕" }); x.onclick = function () { tr.remove(); };
      tr.appendChild(el("td", {}, [ed && (par || !p.rid) ? x : null]));
      if (!ed) $$("input,select", tr).forEach(function (i) { i.disabled = true; });
      t.appendChild(tr);
    }
    rows.forEach(add);
    var wrap = el("div", { cls: "ptab" }, [t]);
    var kids = [
      el("p", { cls: "hint", text: "Üç fiyat ayrı saklanır ve sitede HİÇBİRİ gösterilmez. ① Resmî ücret: üniversitenin yayınladığı ücret (kaynak bağlantısı ve doğrulama tarihiyle). ② Öğrenciye sunulan: öğrenciye yazılı olarak söyleyeceğiniz fiyat. ③ Partner/acente fiyatı: yalnızca Sahip ve Yönetici görür; Editör ve Danışmana sunucudan hiç gönderilmez." }),
      par ? null : el("div", { cls: "lock", text: "🔒 Partner/acente fiyatlarını görme yetkiniz yok." + (stu ? "" : " Öğrenciye sunulan fiyatı da göremezsiniz.") }),
      wrap
    ];
    if (ed) { var b = el("button", { type: "button", cls: "btn ghost sm", text: "＋ Fiyat satırı ekle" }); b.onclick = function () { add({ checked: today() }); }; kids.push(b); }
    return sec("💰 Ücretler (gizli — sadece panelde)", kids, true);
  }
  function collectPrices() {
    return $$("#tPrices tr[data-rid]").map(function (tr) {
      var o = { rid: tr.getAttribute("data-rid") || "" }; $$("[data-k]", tr).forEach(function (i) { o[i.getAttribute("data-k")] = i.value.trim(); });
      return o;
    }).filter(function (o) { return o.rid || o.year || o.official || o.student || o.partner; });
  }

  // ---------------- formu oku ----------------
  function val(n) { var e = $("[name='" + n + "']", $("#ed")); return e ? (e.type === "checkbox" ? e.checked : e.value.trim()) : null; }
  function texts(prefix) { var o = {}, any = false; LANGS.forEach(function (l) { var v = val(prefix + "." + l[0]); if (v) { o[l[0]] = v; any = true; } }); return any ? o : null; }
  function srcOf(prefix, base) { base.source = val(prefix + ".source") || undefined; base.sourceName = val(prefix + ".sourceName") || undefined; base.checked = val(prefix + ".checked") || undefined; return base; }
  function tableRows(id) {
    return $$("#" + id + " tr").slice(1).map(function (tr) { var o = {}; $$("[data-k]", tr).forEach(function (i) { if (i.value.trim()) o[i.getAttribute("data-k")] = i.value.trim(); }); return o; })
      .filter(function (o) { return Object.keys(o).length; });
  }
  function clean(o) { if (!o) return null; Object.keys(o).forEach(function (k) { if (o[k] === undefined || o[k] === null || o[k] === "") delete o[k]; }); return Object.keys(o).length ? o : null; }
  function collect() {
    var o = {};
    ["name", "city", "type", "website", "intlSite", "srcUrl", "checked"].forEach(function (k) { o[k] = val(k); });
    o.founded = val("founded") ? +val("founded") : null;
    o.tmRecognized = val("tmRecognized") ? true : null; o.tmPayment = !!val("tmPayment");
    o.logo = val("logo") || null;
    o.photos = tableRows("tPhotos").filter(function (p) { return p.src; }).map(function (p) { p.checked = p.checked || today(); return p; });
    o.levels = LEVELS.map(function (l) { return l[0]; }).filter(function (l) { return val("lv." + l); });
    o.langs = EDU_LANGS.map(function (l) { return l[0]; }).filter(function (l) { return val("lg." + l); });
    o.programs = Object.keys(GROUPS).filter(function (g) { return val("gr." + g); });
    o.faculties = (val("faculties") || "").split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
    o.progList = (val("progList") || "").split("\n").map(function (s) { return s.trim(); }).filter(Boolean).map(function (line) {
      var p = line.split("|").map(function (x) { return x.trim(); });
      return { name: p[0], level: /ön/i.test(p[1] || "") ? "associate" : "bachelor", en: /^en$/i.test(p[2] || "") };
    });
    o.about = texts("about");
    o.admission = clean(srcOf("admission", { text: texts("admission.text") }));
    var sct = ["full", "partial"].filter(function (k) { return val("sct." + k); });
    o.scholarships = clean(srcOf("scholarships", { text: texts("scholarships.text"), types: sct.length ? sct : undefined }));
    o.application = clean(srcOf("application", { text: texts("application.text"), deadline: val("application.deadline") || undefined, url: val("application.url") || undefined }));
    if (can("price.partner")) o.partner = val("partner.on") && val("partner.since") ? { since: val("partner.since") } : null;
    else if (cur && cur.partner) o.partner = cur.partner;
    var prev = SRV.overrides[cur.id]; if (prev && prev.deleted) { o.deleted = true; o.hidden = true; }
    return clean(o);
  }
  function warnings(o) {
    var w = [];
    [["admission", "Kabul şartları"], ["scholarships", "Burslar"], ["application", "Başvuru"]].forEach(function (x) {
      var d = o[x[0]]; if (d && (d.text || d.types || d.deadline || d.url) && (!d.source || !d.checked)) w.push(x[1]);
    });
    if (!o.srcUrl || !o.checked) w.push("Temel bilgiler (kaynak / doğrulama tarihi)");
    return w;
  }

  // ---------------- kaydet / sil ----------------
  $("#saveBtn").onclick = function () {
    if (view === "contacts") { saveContacts(); return; }
    if (!cur) return;
    var b = $("#saveBtn"), jobs = [], o = null;
    if (can("uni.edit")) {
      o = collect();
      if (!o || !o.name) { alert("Resmî ad boş olamaz."); return; }
      var w = warnings(o);
      if (w.length && !confirm("Şu bölümlerde resmî kaynak bağlantısı veya doğrulama tarihi eksik:\n• " + w.join("\n• ") + "\n\nKaynaksız bilgi sitede doğrulanmış gibi görünür. Yine de kaydedilsin mi?")) return;
    }
    b.disabled = true; $("#msg").textContent = "Kaydediliyor…";
    var p = Promise.resolve();
    if (o) p = p.then(function () { return api("saveUni", { id: cur.id, data: o, isNew: !!cur.isNew }); }).then(function () { SRV.overrides[cur.id] = o; for (var k in o) if (k !== "progList") cur[k] = o[k]; jobs.push("üniversite"); });
    if (can("price.edit") && $("#tPrices")) p = p.then(function () { return api("savePrices", { id: cur.id, rows: collectPrices() }); }).then(function (j) {
      SRV.prices = (SRV.prices || []).filter(function (x) { return x.uni !== cur.id; }).concat(j.prices || []); jobs.push("fiyatlar");
    });
    p.then(function () {
      try { localStorage.setItem("bb_pub_data", JSON.stringify({ overrides: SRV.overrides, contacts: SRV.contacts })); } catch (e) {}
      $("#msg").textContent = "✓ Kaydedildi (" + jobs.join(" + ") + ") · " + new Date().toLocaleTimeString("tr") + ". Sitede birkaç dakika içinde görünür.";
      openUni(cur.id); $("#msg").textContent = "✓ Kaydedildi (" + jobs.join(" + ") + ") · " + new Date().toLocaleTimeString("tr");
    }).catch(function (e) { $("#msg").textContent = "⚠ " + errText(e); }).then(function () { b.disabled = false; });
  };
  $("#delBtn").onclick = function () {
    if (!cur) return; var del = !!(SRV.overrides[cur.id] && SRV.overrides[cur.id].deleted);
    if (!del && !confirm("“" + cur.name + "” silinsin mi?\nSitede görünmez olur; kayıt ve geçmiş saklanır, “Silinenler” listesinden geri alınabilir.")) return;
    api(del ? "restoreUni" : "deleteUni", { id: cur.id }).then(function () {
      var o = SRV.overrides[cur.id] || {}; if (del) { delete o.deleted; delete o.hidden; } else { o.deleted = true; o.hidden = true; } SRV.overrides[cur.id] = o;
      try { localStorage.setItem("bb_pub_data", JSON.stringify({ overrides: SRV.overrides, contacts: SRV.contacts })); } catch (e) {}
      openUni(cur.id); $("#msg").textContent = del ? "↩ Geri alındı." : "🗑 Silindi (gizlendi).";
    }).catch(function (e) { $("#msg").textContent = "⚠ " + errText(e); });
  };
  $("#newBtn").onclick = function () {
    var name = prompt("Yeni üniversitenin resmî adı:"); if (!name) return;
    var id = name.toLocaleLowerCase("tr").replace(/ü/g, "u").replace(/ö/g, "o").replace(/ı/g, "i").replace(/ş/g, "s").replace(/ç/g, "c").replace(/ğ/g, "g")
      .replace(/üniversitesi|universitesi/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (!id || ALL.some(function (u) { return u.id === id; })) { alert("Bu kimlik zaten var: " + id); return; }
    var u = { id: id, name: name, city: "İstanbul", type: "vakif", programs: [], pl: [], faculties: [], levels: [], langs: [], photos: [], isNew: true };
    ALL.push(u); openUni(id); $("#msg").textContent = "Bilgileri doldurup Kaydet'e basın.";
  };
  $("#q").addEventListener("input", renderList); $("#lf").addEventListener("change", renderList);
  $("#outBtn").onclick = function () { api("logout").catch(function () {}).then(function () { TOKEN = ""; sessionStorage.removeItem("bb_adm_t"); loginScreen("Çıkış yapıldı."); }); };
  $("#pwBtn").onclick = function () { changePw(false); };
  window.addEventListener("hashchange", function () { var h = location.hash.replace("#", ""); if (ME && !ME.must && h && (!cur || cur.id !== h)) openUni(h); });

  // ---------------- iletişim ----------------
  var CT_FIELDS = [["whatsappNumber", "WhatsApp numarası", "+90 5XX XXX XX XX"], ["imoNumber", "IMO numarası", "+90 5XX XXX XX XX"],
    ["telegramUser", "Telegram kullanıcı adı (@ olmadan)", "ornek_kullanici"], ["instagram", "Instagram kullanıcı adı (@ olmadan)", "ornek_kullanici"],
    ["tiktok", "TikTok kullanıcı adı (@ olmadan)", "ornek_kullanici"], ["email", "Gmail / e-posta adresi", "ad@gmail.com"], ["workHours", "Çalışma saatleri", "09:00 – 21:00 (Aşgabat)"]];
  function panel(title) { cur = null; $("#emptyMsg").hidden = true; var f = $("#ed"); f.hidden = false; f.innerHTML = ""; f.appendChild(el("h2", { text: title })); $("#bar").hidden = true; return f; }
  function openContacts() {
    var f = panel("İletişim hesapları"); $("#bar").hidden = false; $("#viewBtn").hidden = true; $("#delBtn").hidden = true; $("#saveBtn").hidden = false; $("#msg").textContent = "";
    f.appendChild(el("p", { cls: "hint", text: "Sadece size ait numara ve hesapları yazın. Boş kanal sitede “henüz eklenmedi” olarak pasif görünür. Kaydedince sitede birkaç dakika içinde güncellenir." }));
    var g = el("div", { cls: "g2" }), base = window.BB_CONFIG || {};
    CT_FIELDS.forEach(function (x) { var i = el("input", { name: "ct." + x[0], placeholder: x[2] }); i.value = SRV.contacts[x[0]] != null ? SRV.contacts[x[0]] : (base[x[0]] || ""); g.appendChild(el("label", {}, [x[1], i])); });
    f.appendChild(el("fieldset", {}, [el("legend", { text: "Kanallar" }), g]));
  }
  function saveContacts() {
    var o = {}, bad = [];
    CT_FIELDS.forEach(function (x) {
      var v = (val("ct." + x[0]) || "").trim();
      if (/^(telegramUser|instagram|tiktok)$/.test(x[0])) v = v.replace(/^@/, "").replace(/^https?:\/\/[^/]+\/@?/, "").replace(/\/.*$/, "");
      if (/Number$/.test(x[0]) && v && v.replace(/\D/g, "").length < 8) bad.push(x[1]);
      if (x[0] === "email" && v && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) bad.push(x[1]);
      o[x[0]] = v;
    });
    if (bad.length) { alert("Kontrol edin: " + bad.join(", ")); return; }
    $("#msg").textContent = "Kaydediliyor…";
    api("saveContacts", { contacts: o }).then(function () { SRV.contacts = o; try { localStorage.setItem("bb_pub_data", JSON.stringify({ overrides: SRV.overrides, contacts: SRV.contacts })); } catch (e) {} $("#msg").textContent = "✓ İletişim hesapları kaydedildi."; })
      .catch(function (e) { $("#msg").textContent = "⚠ " + errText(e); });
  }

  // ---------------- geçmiş ----------------
  function openHistory() {
    var f = panel("Değişiklik geçmişi");
    f.appendChild(el("p", { cls: "hint", text: "Son 300 işlem. Yetkiniz olmayan gizli fiyat değerleri 🔒 olarak gösterilir." }));
    var q = el("input", { type: "search", placeholder: "Filtrele (kişi, üniversite, alan…)" }); f.appendChild(q);
    var box = el("div", { text: "Yükleniyor…" }); f.appendChild(box);
    api("history", { limit: 300 }).then(function (j) {
      function draw() {
        var s = q.value.trim().toLocaleLowerCase("tr"); box.innerHTML = "";
        var t = el("table", { cls: "htab" }); var hr = el("tr"); ["Tarih", "Kişi", "İşlem", "Kayıt", "Alan", "Eski", "Yeni"].forEach(function (h) { hr.appendChild(el("th", { text: h })); }); t.appendChild(hr);
        j.rows.filter(function (r) { return !s || JSON.stringify(r).toLocaleLowerCase("tr").indexOf(s) > -1; }).forEach(function (r) {
          var tr = el("tr");
          [new Date(r.t).toLocaleString("tr"), r.user, r.action, r.rec, r.field].forEach(function (v) { tr.appendChild(el("td", { text: String(v == null ? "" : v) })); });
          tr.children[1].appendChild(el("span", { cls: "badge " + r.role, text: " " + (ROLE_TR[r.role] || r.role) }));
          [r.old, r.neu].forEach(function (v) { tr.appendChild(el("td", { cls: "v", text: String(v == null ? "" : v).slice(0, 300) })); });
          t.appendChild(tr);
        });
        box.appendChild(t);
      }
      q.oninput = draw; draw();
    }).catch(function (e) { box.textContent = "⚠ " + errText(e); });
  }

  // ---------------- kullanıcılar (sadece sahip) ----------------
  function openStudents() {
    var f = panel("🧑‍🎓 Öğrenci hesapları");
    f.appendChild(el("p", { cls: "hint" }, ["Sitedeki “Giriş” düğmesinden kendi hesabını açan öğrenciler. Şifreleri kimse göremez (sen de). ",
      "Öğrenci şifresini unutursa: kimliğini doğrula → “Şifre sıfırla” → çıkan geçici şifreyi ona ilet; ilk girişte kendi şifresini belirler. ",
      "Başvuruların durumu yine Google Sheets → Basvurular → “Durum” sütunundan değişir; öğrenci kendi sayfasında görür."]));
    var q = el("input", { type: "search", placeholder: "Ara: ad, telefon, e-posta, hesap no" }); f.appendChild(q);
    var box = el("div", { text: "Yükleniyor…" }); f.appendChild(box);
    var LIST = [];
    function d(v) { var x = new Date(v); return v && !isNaN(x) ? x.toLocaleDateString("tr-TR") + " " + x.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }) : "—"; }
    function draw(temp) {
      box.innerHTML = "";
      if (temp) box.appendChild(el("div", { cls: "note" }, [el("b", { text: "Geçici şifre (" + temp.who + "): " }), el("span", { cls: "temp", text: temp.pw }), el("br"),
        el("span", { cls: "hint", text: "Sadece şimdi gösterilir. Öğrenciye iletin; telefon numarası veya e-postası + bu şifreyle girip kendi şifresini belirleyecek." })]));
      var w = q.value.trim().toLocaleLowerCase("tr"), rows = LIST.filter(function (s) { return !w || [s.id, s.name, s.phone, s.email].join(" ").toLocaleLowerCase("tr").indexOf(w) > -1; });
      box.appendChild(el("p", { cls: "hint", text: "Toplam " + LIST.length + " öğrenci" + (w ? " · gösterilen " + rows.length : "") }));
      if (!rows.length) { box.appendChild(el("p", { text: LIST.length ? "Eşleşen öğrenci yok." : "Henüz hesap açan öğrenci yok." })); return; }
      var wr = el("div", { style: "overflow-x:auto" }), t = el("table", { cls: "htab" }), hr = el("tr");
      ["Hesap no", "Ad Soyad", "Telefon", "E-posta", "Kayıt", "Son giriş", "Başvuru", "Aktif", ""].forEach(function (h) { hr.appendChild(el("th", { text: h })); }); t.appendChild(hr);
      rows.forEach(function (s) {
        var tr = el("tr"), ac = el("input", { type: "checkbox" }); ac.checked = s.active;
        ac.onchange = function () {
          if (!ac.checked && !confirm(s.name + " hesabı pasif yapılsın mı? Giriş yapamaz, açık oturumları kapanır.")) { ac.checked = true; return; }
          api("saveStudent", { id: s.id, active: ac.checked }).then(function (j) { LIST = j.students; draw(); }).catch(function (e) { alert(errText(e)); ac.checked = !ac.checked; });
        };
        var rs = el("button", { type: "button", cls: "btn ghost sm", text: "Şifre sıfırla" });
        rs.onclick = function () { if (!confirm(s.name + " için geçici şifre oluşturulsun mu? Eski şifresi geçersiz olur.")) return;
          api("saveStudent", { id: s.id, resetPassword: true }).then(function (j) { LIST = j.students; draw({ who: s.name, pw: j.temp }); }).catch(function (e) { alert(errText(e)); }); };
        [s.id, s.name, s.phone, s.email || "—", d(s.created), d(s.last), String(s.apps), ac, el("span", {}, [rs, s.hasTemp ? el("small", { cls: "hint", text: " geçici şifre bekliyor" }) : null])].forEach(function (x) { tr.appendChild(el("td", {}, [typeof x === "string" ? el("span", { text: x }) : x])); });
        t.appendChild(tr);
      });
      wr.appendChild(t); box.appendChild(wr);
    }
    q.oninput = function () { draw(); };
    api("students").then(function (j) { LIST = j.students || []; draw(); }).catch(function (e) { box.textContent = "⚠ " + errText(e); });
  }
  function openUsers() {
    var f = panel("Ekip: panel kullanıcıları ve roller (öğrenciler için değil)");
    f.appendChild(el("div", { cls: "note" }, [
      el("b", { text: "Roller: " }), el("br"),
      "• Sahip: her şey + kullanıcı yönetimi.", el("br"),
      "• Yönetici: üniversite ekle/düzenle/sil, tüm fiyatlar (partner dahil), iletişim, geçmiş.", el("br"),
      "• Editör: üniversite içeriği ve resmî ücret. Öğrenci ve partner fiyatlarını GÖRMEZ.", el("br"),
      "• Danışman: sadece görüntüler; resmî ücret ve öğrenciye sunulan fiyatı görür, partner fiyatını GÖRMEZ."
    ]));
    var box = el("div", { text: "Yükleniyor…" }); f.appendChild(box);
    function draw(list, temp) {
      box.innerHTML = "";
      if (temp) box.appendChild(el("div", { cls: "note" }, [el("b", { text: "Geçici şifre (" + temp.email + "): " }), el("span", { cls: "temp", text: temp.pw }), el("br"),
        el("span", { cls: "hint", text: "Bu şifre sadece şimdi gösterilir. Kişiye güvenli bir yoldan iletin; ilk girişte kendi şifresini belirleyecek." })]));
      var t = el("table", { cls: "htab" }); var hr = el("tr"); ["E-posta", "Ad", "Rol", "Aktif", "Durum", ""].forEach(function (h) { hr.appendChild(el("th", { text: h })); }); t.appendChild(hr);
      list.forEach(function (u) {
        var tr = el("tr"), nm = el("input", { type: "text" }); nm.value = u.name || "";
        var rl = el("select"); ["sahip", "yonetici", "editor", "danisman"].forEach(function (r) { var o = el("option", { value: r, text: ROLE_TR[r] }); if (r === u.role) o.selected = true; rl.appendChild(o); });
        var ac = el("input", { type: "checkbox" }); ac.checked = u.active;
        var sv = el("button", { type: "button", cls: "btn sm", text: "Kaydet" }), rs = el("button", { type: "button", cls: "btn ghost sm", text: "Şifre sıfırla" });
        function save(reset) { api("saveUser", { email: u.email, name: nm.value, role: rl.value, active: ac.checked, resetPassword: reset }).then(function (j) { draw(j.users, j.temp ? { email: u.email, pw: j.temp } : null); }).catch(function (e) { alert(errText(e)); }); }
        sv.onclick = function () { save(false); }; rs.onclick = function () { if (confirm(u.email + " için yeni geçici şifre oluşturulsun mu? Eski şifresi geçersiz olur.")) save(true); };
        [el("span", { text: u.email }), nm, rl, ac, el("span", { cls: "hint", text: u.hasPass ? "Şifre belirlendi" : u.hasTemp ? "Geçici şifre bekliyor" : "—" }), el("span", {}, [sv, rs])].forEach(function (x) { tr.appendChild(el("td", {}, [x])); });
        t.appendChild(tr);
      });
      box.appendChild(t);
      var em = el("input", { type: "email", placeholder: "yeni@ornek.com" }), nm2 = el("input", { type: "text", placeholder: "Ad Soyad" });
      var rl2 = el("select"); ["editor", "danisman", "yonetici", "sahip"].forEach(function (r) { rl2.appendChild(el("option", { value: r, text: ROLE_TR[r] })); });
      var ad = el("button", { type: "button", cls: "btn", text: "＋ Kullanıcı ekle" });
      ad.onclick = function () { api("saveUser", { email: em.value.trim(), name: nm2.value.trim(), role: rl2.value, active: true }).then(function (j) { draw(j.users, { email: em.value.trim(), pw: j.temp }); }).catch(function (e) { alert(errText(e)); }); };
      box.appendChild(el("fieldset", {}, [el("legend", { text: "Yeni kullanıcı" }), el("div", { cls: "g" }, [el("label", {}, ["E-posta", em]), el("label", {}, ["Ad", nm2]), el("label", {}, ["Rol", rl2])]), el("br"), ad]));
    }
    api("users").then(function (j) { draw(j.users); }).catch(function (e) { box.textContent = "⚠ " + errText(e); });
  }

  // ---------------- başlat ----------------
  if (TOKEN) api("me").then(function (j) { ME = j.me; boot(); }).catch(function (e) { if (e === "must_change") changePw(true); else if (e !== "auth") loginScreen(errText(e)); });
  else loginScreen();
})();
