// =====================================================
//  ÜCRET HESAPLAYICI — YAKLAŞIK RAKAMLAR (USD)
//  Bu rakamlar tahminidir. Güncel fiyatları öğrenip burada düzelt.
//  Okul ücreti: universities.js içindeki feeFrom kullanılır.
// =====================================================
window.BB_COSTS = {
  cities: {
    "İstanbul": { dorm: 250, flat: 350, life: 250 },   // aylık: yurt, paylaşımlı ev, yemek+ulaşım+diğer
    "Ankara":   { dorm: 180, flat: 250, life: 200 }
  },
  defaultCity: { dorm: 200, flat: 300, life: 220 },
  insurancePerYear: 150,     // sağlık sigortası (yıllık)
  oneTime: 400               // ilk yıl tek seferlik: ikamet, tercüme/noter, ilk yerleşme
};
