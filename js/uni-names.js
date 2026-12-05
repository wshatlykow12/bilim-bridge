// Bilim Bridge — üniversite adları ÇEVRİLMEZ, yalnızca dilin alfabesine göre yazılır (harf çevirisi).
// ör. "Altınbaş Üniversitesi" → tk "Altynbaş Üniwersitesi", ru "Алтынбаш Университеси", ar "ألتينباش أونيفيرسيتيسي"
// Kurum türü (Üniversitesi, Enstitüsü, Meslek Yüksekokulu) o dile ÇEVRİLİR. tr: resmî ad. Başvuru mesajlarında ve aramada resmî Türkçe ad korunur.
(function () {
  "use strict";
  var V = "aeıioöuüâîû";
  function isV(c) { return c && V.indexOf(c) > -1; }
  function lower(s) { return s.replace(/I/g, "ı").replace(/İ/g, "i").toLowerCase(); }
  var TK = { "ı": "y", y: "ý", c: "j", j: "ž", "ğ": "g", v: "w", "â": "a", "î": "i", "û": "u", q: "k", x: "ks" };
  var UZ = { "ı": "i", "ş": "sh", "ç": "ch", "ğ": "gʻ", "ö": "oʻ", "ü": "u", c: "j", "â": "a", "î": "i", "û": "u" };
  var RU = { a: "а", b: "б", c: "дж", "ç": "ч", d: "д", e: "е", f: "ф", g: "г", "ğ": "г", h: "х", "ı": "ы", i: "и", j: "ж", k: "к", l: "л", m: "м", n: "н", o: "о", "ö": "ё", p: "п", r: "р", s: "с", "ş": "ш", t: "т", u: "у", "ü": "ю", v: "в", y: "й", z: "з", "â": "а", "î": "и", "û": "у", q: "к", w: "в", x: "кс" };
  var KK = { "ö": "ө", "ü": "ү", "ğ": "ғ", "ı": "ы" };
  var KY = { "ö": "ө", "ü": "ү", "ğ": "г", "ı": "ы" };
  var TG = { "ö": "ӯ", "ü": "ю", "ğ": "ғ", "ı": "и", h: "ҳ", c: "ҷ" };
  var AR = { a: "ا", b: "ب", c: "ج", "ç": "تش", d: "د", e: "ي", f: "ف", g: "غ", "ğ": "غ", h: "ه", "ı": "ي", i: "ي", j: "ج", k: "ك", l: "ل", m: "م", n: "ن", o: "و", "ö": "و", p: "ب", r: "ر", s: "س", "ş": "ش", t: "ت", u: "و", "ü": "و", v: "ف", y: "ي", z: "ز", "â": "ا", "î": "ي", "û": "و", q: "ك", w: "و", x: "كس" };

  function latin(word, M) {
    var out = "";
    for (var i = 0; i < word.length; i++) {
      var ch = word[i], lo = lower(ch), up = ch !== lo, m = M[lo];
      if (m == null) m = lo;
      out += up && m ? m.charAt(0).toUpperCase() + m.slice(1) : m;
    }
    return out;
  }
  function cyr(word, extra) {
    var w = lower(word), out = "";
    for (var i = 0; i < w.length; i++) {
      var c = w[i], prev = i ? w[i - 1] : "", next = w[i + 1] || "", m;
      if (extra && extra[c] != null) m = extra[c];
      else if (c === "y" && "aeıioöuü".indexOf(next) > -1) { m = (prev && !isV(prev) ? "ь" : "") + { a: "я", e: "е", u: "ю", o: "ё", "ü": "ю", "ö": "ё", "ı": "ы", i: "и" }[next]; i++; }
      else if (c === "e" && (!prev || isV(prev))) m = "э";
      else if (c === "ü" && !extra) m = !prev ? "у" : "ю";
      else if (c === "ö" && !extra) m = !prev ? "о" : "ё";
      else m = RU[c] != null ? RU[c] : c;
      out += m;
    }
    return word[0] !== lower(word[0]) && out ? out.charAt(0).toUpperCase() + out.slice(1) : out;
  }
  function arab(word) {
    var w = lower(word), out = "";
    for (var i = 0; i < w.length; i++) {
      var c = w[i];
      if (i === 0 && isV(c)) out += "aâ".indexOf(c) > -1 ? "أ" : "eıiî".indexOf(c) > -1 ? "إي" : "أو";
      else out += AR[c] != null ? AR[c] : c;
    }
    return out;
  }
  var CACHE = {};
  // kurum türü ÇEVRİLİR, özel ad yalnızca harf çevirisiyle yazılır. {n} = özel ad
  var KIND = {
    uni: { en: "{n} University", tk: "{n} uniwersiteti", uz: "{n} universiteti", kk: "{n} университеті", ky: "{n} университети", ru: "Университет {n}", tg: "Донишгоҳи {n}", ar: "جامعة {n}" },
    ins: { en: "{n} Institute of Technology", tk: "{n} ýokary tehnologiýa instituty", uz: "{n} yuqori texnologiyalar instituti", kk: "{n} жоғары технологиялар институты", ky: "{n} жогорку технологиялар институту", ru: "Институт высоких технологий {n}", tg: "Донишкадаи технологияҳои олии {n}", ar: "معهد {n} للتكنولوجيا العالية" },
    voc: { en: "{n} Vocational School", tk: "{n} hünär ýokary mekdebi", uz: "{n} kasb oliy maktabi", kk: "{n} кәсіптік жоғары мектебі", ky: "{n} кесиптик жогорку мектеби", ru: "Профессиональная высшая школа {n}", tg: "Мактаби олии касбии {n}", ar: "المدرسة المهنية العليا {n}" }
  };
  var RX = /^(.*?)\s+(Üniversitesi|Yüksek Teknoloji Enstitüsü|Meslek Yüksekokulu)(-.+)?$/;
  function letters(str, lang) {
    if (lang === "en") return str;
    return str.replace(/[A-Za-zÇĞİIÖŞÜçğıiöşüÂÎÛâîû]+/g, function (w) {
      switch (lang) {
        case "tk": return latin(w, TK);
        case "uz": return latin(w, UZ);
        case "ru": return cyr(w);
        case "kk": return cyr(w, KK);
        case "ky": return cyr(w, KY);
        case "tg": return cyr(w, TG);
        case "ar": return arab(w);
        default: return w;
      }
    });
  }
  function conv(name, lang) {
    if (!name || lang === "tr" || !lang) return name;
    var k = lang + "|" + name; if (CACHE[k]) return CACHE[k];
    var m = name.match(RX), r;
    if (m) {
      var kind = m[2] === "Üniversitesi" ? "uni" : m[2] === "Meslek Yüksekokulu" ? "voc" : "ins";
      var tpl = KIND[kind][lang] || "{n} " + m[2];
      r = tpl.replace("{n}", letters(m[1], lang)) + (m[3] ? letters(m[3], lang) : "");
    } else r = letters(name, lang);
    return (CACHE[k] = r);
  }
  // u: üniversite nesnesi ya da ad
  window.BB_uname = function (u, lang) {
    var n = typeof u === "string" ? u : (u && u.name) || "";
    return conv(n, lang || document.documentElement.lang || "tk");
  };
  window.BB_translit = conv;
})();
