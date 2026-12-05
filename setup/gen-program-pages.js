// Bilim Bridge — arama motorları için program sayfaları (p/<slug>.html) + site haritası (sitemap-programs.xml)
// Çalıştır: node setup/gen-program-pages.js   (proje kökünden)
// Veri: js/universities-all.js + js/programs-content.js — sitedeki #/program/<slug> ile aynı kaynak.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, ".."), SITE = "https://bilim-bridge.firebaseapp.com";
const store = {};
global.window = global; global.localStorage = { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; } };
global.document = { addEventListener() {}, querySelector() { return null; }, documentElement: { lang: "tr" }, readyState: "loading", body: { getAttribute() { return ""; } } };
["config", "universities-all", "photos", "uni-overrides", "sources", "universities", "i18n", "prog-names", "programs-content"].forEach(f => require(path.join(ROOT, "js", f + ".js")));
window.BB_PROGS_NO_UI = true;
require(path.join(ROOT, "js", "programs.js"));
const D = window.BB_PROGS, FEAT = window.BB_PFEAT, CATS = window.BB_PCATS;
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const LV = { associate: "Ön lisans", bachelor: "Lisans", master: "Yüksek lisans", phd: "Doktora" };
const today = new Date().toISOString().slice(0, 10);
const outDir = path.join(ROOT, "p");
fs.rmSync(outDir, { recursive: true, force: true }); fs.mkdirSync(outDir);
const cat = k => (CATS.find(c => c.k === k) || { n: { tr: k } }).n;
let urls = [];
D.all.forEach(p => {
  const f = FEAT[p.name] || null, tn = window.BB_PNAMES[p.name] || [], en = f ? f.n.en : (tn[1] || ""), c = cat(p.cat);
  const durs = Object.keys(p.durs).join(" / "), lv = Object.keys(LV).filter(l => p.lv[l]).map(l => LV[l]).join(", ");
  const lg = [p.lg.tr && "Türkçe", p.lg.en && "İngilizce"].filter(Boolean).join(", ");
  const unis = p.unis.slice().sort((a, b) => (b.u.tmRecognized - a.u.tmRecognized) || a.u.name.localeCompare(b.u.name, "tr"));
  const title = `${p.name}${en && en !== p.name ? " (" + en + ")" : ""} — Türkiye'de okutan ${p.n} üniversite | Bilim Bridge`;
  const desc = `${p.name}: Türkiye'de ${p.n} üniversitede (${Object.keys(p.cities).length} şehir), ${lv}, ${durs} yıl, ${lg}. Uluslararası öğrenciler için ücretsiz danışmanlık — Bilim Bridge.`;
  const app = `${SITE}/#/program/${p.slug}`, url = `${SITE}/p/${p.slug}.html`;
  const ld = { "@context": "https://schema.org", "@type": "EducationalOccupationalProgram", name: p.name, alternateName: en || undefined,
    educationalCredentialAwarded: lv, timeToComplete: durs ? "P" + Object.keys(p.durs)[0] + "Y" : undefined, inLanguage: [p.lg.tr && "tr", p.lg.en && "en"].filter(Boolean),
    url, provider: unis.slice(0, 20).map(e => ({ "@type": "CollegeOrUniversity", name: e.u.name, address: { "@type": "PostalAddress", addressLocality: e.u.city, addressCountry: "TR" } })) };
  const html = `<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}/assets/hero.jpg">
<meta name="theme-color" content="#006B45"><link rel="icon" href="../assets/icon-512.png">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>
<style>body{margin:0;font:16px/1.55 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0F2219;background:#F5F7F5}header{background:#00432C;color:#fff;padding:28px 20px}main{max-width:900px;margin:0 auto;padding:20px}h1{margin:.2em 0;font-size:30px}a{color:#006B45}header a{color:#F0C75A}.btn{display:inline-block;background:#D9A928;color:#2B1F00;font-weight:700;padding:12px 20px;border-radius:999px;text-decoration:none;margin:10px 0}.card{background:#fff;border-radius:16px;padding:18px;margin:14px 0;box-shadow:0 6px 20px rgba(0,48,31,.07)}dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px}dt{color:#5A6B62;font-size:13px}dd{margin:0;font-weight:600}ul{padding-left:20px}small{color:#5A6B62}</style>
</head><body>
<header><div style="max-width:900px;margin:0 auto"><a href="${SITE}/">Bilim Bridge</a> · <a href="${SITE}/#/programs">Programlar</a> · ${esc(c.tr)}
<h1>${esc(p.name)}</h1>${tn.length ? `<p>${esc(en)} · ${esc(tn[2])} · <span lang="tk">${esc(tn[0])}</span> · <span lang="ar" dir="rtl">${esc(tn[3])}</span></p>` : ""}
<a class="btn" href="${app}">Bilim Bridge'de incele ve ücretsiz danışmanlık al</a></div></header>
<main>
<div class="card"><dl><div><dt>Eğitim süresi</dt><dd>${esc(durs || "Bilgi doğrulanıyor")} yıl</dd></div><div><dt>Eğitim düzeyi</dt><dd>${esc(lv)}</dd></div><div><dt>Eğitim dili</dt><dd>${esc(lg)}</dd></div><div><dt>Üniversite</dt><dd>${p.n}</dd></div><div><dt>Şehir</dt><dd>${Object.keys(p.cities).length}</dd></div></dl></div>
${f ? `<div class="card"><h2>Program hakkında</h2><p>${esc(f.a.tr)}</p><p lang="en">${esc(f.a.en)}</p><p><b>Önemli:</b> ${esc(f.l.tr)}</p></div>` : ""}
<div class="card"><h2>${esc(p.name)} programı olan üniversiteler (${p.n})</h2><ul>
${unis.map(e => `<li><a href="${SITE}/#/uni/${esc(e.u.id)}">${esc(e.u.name)}</a> — ${esc(e.u.city)}, ${e.u.type === "devlet" ? "Devlet" : "Vakıf"}${e.lg.en ? ", İngilizce" : ""}${e.lg.tr ? ", Türkçe" : ""}${e.u.tmRecognized ? " · Türkmenistan'da tanınıyor" : ""}</li>`).join("\n")}
</ul><small>Kaynak: YÖK Atlas 2025 veri seti · Güncelleme: ${today}. Ücret ve kabul şartları üniversiteye göre değişir; güncel bilgi için Bilim Bridge'e yazın.</small></div>
<p><a class="btn" href="${app}">Öğrenciye özel fiyatı öğren</a></p>
</main></body></html>`;
  fs.writeFileSync(path.join(outDir, p.slug + ".html"), html);
  urls.push(url);
});
const sm = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.map(u => `  <url><loc>${u}</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>${/\/(tip|dis-hekimligi|pilotaj|hukuk|psikoloji|mimarlik|isletme|eczacilik|bilgisayar-muhendisligi|yazilim-muhendisligi)\.html$/.test(u) ? "0.8" : "0.5"}</priority></url>`).join("\n") + "\n</urlset>\n";
fs.writeFileSync(path.join(ROOT, "sitemap-programs.xml"), sm);
console.log("pages:", urls.length);
