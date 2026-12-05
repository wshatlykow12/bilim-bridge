// =====================================================
//  BILIM BRIDGE — Firebase bağlantısı (kütüphanesiz, REST)
//  Türkmenistan'da script.google.com engelli; Firebase Auth (identitytoolkit/securetoken)
//  ve Firestore (firestore.googleapis.com) VPN'siz açılıyor (ölçüldü: 29.11.2026).
//  Öğrenci hesabı: telefon numarası + şifre (e-posta kodu yok). Oturum bu cihazda saklanır.
// =====================================================
(function () {
  "use strict";
  var C = (window.BB_CONFIG || {}).fb;
  if (!C || !C.apiKey || !C.projectId || !window.fetch) return;
  var KEY = C.apiKey, PID = C.projectId, SK = "bb_fb";
  var AUTH = "https://identitytoolkit.googleapis.com/v1/accounts:";
  var TOKEN = "https://securetoken.googleapis.com/v1/token?key=" + KEY;
  var DOCS = "https://firestore.googleapis.com/v1/projects/" + PID + "/databases/(default)/documents";

  function sget() { try { return JSON.parse(localStorage.getItem(SK) || "null"); } catch (e) { return null; } }
  function sset(v) { try { if (v) localStorage.setItem(SK, JSON.stringify(v)); else localStorage.removeItem(SK); } catch (e) {} }
  var S = sget();

  // ---- hata kodları → hesap modülünün kodları ----
  function mapErr(m) {
    m = String(m || "");
    if (/EMAIL_EXISTS/.test(m)) return "exists";
    if (/INVALID_LOGIN_CREDENTIALS|INVALID_PASSWORD|EMAIL_NOT_FOUND|USER_DISABLED|INVALID_EMAIL/.test(m)) return "bad_login";
    if (/TOO_MANY_ATTEMPTS/.test(m)) return "locked";
    if (/WEAK_PASSWORD/.test(m)) return "weak";
    if (/TOKEN_EXPIRED|INVALID_REFRESH_TOKEN|USER_NOT_FOUND|INVALID_ID_TOKEN|CREDENTIAL_TOO_OLD/.test(m)) return "st_auth";
    if (/PERMISSION_DENIED/.test(m)) return "denied";
    if (/NOT_FOUND/.test(m)) return "nf";
    return "gen";
  }
  function req(url, opt) {
    return fetch(url, opt).then(function (r) {
      return r.text().then(function (tx) {
        var j = null; try { j = tx ? JSON.parse(tx) : {}; } catch (e) { j = {}; }
        if (!r.ok) {
          var e = (j && j.error) || (Array.isArray(j) && j[0] && j[0].error) || {};
          var code = mapErr((e.message || "") + " " + (e.status || ""));
          if (code === "st_auth") { S = null; sset(null); }
          throw code;
        }
        return j;
      });
    }, function () { throw "net"; });
  }
  function post(url, body) { return req(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); }

  function keep(j) {   // signUp / signIn / refresh yanıtını sakla
    S = { uid: j.localId || j.user_id, id: j.idToken || j.id_token, rt: j.refreshToken || j.refresh_token,
          exp: Date.now() + (Number(j.expiresIn || j.expires_in || 3600) - 120) * 1000, email: j.email || (S && S.email) || "",
          anon: j.email ? false : (j.localId && !j.email ? true : !!(S && S.anon)) };
    sset(S); return S;
  }
  // Firebase e-posta dili (desteklenmeyen dil İngilizceye düşer)
  function loc(l) { return ({ tk: "tr", kk: "ru", ky: "ru", tg: "ru" })[l] || l || "tr"; }
  var refreshing = null;
  function idToken() {
    if (!S || !S.rt) return Promise.reject("st_auth");
    if (S.id && Date.now() < S.exp) return Promise.resolve(S.id);
    if (!refreshing) {
      refreshing = req(TOKEN, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "grant_type=refresh_token&refresh_token=" + encodeURIComponent(S.rt) })
        .then(function (j) { refreshing = null; return keep(j).id; }, function (e) { refreshing = null; throw e; });
    }
    return refreshing;
  }

  // ---- Firestore değer dönüşümü ----
  function enc(v) {
    if (v === null || v === undefined) return { nullValue: null };
    if (v instanceof Date) return { timestampValue: v.toISOString() };
    if (Array.isArray(v)) return { arrayValue: { values: v.map(enc) } };
    switch (typeof v) {
      case "boolean": return { booleanValue: v };
      case "number": return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
      case "string": return { stringValue: v };
      case "object": var f = {}; Object.keys(v).forEach(function (k) { f[k] = enc(v[k]); }); return { mapValue: { fields: f } };
    }
    return { stringValue: String(v) };
  }
  function dec(v) {
    if (!v) return null;
    if ("stringValue" in v) return v.stringValue;
    if ("integerValue" in v) return Number(v.integerValue);
    if ("doubleValue" in v) return v.doubleValue;
    if ("booleanValue" in v) return v.booleanValue;
    if ("timestampValue" in v) return v.timestampValue;
    if ("nullValue" in v) return null;
    if ("arrayValue" in v) return (v.arrayValue.values || []).map(dec);
    if ("mapValue" in v) return decFields(v.mapValue.fields || {});
    return null;
  }
  function decFields(f) { var o = {}; Object.keys(f || {}).forEach(function (k) { o[k] = dec(f[k]); }); return o; }
  function fields(o) { var f = {}; Object.keys(o).forEach(function (k) { f[k] = enc(o[k]); }); return f; }
  function authed(method, url, body) {
    return idToken().then(function (tk) {
      return req(url, { method: method, headers: { "Content-Type": "application/json", "Authorization": "Bearer " + tk }, body: body ? JSON.stringify(body) : undefined });
    });
  }

  var FB = {
    uid: function () { return S && S.uid ? S.uid : ""; },
    isAnon: function () { return !!(S && S.anon); },
    // hesapsız (misafir) oturum: giriş yapamayan da destek sohbetine yazabilsin
    anon: function () {
      if (S && S.uid) return Promise.resolve(S);
      return post(AUTH + "signUp?key=" + KEY, { returnSecureToken: true }).then(function (j) { j.email = ""; var s = keep(j); s.anon = true; sset(s); return s; });
    },
    email: function () { return S ? S.email : ""; },
    signUp: function (email, pw) { return post(AUTH + "signUp?key=" + KEY, { email: email, password: pw, returnSecureToken: true }).then(keep); },
    signIn: function (email, pw) { return post(AUTH + "signInWithPassword?key=" + KEY, { email: email, password: pw, returnSecureToken: true }).then(keep); },
    setPassword: function (pw) { return idToken().then(function (tk) { return post(AUTH + "update?key=" + KEY, { idToken: tk, password: pw, returnSecureToken: true }).then(keep); }); },
    signOut: function () { S = null; sset(null); },
    // Firebase'in kendi e-postaları (bağlantılı): onay ve şifre sıfırlama. Bağlantı bilim-bridge.firebaseapp.com'da açılır.
    sendVerify: function (lang) {
      return idToken().then(function (tk) { return req(AUTH + "sendOobCode?key=" + KEY, { method: "POST", headers: { "Content-Type": "application/json", "X-Firebase-Locale": loc(lang) }, body: JSON.stringify({ requestType: "VERIFY_EMAIL", idToken: tk }) }); });
    },
    sendReset: function (email, lang) {
      return req(AUTH + "sendOobCode?key=" + KEY, { method: "POST", headers: { "Content-Type": "application/json", "X-Firebase-Locale": loc(lang) }, body: JSON.stringify({ requestType: "PASSWORD_RESET", email: email }) });
    },
    getAnon: function (path) {   // herkese açık belge (ör. telefon kaydı var mı?)
      return req(DOCS + "/" + path, { method: "GET" }).then(function (d) { return decFields(d.fields); }, function (e) { if (e === "nf") return null; throw e; });
    },
    // herkese açık koleksiyon (ör. programs): giriş gerekmez
    list: function (coll, size) {
      return req(DOCS + "/" + coll + "?pageSize=" + (size || 300), { method: "GET" })
        .then(function (d) { return (d.documents || []).map(function (x) { var o = decFields(x.fields); o._id = String(x.name).split("/").pop(); return o; }); });
    },
    del: function (path) { return authed("DELETE", DOCS + "/" + path); },
    // Firestore
    get: function (path) {
      return authed("GET", DOCS + "/" + path).then(function (d) { return decFields(d.fields); }, function (e) { if (e === "nf") return null; throw e; });
    },
    set: function (path, obj, mask) {   // mask verilirse yalnızca o alanlar yazılır
      var q = mask ? "?" + mask.map(function (m) { return "updateMask.fieldPaths=" + encodeURIComponent(m); }).join("&") : "";
      return authed("PATCH", DOCS + "/" + path + q, { fields: fields(obj) }).then(function (d) { return decFields(d.fields); });
    },
    add: function (coll, obj, anon) {   // yeni belge (otomatik kimlik)
      var p = anon && !FB.uid()
        ? req(DOCS + "/" + coll, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fields: fields(obj) }) })
        : authed("POST", DOCS + "/" + coll, { fields: fields(obj) });
      return p.then(function (d) { var o = decFields(d.fields); o._id = String(d.name || "").split("/").pop(); return o; });
    },
    // alt koleksiyon sorgusu: parent = "chats/UID", coll = "msgs"
    query: function (parent, coll, opt) {
      opt = opt || {};
      var q = { from: [{ collectionId: coll }], limit: opt.limit || 200 };
      if (opt.orderBy) q.orderBy = [{ field: { fieldPath: opt.orderBy }, direction: opt.desc ? "DESCENDING" : "ASCENDING" }];
      if (opt.after != null) q.where = { fieldFilter: { field: { fieldPath: opt.orderBy }, op: "GREATER_THAN", value: enc(opt.after instanceof Date ? opt.after : new Date(opt.after)) } };
      return authed("POST", DOCS + (parent ? "/" + parent : "") + ":runQuery", { structuredQuery: q })
        .then(function (rows) { return (rows || []).filter(function (r) { return r.document; }).map(function (r) { var o = decFields(r.document.fields); o._id = r.document.name.split("/").pop(); return o; }); });
    },
    mine: function (coll, limit) {   // bu öğrencinin belgeleri (uid alanı eşleşen)
      var uid = FB.uid(); if (!uid) return Promise.reject("st_auth");
      return authed("POST", DOCS + ":runQuery", { structuredQuery: { from: [{ collectionId: coll }], where: { fieldFilter: { field: { fieldPath: "uid" }, op: "EQUAL", value: { stringValue: uid } } }, limit: limit || 50 } })
        .then(function (rows) { return (rows || []).filter(function (r) { return r.document; }).map(function (r) { var o = decFields(r.document.fields); o._id = r.document.name.split("/").pop(); return o; }); });
    }
  };
  window.BB_FB = FB;
})();
