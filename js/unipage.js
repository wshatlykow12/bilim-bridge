// ÜNİVERSİTELER SAYFASI: arama, filtreler, sıralama, sayfalama, bölümler sekmesi, karşılaştırma
(function () {
  "use strict";
  var pn = function (n) { return window.BB_pname ? window.BB_pname(n) : n; };
  var U = window.BB_UNIVERSITIES, PN = window.BB_PROG_NAMES || [], P = window.BB_PROGRAMS, S = window.BB_SOURCES || {};
  var t = function (k, v) { return window.BB_t(k, v); };
  var $ = function (s) { return document.querySelector(s); };
  var lang = function () { return document.documentElement.lang || "tk"; };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function opt(v, txt) { var o = document.createElement("option"); o.value = v; o.textContent = txt; return o; }
  // arama: Türkçe harfler katlanır (I/İ/ı, ş→s, ç→c…) — "ISTANBUL", "ataturk", "Istanbul" hepsi bulur
  var FOLD = { "ı": "i", "i̇": "i", "ş": "s", "ç": "c", "ğ": "g", "ö": "o", "ü": "u", "â": "a", "î": "i", "û": "u" };
  function lc(s) { return String(s || "").toLocaleLowerCase("tr").replace(/i̇|[ışçğöüâîû]/g, function (c) { return FOLD[c] || c; }); }
  function sget(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function sset(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function fmtDate(d) {
    if (!d) return "";
    try { return new Date(d + "T00:00:00").toLocaleDateString(lang() === "tk" ? "tr" : lang(), { day: "numeric", month: "short", year: "numeric" }); }
    catch (e) { return d; }
  }
  window.BB_fmtDate = fmtDate;

  // Türkiye'nin 81 ili
  var PROVINCES = ["Adana","Adıyaman","Afyonkarahisar","Ağrı","Aksaray","Amasya","Ankara","Antalya","Ardahan","Artvin","Aydın","Balıkesir","Bartın","Batman","Bayburt","Bilecik","Bingöl","Bitlis","Bolu","Burdur","Bursa","Çanakkale","Çankırı","Çorum","Denizli","Diyarbakır","Düzce","Edirne","Elazığ","Erzincan","Erzurum","Eskişehir","Gaziantep","Giresun","Gümüşhane","Hakkari","Hatay","Iğdır","Isparta","İstanbul","İzmir","Kahramanmaraş","Karabük","Karaman","Kars","Kastamonu","Kayseri","Kırıkkale","Kırklareli","Kırşehir","Kilis","Kocaeli","Konya","Kütahya","Malatya","Manisa","Mardin","Mersin","Muğla","Muş","Nevşehir","Niğde","Ordu","Osmaniye","Rize","Sakarya","Samsun","Siirt","Sinop","Sivas","Şanlıurfa","Şırnak","Tekirdağ","Tokat","Trabzon","Tunceli","Uşak","Van","Yalova","Yozgat","Zonguldak"];
  var LEVELS = [["associate", "lv_assoc"], ["bachelor", "lv_bach"], ["master", "lv_master"], ["phd", "lv_phd"]];
  var PER = 12;

  // ---------- durum ----------
  var st = { q: "", city: "", type: "", level: "", lng: "", prog: "", rec: false, pay: false, photo: false, fav: false, sch: "", career: "", sort: "rec", page: 1, tab: "unis" };
  // favoriler: js/mylist.js (BB_MY) — misafirde cihazda, girişte hesapta saklanır
  var MY = window.BB_MY;
  var favs = { get length() { return MY.data().fav.length; } };
  function isFav(id) { return MY.isFav(id); }
  function toggleFav(id) { MY.toggleFav(id); var n = document.getElementById("favN"); if (n) n.textContent = favs.length ? "(" + favs.length + ")" : ""; }
  function schTypes(u) { return (u.scholarships && u.scholarships.types) || []; }
  // burs bilgisi: panelden girilen burs metni/kalemleri veya resmî kaynağa dayanan "scholarship" özelliği
  function hasSch(u) { return !!((u.scholarships && (u.scholarships.text || (u.scholarships.items && u.scholarships.items.length))) || (u.features && u.features.indexOf("scholarship") > -1)); }
  var cmp = []; try { cmp = JSON.parse(sget("bb_cmp") || "[]").filter(function (id) { return byId(id); }); } catch (e) { cmp = []; }
  function byId(id) { for (var i = 0; i < U.length; i++) if (U[i].id === id) return U[i]; return null; }

  // ---------- yardımcılar ----------
  var PT = {};
  function progText(u) { return PT[u.id] || (PT[u.id] = lc((u.pl || []).map(function (c) { return PN[c >> 2]; }).join(" | "))); }
  function langsOf(u) { return u.langs || (u.features && u.features.indexOf("english") > -1 ? ["tr", "en"] : ["tr"]); }
  function hasProg(u, prog, lvl, lng) {
    if (prog.indexOf("n:") !== 0) return (u.programs || []).indexOf(prog) > -1;
    var idx = +prog.slice(2), pl = u.pl || [];
    for (var i = 0; i < pl.length; i++) {
      var c = pl[i];
      if ((c >> 2) !== idx) continue;
      if (lvl === "associate" && !(c & 1)) continue;
      if (lvl === "bachelor" && (c & 1)) continue;
      if (lng === "en" && !(c & 2)) continue;
      if (lng === "tr" && (c & 2)) continue;
      return true;
    }
    return false;
  }
  // ---------- Mesleğime göre üniversite bul (YÖK Atlas lisans programlarından; önlisans hariç) ----------
  var CAREERS = [
    ["med", "🩺", /^Tıp$/], ["dent", "🦷", /^Diş Hekimliği$/], ["pharm", "💊", /^Eczacılık$/], ["nurse", "💉", /^Hemşirelik$/],
    ["eng", "⚙️", /Mühendisliği$/],
    ["soft", "💻", /^(Bilgisayar Mühendisliği|Yazılım Mühendisliği|Bilgisayar Bilimleri|Bilişim Sistemleri Mühendisliği|Yönetim Bilişim Sistemleri|Yapay Zek[aâ].*|Veri Bilimi.*|Siber Güvenlik.*|Matematik ve Bilgisayar Bilimleri|İstatistik ve Bilgisayar Bilimleri|Robotik ve Yapay Zekâ|Adli Bilişim Mühendisliği)$/],
    ["law", "⚖️", /^Hukuk$/], ["arch", "🏛️", /^(Mimarlık|İç Mimarlık.*|Peyzaj Mimarlığı|Kentsel Tasarım ve Peyzaj Mimarlığı|Şehir ve Bölge Planlama)$/],
    ["bus", "💼", /^(İşletme|İşletme Yönetimi|Uluslararası Ticaret ve İşletmecilik)$/],
    ["econ", "📈", /^(İktisat|Ekonomi|Ekonometri|Ekonomi ve Finans|Politika ve Ekonomi)$/],
    ["psy", "🧠", /^Psikoloji$/], ["edu", "🍎", /(Öğretmenliği$|^Rehberlik ve Psikolojik Danışmanlık$)/],
    ["ir", "🌍", /^(Uluslararası İlişkiler|Siyaset Bilimi ve Uluslararası İlişkiler|Küresel Siyaset ve Uluslararası İlişkiler)$/],
    ["pilot", "✈️", /^(Pilotaj|Havacılık ve Uzay Mühendisliği|Uçak Mühendisliği|Uzay Mühendisliği)$/],
    ["vet", "🐾", /^Veteriner$/]
  ];
  var CIDX = {}; CAREERS.forEach(function (c) { var m = {}; PN.forEach(function (n, i) { if (c[2].test(n)) m[i] = 1; }); CIDX[c[0]] = m; });
  function careerCodes(u, key, lng) {
    var m = CIDX[key] || {};
    return (u.pl || []).filter(function (c) { return m[c >> 2] && !(c & 1) && (lng !== "en" || (c & 2)) && (lng !== "tr" || !(c & 2)); });
  }
  function hasCareer(u, key) { return careerCodes(u, key, st.lng).length > 0; }
  window.BB_careers = CAREERS;
  function baseMatch(u, skipProg) {
    var q = lc(st.q.trim());
    return (!st.city || u.city === st.city) && (!st.type || u.type === st.type) &&
      (!st.level || !u.levels || u.levels.indexOf(st.level) > -1) &&
      (!st.lng || (st.lng === "other" ? langsOf(u).some(function (l) { return l !== "tr" && l !== "en"; }) : langsOf(u).indexOf(st.lng) > -1)) &&
      (skipProg || !st.prog || hasProg(u, st.prog, st.level, st.lng)) &&
      (!st.career || hasCareer(u, st.career)) &&
      (!st.rec || u.tmRecognized === true) && (!st.pay || u.tmPayment === true) &&
      (!st.photo || (u.photos && u.photos.length)) && (!st.fav || isFav(u.id)) &&
      (!st.sch || (st.sch === "any" ? hasSch(u) : schTypes(u).indexOf(st.sch) > -1)) &&
      (skipProg || !q || lc(u.name + " " + (window.BB_uname ? window.BB_uname(u) : u.name) + " " + u.city).indexOf(q) > -1 || (q.length > 2 && progText(u).indexOf(q) > -1));
  }
  function stu(u) { return (u.facts && u.facts.students) ? Number(String(u.facts.students).replace(/\D/g, "")) : (u.students || 0); }
  function filtered() {
    var list = U.filter(function (u) { return baseMatch(u); });
    var score = function (u) { return (u.curated ? 4 : 0) + (u.tmPayment ? 2 : 0) + (u.tmRecognized === true ? 1 : 0) + (u.photos && u.photos.length ? 0.5 : 0); };
    list.sort(function (a, b) {
      if (st.sort === "name") return a.name.localeCompare(b.name, "tr");
      if (st.sort === "students") return stu(b) - stu(a);
      if (st.sort === "old") return (a.founded || 9999) - (b.founded || 9999);
      if (st.sort === "progs") return (b.progCount || 0) - (a.progCount || 0);
      if (st.sort === "city") return a.city.localeCompare(b.city, "tr") || (a.type === b.type ? 0 : a.type === "devlet" ? -1 : 1) || a.name.localeCompare(b.name, "tr");
      return score(b) - score(a) || a.name.localeCompare(b.name, "tr");
    });
    return list;
  }

  // ---------- seçim kutuları ----------
  function fillSelects() {
    var cnt = {}; U.forEach(function (u) { cnt[u.city] = (cnt[u.city] || 0) + 1; });
    var cities = PROVINCES.slice(); U.forEach(function (u) { if (cities.indexOf(u.city) < 0) cities.push(u.city); });
    var fc = $("#fCity"); fc.innerHTML = ""; fc.appendChild(opt("", t("ux_city_all", { n: cities.length })));
    cities.sort(function (a, b) { return a.localeCompare(b, "tr"); }).forEach(function (c) { var o = opt(c, c + " (" + (cnt[c] || 0) + ")"); if (!cnt[c]) o.disabled = true; fc.appendChild(o); });
    var ft = $("#fType"); ft.innerHTML = ""; ft.appendChild(opt("", t("f_type_all")));
    ft.appendChild(opt("devlet", t("ux_public"))); ft.appendChild(opt("vakif", t("ux_private")));
    var fl = $("#fLevel"); fl.innerHTML = ""; fl.appendChild(opt("", t("f_level_all")));
    LEVELS.forEach(function (x) { fl.appendChild(opt(x[0], t(x[1]))); });
    var fg = $("#fLangF"); fg.innerHTML = ""; fg.appendChild(opt("", t("ux_lang_all")));
    fg.appendChild(opt("tr", t("ux_lang_tr"))); fg.appendChild(opt("en", t("ux_lang_en"))); fg.appendChild(opt("other", t("ux_lang_other")));
    var og = document.createElement("optgroup"); og.label = t("ux_lang_other");
    ["ar", "ru", "de", "fr", "es", "it"].forEach(function (l) { var n = U.filter(function (u) { return langsOf(u).indexOf(l) > -1; }).length; if (n) og.appendChild(opt(l, t("ux_lang_" + l + "_s") + " (" + n + ")")); });
    fg.appendChild(og);
    var fsc = $("#fSchF"); fsc.innerHTML = "";
    // yalnızca gerçekten sonucu olan seçenekler gösterilir; hiç burs verisi yoksa filtre gizlenir
    var nAny = U.filter(hasSch).length, nFull = U.filter(function (u) { return schTypes(u).indexOf("full") > -1; }).length, nPart = U.filter(function (u) { return schTypes(u).indexOf("partial") > -1; }).length;
    [["", "ux_all", 1], ["any", "ux_sch_any", nAny], ["full", "ux_sch_full", nFull], ["partial", "ux_sch_partial", nPart]].forEach(function (x) { if (x[2]) fsc.appendChild(opt(x[0], t(x[1]) + (x[0] ? " (" + x[2] + ")" : ""))); });
    fsc.closest("label").hidden = !nAny;
    var fp = $("#fProg"); fp.innerHTML = ""; fp.appendChild(opt("", t("f_prog")));
    var g1 = document.createElement("optgroup"); g1.label = t("f_groups");
    P.filter(function (p) { return p !== "other"; }).forEach(function (p) { g1.appendChild(opt(p, t("p_" + p))); });
    fp.appendChild(g1);
    var used = {}; U.forEach(function (u) { (u.pl || []).forEach(function (c) { used[c >> 2] = 1; }); });
    var g2 = document.createElement("optgroup"); g2.label = t("f_allprogs");
    PN.map(function (n, i) { return [n, i]; }).filter(function (x) { return used[x[1]]; })
      .sort(function (a, b) { return a[0].localeCompare(b[0], "tr"); }).forEach(function (x) { g2.appendChild(opt("n:" + x[1], x[0])); });
    fp.appendChild(g2);
    var fs = $("#fSort"); fs.innerHTML = "";
    [["rec", "sort_rec"], ["city", "ux_sort_city"], ["name", "sort_name"], ["students", "sort_students"], ["progs", "ux_sort_progs"], ["old", "sort_old"]]
      .forEach(function (x) { fs.appendChild(opt(x[0], t(x[1]))); });
    sync();
  }
  function sync() {
    $("#fQ").value = st.q; $("#fCity").value = st.city; $("#fType").value = st.type; $("#fLevel").value = st.level;
    $("#fLangF").value = st.lng; $("#fProg").value = st.prog; $("#fSort").value = st.sort;
    $("#fRec").checked = st.rec; $("#fPay").checked = st.pay; $("#fPhoto").checked = st.photo;
    $("#fFav").checked = st.fav; $("#fSchF").value = st.sch;
    $("#favN").textContent = favs.length ? "(" + favs.length + ")" : "";
  }
  function read() {
    st.q = $("#fQ").value; st.city = $("#fCity").value; st.type = $("#fType").value; st.level = $("#fLevel").value;
    st.lng = $("#fLangF").value; st.prog = $("#fProg").value; st.sort = $("#fSort").value || "rec";
    st.rec = $("#fRec").checked; st.pay = $("#fPay").checked; st.photo = $("#fPhoto").checked;
    st.fav = $("#fFav").checked; st.sch = $("#fSchF").value;
  }

  // ---------- kart ----------
  var PAL = [["#0B7A4B", "#05462B"], ["#1C6E8C", "#0E3A4D"], ["#7A5A12", "#3E2D08"], ["#5B3F8C", "#2C1E47"], ["#8C2F39", "#47171D"], ["#2F6B3A", "#16361C"]];
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  function initials(n) {
    return n.replace(/Üniversitesi|Universitesi|University|Vakıf|Meslek Yüksekokulu/g, "").split(/\s+/).filter(Boolean)
      .slice(0, 2).map(function (w) { return w.charAt(0); }).join("").toLocaleUpperCase("tr");
  }
  // hızlı yükleme: kartlarda küçültülmüş WebP (assets/unis/th, assets/unis/logo/w); yoksa orijinal
  function thumb(src) { var m = /^assets\/unis\/(?:wd\/)?([^\/?]+)\.(?:jpe?g|png)(?:\?.*)?$/i.exec(src || ""); return m ? "assets/unis/th/" + m[1] + ".webp" : src; }
  function logoSm(src) { var m = /^assets\/unis\/logo\/([^\/?]+)\.png(?:\?.*)?$/i.exec(src || ""); return m ? "assets/unis/logo/w/" + m[1] + ".webp" : src; }
  function fastImg(img, src, small) {
    var s2 = small(src); img.src = s2; img.loading = "lazy"; img.decoding = "async";
    if (s2 !== src) img.addEventListener("error", function once() { img.removeEventListener("error", once); img.src = src; });
  }
  window.BB_thumb = thumb; window.BB_logoSm = logoSm; window.BB_fastImg = fastImg;
  function media(u, big) {
    var m = el("div", "ux-media" + (big ? " big" : ""));
    var ph = u.photos && u.photos[0];
    if (ph) {
      var img = el("img"); img.alt = u.name; img.width = 640; img.height = 360;
      if (big) { img.src = ph.src; img.decoding = "async"; } else fastImg(img, ph.src, thumb);
      img.addEventListener("error", function () { if (img.src.indexOf("/th/") < 0) { m.innerHTML = ""; m.appendChild(placeholder(u)); } });
      m.appendChild(img);
    } else m.appendChild(placeholder(u));
    return m;
  }
  function placeholder(u) {
    if (u.logo) { var dl = el("div", "ux-ph lg"); var li = el("img"); li.alt = ""; li.width = 128; li.height = 128; fastImg(li, u.logo, logoSm); dl.appendChild(li); dl.appendChild(el("span", null, u.city)); dl.setAttribute("aria-hidden", "true"); return dl; }
    var p = PAL[hash(u.id) % PAL.length];
    var d = el("div", "ux-ph"); d.style.background = "linear-gradient(135deg," + p[0] + "," + p[1] + ")";
    d.appendChild(el("b", null, initials(u.name)));
    d.appendChild(el("span", null, u.city));
    d.setAttribute("aria-hidden", "true");
    return d;
  }
  window.BB_uniMedia = media;
  function langChips(u, box) {
    langsOf(u).forEach(function (l) { box.appendChild(el("span", "lchip" + (l !== "tr" && l !== "en" ? " oth" : ""), l.toUpperCase() + " · " + t("ux_lang_" + l + "_s"))); });
  }
  window.BB_langChips = langChips;
  function card(u) {
    var c = el("article", "ux-card");
    var top = el("a", "ux-top"); top.href = "#/uni/" + u.id; top.setAttribute("aria-label", u.name);
    top.appendChild(media(u));
    var tb = el("span", "ux-type " + u.type, t(u.type === "devlet" ? "ux_public_s" : "ux_private_s")); top.appendChild(tb);
    if (u.tmRecognized === true) top.appendChild(el("span", "ux-tm", "✓ TM"));
    // logo: yönetici tarafından eklenmişse resmi logo, yoksa baş harfler
    var lg = el("span", "ux-logo");
    if (u.logo) { var li = el("img"); li.alt = ""; li.width = 36; li.height = 36; fastImg(li, u.logo, logoSm); lg.appendChild(li); lg.classList.add("img"); }
    else lg.textContent = initials(u.name);
    top.appendChild(lg);
    c.appendChild(top);
    var fv = el("button", "ux-fav" + (isFav(u.id) ? " on" : ""), isFav(u.id) ? "♥" : "♡"); fv.type = "button";
    fv.setAttribute("aria-pressed", isFav(u.id)); fv.setAttribute("aria-label", t("ux_fav"));
    fv.title = t(isFav(u.id) ? "ux_fav_rm" : "ux_fav");
    fv.onclick = function () { toggleFav(u.id); var on = isFav(u.id); fv.classList.toggle("on", on); fv.textContent = on ? "♥" : "♡"; fv.setAttribute("aria-pressed", on); fv.title = t(on ? "ux_fav_rm" : "ux_fav"); if (st.fav) render(); };
    c.appendChild(fv);
    var lt = el("button", "ux-later" + (MY.has("later", u.id) ? " on" : ""), "🔖"); lt.type = "button";
    lt.title = t(MY.has("later", u.id) ? "my_later_rm" : "my_later_add"); lt.setAttribute("aria-label", lt.title); lt.setAttribute("aria-pressed", MY.has("later", u.id));
    lt.onclick = function () { MY.toggle("later", u.id); var on = MY.has("later", u.id); lt.classList.toggle("on", on); lt.title = t(on ? "my_later_rm" : "my_later_add"); lt.setAttribute("aria-label", lt.title); lt.setAttribute("aria-pressed", on); window.BB_toast(t(on ? "my_later_ok" : "my_later_rm_ok")); };
    c.appendChild(lt);
    var b = el("div", "ux-body");
    var h = el("h3"); var hl = el("a", null, (window.BB_uname ? window.BB_uname(u) : u.name)); hl.href = "#/uni/" + u.id; h.appendChild(hl); b.appendChild(h);
    b.appendChild(el("div", "ux-city", "📍 " + u.city + (u.founded ? " · " + u.founded : "")));
    var tg = el("div", "tags");
    if (window.BB_isMyo && window.BB_isMyo(u)) tg.appendChild(el("span", "tag myo", "🎓 " + t("ux_myo")));
    if (u.tmRecognized === true) tg.appendChild(el("span", "tag", t("badge_rec")));
    else tg.appendChild(el("span", "tag warn", "⚠ " + t("u_tm_no")));
    if (u.partner) tg.appendChild(el("span", "tag partner", "🤝 " + t("px_partner_badge")));
    if (u.tmPayment) tg.appendChild(el("span", "tag pay", t("badge_pay")));
    b.appendChild(tg);
    var lg = el("div", "ux-langs"); lg.appendChild(el("span", "ux-lbl", t("ux_langs") + ":")); langChips(u, lg); b.appendChild(lg);
    var pr = u.programs || [];
    var dp = el("div", "ux-deps");
    dp.appendChild(el("span", "ux-lbl", t("ux_deps") + ":"));
    dp.appendChild(document.createTextNode(" " + (pr.length ? pr.slice(0, 5).map(function (p) { return t("p_" + p); }).join(", ") + (pr.length > 5 ? " +" + (pr.length - 5) : "") : "—")));
    b.appendChild(dp);
    if (st.career) {
      var cc = careerCodes(u, st.career, st.lng), names = [];
      cc.forEach(function (x) { var n = pn(PN[x >> 2]) + (x & 2 ? " (EN)" : ""); if (names.indexOf(n) < 0) names.push(n); });
      names.sort(function (a2, b2) { return a2.localeCompare(b2, "tr"); });
      var ph = el("div", "prog-hit cf-hit"); ph.appendChild(el("b", null, "✓ " + t("cf_rel") + ": "));
      ph.appendChild(document.createTextNode(names.slice(0, 5).join(", ") + (names.length > 5 ? " +" + (names.length - 5) : ""))); b.appendChild(ph);
    }
    if (st.prog && st.prog.indexOf("n:") === 0) {
      var codes = (u.pl || []).filter(function (x) { return (x >> 2) === +st.prog.slice(2); });
      b.appendChild(el("div", "prog-hit", "✓ " + pn(PN[+st.prog.slice(2)]) + " — " + codes.map(function (x) { return t(x & 1 ? "lv_assoc" : "lv_bach") + (x & 2 ? " (EN)" : ""); }).join(", ")));
    }
    var ft = el("div", "ux-foot");
    var meta = el("span", "ux-meta", (u.progCount ? t("u_progcount", { n: u.progCount }) : "") + (stu(u) ? " · " + t("ux_students_n", { n: stu(u).toLocaleString("tr") }) : ""));
    ft.appendChild(meta);
    var act = el("div", "ux-act");
    act.appendChild(cmpToggle(u));
    var more = el("a", "btn btn-sm", t("ux_details")); more.href = "#/uni/" + u.id; act.appendChild(more);
    ft.appendChild(act); b.appendChild(ft);
    var px = el("button", "btn btn-gold btn-sm ux-px", t("px_btn")); px.type = "button";
    px.onclick = function () { if (window.BB_openPrice) window.BB_openPrice(u); };
    b.appendChild(px);
    if (u.srcUrl || u.checked) {
      var sl = el("div", "ux-src"); var sa = el("a", null, (u.src === "admin" ? "Bilim Bridge" : "YÖK Atlas")); if (u.srcUrl) { sa.href = u.srcUrl; sa.target = "_blank"; sa.rel = "noopener"; }
      sl.appendChild(document.createTextNode(t("ux_src") + ": ")); sl.appendChild(sa);
      if (u.checked) sl.appendChild(document.createTextNode(" · " + t("ux_checked", { d: fmtDate(u.checked) })));
      b.appendChild(sl);
    }
    c.appendChild(b);
    return c;
  }

  // ---------- karşılaştırma ----------
  function inCmp(id) { return cmp.indexOf(id) > -1; }
  function toggleCmp(id) {
    if (inCmp(id)) cmp.splice(cmp.indexOf(id), 1);
    else { if (cmp.length >= 3) { window.BB_toast(t("ux_cmp_max")); return false; } cmp.push(id); }
    sset("bb_cmp", JSON.stringify(cmp)); tray(); document.dispatchEvent(new CustomEvent("bb:cmp")); return true;
  }
  function cmpToggle(u) {
    var l = el("label", "cmp-tg" + (inCmp(u.id) ? " on" : "")); l.setAttribute("data-id", u.id);
    var i = el("input"); i.type = "checkbox"; i.checked = inCmp(u.id);
    i.addEventListener("change", function () { if (!toggleCmp(u.id)) i.checked = false; l.classList.toggle("on", inCmp(u.id)); i.checked = inCmp(u.id); });
    l.appendChild(i); l.appendChild(el("span", null, t("ux_cmp")));
    return l;
  }
  window.BB_cmpToggle = cmpToggle;
  function syncCmpBoxes() {
    Array.prototype.forEach.call(document.querySelectorAll(".cmp-tg"), function (l) {
      var id = l.getAttribute("data-id"), on = inCmp(id); l.classList.toggle("on", on); l.querySelector("input").checked = on;
    });
  }
  function tray() {
    var tr = $("#cmpTray"), box = $("#cmpItems"); box.innerHTML = "";
    var route = document.body.getAttribute("data-route");
    tr.hidden = !cmp.length || route === "compare" || (route !== "universities" && route !== "uni");
    document.body.classList.toggle("cmp-on", !tr.hidden);
    cmp.forEach(function (id) {
      var u = byId(id); var c = el("span", "cmp-chip"); c.appendChild(el("span", null, (window.BB_uname ? window.BB_uname(u) : u.name))); c.title = u.name;
      var x = el("button", null, "×"); x.type = "button"; x.setAttribute("aria-label", t("ux_cmp_remove") + ": " + u.name);
      x.onclick = function () { toggleCmp(id); syncCmpBoxes(); }; c.appendChild(x); box.appendChild(c);
    });
    $("#cmpGo").textContent = t("ux_cmp_go", { n: cmp.length });
    $("#cmpGo").classList.toggle("dis", cmp.length < 2);
  }
  function renderCompare() {
    var box = $("#cmpPage"); box.innerHTML = "";
    var w = el("div", "wrap"); box.appendChild(w);
    var back = el("a", "back", (document.documentElement.dir === "rtl" ? "→ " : "← ") + t("ux_title")); back.href = "#/universities"; w.appendChild(back);
    w.appendChild(el("h1", "pg-h1", t("ux_cmp_title")));
    var list = cmp.map(byId).filter(Boolean);
    if (!list.length) {
      w.appendChild(el("p", "sub", t("ux_cmp_empty")));
      w.appendChild(addBox(function () { renderCompare(); }));
      var go = el("a", "btn", t("ux_tab_unis")); go.href = "#/universities"; w.appendChild(go); return;
    }
    w.appendChild(el("p", "cmp-hint", t("ux_cmp_count", { n: list.length })));
    var sc = el("div", "cmp-scroll"); var tb = el("table", "cmp-table"); sc.appendChild(tb); w.appendChild(sc);
    var yes = "✓", no = "—";
    var rows = [
      ["", function (u) { var d = el("div", "cmp-hd"); var a = el("a"); a.href = "#/uni/" + u.id; a.appendChild(media(u)); d.appendChild(a);
        var nm = el("div", "cmp-nm"); var lg = el("span", "ux-logo cmp-lg"); if (u.logo) { var li = el("img"); window.BB_fastImg(li, u.logo, window.BB_logoSm); li.alt = ""; lg.appendChild(li); lg.classList.add("img"); } else lg.textContent = initials(u.name); nm.appendChild(lg);
        var h = el("a", "cmp-name", (window.BB_uname ? window.BB_uname(u) : u.name)); h.href = "#/uni/" + u.id; nm.appendChild(h); d.appendChild(nm);
        var x = el("button", "reset", t("ux_cmp_remove")); x.type = "button"; x.onclick = function () { toggleCmp(u.id); syncCmpBoxes(); renderCompare(); }; d.appendChild(x); return d; }],
      ["c_city", function (u) { return u.city; }],
      ["f_type", function (u) { return t(u.type === "devlet" ? "ux_public_s" : "ux_private_s"); }],
      ["u_founded", function (u) { return u.founded || no; }],
      ["u_students", function (u) { return stu(u) ? stu(u).toLocaleString("tr") : no; }],
      ["ux_tm_row", function (u) { return u.tmRecognized === true ? yes + " " + t("badge_rec").replace("✓", "") : "⚠ " + t("u_tm_no"); }],
      ["ux_pay_row", function (u) { return u.tmPayment ? yes : no; }],
      ["srch_level", function (u) { return (u.levels || []).map(function (l) { return t({ associate: "lv_assoc", bachelor: "lv_bach", master: "lv_master", phd: "lv_phd" }[l]); }).join(", ") || no; }],
      ["ux_langs", function (u) { return langsOf(u).map(function (l) { return t("ux_lang_" + l + "_s"); }).join(", "); }],
      ["u_facs", function (u) { return (u.faculties || []).length || no; }],
      ["ux_deps", function (u) { var d = el("div"); if (u.progCount) d.appendChild(el("b", null, t("ux_cmp_progs", { n: u.progCount }) + " ")); d.appendChild(document.createTextNode((u.programs || []).map(function (p) { return t("p_" + p); }).join(", ") || no)); return d; }],
      ["ux_adm", function (u) { return u.admission && (u.admission.text || (u.admission.items && u.admission.items.length)) ? (pick(u.admission.text) || u.admission.items.map(pick).join("; ")) : unk(u); }],
      ["ux_fees", function (u) { var d = el("div", "cmp-fee"); d.appendChild(el("small", null, t("ux_cmp_fee_note"))); var bt = el("button", "btn btn-sm btn-gold", t("px_btn")); bt.type = "button"; bt.onclick = function () { if (window.BB_openPrice) window.BB_openPrice(u); }; d.appendChild(bt); return d; }],
      ["ux_sch", function (u) { return u.scholarships && u.scholarships.text ? pick(u.scholarships.text) : unk(u); }],
      ["u_site", function (u) { if (!/^https?:\/\//.test(u.website || "")) return no; var a = el("a", null, u.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/.*$/, "") + " ↗"); a.href = u.website; a.target = "_blank"; a.rel = "noopener"; return a; }]
    ];
    var free = list.length < 3;
    rows.forEach(function (r, ri) {
      var tr = el("tr"); tr.appendChild(el("th", null, r[0] ? t(r[0]) : ""));
      list.forEach(function (u) { var td = el("td"); var v = r[1](u); if (v && v.nodeType) td.appendChild(v); else td.textContent = String(v); tr.appendChild(td); });
      if (free) { var td = el("td", "cmp-add-td"); if (ri === 0) td.appendChild(addBox(function () { renderCompare(); })); tr.appendChild(td); }
      tb.appendChild(tr);
    });
    tb.classList.add("n" + (list.length + (free ? 1 : 0)));
    sc.insertBefore(el("div", "cmp-swipe", "⇆ " + t("ux_cmp_swipe")), tb);
    w.appendChild(el("p", "hint", t("ux_cmp_note")));
  }
  function unk(u) {
    var d = el("div", "cmp-unk"); d.appendChild(el("span", null, t("ux_not_verified")));
    var ws = /^https?:\/\//.test(u.intlSite || "") ? u.intlSite : (/^https?:\/\//.test(u.website || "") ? u.website : "");
    if (ws) { var a = el("a", null, t("u_site") + " ↗"); a.href = ws; a.target = "_blank"; a.rel = "noopener"; d.appendChild(a); }
    return d;
  }
  function addBox(done) {
    var d = el("div", "cmp-add"); d.appendChild(el("b", null, "+ " + t("ux_cmp_add")));
    var inp = el("input"); inp.type = "search"; inp.placeholder = t("ux_cmp_add_ph"); inp.setAttribute("autocomplete", "off"); d.appendChild(inp);
    var res = el("ul", "cmp-sug"); d.appendChild(res);
    function norm(x) { return (x || "").toLocaleLowerCase("tr"); }
    inp.addEventListener("input", function () {
      res.innerHTML = ""; var q = norm(inp.value.trim()); if (q.length < 2) return;
      U.filter(function (u) { return !inCmp(u.id) && (norm(u.name).indexOf(q) > -1 || norm((window.BB_uname ? window.BB_uname(u) : u.name)).indexOf(q) > -1 || norm(u.city).indexOf(q) > -1); }).slice(0, 8).forEach(function (u) {
        var li = el("li"); var b = el("button", null, (window.BB_uname ? window.BB_uname(u) : u.name) + " · " + u.city); b.type = "button";
        b.onclick = function () { if (toggleCmp(u.id)) { syncCmpBoxes(); done(); } }; li.appendChild(b); res.appendChild(li);
      });
      if (!res.children.length) res.appendChild(el("li", "none", t("ux_cmp_nores")));
    });
    return d;
  }
  function pick(o) { return window.BB_pick(o, lang()); }
  function feeSummary() { return ""; }
  window.BB_feeSummary = feeSummary;

  // ---------- liste / sayfalama ----------
  function pager(total, pages) {
    var nav = $("#pager"); nav.innerHTML = "";
    if (pages <= 1) return;
    function btn(label, page, on, dis) {
      var b = el("button", on ? "on" : null, label); b.type = "button"; if (dis) b.disabled = true;
      b.onclick = function () { st.page = page; render(); var top = $("#unis"); window.scrollTo({ top: top.getBoundingClientRect().top + window.pageYOffset - 80, behavior: "smooth" }); };
      nav.appendChild(b);
    }
    var rtl = document.documentElement.dir === "rtl";
    btn(rtl ? "›" : "‹", st.page - 1, false, st.page === 1);
    var set = [1, pages, st.page - 1, st.page, st.page + 1].filter(function (p, i, a) { return p >= 1 && p <= pages && a.indexOf(p) === i; }).sort(function (a, b) { return a - b; });
    set.forEach(function (p, i) { if (i && p - set[i - 1] > 1) nav.appendChild(el("span", "gap", "…")); btn(String(p), p, p === st.page); });
    btn(rtl ? "‹" : "›", st.page + 1, false, st.page === pages);
  }
  function srcLine() {
    var s = $("#srcLine"); s.innerHTML = "";
    s.appendChild(document.createTextNode(t("ux_src") + ": "));
    [S.yok, S.tm].forEach(function (x, i) {
      if (!x) return; if (i) s.appendChild(document.createTextNode(" · "));
      var a = el("a", null, x.name); a.href = x.url; a.target = "_blank"; a.rel = "noopener"; s.appendChild(a);
    });
    if (S.yok) s.appendChild(document.createTextNode(" — " + t("ux_checked", { d: fmtDate(S.yok.checked) })));
  }
  function activeCount() {
    return ["city", "type", "level", "lng", "prog"].filter(function (k) { return st[k]; }).length + (st.rec ? 1 : 0) + (st.pay ? 1 : 0) + (st.photo ? 1 : 0) + (st.fav ? 1 : 0) + (st.sch ? 1 : 0) + (st.career ? 1 : 0);
  }
  function careerUI() {
    var g = $("#cfGrid"), sel = $("#cfSel"); if (!g) return;
    g.innerHTML = "";
    var save = st.career;
    CAREERS.forEach(function (c) {
      st.career = c[0]; var n = U.filter(function (u) { return baseMatch(u); }).length; st.career = save;
      var bt = el("button", "cf-tile" + (save === c[0] ? " on" : "") + (n ? "" : " zero")); bt.type = "button"; bt.setAttribute("aria-pressed", save === c[0]);
      bt.appendChild((window.BB_careerIcon && window.BB_careerIcon(c[0])) || el("span", "cf-ic", c[1])); bt.appendChild(el("b", null, t("cf_" + c[0]))); bt.appendChild(el("small", null, t("cf_n", { n: n })));
      bt.onclick = function () { st.career = st.career === c[0] ? "" : c[0]; st.tab = "unis"; st.page = 1; render(); var r = $("#resCount"); if (st.career && r) r.scrollIntoView({ behavior: "smooth", block: "start" }); };
      g.appendChild(bt);
    });
    sel.hidden = !save; sel.innerHTML = "";
    if (save) {
      var cur = CAREERS.filter(function (c) { return c[0] === save; })[0];
      var progs = Object.keys(CIDX[save]).map(function (i) { return pn(PN[i]); }).sort(function (a2, b2) { return a2.localeCompare(b2, "tr"); });
      sel.appendChild(el("b", null, cur[1] + " " + t("cf_" + save) + " — " + t("cf_progs") + ": "));
      sel.appendChild(document.createTextNode(progs.slice(0, 12).join(", ") + (progs.length > 12 ? " +" + (progs.length - 12) : "")));
      var x = el("button", "reset", "✕ " + t("cf_clear")); x.type = "button"; x.onclick = function () { st.career = ""; st.page = 1; render(); }; sel.appendChild(x);
      sel.appendChild(el("p", "cf-note", t("cf_note")));
    }
  }
  function render() {
    if (!$("#uniList")) return;
    careerUI();
    var list = filtered();
    $("#tabUnisN").textContent = "(" + list.length + ")";
    $("#fApply").textContent = t("ux_f_apply", { n: list.length });
    var fc = $("#fCount"), n = activeCount(); fc.hidden = !n; fc.textContent = n; $("#fReset").disabled = !n && !st.q;   // temizlenecek filtre yoksa pasif
    var progs = progRows();
    $("#tabProgsN").textContent = "(" + progs.length + ")";
    $("#tabUnis").classList.toggle("on", st.tab === "unis"); $("#tabProgs").classList.toggle("on", st.tab === "progs");
    $("#tabUnis").setAttribute("aria-selected", st.tab === "unis"); $("#tabProgs").setAttribute("aria-selected", st.tab === "progs");
    $("#uniList").hidden = st.tab !== "unis"; $("#progList").hidden = st.tab !== "progs";
    var total = st.tab === "unis" ? list.length : progs.length, per = st.tab === "unis" ? PER : 30;
    var pages = Math.max(1, Math.ceil(total / per)); if (st.page > pages) st.page = pages;
    var from = (st.page - 1) * per;
    if (st.tab === "unis") {
      $("#resCount").textContent = t("res_count", { n: list.length });
      var box = $("#uniList"); box.innerHTML = "";
      if (!list.length) box.appendChild(el("div", "empty", t("no_unis")));
      list.slice(from, from + per).forEach(function (u) { box.appendChild(card(u)); });
    } else {
      $("#resCount").textContent = t("ux_prog_count", { n: progs.length });
      var pb = $("#progList"); pb.innerHTML = "";
      if (!progs.length) pb.appendChild(el("div", "empty", t("no_unis")));
      progs.slice(from, from + per).forEach(function (r) {
        var a = el("button", "ux-prog"); a.type = "button";
        a.appendChild(el("b", null, pn(r.name))); if (pn(r.name) !== r.name) a.title = r.name;
        a.appendChild(el("span", null, t("ux_prog_unis", { n: r.n }) + (r.en ? " · EN " + r.en : "") + (r.assoc && !r.bach ? " · " + t("lv_assoc") : "")));
        a.onclick = function () { st.prog = "n:" + r.i; st.q = ""; st.tab = "unis"; st.page = 1; sync(); render(); };
        pb.appendChild(a);
      });
    }
    pager(total, pages);
    srcLine(); tray();
  }
  function progRows() {
    var q = lc(st.q.trim()), agg = {};
    U.forEach(function (u) {
      if (!baseMatch(u, true)) return;
      var seen = {};
      (u.pl || []).forEach(function (c) {
        var i = c >> 2;
        if (st.level === "associate" && !(c & 1)) return;
        if (st.level === "bachelor" && (c & 1)) return;
        if (st.lng === "en" && !(c & 2)) return;
        if (st.lng === "tr" && (c & 2)) return;
        var r = agg[i] || (agg[i] = { i: i, name: PN[i], n: 0, en: 0, assoc: 0, bach: 0, us: {} });
        if (!r.us[u.id]) { r.us[u.id] = 1; r.n++; }
        if (c & 2 && !seen["e" + i]) { seen["e" + i] = 1; r.en++; }
        if (c & 1) r.assoc = 1; else r.bach = 1;
      });
    });
    var rows = Object.keys(agg).map(function (k) { return agg[k]; });
    if (st.prog && st.prog.indexOf("n:") !== 0) rows = rows.filter(function (r) { return catOf(r.name, st.prog); });
    if (q) rows = rows.filter(function (r) { return lc(r.name).indexOf(q) > -1 || lc(pn(r.name)).indexOf(q) > -1; });
    rows.sort(function (a, b) { return st.sort === "name" ? a.name.localeCompare(b.name, "tr") : (b.n - a.n || a.name.localeCompare(b.name, "tr")); });
    return rows;
  }
  // bölüm grubu: bu grupta en az bir üniversitede birlikte görünen bölüm adları
  var CATMAP = null;
  function catOf(name, cat) {
    if (!CATMAP) {
      CATMAP = {};
      U.forEach(function (u) { (u.programs || []).forEach(function (p) { (CATMAP[p] = CATMAP[p] || {}); }); });
      // grup → bölüm adı eşleşmesi universities-all.js içindeki "pc" listesinden gelir
      var PC = window.BB_PROG_CATS || {};
      Object.keys(PC).forEach(function (c) { PC[c].forEach(function (i) { CATMAP[c] = CATMAP[c] || {}; CATMAP[c][PN[i]] = 1; }); });
    }
    return CATMAP[cat] && CATMAP[cat][name];
  }

  // ---------- olaylar ----------
  function onChange() { read(); st.page = 1; render(); }
  ["#fCity", "#fType", "#fLevel", "#fLangF", "#fProg", "#fSort", "#fRec", "#fPay", "#fPhoto", "#fFav", "#fSchF"].forEach(function (s) { $(s).addEventListener("change", onChange); });
  var qt; $("#fQ").addEventListener("input", function () { clearTimeout(qt); qt = setTimeout(onChange, 180); });
  $("#fReset").addEventListener("click", function () { var q = st.q; reset(); st.q = q; sync(); render(); });
  $("#tabUnis").addEventListener("click", function () { st.tab = "unis"; st.page = 1; render(); });
  $("#tabProgs").addEventListener("click", function () { st.tab = "progs"; st.page = 1; render(); });
  function drawer(o, fromPop) {
    var was = $("#fbox").classList.contains("open"); if (was === o) return;
    $("#fbox").classList.toggle("open", o); $("#fBack").hidden = !o; $("#fToggle").setAttribute("aria-expanded", o);
    document.body.classList.toggle("f-open", o);
    // telefonda "geri" tuşu filtre panelini kapatsın (sayfadan çıkmasın)
    var mobile = window.matchMedia && window.matchMedia("(max-width:860px)").matches;
    if (o && mobile) { try { history.pushState({ bbF: 1 }, "", location.href); } catch (e) {} setTimeout(function () { var f = $("#fClose"); if (f) f.focus(); }, 300); }
    if (!o && !fromPop && history.state && history.state.bbF) { try { history.back(); } catch (e) {} }
    if (!o && !fromPop) { var tg = $("#fToggle"); if (tg && mobile) tg.focus(); }
  }
  window.addEventListener("popstate", function () { if ($("#fbox").classList.contains("open")) drawer(false, true); });
  // aşağı kaydırarak kapat
  (function () {
    var y0 = null, box = $("#fbox"); if (!box) return;
    box.addEventListener("touchstart", function (e) { var h = e.target.closest(".ux-fhead"); y0 = h ? e.touches[0].clientY : null; }, { passive: true });
    box.addEventListener("touchmove", function (e) { if (y0 == null) return; var dy = e.touches[0].clientY - y0; if (dy > 0) box.style.transform = "translateY(" + dy + "px)"; }, { passive: true });
    box.addEventListener("touchend", function (e) { if (y0 == null) return; var dy = e.changedTouches[0].clientY - y0; y0 = null; box.style.transform = ""; if (dy > 70) drawer(false); });
  })();
  $("#fToggle").addEventListener("click", function () { drawer(!$("#fbox").classList.contains("open")); });
  $("#fClose").addEventListener("click", function () { drawer(false); });
  $("#fBack").addEventListener("click", function () { drawer(false); });
  $("#fApply").addEventListener("click", function () {
    read(); st.page = 1; render(); drawer(false);
    var top = $("#resCount"); window.scrollTo({ top: top.getBoundingClientRect().top + window.pageYOffset - 100, behavior: "smooth" });
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && $("#fbox").classList.contains("open")) drawer(false); });
  $("#cmpClear").addEventListener("click", function () { cmp = []; sset("bb_cmp", "[]"); tray(); syncCmpBoxes(); });
  $("#cmpGo").addEventListener("click", function (e) { if (cmp.length < 2) { e.preventDefault(); window.BB_toast(t("ux_cmp_need")); } });
  function reset() { st.q = ""; st.city = ""; st.type = ""; st.level = ""; st.lng = ""; st.prog = ""; st.rec = false; st.pay = false; st.photo = false; st.fav = false; st.sch = ""; st.career = ""; st.sort = "rec"; st.page = 1; sync(); }

  document.addEventListener("bb:lang", function () { fillSelects(); render(); if (document.body.getAttribute("data-route") === "compare") renderCompare(); });
  document.addEventListener("bb:route", function (e) { tray(); if (e.detail.page === "compare") renderCompare(); if (e.detail.page === "universities") render(); });
  // Listem / hesap tarafında değişiklik olunca karşılaştırma ve favorileri yeniden oku
  document.addEventListener("bb:my", function () {
    try { cmp = JSON.parse(sget("bb_cmp") || "[]").filter(function (id) { return byId(id); }); } catch (e) {}
    tray(); syncCmpBoxes(); var n = document.getElementById("favN"); if (n) n.textContent = favs.length ? "(" + favs.length + ")" : "";
    var pg = document.body.getAttribute("data-route"); if (pg === "universities") render(); if (pg === "compare") renderCompare();
  });

  window.BB_UP = {
    render: render,
    set: function (o) { reset(); for (var k in o) if (o[k] != null) st[k] = o[k]; st.tab = "unis"; sync(); render(); },
    toggleCmp: toggleCmp, inCmp: inCmp
  };
  fillSelects(); render();
})();
