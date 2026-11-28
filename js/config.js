// =====================================================
//  BILIM BRIDGE — AYARLAR (sadece bu dosyayı düzenle)
// =====================================================
window.BB_CONFIG = {
  brand: "Bilim Bridge",

  // IMO / telefon numaran (uluslararası formatta, + ile)
  imoNumber: "+90 534 748 57 73",
  // IMO profil paylaşım bağlantısı (IMO → Profil → Paylaş). Doluysa "IMO" düğmeleri doğrudan bizim sohbetimizi açar.
  imoLink: "https://profile.imo.im/profileshare/shr.AAAAAAAAAAAAAAAAAAAAAFYdSZtJFVlzbvDjSfyH6dWnFsKM9oXXfArX-WkIl57J",
  telegramUser: "",                     // Telegram kullanıcı adı, @ olmadan (boşsa "henüz eklenmedi" görünür)
  email: "wshatlykow12@gmail.com",
  instagram: "",                        // Instagram kullanıcı adı, @ olmadan
  whatsappNumber: "+90 534 748 57 73", // WhatsApp numarası
  tiktok: "",                           // TikTok kullanıcı adı, @ olmadan
  // Not: Bu bilgiler admin.html → "İletişim ayarları" bölümünden de değiştirilebilir.

  // Google Apps Script "Web App" adresi (KURULUM.md 2. adım).
  // Boş kalırsa başvurular sadece IMO/Telegram mesajı olarak gönderilir.
  apiUrl: "https://script.google.com/macros/s/AKfycbyFHEuSzT2vAjqRWu4g9nGiKvftW9iqU-O02roLLN8tmLtWQt9q_nQtW2BhhRq7YN_2/exec",   // Google Sheets: "Bilim Bridge Basvurular"

  // Öğrenci hesabı (Listem'i hesapta saklamak için) — KURULUM.md "Öğrenci hesapları" bölümü.
  // Boş (null) kalırsa: liste sadece öğrencinin kendi cihazında saklanır (misafir modu).
  // Doldurmak için Firebase Console → Proje ayarları → Web uygulaması → firebaseConfig değerleri:
  // Öğrenci hesapları ve başvurular: Firebase (Türkmenistan'dan VPN'siz açılıyor; script.google.com engelli).
  // Bu değerler gizli değildir (her web uygulamasında açıkça bulunur); erişimi firestore.rules sınırlar.
  fb: { apiKey: "AIzaSyDlvif2oeaAo2zh9MvdkR6KLRsfB9Jt8bk", projectId: "bilim-bridge" },
  firebase: null,

  // Danışman (sen) — sitede "Biz kimiz" bölümünde görünür
  founderName: "Adın Soyadın",
  founderPhoto: "assets/founder.jpg",   // kendi fotoğrafını bu adla koy (yoksa logo görünür)
  responseHours: 24,
  workHours: "09:00 – 21:00 (Aşgabat)"   // iş saatlerin
};

// Sayfa yenilemesin: data-nosubmit formlar gönderilmez (satır içi onsubmit yerine — güvenlik politikası satır içi koda izin vermez)
document.addEventListener("submit", function (e) { if (e.target && e.target.hasAttribute && e.target.hasAttribute("data-nosubmit")) e.preventDefault(); }, true);
// Yönetim paneli başka bir sitenin içinde (iframe) açılamaz
if (window.top !== window.self && /admin\.html/.test(location.pathname)) { try { window.top.location = window.self.location.href; } catch (e) { document.documentElement.innerHTML = ""; } }
