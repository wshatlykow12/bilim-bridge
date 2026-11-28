// Bilim Bridge — yönetim panelinde kaydedilen herkese açık verileri sunucudan alır (fiyatlar hariç; sunucu fiyat göndermez).
// Veri önbelleğe yazılır; sayfa yeni açıldıysa bir kez yenilenir, aksi halde bir sonraki ziyarette uygulanır.
(function () {
  "use strict";
  var C = window.BB_CONFIG || {}; if (!C.apiUrl || !window.fetch) return;
  var t0 = Date.now();
  fetch(C.apiUrl + (C.apiUrl.indexOf("?") > -1 ? "&" : "?") + "action=public", { method: "GET" })
    .then(function (r) { return r.json(); })
    .then(function (j) {
      if (!j || !j.ok) return;
      var neu = JSON.stringify({ overrides: j.overrides || {}, contacts: j.contacts || {} }), old = null;
      try { old = localStorage.getItem("bb_pub_data"); } catch (e) {}
      if (old === neu) return;
      try { localStorage.setItem("bb_pub_data", neu); } catch (e) { return; }
      // ilk ziyarette sunucuda düzeltme yoksa sayfa zaten doğru: gereksiz yenileme yapma
      if (old === null && neu === '{"overrides":{},"contacts":{}}') return;
      var fresh = Date.now() - t0 < 4000 && !sessionStorage.getItem("bb_pub_rl");
      if (fresh && /index\.html|\/$/.test(location.pathname + "") ) { sessionStorage.setItem("bb_pub_rl", "1"); location.reload(); }
    }).catch(function () {});
})();
