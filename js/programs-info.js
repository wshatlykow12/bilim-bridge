// Bölümlere özel genel bilgi (açıklama, tipik dersler, meslekler) — dil başına ayrı dosya (js/pinfo/<dil>.js).
// Üniversiteye göre değişir; fiyat, burs veya anlaşma bilgisi içermez. Üretim: plan/build_info.py
(function () {
  var N = ["Çocuk Gelişimi", "Hemşirelik", "Elektrik-Elektronik Mühendisliği", "Bilgisayar Programcılığı", "İlk ve Acil Yardım", "İnşaat Mühendisliği", "Makine Mühendisliği", "Tıbbi Laboratuvar Teknikleri", "Türk Dili ve Edebiyatı", "Sosyal Hizmet", "Tarih", "İktisat", "Sosyoloji", "Bankacılık ve Sigortacılık", "Beslenme ve Diyetetik", "Fizyoterapi ve Rehabilitasyon", "Tıbbi Dokümantasyon ve Sekreterlik", "Endüstri Mühendisliği", "Matematik", "Tıbbi Görüntüleme Teknikleri", "Siyaset Bilimi ve Kamu Yönetimi", "Muhasebe ve Vergi Uygulamaları", "Elektrik", "İnşaat Teknolojisi", "Halkla İlişkiler ve Tanıtım", "Fizyoterapi", "İş Sağlığı ve Güvenliği", "Aşçılık", "Makine", "Anestezi", "Gastronomi ve Mutfak Sanatları", "Maliye", "Optisyenlik", "Rehberlik ve Psikolojik Danışmanlık", "İngiliz Dili ve Edebiyatı", "Turizm ve Otel İşletmeciliği", "İlköğretim Matematik Öğretmenliği", "Okul Öncesi Öğretmenliği", "Dış Ticaret", "Grafik Tasarımı", "Sınıf Öğretmenliği", "Sağlık Yönetimi", "Yönetim Bilişim Sistemleri", "Büro Yönetimi ve Yönetici Asistanlığı", "Ağız ve Diş Sağlığı", "Elektronik Teknolojisi", "Gıda Teknolojisi", "Türkçe Öğretmenliği", "İngilizce Öğretmenliği", "Yaşlı Bakımı", "İşletme Yönetimi", "Lojistik"], V = {"tr": "cff33329", "en": "0fbe97fd", "ru": "b0383837", "tk": "8e6cc79b", "ar": "c261db18"}, HAVE = ["tr", "en", "ru", "tk", "ar"], I = window.BB_PINFO = {}, got = {};
  N.forEach(function (n) { I[n] = { d: {}, a: {}, c: {}, k: {} }; });
  window.BB_PINFO_ADD = function (l, o) {
    got[l] = 1;
    for (var n in o) { var e = I[n] || (I[n] = { d: {}, a: {}, c: {}, k: {} }), v = o[n];
      e.d[l] = v[0]; e.a[l] = v[1]; e.c[l] = String(v[2]).split("|"); e.k[l] = String(v[3]).split("|"); }
  };
  function pickL(l) { if (HAVE.indexOf(l) > -1) return l; var fb = (window.BB_LANG_FB || {})[l] || ["tr"]; for (var i = 0; i < fb.length; i++) if (HAVE.indexOf(fb[i]) > -1) return fb[i]; return "tr"; }
  function src(l) { return "js/pinfo/" + l + ".js?v=" + V[l]; }
  var l0 = "tk"; try { var m = /[?&]lang=([a-z]{2})/.exec(location.search); l0 = (m && m[1]) || localStorage.getItem("bb_lang") || document.documentElement.lang || "tk"; } catch (e) {}
  l0 = pickL(l0); got[l0] = 1;
  document.write('<script src="' + src(l0) + '"><\/script>');
  document.addEventListener("bb:lang", function (ev) {
    var l = pickL(ev && ev.detail); if (got[l]) return; got[l] = 1;
    var s = document.createElement("script"); s.src = src(l); s.onload = function () { if (window.BB_PROGS && window.BB_PROGS.render) window.BB_PROGS.render(); }; document.head.appendChild(s);
  });
})();
