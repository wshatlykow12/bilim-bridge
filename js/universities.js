// =====================================================
//  ÜNİVERSİTE LİSTESİ + DETAY SAYFASI BİLGİLERİ
//  tmRecognized: true  -> "Türkmenistan'da tanınıyor ✓" rozeti
//                 null -> rozet yok (Türkmenistan Bilim Bakanlığı listesinden KONTROL ET)
//  agreement: true     -> acente anlaşman var ("Resmi partner")
//  feeFrom             -> yıllık okul ücreti (USD), bilmiyorsan null
//  facts               -> sayılar (resmi kaynaklardan, Kasım 2026'da toplandı)
//  features            -> imkânlar (etiketler 6 dilde otomatik çevrilir):
//     hospital, dorm, dormPartner, english, erasmus, scholarship, prep,
//     residence, health, labs, lowFee
//  about               -> kısa tanıtım (6 dil)
//  levels              -> associate (ön lisans), bachelor (lisans), master (yüksek lisans)
//  photo               -> kampüs fotoğrafı: "assets/unis/okan.jpg?v=2" (kendi çektiğin ya da
//                         üniversitenin kullanım izni verdiği foto). null ise çizim gösterilir.
//  photoCredit         -> fotoğraf sahibi + lisans (Wikimedia Commons fotoğraflarında ZORUNLU)
// =====================================================
window.BB_UNIVERSITIES = [
  {
    id: "okan", yokId: "istanbul-okan", name: "İstanbul Okan Üniversitesi", city: "İstanbul", type: "vakif",
    levels: ["associate","bachelor","master"], photo: "assets/unis/okan.jpg?v=2", photoCredit: {"author": "Wikipedia kullanıcısı (tr.wikipedia)", "license": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:OKANUNIVERITY.JPG"},
    tmRecognized: true, agreement: false, feeFrom: null,
    programs: ["med","dent","pharm","eng","it","bus","arch","psy","nurse","law"],
    campus: "Tuzla, Mecidiyeköy",
    facts: { founded: 1999, students: "20000", faculties: 11, programsCount: "200+", hospitalBeds: 250, dormCap: 1500 },
    features: ["hospital","dorm","english","erasmus"],
    website: "https://www.okan.edu.tr/en/", intlSite: "https://study.okan.edu.tr/",
    campuses: [
      {
        name: "Tuzla Kampüsü",
        address: "İstanbul Okan Üniversitesi Tuzla Kampüsü, Akfırat, 34959 Tuzla / İstanbul",
        faculties: ["fac_med","fac_dent","fac_pharm","fac_health","fac_eng","fac_bus","fac_law","fac_art","fac_hum","fac_applied","fac_voc","fac_cons"],
        note: {
          tk: "Esasy kampus, meýdany 160 müň m². Saglyk fakultetleri kampusdaky «Ýaşaýyş merkezi» binasynda. Kampusda umumy ýaşaýyş jaýlary, 1550 orunlyk sungat we kongres merkezi bar; uniwersitet hassahanasy kampusyň golaýynda.",
          tr: "Ana kampüs, 160 bin m². Sağlık fakülteleri kampüsteki Yaşam Merkezi binasında. Kampüste yurtlar ve 1550 kişilik sanat ve kongre merkezi var; üniversite hastanesi kampüsün yakınında.",
          ru: "Главный кампус площадью 160 тыс. м². Медицинские факультеты — в здании «Яшам Меркези». В кампусе общежития и конгресс-центр на 1550 мест; университетская больница рядом.",
          en: "Main campus, 160,000 m². Health faculties are in the campus Life Centre building. Dormitories and a 1,550-seat arts and congress centre are on campus; the university hospital is nearby.",
          uz: "Asosiy kampus, maydoni 160 ming m². Tibbiyot fakultetlari kampusdagi «Hayot markazi» binosida. Kampusda yotoqxonalar va 1550 oʻrinli sanʼat va kongress markazi bor; universitet shifoxonasi yaqinida.",
          kk: "Негізгі кампус, ауданы 160 мың м². Денсаулық факультеттері кампустағы «Өмір орталығы» ғимаратында. Кампуста жатақханалар және 1550 орындық өнер және конгресс орталығы бар; университет ауруханасы жақын жерде.",
          ky: "Негизги кампус, аянты 160 миң м². Саламаттык факультеттери кампустагы «Жашоо борбору» имаратында. Кампуста жатаканалар жана 1550 орундуу искусство жана конгресс борбору бар; университеттик оорукана жакын жерде.",
          tg: "Шаҳраки асосӣ, масоҳаташ 160 ҳазор м². Факултетҳои тиббӣ дар бинои «Маркази ҳаёт»-и шаҳрак ҷойгиранд. Дар шаҳрак хобгоҳҳо ва маркази санъат ва конгресс барои 1550 нафар ҳаст; беморхонаи донишгоҳ дар наздикӣ ҷойгир аст.",
          ar: "الحرم الرئيسي بمساحة 160 ألف م². الكليات الصحية في مبنى «مركز الحياة». في الحرم سكن طلابي ومركز فنون ومؤتمرات بسعة 1550 مقعداً، والمستشفى الجامعي قريب منه."
        }
      },
      {
        name: "Mecidiyeköy Kampüsü",
        address: "Avni Dilligil Sokak No:18, 34394 Mecidiyeköy / İstanbul",
        faculties: ["inst_grad"],
        note: {
          tk: "Şäheriň merkezinde, Ýewropa tarapynda. Magistratura instituty şu ýerde ýerleşýär.",
          tr: "Şehir merkezinde, Avrupa yakasında. Lisansüstü Eğitim Enstitüsü burada.",
          ru: "В центре города, на европейской стороне. Здесь находится институт магистратуры.",
          en: "In the city centre on the European side. The Graduate School is located here.",
          uz: "Shahar markazida, Yevropa tomonida. Magistratura instituti shu yerda joylashgan.",
          kk: "Қала орталығында, еуропалық бөлікте. Магистратура институты осында орналасқан.",
          ky: "Шаардын борборунда, Европа тарабында. Магистратура институту ушул жерде жайгашкан.",
          tg: "Дар маркази шаҳр, дар қисмати аврупоӣ. Донишкадаи таҳсилоти баъдидипломӣ дар ин ҷо ҷойгир аст.",
          ar: "في وسط المدينة على الجانب الأوروبي. يقع هنا معهد الدراسات العليا."
        }
      }
    ],
    about: {
      tk: "Uniwersitetiň esasy Tuzla kampusynda öz hassahanasy we umumy ýaşaýyş jaýlary bar. 2026-njy ýylda Türkmenistanyň ykrar edilen uniwersitetler sanawyna goşuldy.",
      tr: "Ana kampüs Tuzla'da; kampüste üniversite hastanesi ve yurtlar var. 2026'da Türkmenistan'ın tanınan üniversiteler listesine eklendi.",
      ru: "Главный кампус в Тузле, на его территории — университетская больница и общежития. В 2026 году вуз включён в список признанных в Туркменистане.",
      en: "The main campus is in Tuzla, with a university hospital and dormitories on site. Added to Turkmenistan's list of recognized universities in 2026.",
      uz: "Asosiy kampus Tuzlada joylashgan, unda universitet shifoxonasi va yotoqxonalar bor. 2026-yilda Turkmaniston tan olgan universitetlar roʻyxatiga kiritilgan.",
      kk: "Негізгі кампус Тузлада орналасқан, онда университет ауруханасы мен жатақханалар бар. 2026 жылы Түрікменстанда танылған университеттер тізіміне енгізілді.",
      ky: "Негизги кампус Тузлада жайгашкан, анда университеттик оорукана жана жатаканалар бар. 2026-жылы Түркмөнстанда таанылган университеттердин тизмесине кошулган.",
      tg: "Шаҳраки асосӣ дар Тузла ҷойгир аст ва дар он беморхонаи донишгоҳ ва хобгоҳҳо ҳастанд. Соли 2026 ба рӯйхати донишгоҳҳои дар Туркманистон эътирофшуда дохил карда шуд.",
      ar: "الحرم الرئيسي في توزلا ويضم مستشفى جامعياً وسكناً طلابياً. أُدرجت عام 2026 في قائمة الجامعات المعترف بها في تركمانستان."
    }
  },
  {
    id: "medipol", yokId: "istanbul-medipol", name: "İstanbul Medipol Üniversitesi", city: "İstanbul", type: "vakif",
    levels: ["associate","bachelor","master"], photo: null,
    tmRecognized: null, agreement: false, feeFrom: null,
    programs: ["med","dent","pharm","eng","it","bus","nurse","law","psy"],
    campus: "Kavacık, Haliç",
    facts: { founded: 2009, faculties: 12, programsCount: 74, intl: "12000+", dormCap: 2400, labs: 143 },   // intl, labs: medipol.edu.tr "Bir Bakışta" (31.07.2025)
    features: ["hospital","dorm","english","labs"],
    website: "https://www.medipol.edu.tr/en", intlSite: "https://mio.medipol.edu.tr/",
    about: {
      tk: "Saglyk ugrunda tanalýan uniwersitet: talyplar amaly sapaklaryny Bagjylardaky Medipol Mega uniwersitet hassahanasynda geçýär. Kawajyk kampusynda umumy ýaşaýyş jaýlary bar.",
      tr: "Sağlık alanında öne çıkan üniversite: öğrenciler uygulamalarını Bağcılar'daki Medipol Mega Üniversite Hastanesi'nde yapıyor. Kavacık kampüsünde yurtlar var.",
      ru: "Вуз с сильным медицинским направлением: практика проходит в университетской больнице Medipol Mega в Багджылар. В кампусе Каваджык есть общежития.",
      en: "Known for health sciences: students do their practical training at Medipol Mega University Hospital in Bağcılar. Dormitories are on the Kavacık campus.",
      uz: "Tibbiyot yoʻnalishi bilan tanilgan: talabalar amaliyotni Bagʻjilardagi Medipol Mega universitet shifoxonasida oʻtadi. Kavakik kampusida yotoqxonalar bor.",
      kk: "Денсаулық ғылымдарымен танымал: студенттер практиканы Бағжылардағы Medipol Mega университет ауруханасында өтеді. Жатақханалар Каважык кампусында.",
      ky: "Саламаттык илимдери менен белгилүү: студенттер практиканы Багжылардагы Medipol Mega университеттик ооруканасында өтөт. Жатаканалар Каважык кампусунда.",
      tg: "Бо илмҳои тандурустӣ машҳур аст: донишҷӯён таҷрибаомӯзиро дар беморхонаи донишгоҳии Medipol Mega дар Бағҷилар мегузаранд. Хобгоҳҳо дар шаҳраки Кавачик ҷойгиранд.",
      ar: "جامعة معروفة في العلوم الصحية: يتدرب الطلاب في مستشفى ميديبول ميغا الجامعي في باغجلار. يوجد سكن طلابي في حرم كافاجيك."
    }
  },
  {
    id: "istinye", yokId: "istinye", name: "İstinye Üniversitesi", city: "İstanbul", type: "vakif",
    levels: ["associate","bachelor","master"], photo: "assets/unis/istinye.jpg?v=2", photoCredit: {"author": "Türkdüzenlemeci28", "license": "CC0", "url": "https://commons.wikimedia.org/wiki/File:%C4%B0stinye_%C3%9Cniversitesi_Hastanesi.jpg"},
    tmRecognized: null, agreement: false, feeFrom: null,
    programs: ["med","dent","pharm","eng","it","bus","nurse","psy"],
    campus: "Vadi İstanbul, Topkapı",
    facts: { founded: 2015, students: "15500+", intl: "4500+", hospitals: 4 },   // intl: genel broşür 2024; hastaneler: istinye.edu.tr one-page
    features: ["hospital","dormPartner","english","erasmus","residence"],
    website: "https://www.istinye.edu.tr/", intlSite: "https://international.istinye.edu.tr/",
    about: {
      tk: "Liv Hospital we Medical Park toparyna degişli uniwersitet, birnäçe uniwersitet hassahanasy bar. Daşary ýurtly talyplaryň ýaşaýyş ygtyýarnamasy bilen bagly işlerini uniwersitetiň özi alyp barýar.",
      tr: "Liv Hospital ve Medical Park grubuna bağlı, birden fazla üniversite hastanesi var. Uluslararası öğrencilerin ikamet işlemlerini üniversitenin kendisi yürütüyor.",
      ru: "Входит в группу Liv Hospital и Medical Park, имеет несколько университетских больниц. Оформлением ВНЖ иностранных студентов занимается сам университет.",
      en: "Part of the Liv Hospital and Medical Park group, with several university hospitals. The university handles residence permit procedures for its international students.",
      uz: "Liv Hospital va Medical Park guruhiga kiradi, bir nechta universitet shifoxonasi bor. Xorijiy talabalarning yashash ruxsatnomasi ishlarini universitetning oʻzi olib boradi.",
      kk: "Liv Hospital және Medical Park тобына кіреді, бірнеше университет ауруханасы бар. Шетелдік студенттердің тұруға рұқсат рәсімдерін университеттің өзі жүргізеді.",
      ky: "Liv Hospital жана Medical Park тобуна кирет, бир нече университеттик ооруканасы бар. Чет элдик студенттердин жашоого уруксат алуу иштерин университеттин өзү жүргүзөт.",
      tg: "Ба гурӯҳи Liv Hospital ва Medical Park дохил аст ва якчанд беморхонаи донишгоҳӣ дорад. Расмиёти иҷозати истиқомати донишҷӯёни хориҷиро худи донишгоҳ анҷом медиҳад.",
      ar: "تابعة لمجموعة ليف هوسبيتال وميديكال بارك ولديها عدة مستشفيات جامعية. تتولى الجامعة بنفسها إجراءات الإقامة للطلاب الدوليين."
    }
  },
  {
    id: "bau", yokId: "bahcesehir", name: "Bahçeşehir Üniversitesi", city: "İstanbul", type: "vakif",
    levels: ["associate","bachelor","master"], photo: "assets/unis/bau.jpg?v=2", photoCredit: {"author": "Modris Putns", "license": "CC BY-SA 3.0", "url": "https://commons.wikimedia.org/wiki/File:Bahcesehir_university_in_Istanbul_-_panoramio.jpg"},
    tmRecognized: null, agreement: false, feeFrom: null,
    programs: ["med","dent","eng","it","bus","arch","law","psy"],
    campus: "Beşiktaş, Göztepe (tıp)",
    facts: { founded: 1998, intl: "8000+", englishPrograms: "160+", partners: "300+" },
    features: ["english","scholarship","prep","dormPartner","erasmus"],
    website: "https://bau.edu.tr/", intlSite: "https://int.bau.edu.tr/",
    about: {
      tk: "Beşiktaşda, Bosfor kenarynda ýerleşýän uniwersitet. Iňlis dilinde 160-dan gowrak maksatnama hödürleýär we daşary ýurtly talyplar üçin okuw tölegi boýunça talyp haky (stipendiýa) bar.",
      tr: "Beşiktaş'ta, Boğaz kıyısında. İngilizce 160'tan fazla program sunuyor ve uluslararası öğrencilere okul ücreti bursları var.",
      ru: "Расположен в Бешикташе, на берегу Босфора. Более 160 программ на английском и скидки на обучение для иностранных студентов.",
      en: "Located in Beşiktaş on the Bosphorus. Offers 160+ English-taught programs and tuition scholarships for international students.",
      uz: "Beshiktoshda, Bosfor boʻyida joylashgan. Ingliz tilida 160 dan ortiq dastur va xorijiy talabalar uchun kontrakt boʻyicha grantlar bor.",
      kk: "Бесікташта, Босфор жағасында орналасқан. Ағылшын тілінде 160-тан астам бағдарлама және шетелдік студенттерге оқу ақысына гранттар ұсынады.",
      ky: "Бешикташта, Босфордун жээгинде жайгашкан. Англис тилинде 160тан ашык программа жана чет элдик студенттерге окуу акысына стипендиялар сунуштайт.",
      tg: "Дар Бешикташ, дар соҳили Босфор ҷойгир аст. Зиёда аз 160 барнома бо забони англисӣ ва стипендияҳои пули таҳсил барои донишҷӯёни хориҷӣ пешниҳод мекунад.",
      ar: "تقع في بشكتاش على ضفاف البوسفور. تقدم أكثر من 160 برنامجاً بالإنجليزية ومنحاً على الرسوم للطلاب الدوليين."
    }
  },
  {
    id: "altinbas", yokId: "altinbas", name: "Altınbaş Üniversitesi", city: "İstanbul", type: "vakif",
    levels: ["associate","bachelor","master"], photo: null,
    tmRecognized: null, agreement: false, feeFrom: null,
    programs: ["med","dent","pharm","eng","it","bus","law"],
    campus: "Mahmutbey, Bakırköy, Gayrettepe",
    facts: { founded: 2008, intl: "5000+", dormCap: 362 },
    features: ["dorm","english","health","erasmus"],
    website: "https://www.altinbas.edu.tr/en/", intlSite: "https://international.altinbas.edu.tr/",
    about: {
      tk: "Talyplarynyň takmynan 40%-i daşary ýurtly. Mahmutbeý kampusyndaky umumy ýaşaýyş jaýynda daşary ýurtly talyplara ileri tutulýar.",
      tr: "Öğrencilerinin yaklaşık %40'ı uluslararası. Mahmutbey kampüsündeki yurtta uluslararası öğrencilere öncelik veriliyor.",
      ru: "Около 40% студентов — иностранцы. В общежитии кампуса Махмутбей приоритет отдаётся иностранным студентам.",
      en: "About 40% of students are international. The Mahmutbey campus dormitory gives priority to international students.",
      uz: "Talabalarning qariyb 40% i xorijliklar. Mahmutbey kampusidagi yotoqxonada xorijiy talabalarga ustunlik beriladi.",
      kk: "Студенттердің шамамен 40%-ы шетелдіктер. Махмутбей кампусындағы жатақхана шетелдік студенттерге басымдық береді.",
      ky: "Студенттердин болжол менен 40%ы чет элдиктер. Махмутбей кампусундагы жатакана чет элдик студенттерге артыкчылык берет.",
      tg: "Тақрибан 40%-и донишҷӯён хориҷӣ мебошанд. Хобгоҳи шаҳраки Маҳмутбей ба донишҷӯёни хориҷӣ афзалият медиҳад.",
      ar: "نحو 40% من الطلاب دوليون. يُعطى الطلاب الدوليون الأولوية في سكن حرم محمودبي."
    }
  },
  {
    id: "aydin", yokId: "istanbul-aydin", name: "İstanbul Aydın Üniversitesi", city: "İstanbul", type: "vakif",
    levels: ["associate","bachelor","master"], photo: "assets/unis/aydin.jpg?v=2", photoCredit: {"author": "Chella", "license": "CC BY-SA 4.0", "url": "https://commons.wikimedia.org/wiki/File:%C4%B0stanbul_Ayd%C4%B1n_%C3%9Cniversitesi_Florya_Kamp%C3%BCs%C3%BC_Bah%C3%A7esi.jpg"},
    tmRecognized: null, agreement: false, feeFrom: null,
    programs: ["med","dent","eng","it","bus","arch","nurse"],
    campus: "Florya",
    facts: { founded: 2003, faculties: 11, programsCount: 274, hospitalBeds: 250 },
    features: ["hospital","dorm","dormPartner","scholarship","erasmus"],
    website: "https://www.aydin.edu.tr/en-us/", intlSite: "https://issa.aydin.edu.tr/",
    about: {
      tk: "Florýa kampusynyň gapdalynda 250 orunlyk uniwersitet hassahanasy bar. Daşary ýurtly talyplar üçin talyp haky (stipendiýa) synagy geçirilýär.",
      tr: "Florya kampüsünün yanında 250 yataklı üniversite hastanesi var. Uluslararası öğrenciler için burs sınavı yapılıyor.",
      ru: "Рядом с кампусом Флорья — университетская больница на 250 коек. Для иностранных студентов проводится стипендиальный экзамен.",
      en: "A 250-bed university hospital sits next to the Florya campus. A scholarship exam is held for international students.",
      uz: "Florya kampusi yonida 250 oʻrinli universitet shifoxonasi bor. Xorijiy talabalar uchun grant imtihoni oʻtkaziladi.",
      kk: "Флоря кампусының жанында 250 төсектік университет ауруханасы бар. Шетелдік студенттер үшін грант емтиханы өткізіледі.",
      ky: "Флоря кампусунун жанында 250 керебеттүү университеттик оорукана бар. Чет элдик студенттер үчүн стипендия сынагы өткөрүлөт.",
      tg: "Дар паҳлӯи шаҳраки Флоря беморхонаи донишгоҳии 250-катта ҷойгир аст. Барои донишҷӯёни хориҷӣ имтиҳони стипендия гузаронида мешавад.",
      ar: "بجانب حرم فلوريا مستشفى جامعي بسعة 250 سريراً. تُعقد امتحانات منح للطلاب الدوليين."
    }
  },
  {
    id: "gelisim", yokId: "istanbul-gelisim", name: "İstanbul Gelişim Üniversitesi", city: "İstanbul", type: "vakif",
    levels: ["associate","bachelor","master"], photo: null,
    tmRecognized: null, agreement: false, feeFrom: null,
    programs: ["dent","eng","it","bus","nurse","psy"],
    campus: "Avcılar",
    facts: { founded: 2008, labs: "100+" },
    features: ["dormPartner","labs","english"],
    website: "https://gelisim.edu.tr/en", intlSite: null,
    about: {
      tk: "Awjylarda ýerleşýän, 100-den gowrak laboratoriýasy bolan uniwersitet. Umumy ýaşaýyş jaý şertnamalaýyn hususy ýaşaýyş jaýlarda berilýär.",
      tr: "Avcılar'da, 100'den fazla laboratuvarı olan bir üniversite. Konaklama anlaşmalı özel yurtlarda sağlanıyor.",
      ru: "Университет в Авджылар с более чем 100 лабораториями. Проживание — в частных общежитиях-партнёрах.",
      en: "A university in Avcılar with over 100 laboratories. Housing is provided through partner private dormitories.",
      uz: "Avjilarda joylashgan, 100 dan ortiq laboratoriyaga ega universitet. Turar joy hamkor xususiy yotoqxonalarda.",
      kk: "Авджылардағы 100-ден астам зертханасы бар университет. Тұрғын үй серіктес жеке жатақханалар арқылы беріледі.",
      ky: "Авжыларда жайгашкан, 100дөн ашык лабораториясы бар университет. Турак жай өнөктөш жеке жатаканалар аркылуу берилет.",
      tg: "Донишгоҳ дар Авҷилар бо зиёда аз 100 озмоишгоҳ. Манзил тавассути хобгоҳҳои хусусии шарик таъмин карда мешавад.",
      ar: "جامعة في أفجلار تضم أكثر من 100 مختبر. يتوفر السكن عبر مساكن خاصة متعاقدة."
    }
  },
  {
    id: "baskent", yokId: "baskent", name: "Başkent Üniversitesi", city: "Ankara", type: "vakif",
    levels: ["associate","bachelor","master"], photo: null,
    tmRecognized: null, agreement: false, feeFrom: null,
    programs: ["med","dent","eng","bus","law","nurse"],
    campus: "Bağlıca",
    facts: { founded: 1994, students: "17000" },
    features: ["hospital","dorm","health","erasmus"],
    website: "https://www.baskent.edu.tr/en/", intlSite: null,
    about: {
      tk: "Ankaradaky iň köne hususy uniwersitetleriň biri, öz Ankara hassahanasy bar. Bagliça kampusyndaky ýaşaýyş jaý toplumynda 24 sagat mugt işleýän saglyk merkezi bar.",
      tr: "Ankara'nın köklü vakıf üniversitelerinden; kendi Ankara Hastanesi var. Bağlıca kampüsündeki yurt kompleksinde 24 saat ücretsiz sağlık merkezi var.",
      ru: "Один из старейших частных вузов Анкары с собственной больницей. В общежитии кампуса Баглыджа круглосуточно и бесплатно работает медпункт.",
      en: "One of Ankara's long-established private universities, with its own Ankara Hospital. The Bağlıca dormitory complex has a free 24-hour health centre.",
      uz: "Anqaradagi eng qadimiy xususiy universitetlardan biri, oʻz shifoxonasi bor. Bagʻlicha kampusidagi yotoqxonada 24 soat bepul tibbiy markaz ishlaydi.",
      kk: "Анкарадағы ертеден келе жатқан жеке университеттердің бірі, өзінің Анкара ауруханасы бар. Бағлыжа жатақхана кешенінде тәулік бойы тегін денсаулық орталығы жұмыс істейді.",
      ky: "Анкаранын эзелтен келе жаткан жеке университеттеринин бири, өзүнүн Анкара ооруканасы бар. Баглыжа жатакана комплексинде күнү-түнү акысыз ден соолук борбору иштейт.",
      tg: "Яке аз донишгоҳҳои хусусии деринаи Анқара бо беморхонаи худии Анқара. Дар маҷмааи хобгоҳи Бағлиҷа маркази тандурустии ройгони шабонарӯзӣ фаъолият мекунад.",
      ar: "من أقدم الجامعات الخاصة في أنقرة ولها مستشفاها الخاص. في مجمع السكن بحرم باغليجا مركز صحي مجاني يعمل 24 ساعة."
    }
  },
  {
    id: "gazi", yokId: "gazi", name: "Gazi Üniversitesi (Devlet)", city: "Ankara", type: "devlet",
    levels: ["associate","bachelor","master"], photo: "assets/unis/gazi.jpg?v=2", photoCredit: {"author": "Ben Linus", "license": "CC BY-SA 2.5", "url": "https://commons.wikimedia.org/wiki/File:Gazi_University1.jpg"},
    tmRecognized: null, agreement: false, feeFrom: null,
    programs: ["med","dent","pharm","eng","it","bus","arch","law","nurse"],
    campus: "Ankara (merkez)",
    facts: { founded: 1926, intl: "1200+" },
    features: ["hospital","lowFee","erasmus"],
    website: "https://gazi.edu.tr/", intlSite: "https://gazi-international.gazi.edu.tr/",
    about: {
      tk: "1926-njy ýylda esaslandyrylan, Türkiýäniň iň köne döwlet uniwersitetleriniň biri. Öz hassahanasy bar, okuw tölegi hususy uniwersitetlerden has arzan. Bu ýerde türkmen talyplary hem okaýar.",
      tr: "1926'da kurulan, Türkiye'nin en köklü devlet üniversitelerinden. Kendi hastanesi var; okul ücreti vakıf üniversitelerinden çok daha düşük. Türkmen öğrenciler de burada okuyor.",
      ru: "Один из старейших государственных вузов Турции, основан в 1926 году. Своя больница, обучение значительно дешевле частных вузов. Здесь учатся и туркменские студенты.",
      en: "One of Türkiye's oldest public universities, founded in 1926. It has its own hospital and much lower tuition than private universities. Turkmen students study here too.",
      uz: "1926-yilda tashkil etilgan, Turkiyaning eng qadimiy davlat universitetlaridan biri. Oʻz shifoxonasi bor, kontrakt xususiy universitetlardan ancha arzon. Bu yerda turkman talabalari ham oʻqiydi.",
      kk: "1926 жылы құрылған, Түркияның ең көне мемлекеттік университеттерінің бірі. Өз ауруханасы бар, оқу ақысы жеке университеттерге қарағанда әлдеқайда төмен. Мұнда түрікмен студенттері де оқиды.",
      ky: "1926-жылы негизделген, Түркиянын эң эски мамлекеттик университеттеринин бири. Өз ооруканасы бар, окуу акысы жеке университеттерге караганда бир топ төмөн. Бул жерде түркмөн студенттери да окушат.",
      tg: "Соли 1926 таъсис ёфта, яке аз қадимтарин донишгоҳҳои давлатии Туркия аст. Беморхонаи худӣ дорад ва пули таҳсил назар ба донишгоҳҳои хусусӣ хеле камтар аст. Донишҷӯёни туркман низ дар ин ҷо таҳсил мекунанд.",
      ar: "من أقدم الجامعات الحكومية في تركيا، تأسست عام 1926. لها مستشفاها الخاص ورسومها أقل بكثير من الجامعات الخاصة. يدرس فيها طلاب تركمان أيضاً."
    }
  }
];

// ---------- Birleştirme: ayrıntılı (yukarıdaki) + tüm üniversiteler (universities-all.js) ----------
(function () {
  var A = window.BB_UNIS_ALL || [], C = window.BB_UNIVERSITIES, used = {};
  var out = C.map(function (c) {
    var y = null;
    for (var i = 0; i < A.length; i++) if (A[i].id === c.yokId) { y = A[i]; break; }
    if (y) used[y.id] = true;
    var m = {};
    if (y) for (var k in y) m[k] = y[k];
    for (var k2 in c) m[k2] = c[k2];
    m.curated = true;
    if (y) {
      m.programs = y.programs.length ? y.programs : c.programs;   // YÖK listesi daha tam
      if (y.levels && y.levels.length) m.levels = y.levels;
      m.name = y.name;   // resmi ad (YÖK)
      m.tmRecognized = y.tmRecognized === true ? true : c.tmRecognized; // bakanlık listesi
      m.tmPayment = y.tmPayment;
      m.facts = m.facts || {};
      if (!m.facts.students && y.students) m.facts.students = y.students;
      var f = (c.features || []).slice();
      (y.features || []).forEach(function (x) { if (f.indexOf(x) < 0) f.push(x); });
      m.features = f;
    }
    return m;
  });
  A.forEach(function (a) { if (!used[a.id]) out.push(a); });

  // web adresleri: şema yoksa https:// ekle
  out.forEach(function (u) { ["website", "intlSite"].forEach(function (k) { var w = (u[k] || "").trim(); if (w && !/^https?:\/\//i.test(w)) u[k] = "https://" + w.replace(/^\/+/, ""); }); });

  // fotoğrafları tek biçime getir: photos = [{src, author, license, url}]
  out.forEach(function (u) {
    if (!u.photos || !u.photos.length) {
      u.photos = [];
      if (u.photo) u.photos.push({ src: u.photo, author: u.photoCredit && u.photoCredit.author, license: u.photoCredit && u.photoCredit.license, url: u.photoCredit && u.photoCredit.url });
    }
    var extra = (window.BB_PHOTOS || {})[u.yokId || u.id] || (window.BB_PHOTOS || {})[u.id];
    if (extra && !u.photos.length) u.photos = extra.slice();
  });

  // resmî logolar (Wikidata P154 → Commons) — js/logos.js
  out.forEach(function (u) {
    var L = (window.BB_LOGOS || {})[u.yokId || u.id] || (window.BB_LOGOS || {})[u.id];
    if (L && !u.logo) { u.logo = L.src; u.logoSrc = { url: L.file, checked: L.checked, official: !!L.official }; }
  });

  // doğrulanmış öğrenim ücretleri (sadece devlet üniversiteleri) — js/fees.js
  out.forEach(function (u) { delete u.fees; });

  // ---- Admin düzeltmeleri: uni-overrides.js + (önizleme için) bu tarayıcıdaki kayıtlar ----
  var O = {}, k;
  for (k in (window.BB_OVERRIDES || {})) O[k] = window.BB_OVERRIDES[k];
  // yönetim panelinden yayınlanan veriler (sunucu → js/pubsync.js bu önbelleği günceller). Fiyatlar burada ASLA yoktur.
  try {
    var PUB = JSON.parse(localStorage.getItem("bb_pub_data") || "null");
    if (PUB && PUB.overrides) for (k in PUB.overrides) O[k] = PUB.overrides[k];
    if (PUB && PUB.contacts && window.BB_CONFIG) for (k in PUB.contacts) if (PUB.contacts[k]) window.BB_CONFIG[k] = PUB.contacts[k];
  } catch (e) {}
  var PN = window.BB_PROG_NAMES = window.BB_PROG_NAMES || [];
  // iletişim ayarları (admin → İletişim ayarları)
  if (O._contacts && window.BB_CONFIG) for (var ck in O._contacts) window.BB_CONFIG[ck] = O._contacts[ck];
  Object.keys(O).forEach(function (id) {
    if (id.charAt(0) === "_") return;
    var o = O[id] || {}, u = null;
    for (var i = 0; i < out.length; i++) if (out[i].id === id) { u = out[i]; break; }
    if (!u) { if (!o.name) return; u = { id: id, programs: [], pl: [], faculties: [], levels: [], langs: [], photos: [], src: "admin" }; out.push(u); }
    for (var f in o) if (f !== "progList") u[f] = o[f];
    if (o.progList) {  // [{name, level:"bachelor"|"associate", en:true}]
      u.pl = o.progList.map(function (p) {
        var ix = PN.indexOf(p.name); if (ix < 0) { PN.push(p.name); ix = PN.length - 1; }
        return ix * 4 + (p.level === "associate" ? 1 : 0) + (p.en ? 2 : 0);
      });
      u.progCount = o.progList.length;
    }
    u.edited = true;
  });
  // panelden gelen bağlantılar yalnızca https olabilir (javascript: vb. engellenir)
  function safeUrl(v) { return typeof v === "string" && /^(https:\/\/|assets\/)/i.test(v.trim()) ? v.trim() : ""; }
  out.forEach(function (u) {
    ["website", "intlSite", "srcUrl", "logo", "photo"].forEach(function (k) { if (u[k] != null && !safeUrl(u[k])) delete u[k]; });
    if (Array.isArray(u.photos)) u.photos = u.photos.filter(function (ph) { return ph && safeUrl(ph.src) && (!ph.url || safeUrl(ph.url)); });
    ["about", "admission", "scholarships", "application"].forEach(function (k) { var o = u[k]; if (o && typeof o === "object") ["source", "portal", "url"].forEach(function (f) { if (o[f] != null && !safeUrl(o[f])) delete o[f]; }); });
  });
  out.forEach(function (u) { if (u.partner && !u.partner.since) delete u.partner; if (u.partner) delete u.partner.note; u.agreement = !!u.partner; if (u.deleted) u.hidden = true; });
  window.BB_UNIS_FULL = out;
  window.BB_UNIVERSITIES = out.filter(function (u) { return !u.hidden; });
})();

window.BB_PROGRAMS = ["med","dent","pharm","nurse","health","vet","psy","eng","it","aviation","maritime","arch","tech","bus","pol","law","edu","lang","media","art","tour","sport","sci","agri","social","theo","other"];
