// Bilim Bridge — "Mesleğime göre üniversite bul" kartları için renkli, gölgeli özel ikonlar (emoji yerine; her cihazda aynı görünür)
// Anahtarlar unipage.js CAREERS ile aynı: med, dent, pharm, nurse, eng, soft, law, arch, bus, econ, psy, edu, ir, pilot, vet
(function () {
  "use strict";
  var I = {
    med: { bg: "#E8F4FF", s: '<defs><linearGradient id="cm1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F1F5F9"/><stop offset="1" stop-color="#94A3B8"/></linearGradient></defs>' +
      '<path d="M18 10v14a12 12 0 0 0 24 0V10" fill="none" stroke="#1E3A5F" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="18" cy="9" r="3.2" fill="#334155"/><circle cx="42" cy="9" r="3.2" fill="#334155"/>' +
      '<path d="M30 36v6a10 10 0 0 0 20 0v-5" fill="none" stroke="#1E3A5F" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="50" cy="31" r="8" fill="url(#cm1)" stroke="#64748B" stroke-width="2"/><circle cx="50" cy="31" r="3.6" fill="#0EA5E9"/><circle cx="48" cy="29" r="1.4" fill="#fff" opacity=".8"/>' },
    dent: { bg: "#EAF7FB", s: '<defs><linearGradient id="cd1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#CBD5E1"/></linearGradient></defs>' +
      '<path d="M20 8c-6 0-10 5-10 12 0 8 4 11 5 19 1 6 2 17 7 17 4 0 4-12 10-12s6 12 10 12c5 0 6-11 7-17 1-8 5-11 5-19 0-7-4-12-10-12-5 0-7 3-12 3s-7-3-12-3Z" fill="url(#cd1)" stroke="#94A3B8" stroke-width="2"/>' +
      '<path d="M18 15c3 1 6 1.5 9 1.5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M50 6l1.6 3.6L55 11l-3.4 1.4L50 16l-1.6-3.6L45 11l3.4-1.4Z" fill="#38BDF8"/><circle cx="56" cy="20" r="1.8" fill="#7DD3FC"/>' },
    pharm: { bg: "#FFF1F2", s: '<g transform="rotate(-38 32 32)"><rect x="12" y="24" width="40" height="16" rx="8" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>' +
      '<path d="M32 24h12a8 8 0 0 1 0 16H32Z" fill="#E11D48"/><path d="M36 27h8a5 5 0 0 1 4 2" fill="none" stroke="#FDA4AF" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M16 28h10" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g>' +
      '<circle cx="48" cy="48" r="9" fill="#FDE68A" stroke="#F59E0B" stroke-width="1.5"/><path d="M42 48h12" stroke="#D97706" stroke-width="1.6"/><circle cx="45" cy="45" r="1.6" fill="#fff" opacity=".8"/>' },
    nurse: { bg: "#F0FDF4", s: '<defs><linearGradient id="cn1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E2E8F0"/></linearGradient></defs>' +
      '<path d="M10 40c4-14 12-22 22-22s18 8 22 22Z" fill="url(#cn1)" stroke="#94A3B8" stroke-width="2"/>' +
      '<path d="M8 40h48v7a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3Z" fill="#F1F5F9" stroke="#94A3B8" stroke-width="2"/>' +
      '<rect x="28.5" y="23" width="7" height="17" rx="1.5" fill="#EF4444"/><rect x="23.5" y="28" width="17" height="7" rx="1.5" fill="#EF4444"/>' +
      '<path d="M16 37c2-6 5-10 9-12" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>' },
    eng: { bg: "#FFF7E6", s: '<defs><linearGradient id="ce1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FDE047"/><stop offset="1" stop-color="#F59E0B"/></linearGradient></defs>' +
      '<g fill="#64748B"><circle cx="44" cy="44" r="10"/><g stroke="#64748B" stroke-width="5" stroke-linecap="round"><path d="M44 30v4M44 54v4M30 44h4M54 44h4M34 34l3 3M51 51l3 3M54 34l-3 3M37 51l-3 3"/></g></g><circle cx="44" cy="44" r="4" fill="#E2E8F0"/>' +
      '<path d="M8 34a18 18 0 0 1 36 0Z" fill="url(#ce1)" stroke="#B45309" stroke-width="2"/><path d="M5 34h42v4a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2Z" fill="#F59E0B" stroke="#B45309" stroke-width="2"/>' +
      '<path d="M22 17v12M30 17v12" stroke="#B45309" stroke-width="2.5" stroke-linecap="round"/><path d="M14 28c1-5 3-8 6-10" fill="none" stroke="#FEF9C3" stroke-width="2.5" stroke-linecap="round"/>' },
    soft: { bg: "#EEF2FF", s: '<defs><linearGradient id="cs1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1E293B"/><stop offset="1" stop-color="#0F172A"/></linearGradient></defs>' +
      '<rect x="10" y="12" width="44" height="30" rx="3" fill="#94A3B8"/><rect x="13" y="15" width="38" height="24" rx="1.5" fill="url(#cs1)"/>' +
      '<path d="M22 22l-5 5 5 5M42 22l5 5-5 5" fill="none" stroke="#38BDF8" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M35 20l-6 14" stroke="#A78BFA" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M4 44h56l-4 6H8Z" fill="#CBD5E1" stroke="#94A3B8" stroke-width="1.5"/><rect x="26" y="44" width="12" height="2" rx="1" fill="#94A3B8"/>' },
    law: { bg: "#FEF9E7", s: '<defs><linearGradient id="cl1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FDE68A"/><stop offset="1" stop-color="#B45309"/></linearGradient></defs>' +
      '<rect x="30" y="12" width="4" height="38" fill="url(#cl1)"/><rect x="20" y="50" width="24" height="5" rx="2" fill="#92400E"/><circle cx="32" cy="10" r="4" fill="url(#cl1)"/>' +
      '<path d="M12 18h40" stroke="#B45309" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M14 18 7 33M14 18l7 15M50 18l-7 15M50 18l7 15" stroke="#92400E" stroke-width="1.5"/>' +
      '<path d="M5 33h18a9 5 0 0 1-18 0Z" fill="url(#cl1)" stroke="#92400E" stroke-width="1.5"/><path d="M41 33h18a9 5 0 0 1-18 0Z" fill="url(#cl1)" stroke="#92400E" stroke-width="1.5"/>' },
    arch: { bg: "#EFF6FF", s: '<rect x="6" y="20" width="34" height="34" rx="2" fill="#1D4ED8"/><path d="M6 26h34M6 32h34M6 38h34M6 44h34M12 20v34M18 20v34M24 20v34M30 20v34" stroke="#3B82F6" stroke-width=".8"/>' +
      '<path d="M11 50V34l12-8 12 8v16Z" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M19 50v-8h8v8" fill="none" stroke="#fff" stroke-width="2"/>' +
      '<g transform="rotate(18 48 30)"><circle cx="48" cy="12" r="3.5" fill="#64748B"/><path d="M47 14 40 46M49 14l7 32" stroke="#475569" stroke-width="3" stroke-linecap="round"/><path d="M42 36h12" stroke="#F59E0B" stroke-width="2.5" stroke-linecap="round"/><path d="M56 46l1 4" stroke="#0F172A" stroke-width="2" stroke-linecap="round"/></g>' },
    bus: { bg: "#FBF3EC", s: '<defs><linearGradient id="cb1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A0522D"/><stop offset="1" stop-color="#6B3410"/></linearGradient></defs>' +
      '<path d="M24 18v-4a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v4" fill="none" stroke="#5B2C0C" stroke-width="3.5"/>' +
      '<rect x="7" y="18" width="50" height="34" rx="5" fill="url(#cb1)"/><path d="M7 30h50" stroke="#4A2308" stroke-width="2"/>' +
      '<rect x="28" y="27" width="8" height="7" rx="1.5" fill="#FCD34D" stroke="#B45309" stroke-width="1.2"/>' +
      '<path d="M12 22h20" stroke="#C2703D" stroke-width="2" stroke-linecap="round" opacity=".7"/>' },
    econ: { bg: "#ECFDF5", s: '<path d="M8 54h50" stroke="#94A3B8" stroke-width="2.5" stroke-linecap="round"/>' +
      '<rect x="11" y="38" width="8" height="16" rx="1.5" fill="#6EE7B7"/><rect x="23" y="30" width="8" height="24" rx="1.5" fill="#34D399"/><rect x="35" y="22" width="8" height="32" rx="1.5" fill="#10B981"/><rect x="47" y="14" width="8" height="40" rx="1.5" fill="#059669"/>' +
      '<path d="M9 30 22 20l9 5 19-15" fill="none" stroke="#DC2626" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M42 9h9v9" fill="none" stroke="#DC2626" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' },
    psy: { bg: "#FDF2F8", s: '<defs><linearGradient id="cp1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FBCFE8"/><stop offset="1" stop-color="#EC4899"/></linearGradient></defs>' +
      '<path d="M30 10c-4-3-11-2-13 3-5 0-8 5-6 9-4 3-4 9 0 12-2 5 2 10 7 10 1 4 6 7 11 5 1 0 1-1 1-2Z" fill="url(#cp1)" stroke="#BE185D" stroke-width="1.8"/>' +
      '<path d="M34 10c4-3 11-2 13 3 5 0 8 5 6 9 4 3 4 9 0 12 2 5-2 10-7 10-1 4-6 7-11 5-1 0-1-1-1-2Z" fill="url(#cp1)" stroke="#BE185D" stroke-width="1.8"/>' +
      '<path d="M18 22c3 0 5 2 5 5M14 34c4-1 7 1 8 4M46 22c-3 0-5 2-5 5M50 34c-4-1-7 1-8 4M24 14c2 2 2 5 0 7M40 14c-2 2-2 5 0 7" fill="none" stroke="#9D174D" stroke-width="1.6" stroke-linecap="round"/>' +
      '<path d="M18 15c2-2 5-2 7-1" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>' },
    edu: { bg: "#F0FDF4", s: '<rect x="8" y="42" width="40" height="8" rx="2" fill="#2563EB"/><rect x="10" y="44" width="36" height="4" fill="#DBEAFE"/>' +
      '<rect x="12" y="34" width="38" height="8" rx="2" fill="#16A34A"/><rect x="14" y="36" width="34" height="4" fill="#DCFCE7"/>' +
      '<path d="M8 22 30 12l22 10-22 10Z" fill="#1E293B"/><path d="M18 27v6c0 3 5 5 12 5s12-2 12-5v-6l-12 5Z" fill="#334155"/>' +
      '<path d="M52 22v12" stroke="#F59E0B" stroke-width="2"/><circle cx="52" cy="36" r="2.5" fill="#F59E0B"/>' +
      '<path d="M54 50c-3 0-5-2-5-5 0-3 2-5 5-5s5 2 5 5c0 3-2 5-5 5Z" fill="#EF4444"/><path d="M54 40c0-2 1-3 3-4" stroke="#65A30D" stroke-width="2" stroke-linecap="round"/>' },
    ir: { bg: "#EFF6FF", s: '<defs><radialGradient id="ci1" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#7DD3FC"/><stop offset="1" stop-color="#1D4ED8"/></radialGradient></defs>' +
      '<circle cx="32" cy="28" r="19" fill="url(#ci1)"/>' +
      '<path d="M20 16c4 1 6 4 5 7s-4 3-4 6 3 5 2 8c-2-1-6-4-7-9s0-9 4-12ZM34 12c5 0 9 3 11 6-3 1-5 0-7 2s1 5-1 7-5 0-6-3 1-5 0-7 1-5 3-5ZM40 33c3-1 7 0 8 2-1 4-4 8-8 10-1-4-3-9 0-12Z" fill="#22C55E" stroke="#15803D" stroke-width="1"/>' +
      '<path d="M32 47v6M22 56h20" stroke="#64748B" stroke-width="3" stroke-linecap="round"/><path d="M12 28a20 20 0 0 0 34 14" fill="none" stroke="#94A3B8" stroke-width="2.5" stroke-linecap="round"/>' +
      '<ellipse cx="25" cy="20" rx="5" ry="3" fill="#fff" opacity=".3"/>' },
    pilot: { bg: "#E0F2FE", s: '<path d="M6 46c8-2 14 1 20-1" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M38 54c6-2 12 0 18-2" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' +
      '<g transform="rotate(-28 32 32)"><path d="M6 32c0-3 3-5 7-5h34c5 0 10 3 12 5-2 2-7 5-12 5H13c-4 0-7-2-7-5Z" fill="#F8FAFC" stroke="#94A3B8" stroke-width="1.5"/>' +
      '<path d="M28 27 20 10h7l14 17ZM28 37l-8 17h7l14-17Z" fill="#2563EB"/><path d="M10 27 6 18h5l7 9Z" fill="#2563EB"/>' +
      '<path d="M50 29c2 0 5 1 7 3h-7Z" fill="#0EA5E9"/><path d="M18 31h26" stroke="#CBD5E1" stroke-width="2" stroke-dasharray="3 3"/></g>' },
    vet: { bg: "#FEF6EE", s: '<defs><linearGradient id="cv1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C08457"/><stop offset="1" stop-color="#7C4A26"/></linearGradient></defs>' +
      '<ellipse cx="14" cy="26" rx="5.5" ry="7" fill="url(#cv1)"/><ellipse cx="25" cy="15" rx="5.5" ry="7.5" fill="url(#cv1)"/><ellipse cx="39" cy="15" rx="5.5" ry="7.5" fill="url(#cv1)"/><ellipse cx="50" cy="26" rx="5.5" ry="7" fill="url(#cv1)"/>' +
      '<path d="M32 28c-9 0-17 9-17 17 0 6 5 8 10 7 3 0 5-2 7-2s4 2 7 2c5 1 10-1 10-7 0-8-8-17-17-17Z" fill="url(#cv1)"/>' +
      '<circle cx="48" cy="48" r="10" fill="#fff" stroke="#E2E8F0" stroke-width="1.5"/><rect x="46" y="42" width="4" height="12" rx="1" fill="#16A34A"/><rect x="42" y="46" width="12" height="4" rx="1" fill="#16A34A"/>' }
  };
  window.BB_careerIcon = function (key) {
    var x = I[key]; if (!x) return null;
    var w = document.createElement("span"); w.className = "cf-ic cf-svg"; w.style.background = x.bg;
    w.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">' + x.s + "</svg>";
    return w;
  };
})();
