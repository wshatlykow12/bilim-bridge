// =====================================================
//  BILIM BRIDGE — PROGRAM YÖNETİMİ (programlar-yonetim.html)
//  Firestore: programs/<slug> (program düzeltmesi / yeni program), progcats/<key> (alan adları, görsel)
//  Yazma yetkisini sayfa değil firestore.rules → isAdmin() denetler. Fiyat GİRİLMEZ (yalnızca genel ücret açıklaması).
//  Üniversite ↔ program bağlantısı ortak üniversite verisinden (YÖK Atlas) gelir; burada yalnızca EK bağlantı / gizleme yapılır.
// =====================================================
(function () {
  "use strict";
  var FB = window.BB_FB, $ = function (s, r) { return (r || document).querySelector(s); };
  var LANGS = [["tr", "Türkçe"], ["en", "English"], ["ru", "Русский"], ["tk", "Türkmen"], ["ar", "العربية"]];
  var LV = { associate: "Ön lisans", bachelor: "Lisans", master: "Yüksek lisans", phd: "Doktora" };
  var U = (window.BB_UNIVERSITIES || []).slice().sort(function (a, b) { return a.name.localeCompare(b.name, "tr"); });
  var app = $("#app"), OV = {}, XC = {}, D = null, q = "", onlyEdited = false;
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function opt(v, t) { var o = document.createElement("option"); o.value = v; o.textContent = t; return o; }
  function norm(s) { return String(s || "").toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function today() { return new Date().toISOString().slice(0, 10); }
  if (!FB || !window.BB_PROGS) { app.textContent = "Ayar dosyaları yüklenemedi."; return; }

  // ---------------- giriş (sohbet paneliyle aynı yönetici hesabı) ----------------
  function login(msg) {
    app.innerHTML = "";
    var c = el("div", "card login"); app.appendChild(c);
    c.appendChild(el("h1", null, "🎓 Bilim Bridge — Program yönetimi"));
    c.appendChild(el("p", "muted", "Yalnızca yönetici. Sohbet panelinde kullandığın Gmail adresi ve panel şifresiyle gir."));
    var f = el("form"), em = el("input"), pw = el("input"), b = el("button", "btn", "Giriş yap"), out = el("p", "msg");
    em.type = "email"; em.autocomplete = "username"; em.placeholder = "Gmail adresin"; em.required = true;
    pw.type = "password"; pw.autocomplete = "current-password"; pw.placeholder = "Panel şifresi"; pw.required = true; b.type = "submit";
    [em, pw, b].forEach(function (x) { f.appendChild(x); }); c.appendChild(f); c.appendChild(out);
    if (msg) out.textContent = msg;
    var h = el("p", "muted small"); h.appendChild(document.createTextNode("Panel hesabın yoksa önce ")); var a = el("a", null, "sohbet panelinden"); a.href = "sohbet.html"; h.appendChild(a); h.appendChild(document.createTextNode(" oluştur ve e-postanı onayla.")); c.appendChild(h);
    f.onsubmit = function (e) {
      e.preventDefault(); b.disabled = true; out.textContent = "";
      FB.signIn(em.value.trim().toLowerCase(), pw.value).then(start, function (er) { b.disabled = false; out.textContent = er === "bad_login" ? "E-posta ya da şifre hatalı." : er === "locked" ? "Çok fazla deneme. Biraz bekle." : "Bağlanılamadı (" + er + ")."; });
    };
  }
  function start() {
    app.innerHTML = ""; app.appendChild(el("p", "pad muted", "Yükleniyor…"));
    Promise.all([FB.list("programs", 300), FB.list("progcats", 100)]).then(function (r) {
      OV = {}; XC = {}; r[0].forEach(function (d) { OV[d._id] = d; }); r[1].forEach(function (d) { XC[d._id] = d; });
      D = window.BB_PROGS.setOv(OV, XC); main();
    }, function (e) { login("Veriler okunamadı (" + e + ")."); });
  }
  function reload(then) { return Promise.all([FB.list("programs", 300), FB.list("progcats", 100)]).then(function (r) { OV = {}; XC = {}; r[0].forEach(function (d) { OV[d._id] = d; }); r[1].forEach(function (d) { XC[d._id] = d; }); D = window.BB_PROGS.setOv(OV, XC); try { localStorage.removeItem("bb_prog_ov"); } catch (e) {} if (then) then(); }); }
  function errText(e) { return e === "denied" ? "Yetki yok: bu hesap yönetici değil ya da e-posta onaylanmadı." : e === "st_auth" ? "Oturum doldu, yeniden giriş yap." : "Kaydedilemedi (" + e + ")."; }

  // ---------------- ana ekran ----------------
  var tab = "list";
  function main() {
    app.innerHTML = "";
    var top = el("div", "top"); top.appendChild(el("b", null, "🎓 Program yönetimi"));
    [["list", "Programlar"], ["cats", "Eğitim alanları"], ["help", "Nasıl çalışır?"]].forEach(function (x) { var b = el("button", "tab" + (tab === x[0] ? " on" : ""), x[1]); b.type = "button"; b.onclick = function () { tab = x[0]; main(); }; top.appendChild(b); });
    var sp = el("span", "grow"); top.appendChild(sp);
    var site = el("a", "btn btn-sm btn-ghost", "Siteyi aç ↗"); site.href = "index.html#/programs"; site.target = "_blank"; top.appendChild(site);
    var out = el("button", "btn btn-sm btn-ghost", "Çıkış"); out.type = "button"; out.onclick = function () { FB.signOut(); login(); }; top.appendChild(out);
    app.appendChild(top);
    var body = el("div", "pad body"); app.appendChild(body);
    if (tab === "list") list(body); else if (tab === "cats") catsView(body); else help(body);
  }
  function help(box) {
    var c = el("div", "card");
    ["• Program listesi ve hangi üniversitenin hangi programı sunduğu YÖK Atlas 2025 verisinden (js/universities-all.js) gelir. Aynı üniversite bilgisi tekrar girilmez; sitedeki 'Üniversiteyi İncele' düğmesi mevcut üniversite sayfasını açar.",
     "• Burada yaptığın her değişiklik Firestore'a (programs koleksiyonu) kaydedilir ve sitede en geç bir sonraki açılışta görünür. Sitenin yeniden yüklenmesi gerekmez.",
     "• Yüksek lisans / doktora: programı aç → 'Ek düzey' kısmında işaretle ve 'Ek üniversite bağlantıları'na üniversiteyi bu düzeyle ekle. Eklenmeyen düzeyler sitede 'Veri bekleniyor' görünür.",
     "• Görsel: Firebase ücretsiz planında dosya yükleme (Storage) yok. Görseli https:// ile başlayan bir adrese koy ve adresi yapıştır. Boş bırakırsan marka renklerindeki ikon kullanılır.",
     "• Ücret alanına yalnızca doğrulanmış ve yazılı kaynağı olan genel açıklama yaz. Anlaşmalı fiyat buraya YAZILMAZ; fiyat öğrenciye yalnızca mesaj taslağıyla sorulur.",
     "• Her program için kaynak, kaynak bağlantısı ve son doğrulama tarihi doldur. Bilgi yoksa alanı boş bırak: sitede 'Bilgi doğrulanıyor' yazar.",
     "• Sil: kendi eklediğin program tamamen silinir. YÖK listesindeki bir program silinemez, yalnızca gizlenir (YÖK verisi her güncellemede geri gelir)."].forEach(function (s) { c.appendChild(el("p", null, s)); });
    box.appendChild(c);
  }

  // ---------------- program listesi ----------------
  function list(box) {
    var bar = el("div", "bar");
    var qi = el("input"); qi.type = "search"; qi.placeholder = "Program ara…"; qi.value = q; bar.appendChild(qi);
    var ch = el("label", "chk"); var ci = el("input"); ci.type = "checkbox"; ci.checked = onlyEdited; ch.appendChild(ci); ch.appendChild(document.createTextNode(" Yalnızca düzenlenenler")); bar.appendChild(ch);
    var nb = el("button", "btn", "+ Yeni program"); nb.type = "button"; nb.onclick = function () { edit(null); }; bar.appendChild(nb);
    box.appendChild(bar);
    var cnt = el("p", "muted"); box.appendChild(cnt);
    var tb = el("div", "rows"); box.appendChild(tb);
    function draw() {
      var nq = norm(q), rows = D.all.slice();
      Object.keys(OV).forEach(function (s) { if (!D.bySlug[s]) rows.push({ slug: s, name: OV[s].name || s, n: 0, cat: OV[s].cat || "other", ov: OV[s], gone: true }); });
      rows = rows.filter(function (p) { return (!nq || norm(p.name).indexOf(nq) > -1) && (!onlyEdited || OV[p.slug]); })
        .sort(function (a, b) { return (OV[b.slug] ? 1 : 0) - (OV[a.slug] ? 1 : 0) || b.n - a.n; });
      cnt.textContent = rows.length + " program";
      tb.innerHTML = "";
      rows.slice(0, 200).forEach(function (p) {
        var r = el("button", "row"); r.type = "button";
        var o = OV[p.slug];
        r.appendChild(el("b", null, p.name));
        r.appendChild(el("span", "muted", " · " + (p.n || 0) + " üniversite · " + catLabel(p.cat)));
        if (o) r.appendChild(el("span", "pill", o.hidden || o.deleted ? "gizli" : "düzenlendi"));
        if (o && o.verified) r.appendChild(el("span", "pill ok", "doğrulandı " + o.verified));
        r.onclick = function () { edit(p.slug); };
        tb.appendChild(r);
      });
      if (rows.length > 200) tb.appendChild(el("p", "muted", "İlk 200 gösteriliyor — aramayı daralt."));
    }
    qi.oninput = function () { q = qi.value; draw(); }; ci.onchange = function () { onlyEdited = ci.checked; draw(); };
    draw();
  }
  function catLabel(k) { for (var i = 0; i < D.cats.length; i++) if (D.cats[i].k === k) return D.cats[i].n.tr || k; return k; }

  // ---------------- program düzenleme ----------------
  function langBox(title, val, rows, hint) {   // 5 dilde metin alanı (sekme)
    var w = el("fieldset", "lbox"); w.appendChild(el("legend", null, title)); if (hint) w.appendChild(el("p", "muted small", hint));
    var tabs = el("div", "ltabs"), areas = {};
    LANGS.forEach(function (l, i) {
      var b = el("button", "ltab" + (i ? "" : " on"), l[1]); b.type = "button";
      var a = el(rows > 1 ? "textarea" : "input"); if (rows > 1) a.rows = rows; a.value = (val && val[l[0]]) || ""; a.hidden = !!i; a.dir = l[0] === "ar" ? "rtl" : "ltr";
      b.onclick = function () { tabs.querySelectorAll(".ltab").forEach(function (x) { x.classList.remove("on"); }); b.classList.add("on"); Object.keys(areas).forEach(function (k) { areas[k].hidden = k !== l[0]; }); };
      a.oninput = function () { b.classList.toggle("has", !!a.value.trim()); }; if (a.value.trim()) b.classList.add("has");
      tabs.appendChild(b); areas[l[0]] = a;
    });
    w.appendChild(tabs); LANGS.forEach(function (l) { w.appendChild(areas[l[0]]); });
    w.get = function () { var o = {}, any = false; LANGS.forEach(function (l) { var v = areas[l[0]].value.trim(); if (v) { o[l[0]] = v.slice(0, 4000); any = true; } }); return any ? o : null; };
    return w;
  }
  function field(lbl, inp, hint) { var l = el("label", "fld"); l.appendChild(el("span", null, lbl)); l.appendChild(inp); if (hint) l.appendChild(el("small", "muted", hint)); return l; }
  function edit(s) {
    var body = $(".body"); body.innerHTML = "";
    var p = s ? D.bySlug[s] : null, o = JSON.parse(JSON.stringify((s && OV[s]) || {})), isNew = !s, custom = isNew || (p && p.custom) || (!p && o.name);
    var f = D.feat[p ? p.name : ""] || {};
    var back = el("button", "btn btn-ghost btn-sm", "← Listeye dön"); back.type = "button"; back.onclick = function () { main(); }; body.appendChild(back);
    body.appendChild(el("h2", null, isNew ? "Yeni program" : (p ? p.name : o.name || s)));
    if (p) body.appendChild(el("p", "muted", "YÖK verisi: " + p.n + " üniversite · " + Object.keys(p.cities).length + " şehir · adres: #/program/" + p.slug));
    var form = el("form", "card grid"); body.appendChild(form);

    var nm = el("input"); nm.maxLength = 120; nm.value = o.name || (p ? p.name : ""); nm.disabled = !custom;
    form.appendChild(field("Programın resmî (Türkçe) adı", nm, custom ? "Yeni program: YÖK'teki resmî adı yaz." : "YÖK programı — ad değiştirilemez, aşağıdan çevirisini gir."));
    var cat = el("select"); D.cats.forEach(function (c) { cat.appendChild(opt(c.k, c.n.tr || c.k)); }); cat.value = o.cat || (p ? p.cat : "other");
    form.appendChild(field("Eğitim alanı", cat));
    var names = langBox("Program adı (çeviriler)", o.names || f.n, 1, "Boş dil → Türkçe ad gösterilir."); form.appendChild(names);
    var short = langBox("Kısa açıklama (kartta)", o.short || null, 2, f.d ? "Boşsa hazır genel açıklama kullanılır." : "Boşsa alan adı + üniversite sayısı yazılır."); form.appendChild(short);
    var img = el("input"); img.type = "url"; img.placeholder = "https://…"; img.value = o.img || "";
    form.appendChild(field("Görsel adresi (isteğe bağlı)", img, "Yalnızca https:// adres. Boşsa marka renklerindeki ikon."));
    var dur = el("input"); dur.type = "number"; dur.min = 1; dur.max = 12; dur.value = o.dur || "";
    form.appendChild(field("Eğitim süresi (yıl) — boşsa YÖK standardı", dur, p ? "Şu an: " + Object.keys(p.durs).join(" / ") + " yıl" : ""));
    var durNote = langBox("Süre notu", o.durNote, 2); form.appendChild(durNote);

    var lvw = el("fieldset", "lbox"); lvw.appendChild(el("legend", null, "Ek eğitim düzeyi / dil"));
    var lvc = {}; Object.keys(LV).forEach(function (k) { var l = el("label", "chk"); var c = el("input"); c.type = "checkbox"; c.checked = (o.levels || []).indexOf(k) > -1; if (p && p.lv[k] && !(o.levels || []).length) { c.checked = false; } lvc[k] = c; l.appendChild(c); l.appendChild(document.createTextNode(" " + LV[k] + (p && p.lv[k] ? " (YÖK'te var)" : ""))); lvw.appendChild(l); });
    var lgc = {}; [["tr", "Türkçe"], ["en", "İngilizce"], ["other", "Diğer dil"]].forEach(function (x) { var l = el("label", "chk"); var c = el("input"); c.type = "checkbox"; c.checked = (o.langs || []).indexOf(x[0]) > -1; lgc[x[0]] = c; l.appendChild(c); l.appendChild(document.createTextNode(" " + x[1] + (p && p.lg[x[0]] ? " (YÖK'te var)" : ""))); lvw.appendChild(l); });
    lvw.appendChild(el("p", "muted small", "YÖK'te olanlar zaten gösterilir; burada yalnızca EK düzey/dil işaretle (ör. yüksek lisans)."));
    form.appendChild(lvw);

    // ek üniversite bağlantıları (ortak üniversite verisinden seçilir)
    var uw = el("fieldset", "lbox"); uw.appendChild(el("legend", null, "Ek üniversite bağlantıları"));
    uw.appendChild(el("p", "muted small", "YÖK listesinde olmayan bağlantılar (ör. yüksek lisans). Üniversite sitedeki mevcut kaydından seçilir — yeni üniversite bilgisi girilmez."));
    var ul = el("div", "links"); uw.appendChild(ul);
    var links = (o.unis || []).map(function (x) { return typeof x === "string" ? { id: x, lvl: "bachelor", lng: "tr" } : x; });
    function drawLinks() {
      ul.innerHTML = "";
      links.forEach(function (x, i) {
        var u = U.filter(function (z) { return z.id === x.id; })[0];
        var r = el("div", "lrow"); r.appendChild(el("span", null, (u ? u.name + " (" + u.city + ")" : x.id) + " · " + LV[x.lvl] + " · " + x.lng.toUpperCase()));
        var d = el("button", "btn btn-sm btn-ghost", "Kaldır"); d.type = "button"; d.onclick = function () { links.splice(i, 1); drawLinks(); }; r.appendChild(d); ul.appendChild(r);
      });
    }
    drawLinks();
    var add = el("div", "lrow add");
    var us = el("select"); us.appendChild(opt("", "Üniversite seç…")); U.forEach(function (u) { us.appendChild(opt(u.id, u.name + " — " + u.city)); });
    var ls = el("select"); Object.keys(LV).forEach(function (k) { ls.appendChild(opt(k, LV[k])); }); ls.value = "master";
    var lg = el("select"); [["tr", "Türkçe"], ["en", "İngilizce"], ["other", "Diğer"]].forEach(function (x) { lg.appendChild(opt(x[0], x[1])); });
    var ab = el("button", "btn btn-sm", "Ekle"); ab.type = "button"; ab.onclick = function () { if (!us.value) return; links.push({ id: us.value, lvl: ls.value, lng: lg.value }); drawLinks(); };
    [us, ls, lg, ab].forEach(function (x) { add.appendChild(x); }); uw.appendChild(add);
    form.appendChild(uw);
    var off = (o.unisOff || []).slice();
    if (p && p.unis.length) {
      var ow = el("details", "lbox"); ow.appendChild(el("summary", null, "YÖK listesindeki üniversiteler (" + p.unis.length + ") — yanlış olanı gizle"));
      p.unis.concat(U.filter(function (u) { return off.indexOf(u.id) > -1 && !p.uset[u.id]; }).map(function (u) { return { u: u }; })).forEach(function (e) {
        var l = el("label", "chk"); var c = el("input"); c.type = "checkbox"; c.checked = off.indexOf(e.u.id) > -1;
        c.onchange = function () { var i = off.indexOf(e.u.id); if (c.checked && i < 0) off.push(e.u.id); if (!c.checked && i > -1) off.splice(i, 1); };
        l.appendChild(c); l.appendChild(document.createTextNode(" gizle: " + e.u.name + " (" + e.u.city + ")")); ow.appendChild(l);
      });
      form.appendChild(ow);
    }

    var about = langBox("Program hakkında (genel)", o.about || f.a, 4); form.appendChild(about);
    var content = langBox("Öğrenim içeriği (genel)", o.content, 3); form.appendChild(content);
    var courses = langBox("Örnek dersler (her satır bir ders)", o.courses || (f.c ? toLines(f.c) : null), 6); form.appendChild(courses);
    var adm = langBox("Programa özel ek kabul şartları (her satır bir madde)", o.admission, 4, "Genel uluslararası öğrenci şartları sitede zaten var. Buraya yalnızca bu programa özgü doğrulanmış şartları yaz."); form.appendChild(adm);
    var docs = langBox("Ek belgeler (her satır bir belge)", o.docs, 3); form.appendChild(docs);
    var car = langBox("Kariyer alanları (her satır bir madde)", o.careers || (f.k ? toLines(f.k) : null), 4); form.appendChild(car);
    var lic = langBox("Mesleki lisans / önemli not", o.licence || f.l, 3, "Meslek için gereken ek lisans/sınav şartlarını yanıltmadan yaz."); form.appendChild(lic);
    var fees = langBox("Ücret bilgisi (yalnızca doğrulanmış genel açıklama — fiyat yazma)", o.fees, 3); form.appendChild(fees);
    var sch = langBox("Burs bilgisi (doğrulanmış)", o.sch, 3); form.appendChild(sch);
    var so = el("select"); [["", "Otomatik (üniversite verisinden)"], ["yes", "Burs imkânı var (doğrulandı)"], ["no", "Burs bilgisi doğrulanmadı"]].forEach(function (x) { so.appendChild(opt(x[0], x[1])); });
    so.value = o.schOk === true ? "yes" : o.schOk === false ? "no" : ""; form.appendChild(field("Burs filtresi", so));
    var src = el("input"); src.maxLength = 200; src.value = o.src || ""; src.placeholder = "ör. Üniversitenin uluslararası öğrenci sayfası";
    form.appendChild(field("Veri kaynağı", src, "Boşsa: YÖK Atlas 2025 veri seti"));
    var srcUrl = el("input"); srcUrl.type = "url"; srcUrl.placeholder = "https://…"; srcUrl.value = o.srcUrl || ""; form.appendChild(field("Kaynak bağlantısı", srcUrl));
    var ver = el("input"); ver.type = "date"; ver.value = o.verified || ""; form.appendChild(field("Son doğrulama tarihi", ver));
    var vb = el("button", "btn btn-sm btn-ghost", "Bugün"); vb.type = "button"; vb.onclick = function () { ver.value = today(); }; form.appendChild(vb);
    var hid = el("label", "chk"); var hc = el("input"); hc.type = "checkbox"; hc.checked = !!o.hidden; hid.appendChild(hc); hid.appendChild(document.createTextNode(" Sitede gizle")); form.appendChild(hid);
    var fe = el("label", "chk"); var fc = el("input"); fc.type = "checkbox"; fc.checked = o.featured != null ? !!o.featured : !!f.n; fe.appendChild(fc); fe.appendChild(document.createTextNode(" Öne çıkan program")); form.appendChild(fe);

    var msg = el("p", "msg"); var acts = el("div", "acts");
    var save = el("button", "btn", "Kaydet"); save.type = "submit"; acts.appendChild(save);
    if (s && OV[s]) { var rv = el("button", "btn btn-ghost", custom ? "Programı sil" : "Düzenlemeleri geri al (YÖK verisine dön)"); rv.type = "button"; rv.onclick = function () {
      if (!confirm(custom ? "Bu program tamamen silinsin mi? Geri alınamaz." : "Bu programdaki tüm düzenlemeler silinsin mi?")) return;
      FB.del("programs/" + s).then(function () { return reload(main); }, function (e) { msg.textContent = errText(e); });
    }; acts.appendChild(rv); }
    if (p && !custom && !(s && OV[s] && OV[s].hidden)) { var hb = el("button", "btn btn-ghost", "Sil (gizle)"); hb.type = "button"; hb.onclick = function () { hc.checked = true; save.click(); }; acts.appendChild(hb); }
    form.appendChild(acts); form.appendChild(msg);

    form.onsubmit = function (e) {
      e.preventDefault(); msg.textContent = "";
      var name = nm.value.trim(), slug = s || window.BB_PROGS.slug(name);
      if (isNew) { if (name.length < 2) { msg.textContent = "Program adını yaz."; return; } if (D.bySlug[slug] || OV[slug]) { msg.textContent = "Bu adla program zaten var: listeden aç."; return; } }
      if (!/^[a-z0-9-]{2,80}$/.test(slug)) { msg.textContent = "Bu ad adrese çevrilemedi (Latin harf kullan)."; return; }
      var iu = img.value.trim(), su = srcUrl.value.trim();
      if (iu && !/^https:\/\//i.test(iu)) { msg.textContent = "Görsel adresi https:// ile başlamalı."; return; }
      if (su && !/^https:\/\//i.test(su)) { msg.textContent = "Kaynak bağlantısı https:// ile başlamalı."; return; }
      var d = { updated: new Date() };
      if (custom) d.name = name;
      if (cat.value !== (p ? p.cat : "")) d.cat = cat.value; else if (o.cat) d.cat = cat.value;
      var put = function (k, v) { if (v != null && v !== "" && !(Array.isArray(v) && !v.length)) d[k] = v; };
      put("names", diff(names.get(), f.n)); put("short", short.get()); put("img", iu); put("durNote", durNote.get());
      if (Number(dur.value) > 0) d.dur = Math.min(12, Math.round(Number(dur.value)));
      put("levels", Object.keys(lvc).filter(function (k) { return lvc[k].checked; }));
      put("langs", Object.keys(lgc).filter(function (k) { return lgc[k].checked; }));
      put("unis", links); put("unisOff", off);
      put("about", diff(about.get(), f.a)); put("content", content.get()); put("courses", diff(courses.get(), f.c ? toLines(f.c) : null)); put("admission", adm.get()); put("docs", docs.get());
      put("careers", diff(car.get(), f.k ? toLines(f.k) : null)); put("licence", diff(lic.get(), f.l)); put("fees", fees.get()); put("sch", sch.get());
      if (so.value) d.schOk = so.value === "yes";
      put("src", src.value.trim().slice(0, 200)); put("srcUrl", su); put("verified", ver.value);
      if (hc.checked) d.hidden = true;
      if (fc.checked !== !!f.n) d.featured = fc.checked;
      save.disabled = true; msg.textContent = "Kaydediliyor…";
      FB.set("programs/" + slug, d).then(function () { return reload(function () { msg.textContent = ""; edit(slug); var m = $(".msg"); if (m) m.textContent = "✓ Kaydedildi. Sitede görünür."; }); }, function (er) { save.disabled = false; msg.textContent = errText(er); });
    };
  }
  function toLines(o) { var r = {}; Object.keys(o).forEach(function (k) { r[k] = (o[k] || []).join("\n"); }); return r; }
  function diff(v, base) {   // hazır genel içerikle aynıysa kaydetme (gereksiz kopya olmasın)
    if (!v) return null; if (!base) return v;
    var same = Object.keys(v).every(function (k) { return v[k] === base[k]; }) && Object.keys(base).every(function (k) { return !base[k] || v[k] === base[k]; });
    return same ? null : v;
  }

  // ---------------- eğitim alanları ----------------
  function catsView(box) {
    box.appendChild(el("p", "muted", "Alan adlarını ve açıklamalarını 5 dilde düzenle, görsel ekle ya da yeni alan oluştur. Programı yeni alana taşımak için programı açıp 'Eğitim alanı'nı seç."));
    var nb = el("button", "btn", "+ Yeni alan"); nb.type = "button"; nb.onclick = function () { catEdit(null); }; box.appendChild(nb);
    var cnt = {}; D.all.forEach(function (p) { cnt[p.cat] = (cnt[p.cat] || 0) + 1; });
    var rows = el("div", "rows"); box.appendChild(rows);
    D.cats.forEach(function (c) { var r = el("button", "row"); r.type = "button"; r.appendChild(el("b", null, c.n.tr || c.k)); r.appendChild(el("span", "muted", " · " + (cnt[c.k] || 0) + " program · " + c.k)); if (XC[c.k]) r.appendChild(el("span", "pill", c.custom ? "yeni" : "düzenlendi")); r.onclick = function () { catEdit(c.k); }; rows.appendChild(r); });
  }
  function catEdit(k) {
    var body = $(".body"); body.innerHTML = "";
    var c = null; if (k) D.cats.forEach(function (x) { if (x.k === k) c = x; });
    var x = XC[k] || {};
    var back = el("button", "btn btn-ghost btn-sm", "← Alanlar"); back.type = "button"; back.onclick = function () { tab = "cats"; main(); }; body.appendChild(back);
    body.appendChild(el("h2", null, k ? (c.n.tr || k) : "Yeni eğitim alanı"));
    var form = el("form", "card grid"); body.appendChild(form);
    var key = el("input"); key.value = k || ""; key.disabled = !!k; key.placeholder = "ör. denizcilik"; form.appendChild(field("Kısa anahtar (adres için, Latin küçük harf)", key));
    var names = langBox("Alan adı", x.names || (c && c.n), 1); form.appendChild(names);
    var desc = langBox("Açıklama", x.desc || (c && c.d), 2); form.appendChild(desc);
    var img = el("input"); img.type = "url"; img.value = x.img || ""; img.placeholder = "https://…"; form.appendChild(field("Görsel adresi (isteğe bağlı)", img));
    var msg = el("p", "msg"), acts = el("div", "acts"), save = el("button", "btn", "Kaydet"); save.type = "submit"; acts.appendChild(save);
    if (k && XC[k]) { var del = el("button", "btn btn-ghost", c && c.custom ? "Alanı sil" : "Düzenlemeyi geri al"); del.type = "button"; del.onclick = function () { if (!confirm("Emin misin?")) return; FB.del("progcats/" + k).then(function () { return reload(function () { tab = "cats"; main(); }); }, function (e) { msg.textContent = errText(e); }); }; acts.appendChild(del); }
    form.appendChild(acts); form.appendChild(msg);
    form.onsubmit = function (e) {
      e.preventDefault();
      var kk = (k || window.BB_PROGS.slug(key.value)).slice(0, 40);
      if (!/^[a-z0-9-]{2,40}$/.test(kk)) { msg.textContent = "Anahtar 2–40 Latin küçük harf/rakam olmalı."; return; }
      if (!k && D.cats.some(function (z) { return z.k === kk; })) { msg.textContent = "Bu anahtar zaten var."; return; }
      var n = names.get(); if (!n || !n.tr) { msg.textContent = "En azından Türkçe adı yaz."; return; }
      if (img.value && !/^https:\/\//i.test(img.value)) { msg.textContent = "Görsel adresi https:// ile başlamalı."; return; }
      var d = { names: n, updated: new Date() }; var ds = desc.get(); if (ds) d.desc = ds; if (img.value) d.img = img.value.trim();
      save.disabled = true;
      FB.set("progcats/" + kk, d).then(function () { return reload(function () { tab = "cats"; main(); }); }, function (er) { save.disabled = false; msg.textContent = errText(er); });
    };
  }

  if (FB.uid() && !FB.isAnon()) start(); else login();
})();
