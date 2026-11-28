// =====================================================
//  HABERLER — üniversitelerin resmi sitelerinden / resmi haber kaynaklarından
//  Yeni haber: bir bloğu kopyala, en üste ekle.
//  uni: üniversite id'si (universities.js) ya da null (genel haber)
//  date: "YYYY-MM-DD" (gün bilinmiyorsa "YYYY")
//  summary: (isteğe bağlı) 6 dilde KISA ÖZET — kendi cümlelerinle yaz,
//           üniversitenin metnini birebir kopyalama (telif hakkı)
// =====================================================
window.BB_NEWS = [
  {
    "uni": "okan",
    "date": "2026-09-16",
    "url": "https://okan.edu.tr/en",
    "source": "okan.edu.tr",
    "title": {
      "tk": "2026–2027 okuw ýyly: iňlis dili taýýarlyk synpy üçin tanyşdyryş maksatnamasy",
      "tr": "2026–2027: İngilizce hazırlık sınıfı oryantasyon programı",
      "ru": "2026–2027: ориентационная программа подготовительного класса английского",
      "en": "2026–2027: English preparatory class orientation programme",
      "uz": "2026–2027: ingliz tili tayyorlov sinfi uchun tanishtiruv dasturi",
      "kk": "2026–2027: ағылшын тілі дайындық сыныбына арналған таныстыру бағдарламасы",
      "ky": "2026–2027: англис тилине даярдоо классы үчүн тааныштыруу программасы",
      "tg": "2026–2027: барномаи шиносоӣ барои синфи омодагии забони англисӣ",
      "ar": "2026–2027: برنامج تعريفي للسنة التحضيرية للغة الإنجليزية"
    },
    "summary": {
      "tk": "Uniwersitet täze talyplar üçin iňlis dili taýýarlyk synpynyň tanyşdyryş maksatnamasyny yglan etdi. Ondan öň, 2-nji sentýabrda, taýýarlyk ýylyndan boşadylmak üçin synag geçirildi — iňlis dilini bilýänler bu synagy tabşyryp, göni hünärine geçip bilýär.",
      "tr": "Üniversite yeni öğrenciler için İngilizce hazırlık sınıfı oryantasyonunu duyurdu. Öncesinde 2 Eylül'de hazırlıktan muafiyet sınavı yapıldı; İngilizcesi yeterli olanlar bu sınavla doğrudan bölüme geçebiliyor.",
      "ru": "Университет объявил ориентационную программу подготовительного класса английского для новых студентов. До этого, 2 сентября, прошёл экзамен на освобождение от подготовки: сдавшие его сразу переходят на свою специальность.",
      "en": "The university announced its orientation for new English prep students. Before that, on 2 September, it held the prep exemption exam — students who pass it go straight into their degree programme.",
      "uz": "Universitet yangi talabalar uchun ingliz tili tayyorlov sinfi tanishtiruvini eʼlon qildi. Undan oldin, 2-sentabrda tayyorlovdan ozod qilish imtihoni oʻtkazildi — uni topshirganlar toʻgʻridan-toʻgʻri yoʻnalishiga oʻtadi.",
      "kk": "Университет ағылшын тілі дайындық сыныбының жаңа студенттеріне арналған таныстыру бағдарламасын жариялады. Оған дейін, 2 қыркүйекте, дайындықтан босату емтиханы өтті — оны тапсырғандар бірден негізгі бағдарламаға өтеді.",
      "ky": "Университет англис тилине даярдоо классынын жаңы студенттери үчүн тааныштыруу программасын жарыялады. Ага чейин, 2-сентябрда, даярдоодон бошотуу сынагы өттү — аны тапшыргандар түз эле негизги программага өтүшөт.",
      "tg": "Донишгоҳ барномаи шиносоиро барои донишҷӯёни нави синфи омодагии забони англисӣ эълон кард. Пеш аз он, 2 сентябр, имтиҳони озодшавӣ аз соли омодагӣ гузаронида шуд — онҳое, ки месупоранд, мустақиман ба барномаи асосӣ мегузаранд.",
      "ar": "أعلنت الجامعة البرنامج التعريفي لطلاب السنة التحضيرية الجدد. وقبله، في 2 سبتمبر، عُقد امتحان الإعفاء من التحضيرية؛ ومن ينجح فيه ينتقل مباشرة إلى تخصصه."
    }
  },
  {
    "uni": "okan",
    "date": "2026-07-16",
    "url": "https://okan.edu.tr/en/news/",
    "source": "okan.edu.tr",
    "title": {
      "tk": "Inženerçilik fakultetiniň 4 maksatnamasy MÜDEK akkreditasiýasyny aldy",
      "tr": "Mühendislik fakültesinin 4 programına MÜDEK akreditasyonu",
      "ru": "4 инженерные программы получили аккредитацию MÜDEK",
      "en": "Four engineering programmes accredited by MÜDEK",
      "uz": "Muhandislik fakultetining 4 ta dasturi MÜDEK akkreditatsiyasini oldi",
      "kk": "Төрт инженерлік бағдарлама MÜDEK аккредитациясынан өтті",
      "ky": "Төрт инженердик программа MÜDEK тарабынан аккредитацияланды",
      "tg": "Чор барномаи муҳандисӣ аз ҷониби MÜDEK аккредитатсия шуд",
      "ar": "اعتماد MÜDEK لأربعة برامج هندسية"
    },
    "summary": {
      "tk": "Inženerçilik we tebigy ylymlar fakultetiniň dört bakalawr maksatnamasy Türkiýäniň inženerçilik bilimi boýunça akkreditasiýa guramasy MÜDEK tarapyndan akkreditasiýa edildi. Bu okuw hiliniň resmi taýdan tassyklanmagydyr.",
      "tr": "Mühendislik ve Doğa Bilimleri Fakültesi'nin dört lisans programı, Türkiye'nin mühendislik eğitimi akreditasyon kuruluşu MÜDEK tarafından akredite edildi. Bu, eğitim kalitesinin resmi onayı anlamına geliyor.",
      "ru": "Четыре бакалаврские программы факультета инженерии и естественных наук аккредитованы MÜDEK — турецким агентством по аккредитации инженерного образования. Это официальное подтверждение качества обучения.",
      "en": "Four undergraduate programmes in the Faculty of Engineering and Natural Sciences were accredited by MÜDEK, Türkiye's engineering education accreditation body — an official confirmation of teaching quality.",
      "uz": "Muhandislik va tabiiy fanlar fakultetining toʻrtta bakalavr dasturi Turkiyaning muhandislik taʼlimi akkreditatsiya tashkiloti MÜDEK tomonidan akkreditatsiya qilindi. Bu taʼlim sifatining rasmiy tasdigʻidir.",
      "kk": "Инженерия және жаратылыстану ғылымдары факультетінің төрт бакалавриат бағдарламасы Түркияның инженерлік білім беруді аккредиттеу органы MÜDEK тарапынан аккредиттелді — бұл оқыту сапасының ресми растауы.",
      "ky": "Инженердик жана табигый илимдер факультетинин төрт бакалавриат программасы Түркиянын инженердик билимди аккредитациялоочу органы MÜDEK тарабынан аккредитацияланды — бул окутуу сапатынын расмий ырастоосу.",
      "tg": "Чор барномаи бакалавриати Факултети муҳандисӣ ва илмҳои табиӣ аз ҷониби MÜDEK, мақоми аккредитатсияи таҳсилоти муҳандисии Туркия, аккредитатсия шуданд — тасдиқи расмии сифати таълим.",
      "ar": "حصلت أربعة برامج بكالوريوس في كلية الهندسة والعلوم الطبيعية على اعتماد MÜDEK، الهيئة التركية لاعتماد التعليم الهندسي، وهو تأكيد رسمي لجودة التعليم."
    }
  },
  {
    "uni": "okan",
    "date": "2026-03-12",
    "url": "https://www.okan.edu.tr/uploads/2026-subat-e-bulten-12032026.PDF",
    "source": "okan.edu.tr",
    "title": {
      "tk": "QS Ýewropa 2026 reýtinginde 701–900 aralygynda",
      "tr": "QS Avrupa 2026 sıralamasında 701–900 bandında",
      "ru": "В рейтинге QS Europe 2026 — в диапазоне 701–900",
      "en": "Ranked 701–900 in QS Europe 2026",
      "uz": "QS Yevropa 2026 reytingida 701–900 oraligʻida",
      "kk": "QS Europe 2026 рейтингінде 701–900 орын",
      "ky": "QS Europe 2026 рейтингинде 701–900-орун",
      "tg": "Ҷойҳои 701–900 дар рейтинги QS Europe 2026",
      "ar": "ضمن الفئة 701–900 في تصنيف QS أوروبا 2026"
    },
    "summary": {
      "tk": "Uniwersitet QS World University Rankings: Europe 2026 reýtinginde 701–900 aralygyna girdi, QS Günbatar Aziýa reýtinginde bolsa 79-njy orny eýeledi. Halkara talyplaryň köpdürlüligi, akademiki abraý we iş berijileriň baha bermegi boýunça has ýokary görkezijiler aldy.",
      "tr": "Üniversite QS Avrupa 2026 sıralamasında 701–900 bandına girdi, QS Batı Asya sıralamasında ise 79. oldu. En güçlü olduğu alanlar uluslararası öğrenci çeşitliliği, akademik itibar ve işveren itibarı.",
      "ru": "Университет вошёл в диапазон 701–900 рейтинга QS Europe 2026 и занял 79-е место в рейтинге QS по Западной Азии. Сильнее всего его оценили за разнообразие иностранных студентов, академическую репутацию и мнение работодателей.",
      "en": "The university entered the 701–900 band of QS Europe 2026 and placed 79th in the QS West Asia ranking. It scored best on international student diversity, academic reputation and employer reputation.",
      "uz": "Universitet QS Yevropa 2026 reytingida 701–900 oraligʻiga kirdi, QS Gʻarbiy Osiyo reytingida esa 79-oʻrinni egalladi. Eng kuchli koʻrsatkichlari — xorijiy talabalar xilma-xilligi, akademik obroʻ va ish beruvchilar fikri.",
      "kk": "Университет QS Europe 2026 рейтингінің 701–900 тобына кірді және QS West Asia рейтингінде 79-орынға ие болды. Ең жоғары ұпайларды халықаралық студенттердің әртүрлілігі, академиялық беделі және жұмыс берушілер арасындағы беделі бойынша алды.",
      "ky": "Университет QS Europe 2026 рейтингинин 701–900 тобуна кирди жана QS West Asia рейтингинде 79-орунду ээледи. Эң жогорку упайларды эл аралык студенттердин ар түрдүүлүгү, академиялык абройу жана иш берүүчүлөр арасындагы абройу боюнча алды.",
      "tg": "Донишгоҳ ба гурӯҳи 701–900-и QS Europe 2026 ворид шуд ва дар рейтинги QS West Asia ҷои 79-ро гирифт. Беҳтарин холҳоро аз рӯи гуногунии донишҷӯёни байналмилалӣ, эътибори илмӣ ва эътибор дар байни корфармоён ба даст овард.",
      "ar": "دخلت الجامعة فئة 701–900 في تصنيف QS أوروبا 2026، وحلّت في المرتبة 79 في تصنيف QS لغرب آسيا. وكانت أقوى نقاطها تنوع الطلاب الدوليين والسمعة الأكاديمية وسمعة أصحاب العمل."
    }
  },
  {
    "uni": "okan",
    "date": "2026-01-27",
    "url": "https://www.okan.edu.tr/uploads/pages/uluslararasi-akreditasyonlar-ve-derecelendirme-bulteni/uluslararasi-akreditasyonlar-ve-derecelendirme-bulteni-27012026.PDF",
    "source": "okan.edu.tr",
    "title": {
      "tk": "«Ýaşyl» uniwersitetler reýtingi: Türkiýäniň hususy uniwersitetleri arasynda 13-nji",
      "tr": "GreenMetric 2025: vakıf üniversiteleri arasında 13.",
      "ru": "GreenMetric 2025: 13-е место среди частных вузов Турции",
      "en": "GreenMetric 2025: 13th among Türkiye's foundation universities",
      "uz": "GreenMetric 2025: Turkiya xususiy universitetlari orasida 13-oʻrin",
      "kk": "GreenMetric 2025: Түркияның қор университеттері арасында 13-орын",
      "ky": "GreenMetric 2025: Түркиянын фонд университеттеринин арасында 13-орун",
      "tg": "GreenMetric 2025: ҷои 13 дар байни донишгоҳҳои фондии Туркия",
      "ar": "GreenMetric 2025: المرتبة 13 بين الجامعات الوقفية في تركيا"
    },
    "summary": {
      "tk": "Daşky gurşawy goraýan uniwersitetleriň UI GreenMetric 2025 dünýä reýtinginde 1745 uniwersitetiň arasynda 571-nji orny eýeledi. Bu Türkiýäniň hususy (wakf) uniwersitetleriniň arasynda 13-nji orundyr.",
      "tr": "Çevreci üniversiteleri sıralayan UI GreenMetric 2025'te 1745 üniversite arasında 571. oldu. Bu sonuç Türkiye'deki vakıf üniversiteleri arasında 13. sıraya denk geliyor.",
      "ru": "В мировом рейтинге «зелёных» университетов UI GreenMetric 2025 вуз занял 571-е место из 1745 — это 13-е место среди частных университетов Турции.",
      "en": "In the UI GreenMetric 2025 world ranking of sustainable universities, it placed 571st of 1,745 — 13th among Türkiye's foundation universities.",
      "uz": "Ekologik universitetlarning UI GreenMetric 2025 jahon reytingida 1745 ta universitet orasida 571-oʻrinni egalladi — bu Turkiyaning xususiy universitetlari orasida 13-oʻrin.",
      "kk": "Тұрақты дамитын университеттердің UI GreenMetric 2025 әлемдік рейтингінде 1745 университет ішінде 571-орын алды — Түркияның қор университеттері арасында 13-орын.",
      "ky": "Туруктуу өнүккөн университеттердин UI GreenMetric 2025 дүйнөлүк рейтингинде 1745 университеттин ичинен 571-орунду алды — Түркиянын фонд университеттеринин арасында 13-орун.",
      "tg": "Дар рейтинги ҷаҳонии UI GreenMetric 2025-и донишгоҳҳои устувор аз 1745 донишгоҳ ҷои 571-ро гирифт — ҷои 13 дар байни донишгоҳҳои фондии Туркия.",
      "ar": "في تصنيف UI GreenMetric 2025 العالمي للجامعات المستدامة حلّت في المرتبة 571 من بين 1745 جامعة، أي الـ13 بين الجامعات الوقفية في تركيا."
    }
  },
  {
    uni: "istinye", date: "2026-06-29",
    url: "https://international.istinye.edu.tr/en/announcements/attention-turkmenistan-national-students-renewing-their-registration",
    source: "international.istinye.edu.tr",
    title: {
      tk: "Türkmenistanly talyplar üçin hasaba alyşy täzelemek boýunça bildiriş — möhleti 25-nji sentýabr 2026",
      tr: "Türkmenistan uyruklu öğrenciler için kayıt yenileme duyurusu — son tarih 25 Eylül 2026",
      ru: "Объявление о продлении регистрации для студентов из Туркменистана — срок до 25 сентября 2026",
      en: "Registration renewal notice for students from Turkmenistan — deadline 25 September 2026",
      uz: "Turkmanistonlik talabalar uchun roʻyxatdan oʻtishni yangilash boʻyicha eʼlon — muddat 2026-yil 25-sentabr",
      kk: "Түрікменстаннан келген студенттерге тіркеуді жаңарту туралы хабарландыру — соңғы мерзім 2026 жылғы 25 қыркүйек",
      ky: "Түркмөнстандан келген студенттер үчүн каттоону жаңылоо боюнча кулактандыруу — акыркы мөөнөт 2026-жылдын 25-сентябры",
      tg: "Огоҳинома дар бораи навсозии сабти ном барои донишҷӯёни Туркманистон — мӯҳлат то 25 сентябри 2026",
      ar: "إعلان تجديد التسجيل للطلاب من تركمانستان — آخر موعد 25 سبتمبر 2026"
    }
  },
  {
    uni: "okan", date: "2026-05-13",
    url: "https://turkmenportal.com/en/news/101255-global-academy-obyavila-o-partnyorstve-s-istanbul-okan-university-",
    source: "turkmenportal.com",
    summary: {"tk": "Türkmenistanyň Bilim ministrligi daşary ýurt uniwersitetleriniň ykrar edilýän sanawyny täzeledi we Stambul Okan uniwersiteti 2026-njy ýylda bu sanawa goşuldy. Bu uniwersitetden alnan diplom Türkmenistanda ykrar edilýär.", "tr": "Türkmenistan Eğitim Bakanlığı, diplomasını tanıdığı yabancı üniversiteler listesini güncelledi ve İstanbul Okan Üniversitesi 2026'da bu listeye eklendi. Yani bu üniversitenin diploması Türkmenistan'da geçerli.", "ru": "Министерство образования Туркменистана обновило список признаваемых зарубежных вузов, и в 2026 году в него вошёл Стамбульский университет Окан. Диплом этого вуза признаётся в Туркменистане.", "en": "Turkmenistan's Ministry of Education updated its list of recognized foreign universities, and Istanbul Okan University was added in 2026 — so its diploma is recognized in Turkmenistan.", "uz": "Turkmaniston Taʼlim vazirligi tan olinadigan xorijiy universitetlar roʻyxatini yangiladi va 2026-yilda Istanbul Okan universiteti unga kiritildi. Bu universitet diplomi Turkmanistonda tan olinadi.", "ar": "حدّثت وزارة التعليم في تركمانستان قائمة الجامعات الأجنبية المعترف بها، وأُضيفت جامعة إسطنبول أوكان إليها في 2026؛ أي أن شهادتها معترف بها في تركمانستان.", "kk": "Түрікменстан Білім министрлігі танылған шетелдік университеттер тізімін жаңартты, 2026 жылы оған Стамбұлдағы Окан университеті енгізілді — демек оның дипломы Түрікменстанда танылады.", "ky": "Түркмөнстандын Билим берүү министрлиги таанылган чет элдик университеттердин тизмесин жаңыртты, 2026-жылы ага Стамбулдагы Окан университети кошулду — демек анын дипломы Түркмөнстанда таанылат.", "tg": "Вазорати маорифи Туркманистон рӯйхати донишгоҳҳои хориҷии эътирофшударо нав кард ва соли 2026 Донишгоҳи Окани Истамбул ба он дохил карда шуд — яъне дипломи он дар Туркманистон эътироф мешавад."},
    title: {
      tk: "Stambul Okan uniwersiteti Türkmenistanda ykrar edilýän uniwersitetleriň sanawyna goşuldy",
      tr: "İstanbul Okan Üniversitesi Türkmenistan'ın tanınan üniversiteler listesine girdi",
      ru: "Стамбульский университет Окан вошёл в список вузов, признанных в Туркменистане",
      en: "Istanbul Okan University added to Turkmenistan's list of recognized universities",
      uz: "Istanbul Okan universiteti Turkmanistonda tan olingan universitetlar roʻyxatiga kirdi",
      kk: "Стамбұлдағы Окан университеті Түрікменстанда танылған университеттер тізіміне енгізілді",
      ky: "Стамбулдагы Окан университети Түркмөнстанда таанылган университеттердин тизмесине кошулду",
      tg: "Донишгоҳи Окани Истамбул ба рӯйхати донишгоҳҳои дар Туркманистон эътирофшуда дохил карда шуд",
      ar: "إدراج جامعة إسطنبول أوكان في قائمة الجامعات المعترف بها في تركمانستان"
    }
  },
  {
    uni: "medipol", date: "2026-02-24",
    url: "https://www.turkmenistan.gov.tm/en/post/103671/rector-medipol-university-received-consulate-general-turkmenistan-republic-turkiye",
    source: "turkmenistan.gov.tm",
    title: {
      tk: "Medipol uniwersitetiniň rektory Türkmenistanyň Stambuldaky Baş konsullygynda kabul edildi",
      tr: "Medipol Üniversitesi Rektörü, Türkmenistan'ın İstanbul Başkonsolosluğu'nda kabul edildi",
      ru: "Ректор университета Медипол принят в Генконсульстве Туркменистана в Стамбуле",
      en: "Medipol University rector received at Turkmenistan's Consulate General in Istanbul",
      uz: "Medipol universiteti rektori Turkmanistonning Istanbuldagi Bosh konsulligida qabul qilindi",
      kk: "Medipol университетінің ректоры Түрікменстанның Стамбұлдағы Бас консулдығында қабылданды",
      ky: "Medipol университетинин ректору Түркмөнстандын Стамбулдагы Башкы консулдугунда кабыл алынды",
      tg: "Ректори Донишгоҳи Medipol дар Сарконсулгарии Туркманистон дар Истамбул қабул шуд",
      ar: "استقبال رئيس جامعة ميديبول في القنصلية العامة لتركمانستان في إسطنبول"
    }
  },
  {
    uni: null, date: "2026-02-26",
    url: "https://ytb.gov.tr/en/news/turkiye-scholarships-achieves-record-with-nearly-200-000-applications-in-2026",
    source: "ytb.gov.tr",
    title: {
      tk: "Türkiýe Bursları maksatnamasyna 2026-njy ýylda 200 müňe golaý arza gelip, rekord goýuldy",
      tr: "Türkiye Bursları 2026'da 200 bine yakın başvuruyla rekor kırdı",
      ru: "Türkiye Bursları: рекорд 2026 года — почти 200 000 заявок",
      en: "Türkiye Scholarships hit a record with nearly 200,000 applications in 2026",
      uz: "Türkiye Bursları dasturi 2026-yilda 200 mingga yaqin ariza bilan rekord oʻrnatdi",
      kk: "Türkiye Bursları 2026 жылы 200 мыңға жуық өтініммен рекорд жаңартты",
      ky: "Türkiye Bursları 2026-жылы 200 миңге жакын арыз менен рекорд койду",
      tg: "Türkiye Bursları дар соли 2026 бо қариб 200 000 ариза рекорд гузошт",
      ar: "منح تركيا تسجل رقماً قياسياً بنحو 200 ألف طلب في 2026"
    }
  },
  {
    uni: "gazi", date: "2025-11-20",
    url: "https://hemsirelik.gazi.edu.tr/view/news/302386",
    source: "hemsirelik.gazi.edu.tr",
    title: {
      tk: "Gazi uniwersitetiniň şepagat uýasy fakultetinde daşary ýurtly talyplar, şol sanda türkmen talyplary bilen duşuşyk geçirildi",
      tr: "Gazi Üniversitesi Hemşirelik Fakültesi, aralarında Türkmen öğrencilerin de bulunduğu uluslararası öğrencilerle buluştu",
      ru: "Факультет сестринского дела университета Гази встретился с иностранными студентами, в том числе из Туркменистана",
      en: "Gazi University Faculty of Nursing met international students, including students from Turkmenistan",
      uz: "Gazi universiteti hamshiralik fakulteti xorijiy talabalar, jumladan turkmanistonliklar bilan uchrashdi",
      kk: "Гази университетінің Мейіргер ісі факультеті шетелдік студенттермен, соның ішінде Түрікменстан студенттерімен кездесті",
      ky: "Гази университетинин Медайымдык факультети чет элдик студенттер, анын ичинде Түркмөнстандык студенттер менен жолукту",
      tg: "Факултети ҳамширагии Донишгоҳи Газӣ бо донишҷӯёни хориҷӣ, аз ҷумла донишҷӯёни Туркманистон вохӯрд",
      ar: "كلية التمريض بجامعة غازي تلتقي الطلاب الدوليين ومنهم طلاب من تركمانستان"
    }
  }
];
