// Ücret hesaplayıcı + belge listesi + gizlilik
(function () {
  "use strict";
  var U = window.BB_UNIVERSITIES, K = window.BB_COSTS;
  var $ = function (s) { return document.querySelector(s); };
  var t = function (k, v) { return window.BB_t(k, v); };
  function sget(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function sset(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function opt(v, txt) { var o = document.createElement("option"); o.value = v; o.textContent = txt; return o; }
  function money(n) { return "$" + Math.round(n).toLocaleString("en-US"); }

  // ---------------- COST CALCULATOR ----------------
  function fillCalc() {
    var su = $("#cUni"), sc = $("#cCity"), uv = su.value, cv = sc.value;
    su.innerHTML = ""; su.appendChild(opt("", "— " + t("c_uni") + " —"));
    U.forEach(function (u) { su.appendChild(opt(u.id, (window.BB_uname ? window.BB_uname(u) : u.name))); });
    su.value = uv;
    sc.innerHTML = "";
    Object.keys(K.cities).forEach(function (c) { sc.appendChild(opt(c, c)); });
    sc.value = cv || Object.keys(K.cities)[0];
  }
  function calc() {
    var u = U.filter(function (x) { return x.id === $("#cUni").value; })[0];
    var tu = parseFloat(String($("#cTuition").value).replace(/[^\d.]/g, "")) || 0;
    var city = K.cities[$("#cCity").value] || K.defaultCity;
    var house = document.querySelector("input[name=cHouse]:checked").value;
    var rows = [
      [t("c_l_tuition"), tu],
      [t("c_l_house"), city[house] * 12],
      [t("c_l_life"), city.life * 12],
      [t("c_l_ins"), K.insurancePerYear],
      [t("c_l_one"), K.oneTime]
    ];
    var total = rows.reduce(function (s, r) { return s + r[1]; }, 0);
    var out = $("#calcOut"); out.innerHTML = "";
    var tb = document.createElement("table");
    rows.forEach(function (r, i) {
      var tr = document.createElement("tr");
      var a = document.createElement("td"); a.textContent = r[0];
      var b = document.createElement("td"); b.textContent = (i === 0 && !tu) ? "?" : money(r[1]);
      tr.appendChild(a); tr.appendChild(b); tb.appendChild(tr);
    });
    out.appendChild(tb);
    var tot = document.createElement("div"); tot.className = "total";
    var l = document.createElement("span"); l.textContent = t("c_total");
    var v = document.createElement("strong"); v.textContent = money(total) + (tu ? "" : " + ?");
    tot.appendChild(l); tot.appendChild(v); out.appendChild(tot);
    var m = document.createElement("p"); m.className = "per-month"; m.textContent = "≈ " + money(total / 12) + " " + t("c_month"); out.appendChild(m);
    var n = document.createElement("p"); n.className = "hint"; n.textContent = t("c_note"); out.appendChild(n);
    var btn = document.createElement("a"); btn.className = "btn btn-gold btn-full"; btn.href = "#/apply"; btn.textContent = t("cta_apply");
    btn.onclick = function () { if (u) { $("#uni1").value = u.id; $("#uni1").dispatchEvent(new Event("change")); } };
    out.appendChild(btn);
  }
  function bindCalc() {
    $("#cUni").addEventListener("change", function () {
      var u = U.filter(function (x) { return x.id === this.value; }, this)[0];
      if (u) {
        if (u.feeFrom) $("#cTuition").value = u.feeFrom; else $("#cTuition").value = "";
        if (K.cities[u.city]) $("#cCity").value = u.city;
      }
      calc();
    });
    ["#cTuition", "#cCity"].forEach(function (s) { $(s).addEventListener("input", calc); $(s).addEventListener("change", calc); });
    Array.prototype.forEach.call(document.querySelectorAll("input[name=cHouse]"), function (r) { r.addEventListener("change", calc); });
  }

  // ---------------- DOCUMENT CHECKLIST ----------------
  var DOCS = {
    bach:   { before: ["d_b1","d_b2","d_b3","d_b4","d_b5","d_b6"], after: ["d_a1","d_a2","d_a3","d_a4","d_a5","d_a6"] },
    master: { before: ["d_m1","d_m2","d_m3","d_m4","d_m5","d_m6"], after: ["d_a1","d_a2","d_a3","d_a5","d_a6"] }
  };
  var level = sget("bb_doclevel") || "bach";
  var checked = {};
  try { checked = JSON.parse(sget("bb_docs") || "{}") || {}; } catch (e) { checked = {}; }

  function renderDocs() {
    Array.prototype.forEach.call(document.querySelectorAll(".tab"), function (b) {
      b.classList.toggle("on", b.getAttribute("data-level") === level);
    });
    var all = DOCS[level].before.concat(DOCS[level].after), done = 0;
    [["#docBefore", DOCS[level].before], ["#docAfter", DOCS[level].after]].forEach(function (pair) {
      var ul = $(pair[0]); ul.innerHTML = "";
      pair[1].forEach(function (key) {
        var id = level + ":" + key, li = document.createElement("li"), lab = document.createElement("label"),
            cb = document.createElement("input"), sp = document.createElement("span");
        cb.type = "checkbox"; cb.checked = !!checked[id]; if (cb.checked) { done++; li.className = "done"; }
        cb.onchange = function () { checked[id] = cb.checked; sset("bb_docs", JSON.stringify(checked)); renderDocs(); };
        sp.textContent = t(key);
        lab.appendChild(cb); lab.appendChild(sp); li.appendChild(lab); ul.appendChild(li);
      });
    });
    $("#docBar").style.width = Math.round(done / all.length * 100) + "%";
    $("#docProg").textContent = t("d_progress", { x: done, y: all.length });
  }
  function bindDocs() {
    Array.prototype.forEach.call(document.querySelectorAll(".tab"), function (b) {
      b.addEventListener("click", function () { level = b.getAttribute("data-level"); sset("bb_doclevel", level); renderDocs(); });
    });
  }

  // ---------------- PRIVACY ----------------
  function bindPrivacy() {
    $("#pvOpen").addEventListener("click", function () { $("#privacy").open = true; });
  }

  function render() { fillCalc(); calc(); renderDocs(); }
  bindCalc(); bindDocs(); bindPrivacy(); render();
  document.addEventListener("bb:lang", render);
})();
