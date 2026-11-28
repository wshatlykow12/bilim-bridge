// Ülke telefon kodları (ITU E.164). Ülke adları tarayıcının kendi dil verisinden (Intl.DisplayNames) seçili dilde gösterilir.
// Biçim: ISO kodu + telefon kodu. Aynı kodu paylaşan ülkeler (ör. +7 Rusya/Kazakistan, +1 ABD/Kanada) ayrı satırda.
(function () {
  "use strict";
  var RAW = "AF93 AL355 DZ213 AD376 AO244 AG1268 AR54 AM374 AU61 AT43 AZ994 BS1242 BH973 BD880 BB1246 BY375 BE32 BZ501 BJ229 BT975 BO591 BA387 BW267 BR55 BN673 BG359 BF226 BI257 KH855 CM237 CA1 CV238 CF236 TD235 CL56 CN86 CO57 KM269 CG242 CD243 CR506 CI225 HR385 CU53 CY357 CZ420 DK45 DJ253 DM1767 DO1809 EC593 EG20 SV503 GQ240 ER291 EE372 SZ268 ET251 FJ679 FI358 FR33 GA241 GM220 GE995 DE49 GH233 GR30 GD1473 GT502 GN224 GW245 GY592 HT509 HN504 HK852 HU36 IS354 IN91 ID62 IR98 IQ964 IE353 IL972 IT39 JM1876 JP81 JO962 KZ7 KE254 KI686 XK383 KW965 KG996 LA856 LV371 LB961 LS266 LR231 LY218 LI423 LT370 LU352 MO853 MG261 MW265 MY60 MV960 ML223 MT356 MH692 MR222 MU230 MX52 FM691 MD373 MC377 MN976 ME382 MA212 MZ258 MM95 NA264 NR674 NP977 NL31 NZ64 NI505 NE227 NG234 KP850 MK389 NO47 OM968 PK92 PW680 PS970 PA507 PG675 PY595 PE51 PH63 PL48 PT351 QA974 RO40 RU7 RW250 KN1869 LC1758 VC1784 WS685 SM378 ST239 SA966 SN221 RS381 SC248 SL232 SG65 SK421 SI386 SB677 SO252 ZA27 KR82 SS211 ES34 LK94 SD249 SR597 SE46 CH41 SY963 TW886 TJ992 TZ255 TH66 TL670 TG228 TO676 TT1868 TN216 TR90 TM993 TV688 UG256 UA380 AE971 GB44 US1 UY598 UZ998 VU678 VA39 VE58 VN84 YE967 ZM260 ZW263";
  var LIST = RAW.split(" ").map(function (x) { var m = /^([A-Z]{2})(\d+)$/.exec(x); return { iso: m[1], dial: m[2] }; });
  // en çok başvuran ülkeler en üstte
  var TOP = ["TM", "TR", "UZ", "KZ", "KG", "TJ", "RU", "AZ", "AF", "IR"];
  // Arapça sayfada en üstte Arap ülkeleri
  var ARAB = ["SA", "AE", "EG", "IQ", "SY", "JO", "KW", "QA", "BH", "OM", "YE", "LB", "PS", "LY", "TN", "DZ", "MA", "SD", "MR", "SO", "DJ", "KM"];
  // site dili → varsayılan ülke
  var BY_LANG = { tk: "TM", tr: "TR", uz: "UZ", kk: "KZ", ky: "KG", tg: "TJ", ru: "RU", en: "TM", ar: "TM" };
  function flag(iso) { return String.fromCodePoint.apply(null, iso.split("").map(function (c) { return 127397 + c.charCodeAt(0); })); }
  // Türkmence ad verisi tarayıcılarda çoğu zaman yok: en sık seçilen ülkeler elle
  var TK = { TM: "Türkmenistan", TR: "Türkiýe", UZ: "Özbegistan", KZ: "Gazagystan", KG: "Gyrgyzystan", TJ: "Täjigistan", RU: "Russiýa", AZ: "Azerbaýjan", AF: "Owganystan", IR: "Eýran" };
  function names(lang) {
    var dn = null, en = null;
    try { en = new Intl.DisplayNames(["en"], { type: "region" }); } catch (e) {}
    // tarayıcı bu dilin ülke adlarını bilmiyorsa (İngilizce döndürüyorsa) yedek dile geç
    var chain = [lang].concat(lang === "tk" ? ["tr"] : /^(tg|ky|kk|uz)$/.test(lang) ? ["ru"] : [], ["en"]);
    chain.some(function (l) {
      try {
        var d = new Intl.DisplayNames([l], { type: "region" });
        if (l !== "en" && en && d.of("DE") === en.of("DE")) return false;
        dn = d; return true;
      } catch (e) { return false; }
    });
    return function (iso) { if (lang === "tk" && TK[iso]) return TK[iso]; try { return (dn && dn.of(iso)) || iso; } catch (e) { return iso; } };
  }
  function defaultIso(lang) {
    var reg = (((navigator.languages && navigator.languages[0]) || navigator.language || "").split("-")[1] || "").toUpperCase();
    var known = reg && LIST.some(function (c) { return c.iso === reg; });
    if (lang !== "en" && lang !== "ar") return BY_LANG[lang] || "TM";
    // İngilizce/Arapça: tarayıcının bölgesi öğrencilerin geldiği ülkelerden biriyse (veya Arapçada bir Arap ülkesiyse) onu seç
    if (known && (TOP.indexOf(reg) > -1 || (lang === "ar" && ARAB.indexOf(reg) > -1))) return reg;
    return "TM";
  }
  window.BB_COUNTRIES = {
    list: LIST, top: TOP, flag: flag, defaultIso: defaultIso,
    // <select> doldur: önce sık kullanılanlar, sonra tüm ülkeler alfabetik (seçili dilde)
    fill: function (sel, lang, selected) {
      var nm = names(lang), byIso = {};
      LIST.forEach(function (c) { byIso[c.iso] = c; });
      sel.innerHTML = "";
      function opt(c) { var o = document.createElement("option"); o.value = c.iso; o.textContent = flag(c.iso) + " " + nm(c.iso) + " (+" + c.dial + ")"; o.setAttribute("data-dial", c.dial); if (c.iso === selected) o.selected = true; return o; }
      var g1 = document.createElement("optgroup"); g1.label = "★";
      var top = lang === "ar" ? ARAB.concat(["AF", "IR", "TM", "TR"]) : TOP;
      top.forEach(function (i) { if (byIso[i]) g1.appendChild(opt(byIso[i])); });
      var g2 = document.createElement("optgroup"); g2.label = "A–Z";
      LIST.filter(function (c) { return top.indexOf(c.iso) < 0; })
        .map(function (c) { return { c: c, n: nm(c.iso) }; })
        .sort(function (a, b) { return a.n.localeCompare(b.n, lang); })
        .forEach(function (x) { g2.appendChild(opt(x.c)); });
      sel.appendChild(g1); sel.appendChild(g2);
    },
    dialOf: function (iso) { for (var i = 0; i < LIST.length; i++) if (LIST[i].iso === iso) return LIST[i].dial; return ""; }
  };
})();
