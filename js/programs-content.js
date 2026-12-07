// =====================================================
//  BILIM BRIDGE — EĞİTİM PROGRAMLARI: kategoriler, öne çıkan programların genel içeriği, meslek eşleşmeleri
//  • Üniversite ↔ program ilişkisi BURADA YOK: tek kaynak js/universities-all.js (YÖK Atlas 2025, alan "pl").
//  • Buradaki metinler GENEL bilgidir (program her üniversitede farklı olabilir). Ücret ve fiyat YOKTUR.
//  • Yönetim panelinden (programlar-yonetim.html → Firestore "programs") her alan ezilebilir/eklenebilir.
//  Diller: tr, en, ru, tk, ar (kk/ky/tg → ru, uz → tr yedeği; bkz. BB_LANG_FB)
// =====================================================
(function () {
  "use strict";
  // ---------- Eğitim alanları (her program yalnızca BİR alana düşer; sıralama = gösterim sırası) ----------
  window.BB_PCATS = [
    { k: "med", n: { tr: "Tıp", en: "Medicine", ru: "Медицина", tk: "Lukmançylyk", ar: "الطب البشري" },
      d: { tr: "Hekimlik eğitimi veren Tıp programı (6 yıl).", en: "The Medicine program that trains physicians (6 years).", ru: "Программа «Медицина» для подготовки врачей (6 лет).", tk: "Lukman taýýarlaýan Lukmançylyk hünäri (6 ýyl).", ar: "برنامج الطب البشري لإعداد الأطباء (6 سنوات)." },
      i: '<path d="M6 3v6a5 5 0 0 0 10 0V3"/><path d="M5 3h2M15 3h2"/><path class="a" d="M11 14v1.5a4 4 0 0 0 8 0V13"/><circle class="a" cx="19" cy="11" r="2"/>' },
    { k: "dent", n: { tr: "Diş Hekimliği", en: "Dentistry", ru: "Стоматология", tk: "Stomatologiýa", ar: "طب الأسنان" },
      d: { tr: "Diş hekimliği ve ağız-diş sağlığı programları.", en: "Dentistry and oral-health programs.", ru: "Стоматология и гигиена полости рта.", tk: "Stomatologiýa we agyz-diş saglygy.", ar: "طب الأسنان وصحة الفم." },
      i: '<path d="M7 3c-2 0-3.5 1.7-3.5 4 0 3 1.5 4 2 7 .4 2.5.8 7 2.5 7 1.6 0 1.6-5 4-5s2.4 5 4 5c1.7 0 2.1-4.5 2.5-7 .5-3 2-4 2-7 0-2.3-1.5-4-3.5-4-2 0-3 1-5 1S9 3 7 3Z"/><path class="a" d="M9 7.5c1 .4 2 .5 3 .5"/>' },
    { k: "pharm", n: { tr: "Eczacılık", en: "Pharmacy", ru: "Фармация", tk: "Farmasiýa", ar: "الصيدلة" },
      d: { tr: "Eczacılık ve eczane hizmetleri.", en: "Pharmacy and pharmacy services.", ru: "Фармация и фармацевтические услуги.", tk: "Farmasiýa we dermanhana hyzmatlary.", ar: "الصيدلة وخدمات الصيدليات." },
      i: '<rect x="3" y="9" width="18" height="7" rx="3.5" transform="rotate(-35 12 12.5)"/><path class="a" d="m10.3 8.3 4.6 6.5"/>' },
    { k: "health", n: { tr: "Sağlık Bilimleri", en: "Health Sciences", ru: "Науки о здоровье", tk: "Saglyk ylymlary", ar: "العلوم الصحية" },
      d: { tr: "Hemşirelik, fizyoterapi, beslenme, ebelik, tıbbi teknikler.", en: "Nursing, physiotherapy, nutrition, midwifery, medical techniques.", ru: "Сестринское дело, физиотерапия, диетология, акушерство.", tk: "Şepagat uýasy, fizioterapiýa, iýmitlenme, akuşerlik.", ar: "التمريض والعلاج الطبيعي والتغذية والقبالة." },
      i: '<path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10Z"/><path class="a" d="M12 9v6M9 12h6"/>' },
    { k: "eng", n: { tr: "Mühendislik", en: "Engineering", ru: "Инженерия", tk: "Inženerçilik", ar: "الهندسة" },
      d: { tr: "İnşaat, makine, elektrik-elektronik, endüstri, uçak ve diğer mühendislikler.", en: "Civil, mechanical, electrical, industrial, aeronautical and other engineering.", ru: "Строительная, машиностроительная, электротехническая, авиационная и др.", tk: "Gurluşyk, maşyn, elektrik, senagat, uçar we beýleki inženerlikler.", ar: "الهندسة المدنية والميكانيكية والكهربائية والصناعية والطيران." },
      i: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M21.5 12h-3M5.5 12h-3M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1M18.7 18.7l-2.1-2.1M7.4 7.4 5.3 5.3"/><circle class="a" cx="12" cy="12" r="7"/>' },
    { k: "it", n: { tr: "Bilgisayar Bilimleri ve Yazılım", en: "Computer Science & Software", ru: "Информатика и программирование", tk: "Kompýuter ylymlary we programma", ar: "علوم الحاسوب والبرمجيات" },
      d: { tr: "Bilgisayar ve yazılım mühendisliği, yapay zekâ, siber güvenlik, veri bilimi.", en: "Computer and software engineering, AI, cybersecurity, data science.", ru: "Компьютерная и программная инженерия, ИИ, кибербезопасность, данные.", tk: "Kompýuter we programma inženerligi, emeli aň, kiberhowpsuzlyk.", ar: "هندسة الحاسوب والبرمجيات والذكاء الاصطناعي والأمن السيبراني." },
      i: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/><path class="a" d="m9 8-2 2 2 2M15 8l2 2-2 2"/>' },
    { k: "pilot", n: { tr: "Pilotaj", en: "Pilot Training", ru: "Пилотирование", tk: "Uçarmanlyk", ar: "تدريب الطيارين" },
      d: { tr: "Pilot yetiştiren Pilotaj lisans programı.", en: "The Pilot Training degree that trains pilots.", ru: "Программа лётной подготовки пилотов.", tk: "Uçarman taýýarlaýan hünär.", ar: "برنامج إعداد الطيارين." },
      i: '<path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5Z"/><path class="a" d="M3 21h4"/>' },
    { k: "civav", n: { tr: "Sivil Havacılık", en: "Civil Aviation", ru: "Гражданская авиация", tk: "Raýat awiasiýasy", ar: "الطيران المدني" },
      d: { tr: "Havacılık yönetimi, kabin hizmetleri, uçak bakım, hava lojistiği.", en: "Aviation management, cabin services, aircraft maintenance, air logistics.", ru: "Авиаменеджмент, бортпроводники, техобслуживание, авиалогистика.", tk: "Awiasiýa dolandyryşy, kabina hyzmatlary, uçar tehniki hyzmaty.", ar: "إدارة الطيران وخدمات الضيافة وصيانة الطائرات." },
      i: '<path d="M8.5 21 9.5 12h5l1 9"/><path d="M6.5 12h11l1-4h-13l1 4Z"/><path d="M10 8V6h4v2"/><path class="a" d="M12 6V3M3 21h18"/>' },
    { k: "maritime", n: { tr: "Denizcilik", en: "Maritime", ru: "Морское дело", tk: "Deňizçilik", ar: "العلوم البحرية" },
      d: { tr: "Deniz ulaştırma, gemi makineleri, gemi inşaatı, liman işletmeciliği.", en: "Maritime transport, marine engineering, shipbuilding, port management.", ru: "Морской транспорт, судовые машины, судостроение, порты.", tk: "Deňiz ulagy, gämi maşynlary, gämi gurluşygy, portlar.", ar: "النقل البحري وبناء السفن وإدارة الموانئ." },
      i: '<circle cx="12" cy="5" r="2"/><path d="M12 7v14M8 11h8"/><path class="a" d="M5 14a7 7 0 0 0 14 0"/>' },
    { k: "law", n: { tr: "Hukuk", en: "Law", ru: "Юриспруденция", tk: "Hukuk", ar: "القانون" },
      d: { tr: "Hukuk fakültesi ve adalet alanındaki programlar.", en: "Law degree and justice-related programs.", ru: "Юридический факультет и программы юстиции.", tk: "Hukuk we adalat boýunça hünärler.", ar: "الحقوق وبرامج العدالة." },
      i: '<path d="M12 3v18M7 21h10M4 7h16"/><path class="a" d="M6 7 3 14a3 3 0 0 0 6 0L6 7ZM18 7l-3 7a3 3 0 0 0 6 0l-3-7Z"/>' },
    { k: "bus", n: { tr: "İşletme ve Ekonomi", en: "Business & Economics", ru: "Бизнес и экономика", tk: "Işewürlik we ykdysadyýet", ar: "الأعمال والاقتصاد" },
      d: { tr: "İşletme, iktisat, finans, bankacılık, uluslararası ticaret, lojistik.", en: "Business, economics, finance, banking, international trade, logistics.", ru: "Бизнес, экономика, финансы, банки, торговля, логистика.", tk: "Işewürlik, ykdysadyýet, maliýe, bank, söwda, logistika.", ar: "الأعمال والاقتصاد والمالية والمصارف والتجارة." },
      i: '<path d="M3 21h18M5 21V11M10 21V7M15 21v-8M20 21V4"/><path class="a" d="m4 8 5-4 5 4 6-5"/>' },
    { k: "arch", n: { tr: "Mimarlık ve Planlama", en: "Architecture & Planning", ru: "Архитектура и планирование", tk: "Binagärlik we meýilnamalaşdyrma", ar: "العمارة والتخطيط" },
      d: { tr: "Mimarlık, iç mimarlık, peyzaj mimarlığı, şehir planlama.", en: "Architecture, interior architecture, landscape, urban planning.", ru: "Архитектура, интерьер, ландшафт, градостроительство.", tk: "Binagärlik, içki binagärlik, landşaft, şäher meýilnamasy.", ar: "العمارة والعمارة الداخلية وتخطيط المدن." },
      i: '<path d="M3 21h18M5 21V10l7-6 7 6v11"/><path class="a" d="M9 21v-6h6v6"/>' },
    { k: "art", n: { tr: "Sanat ve Tasarım", en: "Arts & Design", ru: "Искусство и дизайн", tk: "Sungat we dizaýn", ar: "الفنون والتصميم" },
      d: { tr: "Grafik, moda, endüstriyel tasarım, el sanatları, sahne sanatları.", en: "Graphic, fashion and industrial design, crafts, stage arts.", ru: "Графический, модный, промышленный дизайн, ремёсла.", tk: "Grafik, moda, senagat dizaýny, el hünärleri.", ar: "التصميم الجرافيكي والأزياء والصناعي والحرف." },
      i: '<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 2-2 0-1.5-1.5-1.8-1.5-3s1-2 2.5-2H18a3 3 0 0 0 3-3c0-4.4-4-8-9-8Z"/><circle class="a" cx="7.5" cy="11" r="1.2"/><circle class="a" cx="10" cy="7" r="1.2"/><circle class="a" cx="15" cy="7.5" r="1.2"/>' },
    { k: "media", n: { tr: "İletişim ve Medya", en: "Communication & Media", ru: "Коммуникации и медиа", tk: "Aragatnaşyk we media", ar: "الاتصال والإعلام" },
      d: { tr: "Gazetecilik, halkla ilişkiler, reklam, radyo-TV-sinema, yeni medya.", en: "Journalism, PR, advertising, radio-TV-cinema, new media.", ru: "Журналистика, PR, реклама, радио-ТВ-кино.", tk: "Žurnalistika, PR, mahabat, radio-TW-kino.", ar: "الصحافة والعلاقات العامة والإعلان والسينما." },
      i: '<rect x="3" y="7" width="13" height="10" rx="2"/><path d="m16 11 5-3v8l-5-3"/><path class="a" d="M7 4h5"/>' },
    { k: "edu", n: { tr: "Eğitim ve Öğretmenlik", en: "Education & Teaching", ru: "Педагогика", tk: "Bilim we mugallymçylyk", ar: "التربية والتعليم" },
      d: { tr: "Öğretmenlik programları, rehberlik ve psikolojik danışmanlık.", en: "Teacher education, guidance and counselling.", ru: "Педагогические программы и психологическое консультирование.", tk: "Mugallymçylyk we psihologik maslahat.", ar: "إعداد المعلمين والإرشاد النفسي." },
      i: '<path d="M2 9l10-5 10 5-10 5L2 9Z"/><path d="M6 11v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/><path class="a" d="M22 9v6"/>' },
    { k: "psysoc", n: { tr: "Psikoloji ve Sosyal Bilimler", en: "Psychology & Social Sciences", ru: "Психология и социальные науки", tk: "Psihologiýa we jemgyýetçilik ylymlary", ar: "علم النفس والعلوم الاجتماعية" },
      d: { tr: "Psikoloji, sosyoloji, tarih, felsefe, uluslararası ilişkiler, siyaset.", en: "Psychology, sociology, history, philosophy, international relations, politics.", ru: "Психология, социология, история, философия, МО, политология.", tk: "Psihologiýa, sosiologiýa, taryh, filosofiýa, halkara gatnaşyklar.", ar: "علم النفس والاجتماع والتاريخ والفلسفة والعلاقات الدولية." },
      i: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path class="a" d="M16 5.2a3 3 0 0 1 0 5.6M18 14.5c1.8.9 3 2.9 3 5.5"/>' },
    { k: "lang", n: { tr: "Dil ve Edebiyat", en: "Languages & Literature", ru: "Языки и литература", tk: "Dil we edebiýat", ar: "اللغات والآداب" },
      d: { tr: "Dil ve edebiyat, mütercim-tercümanlık, dilbilim.", en: "Language and literature, translation and interpreting, linguistics.", ru: "Филология, перевод, лингвистика.", tk: "Dil we edebiýat, terjimeçilik, dil bilimi.", ar: "اللغات والآداب والترجمة واللسانيات." },
      i: '<path d="M4 5h11v8H9l-5 3.5V5Z"/><path d="M7.5 9h5"/><path class="a" d="M15 9h5v8.5L17 15h-5v-2"/>' },
    { k: "sci", n: { tr: "Fen Bilimleri", en: "Natural Sciences", ru: "Естественные науки", tk: "Tebigy ylymlar", ar: "العلوم الطبيعية" },
      d: { tr: "Matematik, fizik, kimya, biyoloji, genetik, istatistik.", en: "Mathematics, physics, chemistry, biology, genetics, statistics.", ru: "Математика, физика, химия, биология, генетика.", tk: "Matematika, fizika, himiýa, biologiýa, genetika.", ar: "الرياضيات والفيزياء والكيمياء والأحياء." },
      i: '<path d="M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3"/><path class="a" d="M7 15h10"/>' },
    { k: "vetagri", n: { tr: "Tarım, Gıda ve Veterinerlik", en: "Agriculture, Food & Veterinary", ru: "Сельское хозяйство, пищевые технологии и ветеринария", tk: "Oba hojalygy, azyk we weterinariýa", ar: "الزراعة والأغذية والطب البيطري" },
      d: { tr: "Veteriner, ziraat, gıda mühendisliği, orman, su ürünleri.", en: "Veterinary medicine, agriculture, food engineering, forestry, fisheries.", ru: "Ветеринария, агрономия, пищевая инженерия, лесное и рыбное хозяйство.", tk: "Weterinariýa, ekerançylyk, azyk inženerligi, tokaý.", ar: "الطب البيطري والزراعة وهندسة الأغذية والغابات." },
      i: '<path d="M5 20c0-9 5.5-15 15-15 0 10-6.5 15-15 15"/><path class="a" d="M5 20 14.5 10.5"/>' },
    { k: "tour", n: { tr: "Turizm ve Gastronomi", en: "Tourism & Gastronomy", ru: "Туризм и гастрономия", tk: "Syýahatçylyk we gastronomiýa", ar: "السياحة وفنون الطهي" },
      d: { tr: "Turizm, otel yönetimi, gastronomi, aşçılık, rehberlik.", en: "Tourism, hotel management, gastronomy, cookery, guiding.", ru: "Туризм, гостиничное дело, гастрономия, экскурсии.", tk: "Syýahatçylyk, myhmanhana, gastronomiýa, aşpezlik.", ar: "السياحة والفنادق وفنون الطهي والإرشاد." },
      i: '<path d="M4 21V9a8 8 0 0 1 16 0v12"/><path d="M2 21h20"/><path class="a" d="M9 21v-5h6v5M12 5v2"/>' },
    { k: "sport", n: { tr: "Spor Bilimleri", en: "Sport Sciences", ru: "Спортивные науки", tk: "Sport ylymlary", ar: "علوم الرياضة" },
      d: { tr: "Antrenörlük, spor yönetimi, egzersiz bilimleri, rekreasyon.", en: "Coaching, sport management, exercise science, recreation.", ru: "Тренерская работа, спортменеджмент, рекреация.", tk: "Tälimçilik, sport dolandyryşy, rekreasiýa.", ar: "التدريب والإدارة الرياضية والترويح." },
      i: '<circle cx="12" cy="12" r="9"/><path class="a" d="M12 7.5 8 10.4l1.5 4.6h5l1.5-4.6L12 7.5Z"/><path d="M12 3v4.5M3.6 9.3 8 10.4M20.4 9.3 16 10.4M6.5 19.3l3-4.3M17.5 19.3l-3-4.3"/>' },
    { k: "tech", n: { tr: "Teknik ve Meslek Programları", en: "Technical & Vocational Programs", ru: "Технические и профессиональные программы", tk: "Tehniki we hünär maksatnamalary", ar: "البرامج التقنية والمهنية" },
      d: { tr: "Elektrik, makine, otomotiv, inşaat, enerji ve diğer teknik programlar.", en: "Electrical, mechanical, automotive, construction, energy and other technical programs.", ru: "Электрика, механика, автомобили, строительство, энергетика.", tk: "Elektrik, maşyn, awtoulag, gurluşyk, energetika.", ar: "الكهرباء والميكانيك والسيارات والبناء والطاقة." },
      i: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4 2.5-2.5Z"/><path class="a" d="M17.5 17.5 20 20"/>' },
    { k: "other", n: { tr: "Diğer Programlar", en: "Other Programs", ru: "Другие программы", tk: "Beýleki maksatnamalar", ar: "برامج أخرى" },
      d: { tr: "Diğer alanlardaki programlar.", en: "Programs in other fields.", ru: "Программы других направлений.", tk: "Beýleki ugurlardaky maksatnamalar.", ar: "برامج في مجالات أخرى." },
      i: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><path class="a" d="M16.5 13v7M13 16.5h7"/>' }
  ];
  // Sınıflandırma kuralları: resmî (YÖK) program adına göre, sırayla; ilk eşleşen kazanır. Yönetim paneli "cat" ile ezebilir.
  window.BB_PCAT_RULES = [
    ["med", /^Tıp$/],
    ["dent", /Diş Hekimliği|Ağız ve Diş|Diş Protez/],
    ["pharm", /Eczacılık|Eczane/],
    ["pilot", /^Pilotaj$/],
    ["civav", /Havacılık Yönetimi|Sivil Hava|Sivil Havacılık|Hava Lojisti|Uçak Bakım|Uçak Gövde|Uçak Elektrik|Havacılık Elektrik|Uçak Teknolojisi|Hava Aracı İmalat|Uçuş Harekat|İnsansız Hava Aracı/],
    ["maritime", /Deniz|Gemi|Marina|Yat Kaptan|Liman/],
    ["edu", /Öğretmenliği|Rehberlik ve Psikolojik|Gölge Öğretici/],
    ["it", /Bilgisayar|Yazılım|Yapay Zek|Bilişim|Siber|Veri Bilimi|Büyük Veri|Web Tasarım|Mobil Teknoloji|Bulut|Oyun Geliştirme|Dijital Oyun|Ön-Yüz|Arka-Yüz|İnternet ve Ağ|Bilgi Güvenliği|Yönetim Bilişim|Sanal ve Artırılmış|Kurumsal Bilişim|Matematik ve Bilgisayar|İstatistik ve Bilgisayar/],
    ["law", /^Hukuk$|Mahkeme|Ceza İnfaz|Adli Bilimler/],
    ["arch", /^Mimarlık$|İç Mimarlık|İç Mekan|Peyzaj Mimarlığı|Kentsel Tasarım|Şehir ve Bölge|Mimari Restorasyon/],
    ["vetagri", /Veteriner|Zootekni|Ziraat|Tarım|Tarla|Bahçe|Bitki|Tohum|Toprak|Fidan|Seracılık|Organik|Hayvan|Süt|Et ve Ürün|Gıda|Su Ürünleri|Balıkçılık|Arıcılık|Bağcılık|Zeytin|Çay|Mantar|Kümes|Kanatlı|Fındık|Tütün|Orman|Yaban Hayatı|Avcılık|Atçılık|Şarap|Un ve Unlu|Meyve ve Sebze|Yağ Endüstrisi|Sulama|Biyosistem|Çim Alan|Peyzaj ve Süs/],
    ["health", /Hemşirelik|Ebelik|Fizyoterapi|Beslenme|Sağlık|Anestezi|Ameliyathane|Diyaliz|Odyo|Tıbbi|Radyoterapi|Nükleer Tıp|Perfüzyon|Podoloji|Ortez|Protez|Optisyen|Ergoterapi|Dil ve Konuşma|İş ve Uğraşı|Acil|İlk ve Acil|Hasta|Yaşlı Bakımı|Engelli|Elektronörofizyoloji|Patoloji|Otopsi|Dezenfeksiyon|Laboratuvar|Gerontoloji|Çocuk Gelişimi|Çocuk Koruma|Evde|Biyomedikal Cihaz/],
    ["eng", /Mühendisliği|Mühendislik$|Biyomühendislik/],
    ["sport", /Spor|Antrenör|Egzersiz|Rekreasyon/],
    ["tour", /Turizm|Turist|Otel|Gastronomi|Aşçılık|Pastacılık|Seyahat|Yiyecek ve İçecek|İkram/],
    ["media", /İletişim|Gazetecilik|Halkla İlişkiler|Reklam|Radyo|Televizyon|Sinema|Film|Medya|Fotoğraf|Kurgu, Ses|Çağrı Merkezi/],
    ["art", /Tasarım|Sanat|Grafik|Moda|Animasyon|Çini|Seramik|El Sanat|Takı|Kuyumculuk|Halıcılık|Müzecilik|Eser Koruma|Kültür Varlık|Sahne|Tiyatro|Dekor|Geleneksel/],
    ["lang", /Dili|Edebiyat|Mütercim|Çevirmen|Çeviribilim|Dilbilim|Hindoloji|Hititoloji|Hungaroloji|Sinoloji|Sümeroloji|Halkbilimi|Türk Lehçe/],
    ["bus", /İşletme|İktisa|Ekonomi|Finans|Banka|Sigorta|Muhasebe|Pazarlama|Ticaret|Lojistik|Girişimcilik|Aktüerya|Maliye|Sermaye|Menkul|Gümrük|Emlak|Gayrimenkul|Ekonometri|İnsan Kaynakları|Perakende|Büro Yönetimi|Kooperatif|Yönetim Bilimleri|Çalışma Ekonomisi|Sosyal Güvenlik|E-Ticaret|Posta|Bilgi ve Belge|Bilgi Yönetimi|Teknoloji ve Bilgi/],
    ["sci", /^Matematik$|Fizik$|^Kimya$|^Biyoloji$|^İstatistik$|Moleküler|Biyokimya|Biyoteknoloji|Genetik|Astronomi|Nanobilim|Fotonik|Aile ve Tüketici|Bilim Tarihi|Uzay Bilimleri/],
    ["psysoc", /Psikoloji|Sosyoloji|Felsefe|Tarih|Coğrafya|Antropoloji|Arkeoloji|Siyaset|Politika|Uluslararası İlişkiler|Kamu Yönetimi|Yerel Yönetim|Sosyal Hizmet|İlahiyat|İslami|Sanat ve Sosyal|Nüfus ve Vatandaş|Küresel Siyaset/],
    ["tech", /Teknolojisi|Teknolojileri|Teknikerliği|Operatörlüğü|Elektrik|Elektronik|Makine|Mekatronik|Otomotiv|Kaynak|Döküm|CNC|İnşaat|Yapı|Harita|Tapu|Kadastro|Metalurji|Maden|Sondaj|Raylı|Enerji|İklimlendirme|Kontrol ve Otomasyon|Mobilya|Boya|Deri|Tekstil|Giyim|Ayakkabı|Kalıp|Endüstriyel|Su Altı|Bıçakçılık|Özel Güvenlik|Sivil Savunma|Ulaştırma|Otobüs|Atık|Çevre|İş Sağlığı|Kozmetik|Saç Bakımı|Kenevir|Üretimde Kalite|Tahribatsız|Alternatif Enerji|Dijital|Geoteknik|Rafineri|Fotonik|Polimer|Mermer|Doğal|Laborant/]
  ];
  // elle düzeltilenler (kural yetersiz kaldığında)
  window.BB_PCAT_FIX = { "Bilgisayar Destekli Tasarım ve Animasyon": "art", "Arkeoloji ve Sanat Tarihi": "psysoc", "Sanat Tarihi": "psysoc",
    "Sanat ve Sosyal Bilimler Programları": "other", "Enerji Tesisleri İşletmeciliği": "tech", "Raylı Sistemler İşletmeciliği": "tech",
    "Politika ve Ekonomi": "psysoc", "Çevre Sağlığı": "health", "Coğrafi Bilgi Sistemleri": "tech", "Nükleer Teknoloji ve Radyasyon Güvenliği": "tech",
    "Mühendislik Programları": "eng", "Mühendislik ve Doğa Bilimleri Programları": "eng", "Endüstriyel Cam ve Seramik": "tech" };
  // YÖK'te iki ayrı yazımla geçen AYNI program → tek kart
  window.BB_PALIAS = { "Ayakkabı Tasarım ve Üretimi": "Ayakkabı Tasarımı ve Üretimi", "Tapu Kadastro": "Tapu ve Kadastro", "Sosyal Hizmetler": "Sosyal Hizmet" };

  // ---------- Program görselleri (Bilim Bridge'in kendi görselleri; yazısız kırpılmış) ----------
  // card: kart kapağı (2:1), tall: program sayfası (dikey), pos: kartta odak noktası
  window.BB_PIMG = {
    // full: kırpılmadan, fotoğrafın kendi oranıyla gösterilir (w/h)
    "Beslenme ve Diyetetik": { card: "assets/programs/beslenme-ve-diyetetik-card.webp?v=2", tall: "assets/programs/beslenme-ve-diyetetik.webp?v=2", full: true, w: 1672, h: 941 },
    "Mimarlık": { card: "assets/programs/mimarlik-card.webp?v=2", tall: "assets/programs/mimarlik.webp?v=2", full: true, w: 1672, h: 941 },
    "Bilgisayar Mühendisliği": { card: "assets/programs/bilgisayar-muhendisligi-card.webp", tall: "assets/programs/bilgisayar-muhendisligi.webp", full: true, w: 1672, h: 941 },
    "İşletme": { card: "assets/programs/isletme-card.webp", tall: "assets/programs/isletme.webp", full: true, w: 1672, h: 941 },
    "Hemşirelik": { card: "assets/programs/hemsirelik-card.webp", tall: "assets/programs/hemsirelik.webp", full: true, w: 1672, h: 941 },
    "Elektrik-Elektronik Mühendisliği": { card: "assets/programs/elektrik-elektronik-muhendisligi-card.webp", tall: "assets/programs/elektrik-elektronik-muhendisligi.webp", full: true, w: 1672, h: 941 },
    "Bilgisayar Programcılığı": { card: "assets/programs/bilgisayar-programciligi-card.webp?v=2", tall: "assets/programs/bilgisayar-programciligi.webp?v=2", full: true, w: 1672, h: 941 },
    "İlk ve Acil Yardım": { card: "assets/programs/ilk-ve-acil-yardim-card.webp", tall: "assets/programs/ilk-ve-acil-yardim.webp", full: true, w: 1672, h: 941 }
  };

  // ---------- Standart öğrenim süreleri (YÖK — lisans 4 yıl, önlisans 2 yıl; aşağıdakiler hariç) ----------
  window.BB_PDUR = { "Tıp": 6, "Diş Hekimliği": 5, "Eczacılık": 5, "Veteriner": 5 };

  // ---------- Öne çıkan programlar: genel içerik (üniversiteye göre değişir) ----------
  var L = function (tr, en, ru, tk, ar) { return { tr: tr, en: en, ru: ru, tk: tk, ar: ar }; };
  window.BB_PFEAT = {
    "Tıp": {
      n: L("Tıp", "Medicine", "Медицина (лечебное дело)", "Lukmançylyk", "الطب البشري"),
      d: L("Hekim olmak için 6 yıllık temel tıp eğitimi.", "6-year medical degree to become a physician.", "6-летнее медицинское образование для врача.", "Lukman bolmak üçin 6 ýyllyk lukmançylyk bilimi.", "دراسة الطب لمدة 6 سنوات لتصبح طبيباً."),
      a: L("Tıp fakültesi eğitimi 6 yıldır: ilk 3 yıl temel ve klinik öncesi bilimler, 4. ve 5. yıl hastanede klinik stajlar, 6. yıl intörnlüktür. Mezunlar \"Tıp Doktoru\" unvanı alır.",
           "Medical school takes 6 years: the first 3 years cover basic and pre-clinical sciences, years 4–5 are clinical rotations in hospital and year 6 is the internship. Graduates receive the title \"Medical Doctor\".",
           "Обучение длится 6 лет: первые 3 года — фундаментальные и доклинические науки, 4–5 курсы — клинические циклы в больнице, 6-й курс — интернатура. Выпускники получают звание «врач».",
           "Okuw 6 ýyl dowam edýär: ilkinji 3 ýyl esasy we kliniki däl ylymlar, 4–5-nji ýyllar hassahanada kliniki tejribe, 6-njy ýyl internatura. Uçurymlar \"lukman\" adyny alýarlar.",
           "تستغرق الدراسة 6 سنوات: السنوات الثلاث الأولى للعلوم الأساسية وما قبل السريرية، والسنتان الرابعة والخامسة للتدريب السريري في المستشفى، والسنة السادسة للامتياز. يحصل الخريجون على لقب «طبيب»."),
      c: L(["Anatomi", "Fizyoloji", "Histoloji ve Embriyoloji", "Tıbbi Biyokimya", "Mikrobiyoloji", "Farmakoloji", "Patoloji", "İç Hastalıkları", "Genel Cerrahi", "Çocuk Sağlığı ve Hastalıkları", "Kadın Hastalıkları ve Doğum"],
           ["Anatomy", "Physiology", "Histology & Embryology", "Medical Biochemistry", "Microbiology", "Pharmacology", "Pathology", "Internal Medicine", "General Surgery", "Pediatrics", "Obstetrics & Gynecology"],
           ["Анатомия", "Физиология", "Гистология и эмбриология", "Медицинская биохимия", "Микробиология", "Фармакология", "Патология", "Внутренние болезни", "Общая хирургия", "Педиатрия", "Акушерство и гинекология"],
           ["Anatomiýa", "Fiziologiýa", "Gistologiýa we embriologiýa", "Lukmançylyk biohimiýasy", "Mikrobiologiýa", "Farmakologiýa", "Patologiýa", "Içki keselleri", "Umumy hirurgiýa", "Çaga saglygy", "Akuşerçilik we ginekologiýa"],
           ["التشريح", "علم وظائف الأعضاء", "علم الأنسجة والأجنة", "الكيمياء الحيوية الطبية", "علم الأحياء الدقيقة", "علم الأدوية", "علم الأمراض", "الأمراض الباطنية", "الجراحة العامة", "طب الأطفال", "أمراض النساء والتوليد"]),
      k: L(["Pratisyen hekim", "Uzmanlık eğitimi sonrası uzman hekim", "Akademisyen / araştırmacı", "Halk sağlığı ve sağlık yönetimi"],
           ["General practitioner", "Specialist after residency training", "Academic / researcher", "Public health and health management"],
           ["Врач общей практики", "Врач-специалист после ординатуры", "Преподаватель / исследователь", "Общественное здоровье и управление"],
           ["Umumy amalyýet lukmany", "Ýörite taýýarlykdan soň hünärmen lukman", "Mugallym / barlagçy", "Jemgyýetçilik saglygy we dolandyryş"],
           ["طبيب عام", "طبيب أخصائي بعد الإقامة الطبية", "أكاديمي / باحث", "الصحة العامة وإدارة الصحة"]),
      l: L("Diploma tek başına her ülkede çalışma izni vermez: Türkiye'de uzmanlık için TUS sınavı gerekir; başka bir ülkede hekimlik yapmak için o ülkenin diploma denkliği ve lisans sınavı şartları geçerlidir. Türkmenistan'da tanınma durumunu üniversite listesindeki işaretten kontrol edin.",
           "A diploma alone does not grant the right to practise everywhere: specialisation in Türkiye requires the TUS exam, and practising in another country requires that country's diploma recognition and licensing exam. Check Turkmenistan recognition with the mark in the university list.",
           "Диплом сам по себе не даёт права работать в любой стране: для специализации в Турции нужен экзамен TUS, а для работы в другой стране — признание диплома и лицензионный экзамен этой страны. Признание в Туркменистане смотрите по отметке в списке вузов.",
           "Diplom ähli ýurtlarda işlemäge hukuk bermeýär: Türkiýede ýöriteleşmek üçin TUS synagy gerek, başga ýurtda işlemek üçin şol ýurduň diplom ykrarnamasy we ygtyýarnama synagy gerek. Türkmenistanda ykrar edilişini uniwersitet sanawyndaky belgiden barlaň.",
           "الشهادة وحدها لا تمنح حق الممارسة في كل مكان: يتطلب التخصص في تركيا اجتياز امتحان TUS، وتتطلب الممارسة في بلد آخر معادلة الشهادة واجتياز امتحان الترخيص في ذلك البلد.")
    },
    "Diş Hekimliği": {
      n: L("Diş Hekimliği", "Dentistry", "Стоматология", "Stomatologiýa", "طب الأسنان"),
      d: L("Diş hekimi olmak için 5 yıllık lisans eğitimi.", "5-year degree to become a dentist.", "5-летнее обучение для врача-стоматолога.", "Diş lukmany bolmak üçin 5 ýyllyk bilim.", "دراسة لمدة 5 سنوات لتصبح طبيب أسنان."),
      a: L("Diş hekimliği eğitimi 5 yıldır. İlk yıllarda temel tıp bilimleri ve laboratuvar çalışmaları, sonraki yıllarda fakülte kliniklerinde hasta tedavisi yapılır.",
           "Dentistry takes 5 years. Early years cover basic medical sciences and lab work; later years involve treating patients in the faculty clinics.",
           "Обучение длится 5 лет. Сначала — фундаментальные медицинские науки и лабораторная работа, затем — лечение пациентов в клиниках факультета.",
           "Okuw 5 ýyl. Ilki esasy lukmançylyk ylymlary we tejribehana işleri, soňra fakultetiň klinikalarynda näsaglary bejermek.",
           "تستغرق الدراسة 5 سنوات: العلوم الطبية الأساسية والعمل المخبري أولاً، ثم علاج المرضى في عيادات الكلية."),
      c: L(["Diş Anatomisi", "Protetik Diş Tedavisi", "Restoratif Diş Tedavisi", "Endodonti", "Periodontoloji", "Ortodonti", "Ağız, Diş ve Çene Cerrahisi", "Çocuk Diş Hekimliği"],
           ["Dental Anatomy", "Prosthodontics", "Restorative Dentistry", "Endodontics", "Periodontology", "Orthodontics", "Oral & Maxillofacial Surgery", "Paediatric Dentistry"],
           ["Анатомия зубов", "Ортопедическая стоматология", "Терапевтическая стоматология", "Эндодонтия", "Пародонтология", "Ортодонтия", "Челюстно-лицевая хирургия", "Детская стоматология"],
           ["Diş anatomiýasy", "Protez stomatologiýasy", "Bejeriş stomatologiýasy", "Endodontiýa", "Periodontologiýa", "Ortodontiýa", "Agyz-äň hirurgiýasy", "Çaga stomatologiýasy"],
           ["تشريح الأسنان", "التعويضات السنية", "طب الأسنان الترميمي", "علاج الجذور", "أمراض اللثة", "تقويم الأسنان", "جراحة الفم والوجه والفكين", "طب أسنان الأطفال"]),
      k: L(["Diş hekimi (klinik / muayenehane)", "Uzmanlık sonrası uzman diş hekimi", "Akademisyen"], ["Dentist (clinic / private practice)", "Specialist dentist after specialisation", "Academic"], ["Стоматолог (клиника / частная практика)", "Стоматолог-специалист", "Преподаватель"], ["Diş lukmany (klinika)", "Hünärmen diş lukmany", "Mugallym"], ["طبيب أسنان", "أخصائي بعد التخصص", "أكاديمي"]),
      l: L("Türkiye'de uzmanlık için DUS sınavı gerekir. Başka bir ülkede çalışmak için o ülkenin diploma denkliği ve mesleki lisans şartları geçerlidir.",
           "Specialisation in Türkiye requires the DUS exam. Working in another country requires that country's recognition and licensing.",
           "Для специализации в Турции нужен экзамен DUS. Для работы в другой стране — признание диплома и лицензия этой страны.",
           "Türkiýede ýöriteleşmek üçin DUS synagy gerek. Başga ýurtda işlemek üçin şol ýurduň ykrarnamasy we ygtyýarnamasy gerek.",
           "يتطلب التخصص في تركيا امتحان DUS، ويتطلب العمل في بلد آخر معادلة الشهادة والترخيص فيه.")
    },
    "Eczacılık": {
      n: L("Eczacılık", "Pharmacy", "Фармация", "Farmasiýa", "الصيدلة"),
      d: L("İlaç bilimi ve eczacılık üzerine 5 yıllık lisans.", "5-year degree in pharmaceutical sciences.", "5-летнее обучение фармацевтическим наукам.", "Derman ylymlary boýunça 5 ýyllyk bilim.", "دراسة العلوم الصيدلانية لمدة 5 سنوات."),
      a: L("Eczacılık eğitimi 5 yıldır; kimya, biyoloji ve ilaç bilimlerinin yanında eczane ve endüstri stajlarını içerir.",
           "Pharmacy takes 5 years and combines chemistry, biology and pharmaceutical sciences with pharmacy and industry internships.",
           "Обучение длится 5 лет: химия, биология, фармацевтические науки и практика в аптеке и на производстве.",
           "Okuw 5 ýyl: himiýa, biologiýa, derman ylymlary we dermanhana hem senagat tejribesi.",
           "تستغرق الدراسة 5 سنوات وتشمل الكيمياء والأحياء والعلوم الصيدلانية والتدريب في الصيدليات والمصانع."),
      c: L(["Genel Kimya", "Analitik Kimya", "Farmasötik Kimya", "Farmakognozi", "Farmakoloji", "Farmasötik Teknoloji", "Toksikoloji", "Eczane İşletmeciliği"],
           ["General Chemistry", "Analytical Chemistry", "Pharmaceutical Chemistry", "Pharmacognosy", "Pharmacology", "Pharmaceutical Technology", "Toxicology", "Pharmacy Management"],
           ["Общая химия", "Аналитическая химия", "Фармацевтическая химия", "Фармакогнозия", "Фармакология", "Фармацевтическая технология", "Токсикология", "Управление аптекой"],
           ["Umumy himiýa", "Analitik himiýa", "Farmasewtik himiýa", "Farmakognoziýa", "Farmakologiýa", "Farmasewtik tehnologiýa", "Toksikologiýa", "Dermanhana dolandyryşy"],
           ["الكيمياء العامة", "الكيمياء التحليلية", "الكيمياء الصيدلانية", "العقاقير", "علم الأدوية", "التكنولوجيا الصيدلانية", "علم السموم", "إدارة الصيدليات"]),
      k: L(["Eczacı", "İlaç endüstrisi (üretim, kalite, ruhsat)", "Hastane eczacılığı", "Araştırma"], ["Pharmacist", "Pharmaceutical industry (production, quality, regulatory)", "Hospital pharmacy", "Research"], ["Фармацевт", "Фармацевтическая промышленность", "Больничная аптека", "Исследования"], ["Farmasewt", "Derman senagaty", "Hassahana dermanhanasy", "Ylmy barlag"], ["صيدلي", "الصناعة الدوائية", "صيدلية المستشفى", "البحث العلمي"]),
      l: L("Eczacı olarak çalışmak için çalışılacak ülkenin diploma denkliği ve mesleki ruhsat şartları geçerlidir.",
           "Working as a pharmacist requires the recognition and licensing rules of the country where you will work.",
           "Для работы фармацевтом нужны признание диплома и лицензия страны, где вы будете работать.",
           "Farmasewt bolup işlemek üçin işlejek ýurduňyzyň diplom ykrarnamasy we ygtyýarnamasy gerek.",
           "يتطلب العمل كصيدلي معادلة الشهادة والترخيص في البلد الذي ستعمل فيه.")
    },
    "Pilotaj": {
      n: L("Pilotaj", "Pilot Training (Flight Training)", "Пилотирование (лётная подготовка)", "Uçarmanlyk", "تدريب الطيارين"),
      d: L("Teorik havacılık eğitimi ve uçuş eğitimini birleştiren 4 yıllık lisans.", "4-year degree combining aviation theory and flight training.", "4-летнее обучение: теория авиации и лётная подготовка.", "Awiasiýa nazaryýeti we uçuş tälimi bilen 4 ýyllyk bilim.", "دراسة لمدة 4 سنوات تجمع بين النظرية والتدريب على الطيران."),
      a: L("Pilotaj lisans programı havacılık teorisi ile uçuş eğitimini birleştirir. Uçuş eğitimi üniversitenin uçuş okulunda ya da anlaşmalı eğitim kuruluşunda yapılır.",
           "The pilot training degree combines aviation theory with flight training, delivered by the university's flight school or a partner training organisation.",
           "Программа сочетает теорию авиации и лётную подготовку в лётной школе университета или в партнёрской организации.",
           "Maksatnama awiasiýa nazaryýetini we uniwersitetiň uçuş mekdebinde ýa-da hyzmatdaş edarada uçuş tälimini birleşdirýär.",
           "يجمع البرنامج بين نظرية الطيران والتدريب على الطيران في مدرسة الطيران التابعة للجامعة أو جهة تدريب شريكة."),
      c: L(["Hava Hukuku", "Meteoroloji", "Navigasyon", "Uçak Genel Bilgisi", "Uçuş Performansı ve Planlama", "İnsan Performansı", "Operasyonel Prosedürler", "Uçuş Prensipleri", "Telsiz Haberleşmesi"],
           ["Air Law", "Meteorology", "Navigation", "Aircraft General Knowledge", "Flight Performance & Planning", "Human Performance", "Operational Procedures", "Principles of Flight", "Radio Communications"],
           ["Воздушное право", "Метеорология", "Навигация", "Общие знания о ВС", "Лётные характеристики и планирование", "Человеческий фактор", "Эксплуатационные процедуры", "Принципы полёта", "Радиосвязь"],
           ["Howa hukugy", "Meteorologiýa", "Nawigasiýa", "Uçar barada umumy bilim", "Uçuş häsiýetnamalary we meýilnama", "Adam faktory", "Operasion proseduralar", "Uçuş prinsipleri", "Radio aragatnaşyk"],
           ["قانون الطيران", "الأرصاد الجوية", "الملاحة", "المعرفة العامة بالطائرات", "أداء الطيران والتخطيط", "الأداء البشري", "الإجراءات التشغيلية", "مبادئ الطيران", "الاتصالات اللاسلكية"]),
      k: L(["Havayolu pilotu (lisans ve uçuş saatleri tamamlandıktan sonra)", "Kargo / özel jet pilotu", "Uçuş öğretmeni"], ["Airline pilot (after licence and flight hours)", "Cargo / business jet pilot", "Flight instructor"], ["Пилот авиакомпании (после лицензии и налёта)", "Пилот грузовой / бизнес-авиации", "Лётный инструктор"], ["Awiakompaniýa uçarmany (ygtyýarnamadan soň)", "Ýük / işewür uçar uçarmany", "Uçuş mugallymy"], ["طيار في شركة طيران (بعد الترخيص وساعات الطيران)", "طيار شحن / طيران خاص", "مدرب طيران"]),
      l: L("Lisans diploması tek başına pilot lisansı değildir. Ticari pilot olmak için sivil havacılık otoritesinden (Türkiye'de SHGM) pilot lisansı, gerekli uçuş saatleri ve 1. sınıf sağlık sertifikası gerekir. Uçuş eğitiminin ücreti ve süresi üniversiteye göre farklıdır.",
           "The degree itself is not a pilot licence. To fly commercially you need a pilot licence from the civil aviation authority (SHGM in Türkiye), the required flight hours and a Class 1 medical certificate. Flight-training cost and length differ by university.",
           "Диплом не является лицензией пилота. Для коммерческих полётов нужны лицензия авиационного ведомства (в Турции — SHGM), необходимый налёт и медицинское заключение 1 класса. Стоимость и срок лётной подготовки зависят от вуза.",
           "Diplom uçarman ygtyýarnamasy däldir. Täjirçilik uçuşlary üçin raýat awiasiýa edarasynyň (Türkiýede SHGM) ygtyýarnamasy, gerekli uçuş sagatlary we 1-nji synp lukmançylyk şahadatnamasy gerek.",
           "الشهادة الجامعية ليست رخصة طيار. للطيران التجاري تحتاج إلى رخصة من سلطة الطيران المدني (SHGM في تركيا) وساعات الطيران المطلوبة وشهادة طبية من الدرجة الأولى.")
    },
    "Bilgisayar Mühendisliği": {
      n: L("Bilgisayar Mühendisliği", "Computer Engineering", "Компьютерная инженерия", "Kompýuter inženerligi", "هندسة الحاسوب"),
      d: L("Yazılım ve donanımı birlikte öğreten 4 yıllık mühendislik.", "4-year engineering degree covering software and hardware.", "4-летняя программа: программное и аппаратное обеспечение.", "Programma we enjam üpjünçiligi boýunça 4 ýyllyk inženerlik.", "دراسة هندسية لمدة 4 سنوات تشمل البرمجيات والعتاد."),
      a: L("Bilgisayar mühendisliği programlama, algoritmalar, bilgisayar donanımı, ağlar ve yazılım geliştirmeyi kapsar.",
           "Computer engineering covers programming, algorithms, computer hardware, networks and software development.",
           "Программа охватывает программирование, алгоритмы, аппаратное обеспечение, сети и разработку ПО.",
           "Programmirleme, algoritmler, kompýuter enjamlary, toraplar we programma döretmek öwredilýär.",
           "يشمل البرنامج البرمجة والخوارزميات وعتاد الحاسوب والشبكات وتطوير البرمجيات."),
      c: L(["Programlamaya Giriş", "Veri Yapıları", "Algoritmalar", "Sayısal Tasarım", "Bilgisayar Mimarisi", "İşletim Sistemleri", "Veritabanı Sistemleri", "Bilgisayar Ağları", "Yazılım Mühendisliği"],
           ["Introduction to Programming", "Data Structures", "Algorithms", "Digital Design", "Computer Architecture", "Operating Systems", "Database Systems", "Computer Networks", "Software Engineering"],
           ["Введение в программирование", "Структуры данных", "Алгоритмы", "Цифровое проектирование", "Архитектура ЭВМ", "Операционные системы", "Базы данных", "Компьютерные сети", "Программная инженерия"],
           ["Programmirlemä giriş", "Maglumat gurluşlary", "Algoritmler", "Sanly dizaýn", "Kompýuter arhitekturasy", "Operasion ulgamlar", "Maglumat binalary", "Kompýuter toraplary", "Programma inženerligi"],
           ["مقدمة في البرمجة", "هياكل البيانات", "الخوارزميات", "التصميم الرقمي", "معمارية الحاسوب", "أنظمة التشغيل", "قواعد البيانات", "شبكات الحاسوب", "هندسة البرمجيات"]),
      k: L(["Yazılım geliştirici", "Sistem / ağ mühendisi", "Siber güvenlik uzmanı", "Veri / yapay zekâ mühendisi", "Gömülü sistem mühendisi"], ["Software developer", "Systems / network engineer", "Cybersecurity specialist", "Data / AI engineer", "Embedded systems engineer"], ["Разработчик ПО", "Системный / сетевой инженер", "Специалист по кибербезопасности", "Инженер данных / ИИ", "Инженер встроенных систем"], ["Programma işläp düzüji", "Ulgam / tor inženeri", "Kiberhowpsuzlyk hünärmeni", "Maglumat / emeli aň inženeri", "Gömülgi ulgam inženeri"], ["مطور برمجيات", "مهندس أنظمة / شبكات", "أخصائي أمن سيبراني", "مهندس بيانات / ذكاء اصطناعي", "مهندس أنظمة مدمجة"]),
      l: L("Yasal bir meslek lisansı zorunluluğu genellikle yoktur; işverenler staj, proje portföyü ve sertifikalara önem verir.", "Usually no legal licence is required; employers value internships, a project portfolio and certifications.", "Обычно лицензия не требуется; работодатели ценят стажировки, портфолио и сертификаты.", "Adatça ygtyýarnama gerek däl; iş berijiler tejribe, taslamalar we sertifikatlara üns berýärler.", "عادة لا يلزم ترخيص مهني؛ يهتم أصحاب العمل بالتدريب والمشاريع والشهادات.")
    },
    "Yazılım Mühendisliği": {
      n: L("Yazılım Mühendisliği", "Software Engineering", "Программная инженерия", "Programma üpjünçiligi inženerligi", "هندسة البرمجيات"),
      d: L("Büyük yazılım sistemlerini tasarlama ve geliştirme üzerine 4 yıllık lisans.", "4-year degree in designing and building software systems.", "4-летняя программа по проектированию и разработке ПО.", "Programma ulgamlaryny taslamak we döretmek boýunça 4 ýyllyk bilim.", "دراسة لمدة 4 سنوات في تصميم وبناء الأنظمة البرمجية."),
      a: L("Yazılım mühendisliği; gereksinim analizi, tasarım, test ve proje yönetimi gibi yazılım yaşam döngüsünün tamamına odaklanır.",
           "Software engineering focuses on the whole software life cycle: requirements, design, testing and project management.",
           "Программа охватывает весь жизненный цикл ПО: требования, проектирование, тестирование и управление проектами.",
           "Programmanyň ähli durmuş aýlawy öwredilýär: talaplar, taslama, synag we taslama dolandyryşy.",
           "يركز البرنامج على دورة حياة البرمجيات كاملة: المتطلبات والتصميم والاختبار وإدارة المشاريع."),
      c: L(["Programlama", "Veri Yapıları ve Algoritmalar", "Nesne Yönelimli Tasarım", "Yazılım Gereksinimleri", "Yazılım Mimarisi ve Tasarımı", "Yazılım Testi", "Yazılım Proje Yönetimi", "Veritabanı Sistemleri", "Web ve Mobil Uygulama Geliştirme"],
           ["Programming", "Data Structures & Algorithms", "Object-Oriented Design", "Software Requirements", "Software Architecture & Design", "Software Testing", "Software Project Management", "Database Systems", "Web & Mobile Development"],
           ["Программирование", "Структуры данных и алгоритмы", "Объектно-ориентированное проектирование", "Требования к ПО", "Архитектура ПО", "Тестирование ПО", "Управление IT-проектами", "Базы данных", "Веб- и мобильная разработка"],
           ["Programmirleme", "Maglumat gurluşlary we algoritmler", "Obýekte gönükdirilen dizaýn", "Programma talaplary", "Programma arhitekturasy", "Programma synagy", "Taslama dolandyryşy", "Maglumat binalary", "Web we mobil programma"],
           ["البرمجة", "هياكل البيانات والخوارزميات", "التصميم كائني التوجه", "متطلبات البرمجيات", "معمارية البرمجيات", "اختبار البرمجيات", "إدارة المشاريع البرمجية", "قواعد البيانات", "تطوير الويب والتطبيقات"]),
      k: L(["Yazılım mühendisi / geliştirici", "Mobil ve web geliştirici", "Test / kalite mühendisi", "Yazılım mimarı", "Proje yöneticisi"], ["Software engineer / developer", "Mobile & web developer", "QA / test engineer", "Software architect", "Project manager"], ["Инженер-программист", "Мобильный и веб-разработчик", "Инженер по тестированию", "Архитектор ПО", "Менеджер проектов"], ["Programma inženeri", "Mobil we web işläp düzüji", "Synag inženeri", "Programma arhitektory", "Taslama dolandyryjysy"], ["مهندس برمجيات", "مطور ويب وتطبيقات", "مهندس اختبار وجودة", "معماري برمجيات", "مدير مشاريع"]),
      l: L("Yasal bir meslek lisansı zorunluluğu genellikle yoktur; staj ve proje deneyimi belirleyicidir.", "Usually no legal licence is required; internships and project experience matter most.", "Обычно лицензия не требуется; важны стажировки и проекты.", "Adatça ygtyýarnama gerek däl; tejribe we taslamalar möhüm.", "عادة لا يلزم ترخيص؛ التدريب والخبرة في المشاريع هما الأهم.")
    },
    "Hukuk": {
      n: L("Hukuk", "Law", "Юриспруденция (право)", "Hukuk", "الحقوق (القانون)"),
      d: L("Türk hukuk sistemini öğreten 4 yıllık lisans.", "4-year degree in the Turkish legal system.", "4-летнее обучение турецкому праву.", "Türk hukuk ulgamy boýunça 4 ýyllyk bilim.", "دراسة النظام القانوني التركي لمدة 4 سنوات."),
      a: L("Hukuk fakültesi eğitimi 4 yıldır ve ağırlıklı olarak Türk hukukunu öğretir; programların çoğu Türkçedir.",
           "Law school takes 4 years and mainly teaches Turkish law; most programs are taught in Turkish.",
           "Обучение длится 4 года и в основном посвящено турецкому праву; большинство программ на турецком языке.",
           "Okuw 4 ýyl we esasan Türk hukugy öwredilýär; köp maksatnamalar türk dilinde.",
           "تستغرق الدراسة 4 سنوات وتركز أساساً على القانون التركي، ومعظم البرامج باللغة التركية."),
      c: L(["Anayasa Hukuku", "Medeni Hukuk", "Borçlar Hukuku", "Ceza Hukuku", "İdare Hukuku", "Ticaret Hukuku", "Medeni Usul Hukuku", "Uluslararası Hukuk", "Roma Hukuku"],
           ["Constitutional Law", "Civil Law", "Law of Obligations", "Criminal Law", "Administrative Law", "Commercial Law", "Civil Procedure", "International Law", "Roman Law"],
           ["Конституционное право", "Гражданское право", "Обязательственное право", "Уголовное право", "Административное право", "Коммерческое право", "Гражданский процесс", "Международное право", "Римское право"],
           ["Konstitusion hukuk", "Raýat hukugy", "Borçnamalar hukugy", "Jenaýat hukugy", "Administratiw hukuk", "Söwda hukugy", "Raýat iş ýörediş", "Halkara hukuk", "Rim hukugy"],
           ["القانون الدستوري", "القانون المدني", "قانون الالتزامات", "القانون الجنائي", "القانون الإداري", "القانون التجاري", "قانون المرافعات المدنية", "القانون الدولي", "القانون الروماني"]),
      k: L(["Hukuk müşaviri", "Uluslararası şirketlerde hukuk uzmanı", "Kendi ülkesinde avukat / hâkim (o ülkenin şartlarıyla)", "Akademisyen"], ["Legal adviser", "Legal specialist in international companies", "Lawyer / judge in your own country (under its rules)", "Academic"], ["Юрисконсульт", "Юрист в международных компаниях", "Адвокат / судья в своей стране (по её правилам)", "Преподаватель"], ["Hukuk geňeşçisi", "Halkara kompaniýalarda hukukçy", "Öz ýurduňda aklawçy / kazy (şol ýurduň düzgünleri bilen)", "Mugallym"], ["مستشار قانوني", "أخصائي قانوني في الشركات الدولية", "محامٍ / قاضٍ في بلدك وفق قوانينه", "أكاديمي"]),
      l: L("Türkiye'de avukatlık için Türk vatandaşlığı, staj ve baroya kayıt gerekir; yabancı uyruklu mezunlar Türkiye'de avukat olarak çalışamaz. Kendi ülkenizde çalışmak için o ülkenin denklik ve baro şartları geçerlidir — başvurmadan önce mutlaka kontrol edin.",
           "Practising as an attorney in Türkiye requires Turkish citizenship, an apprenticeship and bar registration; foreign graduates cannot practise as attorneys in Türkiye. To work at home, your country's recognition and bar rules apply — check them before applying.",
           "Для адвокатской практики в Турции нужны турецкое гражданство, стажировка и членство в коллегии; иностранные выпускники не могут работать адвокатами в Турции. Для работы на родине действуют правила признания и адвокатуры вашей страны — проверьте их заранее.",
           "Türkiýede aklawçy bolmak üçin Türkiýäniň raýatlygy, tejribe we kollegiýa agzalygy gerek; daşary ýurtly uçurymlar Türkiýede aklawçy bolup bilmeýär. Öz ýurduňyzda işlemek üçin şol ýurduň ykrarnama düzgünlerini öňünden barlaň.",
           "تتطلب ممارسة المحاماة في تركيا الجنسية التركية والتدريب والقيد في نقابة المحامين؛ لا يمكن للخريجين الأجانب العمل كمحامين في تركيا. للعمل في بلدك تنطبق قواعد المعادلة والنقابة فيه.")
    },
    "Mimarlık": {
      n: L("Mimarlık", "Architecture", "Архитектура", "Binagärlik", "العمارة"),
      d: L("Yapı tasarımı ve planlama üzerine 4 yıllık lisans.", "4-year degree in building design and planning.", "4-летнее обучение проектированию зданий.", "Binalary taslamak boýunça 4 ýyllyk bilim.", "دراسة تصميم المباني وتخطيطها لمدة 4 سنوات."),
      a: L("Mimarlık eğitimi 4 yıldır ve stüdyo (proje) derslerine dayanır; tasarım, yapı teknolojisi ve şehircilik birlikte öğretilir.",
           "Architecture takes 4 years and is studio-based, combining design, building technology and urbanism.",
           "Обучение длится 4 года и строится на проектных студиях: дизайн, строительные технологии, градостроительство.",
           "Okuw 4 ýyl we taslama studiýalaryna esaslanýar: dizaýn, gurluşyk tehnologiýasy we şäher gurluşygy.",
           "تستغرق الدراسة 4 سنوات وتعتمد على مراسم التصميم، وتجمع بين التصميم وتقنيات البناء والعمران."),
      c: L(["Mimari Tasarım Stüdyosu", "Yapı Bilgisi", "Taşıyıcı Sistemler", "Mimarlık Tarihi", "Teknik Çizim", "Kentsel Tasarım", "Yapı Fiziği", "Bilgisayar Destekli Tasarım"],
           ["Architectural Design Studio", "Building Construction", "Structural Systems", "History of Architecture", "Technical Drawing", "Urban Design", "Building Physics", "Computer-Aided Design"],
           ["Архитектурное проектирование", "Строительные конструкции", "Несущие системы", "История архитектуры", "Техническое черчение", "Городской дизайн", "Строительная физика", "САПР"],
           ["Binagärlik taslama studiýasy", "Gurluşyk bilimi", "Göteriji ulgamlar", "Binagärlik taryhy", "Tehniki çyzuw", "Şäher dizaýny", "Bina fizikasy", "Kompýuter bilen taslama"],
           ["مرسم التصميم المعماري", "إنشاء المباني", "الأنظمة الإنشائية", "تاريخ العمارة", "الرسم الفني", "التصميم الحضري", "فيزياء المباني", "التصميم بمساعدة الحاسوب"]),
      k: L(["Mimar (proje ve uygulama)", "Kentsel tasarımcı", "BIM / görselleştirme uzmanı", "Restorasyon"], ["Architect (design and site)", "Urban designer", "BIM / visualisation specialist", "Restoration"], ["Архитектор", "Градостроитель", "Специалист BIM / визуализации", "Реставрация"], ["Binagär", "Şäher dizaýneri", "BIM / wizualizasiýa hünärmeni", "Dikeldiş işleri"], ["مهندس معماري", "مصمم حضري", "أخصائي BIM والتصور", "الترميم"]),
      l: L("Türkiye'de serbest mimarlık için meslek odasına kayıt gerekir; başka bir ülkede çalışmak için o ülkenin denklik ve meslek kaydı şartları geçerlidir.", "Practising in Türkiye requires registration with the chamber of architects; other countries have their own recognition and registration rules.", "Для практики в Турции нужна регистрация в палате архитекторов; в других странах — их правила признания.", "Türkiýede işlemek üçin binagärler palatasyna hasaba durmak gerek; beýleki ýurtlarda öz düzgünleri bar.", "تتطلب الممارسة في تركيا التسجيل في غرفة المهندسين المعماريين، ولكل بلد قواعده الخاصة.")
    },
    "Psikoloji": {
      n: L("Psikoloji", "Psychology", "Психология", "Psihologiýa", "علم النفس"),
      d: L("İnsan davranışı ve zihni üzerine 4 yıllık lisans.", "4-year degree on human behaviour and the mind.", "4-летнее обучение о поведении и психике человека.", "Adamyň özüni alyp barşy we aňy boýunça 4 ýyllyk bilim.", "دراسة السلوك الإنساني والعقل لمدة 4 سنوات."),
      a: L("Psikoloji lisans programı gelişim, sosyal, bilişsel ve klinik psikolojinin temellerini, araştırma yöntemlerini ve istatistiği öğretir.",
           "The psychology degree teaches the foundations of developmental, social, cognitive and clinical psychology, plus research methods and statistics.",
           "Программа даёт основы возрастной, социальной, когнитивной и клинической психологии, методы исследований и статистику.",
           "Ösüş, sosial, akyl we kliniki psihologiýanyň esaslary, barlag usullary we statistika öwredilýär.",
           "يدرّس البرنامج أسس علم النفس النمائي والاجتماعي والمعرفي والإكلينيكي ومناهج البحث والإحصاء."),
      c: L(["Psikolojiye Giriş", "Gelişim Psikolojisi", "Sosyal Psikoloji", "Bilişsel Psikoloji", "Fizyolojik Psikoloji", "Araştırma Yöntemleri", "İstatistik", "Psikopatoloji", "Kişilik Psikolojisi"],
           ["Introduction to Psychology", "Developmental Psychology", "Social Psychology", "Cognitive Psychology", "Physiological Psychology", "Research Methods", "Statistics", "Psychopathology", "Personality Psychology"],
           ["Введение в психологию", "Возрастная психология", "Социальная психология", "Когнитивная психология", "Физиологическая психология", "Методы исследования", "Статистика", "Психопатология", "Психология личности"],
           ["Psihologiýa giriş", "Ösüş psihologiýasy", "Sosial psihologiýa", "Akyl psihologiýasy", "Fiziologik psihologiýa", "Barlag usullary", "Statistika", "Psihopatologiýa", "Şahsyýet psihologiýasy"],
           ["مدخل إلى علم النفس", "علم النفس النمائي", "علم النفس الاجتماعي", "علم النفس المعرفي", "علم النفس الفسيولوجي", "مناهج البحث", "الإحصاء", "علم النفس المرضي", "علم نفس الشخصية"]),
      k: L(["Psikolog (kurum, okul, insan kaynakları)", "Yüksek lisans sonrası klinik psikolog", "Araştırmacı", "Rehberlik ve sosyal hizmet alanları"], ["Psychologist (institutions, schools, HR)", "Clinical psychologist after a master's degree", "Researcher", "Guidance and social services"], ["Психолог (организации, школы, HR)", "Клинический психолог после магистратуры", "Исследователь", "Консультирование и соцслужбы"], ["Psiholog (edaralar, mekdepler)", "Magistraturadan soň kliniki psiholog", "Barlagçy", "Maslahat we sosial hyzmatlar"], ["أخصائي نفسي (مؤسسات، مدارس، موارد بشرية)", "أخصائي نفسي إكلينيكي بعد الماجستير", "باحث", "الإرشاد والخدمات الاجتماعية"]),
      l: L("Lisans mezunu psikolog unvanı alır; klinik psikolog olarak terapi yapmak için genellikle klinik psikoloji yüksek lisansı ve süpervizyon gerekir. Şartlar ülkeye göre değişir.", "Graduates become psychologists; practising therapy as a clinical psychologist usually requires a clinical psychology master's and supervision. Rules vary by country.", "Выпускник получает квалификацию психолога; для психотерапии как клинический психолог обычно нужны магистратура и супервизия. Правила зависят от страны.", "Uçurym psiholog bolýar; kliniki psiholog bolup bejermek üçin adatça magistratura we gözegçilik gerek. Düzgünler ýurda görä üýtgeýär.", "يحصل الخريج على لقب أخصائي نفسي؛ أما ممارسة العلاج كأخصائي إكلينيكي فتتطلب عادة ماجستيراً وإشرافاً، وتختلف القواعد حسب البلد.")
    },
    "İşletme": {
      n: L("İşletme", "Business Administration", "Менеджмент (бизнес-администрирование)", "Işewürlik dolandyryşy", "إدارة الأعمال"),
      d: L("Yönetim, pazarlama, finans ve muhasebe üzerine 4 yıllık lisans.", "4-year degree in management, marketing, finance and accounting.", "4-летнее обучение: менеджмент, маркетинг, финансы, учёт.", "Dolandyryş, marketing, maliýe we buhgalteriýa boýunça 4 ýyllyk bilim.", "دراسة الإدارة والتسويق والمالية والمحاسبة لمدة 4 سنوات."),
      a: L("İşletme programı şirketlerin yönetimi, pazarlama, finans, muhasebe ve insan kaynakları alanlarında temel bilgi verir; birçok üniversitede İngilizce seçeneği vardır.",
           "Business administration gives a foundation in management, marketing, finance, accounting and HR; many universities offer it in English.",
           "Программа даёт основы менеджмента, маркетинга, финансов, учёта и HR; во многих вузах есть вариант на английском.",
           "Kompaniýa dolandyryşy, marketing, maliýe, buhgalteriýa we işgärler boýunça esasy bilim berilýär; köp uniwersitetde iňlis dilinde hem bar.",
           "يقدم البرنامج أسس الإدارة والتسويق والمالية والمحاسبة والموارد البشرية، وتقدمه جامعات كثيرة بالإنجليزية."),
      c: L(["İşletmeye Giriş", "Genel Muhasebe", "Mikro İktisat", "Makro İktisat", "Pazarlama İlkeleri", "Finansal Yönetim", "İşletme İstatistiği", "İnsan Kaynakları Yönetimi", "Ticaret Hukuku", "Üretim Yönetimi"],
           ["Introduction to Business", "Financial Accounting", "Microeconomics", "Macroeconomics", "Principles of Marketing", "Financial Management", "Business Statistics", "Human Resource Management", "Business Law", "Operations Management"],
           ["Введение в бизнес", "Бухгалтерский учёт", "Микроэкономика", "Макроэкономика", "Основы маркетинга", "Финансовый менеджмент", "Статистика", "Управление персоналом", "Коммерческое право", "Операционный менеджмент"],
           ["Işewürlige giriş", "Buhgalteriýa", "Mikroykdysadyýet", "Makroykdysadyýet", "Marketingiň esaslary", "Maliýe dolandyryşy", "Statistika", "Işgärleri dolandyrmak", "Söwda hukugy", "Önümçilik dolandyryşy"],
           ["مدخل إلى الأعمال", "المحاسبة المالية", "الاقتصاد الجزئي", "الاقتصاد الكلي", "مبادئ التسويق", "الإدارة المالية", "إحصاء الأعمال", "إدارة الموارد البشرية", "القانون التجاري", "إدارة العمليات"]),
      k: L(["Yönetici / uzman (şirketler)", "Pazarlama ve satış", "Finans ve bankacılık", "Muhasebe", "Girişimcilik", "Dış ticaret ve lojistik"], ["Manager / specialist", "Marketing & sales", "Finance & banking", "Accounting", "Entrepreneurship", "Foreign trade & logistics"], ["Менеджер / специалист", "Маркетинг и продажи", "Финансы и банки", "Бухгалтерия", "Предпринимательство", "ВЭД и логистика"], ["Dolandyryjy / hünärmen", "Marketing we satuw", "Maliýe we bank", "Buhgalteriýa", "Telekeçilik", "Daşary söwda we logistika"], ["مدير / أخصائي", "التسويق والمبيعات", "المالية والمصارف", "المحاسبة", "ريادة الأعمال", "التجارة الخارجية واللوجستيات"]),
      l: L("Genel olarak yasal lisans gerekmez; serbest muhasebecilik gibi bazı meslekler için ülkeye özel sınav ve ruhsat gerekir.", "Generally no licence is needed; some professions such as certified accountancy require country-specific exams and licences.", "Обычно лицензия не нужна; для некоторых профессий (например, аудитор) нужны экзамены и лицензия страны.", "Adatça ygtyýarnama gerek däl; käbir hünärler (meselem, auditor) üçin ýurduň synagy gerek.", "لا يلزم ترخيص عادة؛ بعض المهن مثل المحاسبة القانونية تتطلب امتحانات وتراخيص خاصة بكل بلد.")
    }
  };

  // ---------- MESLEKLER (program DEĞİL) ----------
  // Meslek ayrı bir veri türüdür: job = mesleğin adı, req = o mesleğe götüren akademik program(lar) (resmî YÖK adı),
  // rel = ilgili programlar, lic = mesleki lisans/şart notu (FEAT anahtarı ya da metin). Örn. Meslek: Pilot → Program: Pilotaj
  window.BB_PCAREERS = [
    { k: "doctor", ic: "med", job: L("Doktor (hekim)", "Doctor (physician)", "Врач", "Lukman", "طبيب"), req: ["Tıp"], rel: [], lic: "Tıp" },
    { k: "dentist", ic: "dent", job: L("Diş hekimi", "Dentist", "Стоматолог", "Diş lukmany", "طبيب أسنان"), req: ["Diş Hekimliği"], rel: ["Ağız ve Diş Sağlığı", "Diş Protez Teknolojisi"], lic: "Diş Hekimliği" },
    { k: "pharmacist", ic: "pharm", job: L("Eczacı", "Pharmacist", "Фармацевт", "Farmasewt", "صيدلي"), req: ["Eczacılık"], rel: ["Eczane Hizmetleri"], lic: "Eczacılık" },
    { k: "nurse", ic: "health", job: L("Hemşire", "Nurse", "Медсестра / медбрат", "Şepagat uýasy", "ممرض / ممرضة"), req: ["Hemşirelik"], rel: ["Ebelik", "Hasta Bakımı"],
      lic: L("Hemşire olarak çalışmak için çalışılacak ülkenin diploma denkliği ve mesleki kayıt şartları geçerlidir.", "Working as a nurse requires the recognition and registration rules of the country where you will work.", "Для работы медсестрой нужны признание диплома и регистрация в стране работы.", "Şepagat uýasy bolup işlemek üçin işlejek ýurduňyzyň ykrarnama we hasaba alyş düzgünleri gerek.", "يتطلب العمل في التمريض معادلة الشهادة والتسجيل المهني في بلد العمل.") },
    { k: "physio", ic: "health", job: L("Fizyoterapist", "Physiotherapist", "Физиотерапевт", "Fizioterapewt", "أخصائي علاج طبيعي"), req: ["Fizyoterapi ve Rehabilitasyon", "Fizyoterapi"], rel: ["Ergoterapi"],
      lic: L("Fizyoterapist unvanı lisans (4 yıl) programıyla alınır; önlisans programı fizyoterapi teknikeri yetiştirir.", "The physiotherapist title comes from the 4-year bachelor's program; the associate program trains physiotherapy technicians.", "Звание физиотерапевта даёт 4-летний бакалавриат; 2-летняя программа готовит техников.", "Fizioterapewt ady 4 ýyllyk bakalawr arkaly berilýär; 2 ýyllyk maksatnama tehnik taýýarlaýar.", "لقب أخصائي العلاج الطبيعي يُمنح ببرنامج البكالوريوس (4 سنوات)؛ وبرنامج السنتين يُعدّ فنيين.") },
    { k: "pilot", ic: "pilot", job: L("Pilot", "Pilot", "Пилот", "Uçarman", "طيار"), req: ["Pilotaj"], rel: [], lic: "Pilotaj" },
    { k: "aeroeng", ic: "eng", job: L("Uçak mühendisi", "Aeronautical engineer", "Авиаинженер", "Uçar inženeri", "مهندس طيران"), req: ["Uçak Mühendisliği", "Havacılık ve Uzay Mühendisliği"], rel: ["Uzay Mühendisliği", "Uçak Bakım ve Onarım"],
      lic: L("Uçak mühendisliği pilotaj değildir: uçak tasarlar ve üretir. Pilot olmak için Pilotaj programı ve pilot lisansı gerekir.", "Aeronautical engineering is not pilot training: it designs and builds aircraft. Becoming a pilot requires Pilot Training and a pilot licence.", "Авиационная инженерия — не лётная подготовка: она проектирует самолёты. Пилоту нужны программа «Пилотирование» и лицензия.", "Uçar inženerligi uçarmanlyk däl: uçar taslaýar we öndürýär. Uçarman bolmak üçin Uçarmanlyk hünäri we ygtyýarnama gerek.", "هندسة الطيران ليست تدريب طيارين: فهي تصمم الطائرات وتصنعها. لتصبح طياراً تحتاج إلى برنامج تدريب الطيارين ورخصة.") },
    { k: "cabin", ic: "civav", job: L("Kabin memuru", "Flight attendant", "Бортпроводник", "Uçar ýolbaşçysy (stýuard)", "مضيف جوي"), req: ["Sivil Havacılık Kabin Hizmetleri"], rel: ["Havacılık Yönetimi", "Sivil Hava Ulaştırma İşletmeciliği"],
      lic: L("Kabin memurluğu için havayolunun eğitimi ve sivil havacılık otoritesinin sertifikası gerekir; bu önlisans programı avantaj sağlar.", "Cabin crew need airline training and a civil aviation authority certificate; this associate program is an advantage.", "Бортпроводнику нужны обучение авиакомпании и сертификат авиавласти; программа даёт преимущество.", "Stýuard üçin awiakompaniýanyň okuwy we awiasiýa edarasynyň sertifikaty gerek.", "يحتاج المضيف إلى تدريب شركة الطيران وشهادة من سلطة الطيران المدني.") },
    { k: "soft", ic: "it", job: L("Yazılım mühendisi", "Software engineer", "Программист / инженер ПО", "Programma inženeri", "مهندس برمجيات"), req: ["Yazılım Mühendisliği", "Bilgisayar Mühendisliği"], rel: ["Yapay Zeka Mühendisliği", "Bilişim Sistemleri Mühendisliği", "Bilgisayar Bilimleri", "Bilgisayar Programcılığı", "Yazılım Geliştirme"], lic: "Yazılım Mühendisliği" },
    { k: "data", ic: "it", job: L("Veri bilimci / yapay zekâ uzmanı", "Data scientist / AI specialist", "Data scientist / специалист по ИИ", "Maglumat alymy / emeli aň hünärmeni", "عالم بيانات / أخصائي ذكاء اصطناعي"), req: ["Veri Bilimi ve Analitiği", "Yapay Zeka Mühendisliği"], rel: ["Yapay Zeka ve Makine Öğrenmesi", "İstatistik", "Bilgisayar Mühendisliği"], lic: "Bilgisayar Mühendisliği" },
    { k: "engineer", ic: "eng", job: L("Mühendis (inşaat, makine, elektrik)", "Engineer (civil, mechanical, electrical)", "Инженер", "Inžener", "مهندس"), req: ["İnşaat Mühendisliği", "Makine Mühendisliği", "Elektrik-Elektronik Mühendisliği", "Endüstri Mühendisliği"], rel: ["Mekatronik Mühendisliği", "Kimya Mühendisliği", "Elektrik Mühendisliği"], lic: null },
    { k: "architect", ic: "arch", job: L("Mimar", "Architect", "Архитектор", "Binagär", "مهندس معماري"), req: ["Mimarlık"], rel: ["İç Mimarlık", "İç Mimarlık ve Çevre Tasarımı", "Peyzaj Mimarlığı", "Şehir ve Bölge Planlama"], lic: "Mimarlık" },
    { k: "lawyer", ic: "law", job: L("Avukat / hukukçu", "Lawyer", "Юрист", "Hukukçy", "محامٍ / قانوني"), req: ["Hukuk"], rel: [], lic: "Hukuk" },
    { k: "psychologist", ic: "psysoc", job: L("Psikolog", "Psychologist", "Психолог", "Psiholog", "أخصائي نفسي"), req: ["Psikoloji"], rel: ["Rehberlik ve Psikolojik Danışmanlık"], lic: "Psikoloji" },
    { k: "teacher", ic: "edu", job: L("Öğretmen", "Teacher", "Учитель", "Mugallym", "معلم"), req: ["İngilizce Öğretmenliği", "Matematik Öğretmenliği", "Sınıf Öğretmenliği", "Okul Öncesi Öğretmenliği"], rel: ["Rehberlik ve Psikolojik Danışmanlık", "Özel Eğitim Öğretmenliği"],
      lic: L("Öğretmen olarak çalışmak için çalışılacak ülkenin öğretmenlik yeterlilik ve denklik şartları geçerlidir.", "Teaching requires the qualification and recognition rules of the country where you will teach.", "Для работы учителем нужны квалификационные требования страны.", "Mugallym bolup işlemek üçin şol ýurduň talaplary gerek.", "يتطلب التدريس شروط التأهيل والمعادلة في بلد العمل.") },
    { k: "business", ic: "bus", job: L("İşletme / finans uzmanı", "Business / finance specialist", "Специалист по бизнесу и финансам", "Işewürlik / maliýe hünärmeni", "أخصائي أعمال / مالية"), req: ["İşletme", "İktisat"], rel: ["Uluslararası Ticaret ve İşletmecilik", "Ekonomi", "Yönetim Bilişim Sistemleri", "Bankacılık ve Sigortacılık"], lic: "İşletme" },
    { k: "vet", ic: "vetagri", job: L("Veteriner hekim", "Veterinarian", "Ветеринарный врач", "Weterinar lukmany", "طبيب بيطري"), req: ["Veteriner"], rel: ["Zootekni", "Laborant ve Veteriner Sağlık"],
      lic: L("Veteriner hekimlik 5 yıllık lisanstır; çalışmak için ülkenin ruhsat ve denklik şartları geçerlidir.", "Veterinary medicine is a 5-year degree; practising requires the country's licensing and recognition.", "Ветеринария — 5 лет; для работы нужны лицензия и признание диплома.", "Weterinariýa 5 ýyllyk bilim; işlemek üçin ýurduň ygtyýarnamasy gerek.", "الطب البيطري 5 سنوات؛ وتتطلب الممارسة ترخيص البلد ومعادلة الشهادة.") },
    { k: "journalist", ic: "media", job: L("Gazeteci / medya uzmanı", "Journalist / media specialist", "Журналист", "Žurnalist", "صحفي"), req: ["Gazetecilik"], rel: ["Yeni Medya ve İletişim", "Radyo, Televizyon ve Sinema", "Halkla İlişkiler ve Reklamcılık"], lic: null }
  ];

  // ---------- Uluslararası öğrenci: genel kabul şartları ve belgeler (GENEL — üniversiteye göre değişir) ----------
  window.BB_PADM = {
    adm: [
      L("Lise diploması (ortaöğretimi bitirmiş olmak) ve not dökümü", "High-school diploma (completed secondary education) and transcript", "Аттестат о среднем образовании и выписка оценок", "Orta bilim hakda şahadatnama we bahalaryň sanawy", "شهادة الثانوية العامة وكشف الدرجات"),
      L("Üniversitenin kabul ettiği değerlendirme: lise notları, YÖS veya SAT gibi sınavlar — her üniversite kendisi belirler", "The university's own admission criteria: school grades or exams such as YÖS or SAT — each university decides", "Критерии вуза: оценки аттестата или экзамены (YÖS, SAT и др.) — каждый вуз решает сам", "Uniwersitetiň öz kabul ediş ölçegleri: mekdep bahalary ýa-da YÖS, SAT ýaly synaglar", "معايير القبول الخاصة بكل جامعة: درجات الثانوية أو امتحانات مثل YÖS أو SAT"),
      L("Türkçe programlar için Türkçe yeterlilik (yoksa genellikle 1 yıl Türkçe hazırlık)", "For Turkish-taught programs: Turkish proficiency (otherwise usually a 1-year Turkish prep year)", "Для программ на турецком: знание турецкого (иначе обычно 1 год подготовки)", "Türk dilindäki maksatnamalar üçin türk dilini bilmek (ýogsa adatça 1 ýyl taýýarlyk)", "للبرامج بالتركية: إتقان التركية (وإلا فسنة تحضيرية غالباً)"),
      L("İngilizce programlar için İngilizce yeterlilik (TOEFL/IELTS veya üniversitenin sınavı; yoksa hazırlık sınıfı)", "For English-taught programs: English proficiency (TOEFL/IELTS or the university's test; otherwise a prep year)", "Для программ на английском: TOEFL/IELTS или тест вуза (иначе подготовительный год)", "Iňlis dilindäki maksatnamalar üçin TOEFL/IELTS ýa-da uniwersitetiň synagy (ýogsa taýýarlyk ýyly)", "للبرامج بالإنجليزية: TOEFL/IELTS أو اختبار الجامعة (وإلا فسنة تحضيرية)"),
      L("Kontenjan, başvuru tarihleri ve ek şartlar her yıl üniversitenin uluslararası öğrenci ilanında açıklanır", "Quotas, deadlines and extra requirements are announced yearly in each university's international admission notice", "Квоты, сроки и доп. требования ежегодно публикуются вузом", "Orunlar, möhletler we goşmaça talaplar her ýyl uniwersitet tarapyndan yglan edilýär", "تُعلن المقاعد والمواعيد والشروط الإضافية سنوياً في إعلان قبول الطلاب الدوليين لكل جامعة")
    ],
    docs: [
      L("Pasaport (fotokopisi)", "Passport (copy)", "Паспорт (копия)", "Pasport (nusgasy)", "جواز السفر (نسخة)"),
      L("Lise diploması ve Türkçe veya İngilizce tercümesi", "High-school diploma and its Turkish or English translation", "Аттестат и его перевод на турецкий или английский", "Şahadatnama we onuň türk ýa-da iňlis diline terjimesi", "شهادة الثانوية وترجمتها إلى التركية أو الإنجليزية"),
      L("Not dökümü (transkript) ve tercümesi", "Transcript and its translation", "Выписка оценок и перевод", "Bahalaryň sanawy we terjimesi", "كشف الدرجات وترجمته"),
      L("Vesikalık fotoğraf", "Passport-size photo", "Фото на документы", "Resminama suraty", "صورة شخصية"),
      L("Dil yeterlilik belgesi (varsa)", "Language certificate (if any)", "Языковой сертификат (если есть)", "Dil sertifikaty (bar bolsa)", "شهادة اللغة (إن وجدت)"),
      L("Kayıtta: lise diploması denklik belgesi, öğrenci vizesi ve ikamet izni", "At enrolment: diploma equivalence certificate, student visa and residence permit", "При зачислении: признание аттестата, студенческая виза и вид на жительство", "Hasaba alnanda: şahadatnamanyň deňligi, talyp wizasy we ýaşamaga rugsat", "عند التسجيل: معادلة الشهادة وتأشيرة الطالب وتصريح الإقامة")
    ]
  };
})();
