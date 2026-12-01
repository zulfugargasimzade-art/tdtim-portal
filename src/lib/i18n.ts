export const LOCALES = ["tr", "az", "en", "ru"] as const;
export type Locale = (typeof LOCALES)[number];

export const LOCALE_META: Record<
  Locale,
  { code: Locale; label: string; nativeName: string; short: string; dir: "ltr" }
> = {
  tr: { code: "tr", label: "Turkish", nativeName: "Türkçe", short: "TR", dir: "ltr" },
  az: { code: "az", label: "Azerbaijani", nativeName: "Azərbaycan", short: "AZ", dir: "ltr" },
  en: { code: "en", label: "English", nativeName: "English", short: "EN", dir: "ltr" },
  ru: { code: "ru", label: "Russian", nativeName: "Русский", short: "RU", dir: "ltr" },
};

export function isValidLocale(val: string): val is Locale {
  return (LOCALES as readonly string[]).includes(val);
}

export function resolveLocale(val?: string): Locale {
  if (val && isValidLocale(val)) return val;
  return "tr";
}

export type LocalizedRecord = Partial<Record<Locale, string>>;

export function parseLocalized(
  jsonOrText: string | null | undefined,
  locale: Locale
): string {
  if (!jsonOrText) return "";
  try {
    const parsed = JSON.parse(jsonOrText) as LocalizedRecord;
    if (typeof parsed === "object" && parsed !== null) {
      return (
        parsed[locale] ||
        parsed.tr ||
        parsed.en ||
        parsed.az ||
        parsed.ru ||
        ""
      );
    }
    return String(parsed);
  } catch {
    return jsonOrText;
  }
}

export function parseLocalizedMap(
  jsonOrText: string | null | undefined
): Record<Locale, string> {
  const empty: Record<Locale, string> = { tr: "", az: "", en: "", ru: "" };
  if (!jsonOrText) return empty;
  try {
    const parsed = JSON.parse(jsonOrText) as LocalizedRecord;
    return {
      tr: parsed.tr || "",
      az: parsed.az || "",
      en: parsed.en || "",
      ru: parsed.ru || "",
    };
  } catch {
    return { tr: jsonOrText, az: jsonOrText, en: jsonOrText, ru: jsonOrText };
  }
}

export function parseJsonSafe<T>(
  jsonStr: string | null | undefined,
  fallback: T
): T {
  if (!jsonStr) return fallback;
  try {
    return JSON.parse(jsonStr) as T;
  } catch {
    return fallback;
  }
}

export interface SiteDictionary {
  brand: {
    acronym: string;
    fullName: string;
    subtitle: string;
    demoBanner: string;
    demoTag: string;
    verifiedTag: string;
    draftLegalNotice: string;
  };
  nav: {
    home: string;
    corporate: string;
    turkicWorld: string;
    academy: string;
    projects: string;
    youth: string;
    news: string;
    publications: string;
    events: string;
    partnerships: string;
    contact: string;
    membership: string;
    verifyCert: string;
    participantPortal: string;
    adminPanel: string;
  };
  corporateLinks: {
    hakkimizda: string;
    tarihcemiz: string;
    "misyon-vizyon": string;
    "temel-degerlerimiz": string;
    "yonetim-kurulu": string;
    "danisma-kurulu": string;
    "organizasyon-semasi": string;
    "faaliyet-alanlarimiz": string;
    "kurumsal-belgeler": string;
  };
  hero: {
    eyebrow: string;
    title: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
    verifyCta: string;
    pillars: { title: string; subtitle: string }[];
  };
  home: {
    missionEyebrow: string;
    missionTitle: string;
    missionBody: string;
    missionHighlights: string[];
    mapEyebrow: string;
    mapTitle: string;
    mapSubtitle: string;
    mapHint: string;
    mapViewCountry: string;
    activitiesEyebrow: string;
    activitiesTitle: string;
    activitiesSubtitle: string;
    activitiesCards: { title: string; desc: string; href: string }[];
    projectsEyebrow: string;
    projectsTitle: string;
    projectsViewAll: string;
    partnersEyebrow: string;
    partnersTitle: string;
    partnersSubtitle: string;
    partnersViewAll: string;
    eventsEyebrow: string;
    eventsTitle: string;
    eventsViewAll: string;
    newsEyebrow: string;
    newsTitle: string;
    newsViewAll: string;
    publicationsEyebrow: string;
    publicationsTitle: string;
    publicationsViewAll: string;
    youthEyebrow: string;
    youthTitle: string;
    youthSubtitle: string;
    youthCta: string;
    ctaEyebrow: string;
    ctaTitle: string;
    ctaBody: string;
    ctaPrimary: string;
    ctaSecondary: string;
  };
  statusLabels: {
    ACTIVE: string;
    COMPLETED: string;
    PLANNED: string;
    ONLINE: string;
    IN_PERSON: string;
    HYBRID: string;
    MEMBER: string;
    OBSERVER: string;
    VALID: string;
    REVOKED: string;
  };
  common: {
    readMore: string;
    details: string;
    applyNow: string;
    registerNow: string;
    downloadPdf: string;
    previewPdf: string;
    backToList: string;
    all: string;
    searchPlaceholder: string;
    noResults: string;
    loading: string;
    submit: string;
    submitting: string;
    successTitle: string;
    demoContentNote: string;
    verifiedInfoNote: string;
    publishedAt: string;
    author: string;
    date: string;
    location: string;
    country: string;
    institution: string;
    close: string;
  };
  footer: {
    description: string;
    colInstitutional: string;
    colPrograms: string;
    colResources: string;
    colLegal: string;
    kvkk: string;
    privacy: string;
    cookies: string;
    rights: string;
    demoFooterNote: string;
  };
  cookieBanner: {
    title: string;
    description: string;
    acceptAll: string;
    necessaryOnly: string;
    settings: string;
    policyLink: string;
  };
}

const DICTIONARIES: Record<Locale, SiteDictionary> = {
  tr: {
    brand: {
      acronym: "TDTİM",
      fullName: "Türk Dünyası Eğitim ve Gelişim Merkezi",
      subtitle: "Uluslararası Eğitim, Bilim ve Akademik İş Birliği Platformu",
      demoBanner:
        "DEMO PLATFORM MODU: Örnek içerikler açıkça [DEMO] olarak işaretlenmiştir. Gerçek kurum verileri yönetim panelinden kolayca güncellenebilir.",
      demoTag: "DEMO İÇERİK",
      verifiedTag: "DOĞRULANMIŞ",
      draftLegalNotice:
        "TASLAK / DEMO HUKUKİ METİN: Bu metin bilgilendirme ve sistem önizleme amaçlı örnek şablondur. Kurumun yetkili hukuk müşavirliği tarafından onaylanmadan resmi hukuki belge olarak kullanılmamalıdır.",
    },
    nav: {
      home: "Ana Sayfa",
      corporate: "Kurumsal",
      turkicWorld: "Türk Dünyası",
      academy: "Eğitim Akademisi",
      projects: "Projeler",
      youth: "Gençlik",
      news: "Haberler",
      publications: "Yayınlar",
      events: "Etkinlikler",
      partnerships: "İş Birlikleri",
      contact: "İletişim",
      membership: "Üyelik",
      verifyCert: "Sertifika Doğrula",
      participantPortal: "Katılımcı Girişi",
      adminPanel: "Yönetim Paneli",
    },
    corporateLinks: {
      hakkimizda: "Hakkımızda",
      tarihcemiz: "Tarihçemiz",
      "misyon-vizyon": "Misyon ve Vizyon",
      "temel-degerlerimiz": "Temel Değerlerimiz",
      "yonetim-kurulu": "Yönetim Kurulu",
      "danisma-kurulu": "Danışma Kurulu",
      "organizasyon-semasi": "Organizasyon Şeması",
      "faaliyet-alanlarimiz": "Faaliyet Alanlarımız",
      "kurumsal-belgeler": "Kurumsal Belgeler",
    },
    hero: {
      eyebrow: "TÜRK DÜNYASI EĞİTİM VE GELİŞİM MERKEZİ · TDTİM",
      title: "Türk Dünyasında Eğitim, Bilim ve Akademik İş Birliğinin Ortak Geleceği",
      description:
        "Ortak tarih ve kültürel mirastan aldığı güçle; üniversiteleri, eğitimcileri, araştırmacıları ve genç liderleri uluslararası standartlarda tek bir dijital platformda buluşturuyoruz.",
      primaryCta: "Eğitim Akademisini Keşfet",
      secondaryCta: "Kurumsal İş Birliği Başvurusu",
      verifyCta: "Sertifika Doğrulama",
      pillars: [
        { title: "Uluslararası Akademi", subtitle: "Sertifikalı online ve yüz yüze programlar" },
        { title: "Türk Dünyası Ağı", subtitle: "Ülkeler arası doğrulanmış eğitim ekosistemi" },
        { title: "Bilimsel Yayınlar", subtitle: "Kongre bildirileri, raporlar ve akademik dergiler" },
        { title: "Gençlik Liderliği", subtitle: "Burs, değişim ve uluslararası öğrenci buluşmaları" },
      ],
    },
    home: {
      missionEyebrow: "KURUMSAL MİSYONUMUZ",
      missionTitle: "Bilgi, Değer ve Akademik Mükemmeliyet Köprüsü",
      missionBody:
        "Türk Dünyası Eğitim ve Gelişim Merkezi (TDTİM); Türk devletleri ve toplulukları arasında nitelikli eğitim politikaları, ortak akademik araştırmalar, öğretmen gelişimi, dijital eğitim teknolojileri ve gençlik liderliği alanlarında sürdürülebilir iş birliği geliştirmek amacıyla yapılandırılmış uluslararası bir dijital platformdur.",
      missionHighlights: [
        "Yalnızca doğrulanmış kurumsal veriler ve şeffaf yönetim ilkeleri",
        "QR kodlu, yetkili yönetici onaylı uluslararası sertifika altyapısı",
        "Dört dilde (TR, AZ, EN, RU) erişilebilir akademik ve kurumsal bilgi merkezi",
        "Üniversiteler, kamu kurumları ve sivil toplum için protokol tabanlı ortaklık modeli",
      ],
      mapEyebrow: "COĞRAFİ VE AKADEMİK AĞ",
      mapTitle: "Türk Dünyası İnteraktif Haritası",
      mapSubtitle:
        "Türk dünyası ülkeleri ve gözlemci bölgelerdeki doğrulanmış eğitim sistemleri, üniversite iş birlikleri, ortak projeler ve akademik yayınları keşfedin.",
      mapHint: "Detayları incelemek için harita üzerinden bir ülke seçin",
      mapViewCountry: "Ülke Sayfasına Git",
      activitiesEyebrow: "FAALİYET ALANLARIMIZ",
      activitiesTitle: "Eğitim ve Gelişim Faaliyetleri",
      activitiesSubtitle:
        "Eğitim yöneticiliğinden akademik yayıncılığa, dijital dönüşümden gençlik diplomasisine kadar çok boyutlu programlar.",
      activitiesCards: [
        {
          title: "Eğitim Akademisi & Mesleki Gelişim",
          desc: "Eğitimciler, yöneticiler ve akademisyenler için online ve yüz yüze sertifikalı programlar.",
          href: "/akademi",
        },
        {
          title: "Uluslararası Kongre ve Sempozyumlar",
          desc: "Türk dünyasından bilim insanlarını bir araya getiren uluslararası forum ve çalıştaylar.",
          href: "/etkinlikler",
        },
        {
          title: "Ortak Akademik Projeler",
          desc: "Çok ülkeli müfredat geliştirme, dijital eğitim ve kültürel miras projeleri.",
          href: "/projeler",
        },
        {
          title: "Bilimsel Yayıncılık ve Raporlar",
          desc: "Hakemli dergiler, kongre bildiri kitapları ve karşılaştırmalı eğitim araştırmaları.",
          href: "/yayinlar",
        },
        {
          title: "Gençlik ve Liderlik Programları",
          desc: "Uluslararası öğrenci buluşmaları, gönüllülük ve doğrulanmış burs duyuruları.",
          href: "/genclik",
        },
        {
          title: "Üniversiteler Arası İş Birliği",
          desc: "Protokol temelli akademik değişim, ortak araştırma merkezleri ve kurumsal ağlar.",
          href: "/is-birlikleri",
        },
      ],
      projectsEyebrow: "STRATEJİK GİRİŞİMLER",
      projectsTitle: "Öne Çıkan Projeler",
      projectsViewAll: "Tüm Projeleri İncele",
      partnersEyebrow: "KURUMSAL EKOSİSTEM",
      partnersTitle: "Uluslararası İş Birlikleri",
      partnersSubtitle:
        "Üniversiteler, eğitim kuruluşları, kamu kurumları ve sivil toplum örgütleriyle yürütülen resmi iş birlikleri ve protokoller.",
      partnersViewAll: "Tüm İş Birlikleri",
      eventsEyebrow: "AKADEMİK TAKVİM",
      eventsTitle: "Yaklaşan Etkinlikler ve Kongreler",
      eventsViewAll: "Tüm Etkinlikler",
      newsEyebrow: "KURUMSAL GÜNDEM",
      newsTitle: "Son Haberler ve Duyurular",
      newsViewAll: "Tüm Haberler",
      publicationsEyebrow: "BİLGİ KÜTÜPHANESİ",
      publicationsTitle: "Akademik Yayınlar",
      publicationsViewAll: "Tüm Yayınlar",
      youthEyebrow: "GELECEĞİN LİDERLERİ",
      youthTitle: "Gençlik ve Akademik Gelişim Fırsatları",
      youthSubtitle:
        "Türk dünyasının genç araştırmacıları ve öğrencileri için doğrulanmış liderlik, gönüllülük ve akademik gelişim programları.",
      youthCta: "Gençlik Platformuna Git",
      ctaEyebrow: "ULUSLARARASI İŞ BİRLİĞİ ÇAĞRISI",
      ctaTitle: "Eğitimde Ortak Geleceği Birlikte İnşa Edelim",
      ctaBody:
        "Üniversiteniz, eğitim kurumunuz veya sivil toplum kuruluşunuz adına ortak proje, kongre veya kurumsal üyelik başvurusu yapabilirsiniz.",
      ctaPrimary: "İş Birliği ve İletişim",
      ctaSecondary: "Kurumsal Üyelik Başvurusu",
    },
    statusLabels: {
      ACTIVE: "Aktif Proje",
      COMPLETED: "Tamamlandı",
      PLANNED: "Planlanan",
      ONLINE: "Online",
      IN_PERSON: "Yüz Yüze",
      HYBRID: "Hibrit",
      MEMBER: "Türk Dünyası Ülkesi",
      OBSERVER: "Gözlemci / Ortak Bölge",
      VALID: "Geçerli Sertifika",
      REVOKED: "İptal Edildi",
    },
    common: {
      readMore: "Devamını Oku",
      details: "Detayları İncele",
      applyNow: "Başvuru Yap",
      registerNow: "Online Kayıt Ol",
      downloadPdf: "PDF İndir",
      previewPdf: "PDF Önizle",
      backToList: "Listeye Dön",
      all: "Tümü",
      searchPlaceholder: "Ara...",
      noResults: "Gösterilecek kayıt bulunamadı.",
      loading: "Yükleniyor...",
      submit: "Gönder",
      submitting: "Gönderiliyor...",
      successTitle: "Başvurunuz / Mesajınız Kaydedildi",
      demoContentNote:
        "Bu kayıt platform tanıtımı amacıyla oluşturulmuş [DEMO] içeriktir. Gerçek kurum verileri admin panelinden girilebilir.",
      verifiedInfoNote:
        "Ülke ve eğitim bilgileri yalnızca yetkili editörler tarafından doğrulanarak yayınlanır.",
      publishedAt: "Yayın Tarihi",
      author: "Yazar",
      date: "Tarih",
      location: "Konum",
      country: "Ülke",
      institution: "Kurum",
      close: "Kapat",
    },
    footer: {
      description:
        "Türk dünyasında eğitim, bilim, akademik gelişim, gençlik projeleri ve uluslararası kültürel iş birliğini güçlendiren kurumsal dijital platform.",
      colInstitutional: "Kurumsal",
      colPrograms: "Platform Modülleri",
      colResources: "Bilgi ve Doğrulama",
      colLegal: "Hukuki & Güvenlik",
      kvkk: "KVKK Aydınlatma Metni",
      privacy: "Gizlilik Politikası",
      cookies: "Çerez Politikası",
      rights: "Türk Dünyası Eğitim ve Gelişim Merkezi (TDTİM). Tüm hakları saklıdır.",
      demoFooterNote:
        "Örnek içerikler [DEMO] olarak işaretlenmiştir; yönetim panelinden gerçek kurum verileriyle değiştirilebilir.",
    },
    cookieBanner: {
      title: "Çerez Tercihleri ve Gizlilik",
      description:
        "Platform güvenliği, oturum yönetimi ve çok dilli deneyiminiz için zorunlu çerezler kullanılmaktadır. Tercihlerinizi istediğiniz zaman güncelleyebilirsiniz.",
      acceptAll: "Tümünü Kabul Et",
      necessaryOnly: "Yalnızca Zorunlu",
      settings: "Tercihler",
      policyLink: "Çerez Politikası",
    },
  },
  az: {
    brand: {
      acronym: "TDTİM",
      fullName: "Türk Dünyası Təhsil İnkişaf Mərkəzi",
      subtitle: "Beynəlxalq Təhsil, Elm və Akademik Əməkdaşlıq Platforması",
      demoBanner:
        "DEMO PLATFORMA REJİMİ: Nümunə məzmunlar açıq şəkildə [DEMO] kimi işarələnmişdir. Həqiqi qurum məlumatları idarəetmə panelindən yenilənə bilər.",
      demoTag: "DEMO MƏZMUN",
      verifiedTag: "TƏSDİQLƏNMİŞ",
      draftLegalNotice:
        "LAYİHƏ / DEMO HÜQUQİ MƏTN: Bu mətn önizləmə məqsədli nümunə şablondur. Qurumun hüquq xidməti tərəfindən təsdiq edilmədən rəsmi hüquqi sənəd kimi istifadə edilməməlidir.",
    },
    nav: {
      home: "Ana Səhifə",
      corporate: "Qurumsal",
      turkicWorld: "Türk Dünyası",
      academy: "Təhsil Akademiyası",
      projects: "Layihələr",
      youth: "Gənclik",
      news: "Xəbərlər",
      publications: "Nəşrlər",
      events: "Tədbirlər",
      partnerships: "Əməkdaşlıqlar",
      contact: "Əlaqə",
      membership: "Üzvlük",
      verifyCert: "Sertifikat Yoxla",
      participantPortal: "İştirakçı Girişi",
      adminPanel: "İdarəetmə Paneli",
    },
    corporateLinks: {
      hakkimizda: "Haqqımızda",
      tarihcemiz: "Tariximiz",
      "misyon-vizyon": "Missiya və Vizyon",
      "temel-degerlerimiz": "Əsas Dəyərlərimiz",
      "yonetim-kurulu": "İdarə Heyəti",
      "danisma-kurulu": "Məşvərət Şurası",
      "organizasyon-semasi": "Təşkilati Struktur",
      "faaliyet-alanlarimiz": "Fəaliyyət Sahələrimiz",
      "kurumsal-belgeler": "Qurumsal Sənədlər",
    },
    hero: {
      eyebrow: "TÜRK DÜNYASI TƏHSİL İNKİŞAF MƏRKƏZİ · TDTİM",
      title: "Türk Dünyasında Təhsil, Elm və Akademik Əməkdaşlığın Ortaq Gələcəyi",
      description:
        "Ortaq tarix və mədəni irsdən güc alaraq universitetləri, müəllimləri, tədqiqatçıları və gənc liderləri beynəlxalq standartlarda vahid rəqəmsal platformada birləşdiririk.",
      primaryCta: "Təhsil Akademiyasını Kəşf Et",
      secondaryCta: "Qurumsal Əməkdaşlıq Müraciəti",
      verifyCta: "Sertifikat Doğrulama",
      pillars: [
        { title: "Beynəlxalq Akademiya", subtitle: "Sertifikatlı onlayn və əyani proqramlar" },
        { title: "Türk Dünyası Şəbəkəsi", subtitle: "Ölkələrarası təsdiqlənmiş təhsil ekosistemi" },
        { title: "Elmi Nəşrlər", subtitle: "Konqres materialları, hesabatlar və jurnallar" },
        { title: "Gənclik Liderliyi", subtitle: "Təqaüd, mübadilə və beynəlxalq görüşlər" },
      ],
    },
    home: {
      missionEyebrow: "QURUMSAL MİSSİYAMIZ",
      missionTitle: "Bilik, Dəyər və Akademik Mükəmməllik Körpüsü",
      missionBody:
        "Türk Dünyası Təhsil İnkişaf Mərkəzi (TDTİM) Türk dövlətləri və icmaları arasında keyfiyyətli təhsil siyasəti, ortaq elmi tədqiqatlar, müəllim inkişafı və gənclik liderliyi sahələrində dayanıqlı əməkdaşlıq quran beynəlxalq rəqəmsal platformadır.",
      missionHighlights: [
        "Yalnız təsdiqlənmiş qurumsal məlumatlar və şəffaf idarəetmə prinsipləri",
        "QR kodlu, səlahiyyətli admin təsdiqli beynəlxalq sertifikat sistemi",
        "Dörd dildə (TR, AZ, EN, RU) əlçatan akademik və qurumsal bilik mərkəzi",
        "Universitetlər, dövlət qurumları və QHT-lər üçün protokol əsaslı tərəfdaşlıq",
      ],
      mapEyebrow: "COĞRAFİ VƏ AKADEMİK ŞƏBƏKƏ",
      mapTitle: "Türk Dünyası İnteraktiv Xəritəsi",
      mapSubtitle:
        "Türk dünyası ölkələri və müşahidəçi regionlardakı təsdiqlənmiş təhsil sistemləri, universitet əməkdaşlıqları və ortaq layihələri araşdırın.",
      mapHint: "Təfərrüatları görmək üçün xəritədən bir ölkə seçin",
      mapViewCountry: "Ölkə Səhifəsinə Keç",
      activitiesEyebrow: "FƏALİYYƏT SAHƏLƏRİMİZ",
      activitiesTitle: "Təhsil və İnkişaf Fəaliyyətləri",
      activitiesSubtitle:
        "Təhsil idarəçiliyindən elmi nəşriyyata, rəqəmsal transformasiyadan gənclik diplomatiyasına qədər çoxşaxəli proqramlar.",
      activitiesCards: [
        {
          title: "Təhsil Akademiyası və Peşəkar İnkişaf",
          desc: "Müəllimlər, idarəçilər və akademiklər üçün onlayn və əyani sertifikatlı proqramlar.",
          href: "/akademi",
        },
        {
          title: "Beynəlxalq Konqres və Simpoziumlar",
          desc: "Türk dünyasından alimləri bir araya gətirən beynəlxalq forumlar və seminarlar.",
          href: "/etkinlikler",
        },
        {
          title: "Ortaq Akademik Layihələr",
          desc: "Çoxölkəli kurikulum inkişafı, rəqəmsal təhsil və mədəni irs layihələri.",
          href: "/projeler",
        },
        {
          title: "Elmi Nəşrlər və Hesabatlar",
          desc: "Resenziyalı jurnallar, konqres topluları və müqayisəli təhsil tədqiqatları.",
          href: "/yayinlar",
        },
        {
          title: "Gənclik və Liderlik Proqramları",
          desc: "Beynəlxalq tələbə görüşləri, könüllülük və təsdiqlənmiş təqaüd elanları.",
          href: "/genclik",
        },
        {
          title: "Universitetlərarası Əməkdaşlıq",
          desc: "Protokol əsaslı akademik mübadilə və ortaq tədqiqat mərkəzləri.",
          href: "/is-birlikleri",
        },
      ],
      projectsEyebrow: "STRATEJİ TƏŞƏBBÜSLƏR",
      projectsTitle: "Seçilmiş Layihələr",
      projectsViewAll: "Bütün Layihələr",
      partnersEyebrow: "QURUMSAL EKOSİSTEM",
      partnersTitle: "Beynəlxalq Əməkdaşlıqlar",
      partnersSubtitle:
        "Universitetlər, təhsil müəssisələri, dövlət qurumları və QHT-lərlə rəsmi əməkdaşlıqlar və protokollar.",
      partnersViewAll: "Bütün Əməkdaşlıqlar",
      eventsEyebrow: "AKADEMİK TƏQVİM",
      eventsTitle: "Yaxınlaşan Tədbirlər və Konqreslər",
      eventsViewAll: "Bütün Tədbirlər",
      newsEyebrow: "QURUMSAL GÜNDƏM",
      newsTitle: "Son Xəbərlər və Elanlar",
      newsViewAll: "Bütün Xəbərlər",
      publicationsEyebrow: "BİLİK KİTABXANASI",
      publicationsTitle: "Akademik Nəşrlər",
      publicationsViewAll: "Bütün Nəşrlər",
      youthEyebrow: "GƏLƏCƏYİN LİDERLƏRİ",
      youthTitle: "Gənclik və Akademik İnkişaf Fürsətləri",
      youthSubtitle:
        "Türk dünyasının gənc tədqiqatçıları və tələbələri üçün təsdiqlənmiş liderlik və akademik proqramlar.",
      youthCta: "Gənclik Platformasına Keç",
      ctaEyebrow: "BEYNƏLXALQ ƏMƏKDAŞLIQ ÇAĞIRIŞI",
      ctaTitle: "Təhsildə Ortaq Gələcəyi Birlikdə Quraq",
      ctaBody:
        "Universitetiniz, təhsil müəssisəniz və ya QHT adından ortaq layihə, konqres və ya qurumsal üzvlük üçün müraciət edə bilərsiniz.",
      ctaPrimary: "Əməkdaşlıq və Əlaqə",
      ctaSecondary: "Qurumsal Üzvlük Müraciəti",
    },
    statusLabels: {
      ACTIVE: "Aktiv Layihə",
      COMPLETED: "Tamamlandı",
      PLANNED: "Planlaşdırılan",
      ONLINE: "Onlayn",
      IN_PERSON: "Əyani",
      HYBRID: "Hibrid",
      MEMBER: "Türk Dünyası Ölkəsi",
      OBSERVER: "Müşahidəçi / Tərəfdaş",
      VALID: "Etibarlı Sertifikat",
      REVOKED: "Ləğv Edilib",
    },
    common: {
      readMore: "Ətraflı Oxu",
      details: "Təfərrüatlar",
      applyNow: "Müraciət Et",
      registerNow: "Onlayn Qeydiyyat",
      downloadPdf: "PDF Yüklə",
      previewPdf: "PDF Önizlə",
      backToList: "Siyahıya Qayıt",
      all: "Hamısı",
      searchPlaceholder: "Axtar...",
      noResults: "Göstəriləcək qeyd tapılmadı.",
      loading: "Yüklənir...",
      submit: "Göndər",
      submitting: "Göndərilir...",
      successTitle: "Müraciətiniz / Mesajınız Qeydə Alındı",
      demoContentNote:
        "Bu qeyd platforma təqdimatı üçün yaradılmış [DEMO] məzmundur. Həqiqi məlumatlar admin panelindən daxil edilə bilər.",
      verifiedInfoNote:
        "Ölkə və təhsil məlumatları yalnız səlahiyyətli redaktorlar tərəfindən təsdiqlənərək dərc edilir.",
      publishedAt: "Dərc Tarixi",
      author: "Müəllif",
      date: "Tarix",
      location: "Məkan",
      country: "Ölkə",
      institution: "Qurum",
      close: "Bağla",
    },
    footer: {
      description:
        "Türk dünyasında təhsil, elm, akademik inkişaf, gənclik layihələri və beynəlxalq mədəni əməkdaşlığı gücləndirən qurumsal rəqəmsal platforma.",
      colInstitutional: "Qurumsal",
      colPrograms: "Platforma Modulları",
      colResources: "Məlumat və Yoxlama",
      colLegal: "Hüquqi və Təhlükəsizlik",
      kvkk: "Məlumatların Qorunması",
      privacy: "Məxfilik Siyasəti",
      cookies: "Kuki Siyasəti",
      rights: "Türk Dünyası Təhsil İnkişaf Mərkəzi (TDTİM). Bütün hüquqlar qorunur.",
      demoFooterNote:
        "Nümunə məzmunlar [DEMO] kimi işarələnmişdir; idarəetmə panelindən həqiqi qurum məlumatları ilə əvəz edilə bilər.",
    },
    cookieBanner: {
      title: "Kuki Seçimləri və Məxfilik",
      description:
        "Platformanın təhlükəsizliyi, sessiya idarəetməsi və çoxdilli təcrübə üçün zəruri kukilərdən istifadə olunur.",
      acceptAll: "Hamısını Qəbul Et",
      necessaryOnly: "Yalnız Zəruri",
      settings: "Seçimlər",
      policyLink: "Kuki Siyasəti",
    },
  },
  en: {
    brand: {
      acronym: "TDTIM",
      fullName: "Turkic World Center for Education and Development",
      subtitle: "International Platform for Education, Science & Academic Cooperation",
      demoBanner:
        "DEMO PLATFORM MODE: Sample records are explicitly marked as [DEMO]. Official institutional data can be managed directly in the Admin Panel.",
      demoTag: "DEMO CONTENT",
      verifiedTag: "VERIFIED",
      draftLegalNotice:
        "DRAFT / DEMO LEGAL TEXT: This document is a preview template only and must not be treated as legally approved institutional policy until ratified by legal counsel.",
    },
    nav: {
      home: "Home",
      corporate: "Institutional",
      turkicWorld: "Turkic World",
      academy: "Education Academy",
      projects: "Projects",
      youth: "Youth",
      news: "News",
      publications: "Publications",
      events: "Events",
      partnerships: "Partnerships",
      contact: "Contact",
      membership: "Membership",
      verifyCert: "Verify Certificate",
      participantPortal: "Participant Login",
      adminPanel: "Admin Panel",
    },
    corporateLinks: {
      hakkimizda: "About Us",
      tarihcemiz: "Our History",
      "misyon-vizyon": "Mission & Vision",
      "temel-degerlerimiz": "Core Values",
      "yonetim-kurulu": "Board of Directors",
      "danisma-kurulu": "Advisory Board",
      "organizasyon-semasi": "Organizational Chart",
      "faaliyet-alanlarimiz": "Fields of Activity",
      "kurumsal-belgeler": "Institutional Documents",
    },
    hero: {
      eyebrow: "TURKIC WORLD CENTER FOR EDUCATION AND DEVELOPMENT · TDTIM",
      title: "Shaping the Shared Future of Education, Science & Scholarship Across the Turkic World",
      description:
        "Rooted in shared scholarly heritage, we unite universities, educators, researchers, and emerging youth leaders on a premier international digital platform.",
      primaryCta: "Explore Education Academy",
      secondaryCta: "Institutional Partnership",
      verifyCta: "Verify Certificate",
      pillars: [
        { title: "International Academy", subtitle: "Certified online & in-person executive programs" },
        { title: "Turkic World Network", subtitle: "Verified cross-border education intelligence" },
        { title: "Academic Publishing", subtitle: "Proceedings, research reports & scholarly journals" },
        { title: "Youth Leadership", subtitle: "Verified fellowships, exchanges & student summits" },
      ],
    },
    home: {
      missionEyebrow: "OUR INSTITUTIONAL MISSION",
      missionTitle: "A Bridge of Knowledge, Values, and Academic Excellence",
      missionBody:
        "The Turkic World Center for Education and Development (TDTIM) is an international institutional platform advancing sustainable collaboration in educational leadership, scientific research, teacher development, digital learning, and youth initiatives across Turkic states and communities.",
      missionHighlights: [
        "Strictly verified institutional information with transparent governance",
        "QR-verifiable international certificates issued solely upon admin approval",
        "Multilingual academic portal accessible in Turkish, Azerbaijani, English, and Russian",
        "Protocol-based partnership framework for universities, ministries, and NGOs",
      ],
      mapEyebrow: "GEOGRAPHIC & ACADEMIC NETWORK",
      mapTitle: "Interactive Map of the Turkic World",
      mapSubtitle:
        "Explore verified education system profiles, partner universities, joint projects, events, and publications across Turkic countries and observer regions.",
      mapHint: "Select a country on the map to inspect its institutional profile",
      mapViewCountry: "Open Country Page",
      activitiesEyebrow: "FIELDS OF ACTIVITY",
      activitiesTitle: "Education & Development Programs",
      activitiesSubtitle:
        "Multi-dimensional initiatives spanning educational management, academic publishing, digital transformation, and youth diplomacy.",
      activitiesCards: [
        {
          title: "Education Academy & Capacity Building",
          desc: "Certified online, hybrid, and in-person programs for educators and academic leaders.",
          href: "/akademi",
        },
        {
          title: "International Congresses & Symposia",
          desc: "Global academic forums, policy roundtables, and interdisciplinary workshops.",
          href: "/etkinlikler",
        },
        {
          title: "Cross-Border Academic Projects",
          desc: "Multi-country curriculum modernization, digital pedagogy, and cultural heritage projects.",
          href: "/projeler",
        },
        {
          title: "Scholarly Publications & Reports",
          desc: "Peer-reviewed journals, congress proceedings, books, and policy papers.",
          href: "/yayinlar",
        },
        {
          title: "Youth & Leadership Platform",
          desc: "International student gatherings, volunteering, and verified scholarship notices.",
          href: "/genclik",
        },
        {
          title: "Inter-University Alliances",
          desc: "Protocol-backed institutional collaborations, mobility, and joint research labs.",
          href: "/is-birlikleri",
        },
      ],
      projectsEyebrow: "STRATEGIC INITIATIVES",
      projectsTitle: "Featured Projects",
      projectsViewAll: "View All Projects",
      partnersEyebrow: "INSTITUTIONAL ECOSYSTEM",
      partnersTitle: "International Partnerships",
      partnersSubtitle:
        "Formal institutional partnerships and academic cooperation protocols with universities, ministries, and NGOs.",
      partnersViewAll: "All Partnerships",
      eventsEyebrow: "ACADEMIC CALENDAR",
      eventsTitle: "Upcoming Events & Congresses",
      eventsViewAll: "All Events",
      newsEyebrow: "INSTITUTIONAL DISPATCH",
      newsTitle: "Latest News & Announcements",
      newsViewAll: "All News",
      publicationsEyebrow: "KNOWLEDGE REPOSITORY",
      publicationsTitle: "Academic Publications",
      publicationsViewAll: "All Publications",
      youthEyebrow: "NEXT-GENERATION SCHOLARS",
      youthTitle: "Youth & Academic Development Opportunities",
      youthSubtitle:
        "Verified leadership tracks, volunteering programs, and academic opportunities for students and young scholars across the Turkic world.",
      youthCta: "Visit Youth Platform",
      ctaEyebrow: "CALL FOR INSTITUTIONAL COOPERATION",
      ctaTitle: "Let Us Build the Shared Future of Education Together",
      ctaBody:
        "Submit a formal partnership inquiry, joint congress proposal, or institutional membership application on behalf of your university or organization.",
      ctaPrimary: "Partnership & Contact",
      ctaSecondary: "Apply for Membership",
    },
    statusLabels: {
      ACTIVE: "Active",
      COMPLETED: "Completed",
      PLANNED: "Planned",
      ONLINE: "Online",
      IN_PERSON: "In-Person",
      HYBRID: "Hybrid",
      MEMBER: "Turkic World Country",
      OBSERVER: "Observer / Partner Region",
      VALID: "Valid Certificate",
      REVOKED: "Revoked",
    },
    common: {
      readMore: "Read More",
      details: "View Details",
      applyNow: "Apply Now",
      registerNow: "Register Online",
      downloadPdf: "Download PDF",
      previewPdf: "Preview PDF",
      backToList: "Back to List",
      all: "All",
      searchPlaceholder: "Search...",
      noResults: "No records found.",
      loading: "Loading...",
      submit: "Submit",
      submitting: "Submitting...",
      successTitle: "Your Submission Has Been Recorded",
      demoContentNote:
        "This entry is [DEMO] sample content created for platform preview. Verified institutional data can be edited via the Admin Panel.",
      verifiedInfoNote:
        "Country profiles and education details are published strictly by authorized editors.",
      publishedAt: "Published",
      author: "Author",
      date: "Date",
      location: "Location",
      country: "Country",
      institution: "Institution",
      close: "Close",
    },
    footer: {
      description:
        "An international digital platform advancing education, science, academic development, youth initiatives, and cultural cooperation across the Turkic world.",
      colInstitutional: "Institutional",
      colPrograms: "Platform Modules",
      colResources: "Resources & Verification",
      colLegal: "Legal & Security",
      kvkk: "Data Protection Notice",
      privacy: "Privacy Policy",
      cookies: "Cookie Policy",
      rights: "Turkic World Center for Education and Development (TDTIM). All rights reserved.",
      demoFooterNote:
        "Sample items are clearly labeled [DEMO] and can be replaced anytime through the Admin Panel.",
    },
    cookieBanner: {
      title: "Cookie Preferences & Privacy",
      description:
        "Essential cookies are used for platform security, authentication, and multilingual preferences. You may update your settings at any time.",
      acceptAll: "Accept All",
      necessaryOnly: "Essential Only",
      settings: "Preferences",
      policyLink: "Cookie Policy",
    },
  },
  ru: {
    brand: {
      acronym: "TDTIM",
      fullName: "Центр образования и развития тюркского мира",
      subtitle: "Международная платформа образования, науки и академического сотрудничества",
      demoBanner:
        "ДЕМО-РЕЖИМ ПЛАТФОРМЫ: Примеры материалов явно помечены как [DEMO]. Реальные данные организации легко обновляются через панель администратора.",
      demoTag: "ДЕМО-КОНТЕНТ",
      verifiedTag: "ПОДТВЕРЖДЕНО",
      draftLegalNotice:
        "ЧЕРНОВИК / ДЕМО ЮРИДИЧЕСКИЙ ТЕКСТ: Данный документ является предварительным шаблоном и не может рассматриваться как официально утвержденный правовой акт без одобрения юридической службы.",
    },
    nav: {
      home: "Главная",
      corporate: "Об организации",
      turkicWorld: "Тюркский мир",
      academy: "Академия образования",
      projects: "Проекты",
      youth: "Молодежь",
      news: "Новости",
      publications: "Публикации",
      events: "События",
      partnerships: "Партнерства",
      contact: "Контакты",
      membership: "Членство",
      verifyCert: "Проверка сертификата",
      participantPortal: "Личный кабинет",
      adminPanel: "Админ-панель",
    },
    corporateLinks: {
      hakkimizda: "О нас",
      tarihcemiz: "История",
      "misyon-vizyon": "Миссия и видение",
      "temel-degerlerimiz": "Ключевые ценности",
      "yonetim-kurulu": "Правление",
      "danisma-kurulu": "Консультативный совет",
      "organizasyon-semasi": "Организационная структура",
      "faaliyet-alanlarimiz": "Направления деятельности",
      "kurumsal-belgeler": "Официальные документы",
    },
    hero: {
      eyebrow: "ЦЕНТР ОБРАЗОВАНИЯ И РАЗВИТИЯ ТЮРКСКОГО МИРА · TDTIM",
      title: "Общее будущее образования, науки и академического сотрудничества в тюркском мире",
      description:
        "Опираясь на общее научное и культурное наследие, мы объединяем университеты, педагогов, исследователей и молодых лидеров на современной международной цифровой платформе.",
      primaryCta: "Открыть Академию",
      secondaryCta: "Заявка на партнерство",
      verifyCta: "Проверить сертификат",
      pillars: [
        { title: "Международная академия", subtitle: "Сертифицированные онлайн и очные программы" },
        { title: "Сеть тюркского мира", subtitle: "Проверенная образовательная экосистема стран" },
        { title: "Научные публикации", subtitle: "Сборники конгрессов, отчеты и журналы" },
        { title: "Молодежное лидерство", subtitle: "Стипендии, обмены и международные форумы" },
      ],
    },
    home: {
      missionEyebrow: "НАША МИССИЯ",
      missionTitle: "Мост знаний, ценностей и академического совершенства",
      missionBody:
        "Центр образования и развития тюркского мира (TDTIM) — международная цифровая платформа, развивающая устойчивое сотрудничество в сфере образовательной политики, совместных научных исследований, повышения квалификации педагогов и молодежных программ.",
      missionHighlights: [
        "Только проверенные институциональные данные и прозрачное управление",
        "Сертификаты с QR-кодом, выдаваемые исключительно по утверждению администратора",
        "Четырехъязычный академический портал (TR, AZ, EN, RU)",
        "Протокольная модель партнерства для университетов, ведомств и НПО",
      ],
      mapEyebrow: "ГЕОГРАФИЧЕСКАЯ И АКАДЕМИЧЕСКАЯ СЕТЬ",
      mapTitle: "Интерактивная карта тюркского мира",
      mapSubtitle:
        "Изучайте проверенные профили систем образования, университеты, совместные проекты и публикации стран тюркского мира и регионов-наблюдателей.",
      mapHint: "Выберите страну на карте для просмотра подробного профиля",
      mapViewCountry: "Перейти на страницу страны",
      activitiesEyebrow: "НАПРАВЛЕНИЯ ДЕЯТЕЛЬНОСТИ",
      activitiesTitle: "Образовательные программы и развитие",
      activitiesSubtitle:
        "Комплексные инициативы от управления образованием и научной издательской деятельности до цифровой трансформации и молодежной дипломатии.",
      activitiesCards: [
        {
          title: "Академия образования и повышение квалификации",
          desc: "Онлайн и очные сертифицированные программы для педагогов и руководителей.",
          href: "/akademi",
        },
        {
          title: "Международные конгрессы и симпозиумы",
          desc: "Научные форумы, круглые столы и междисциплинарные семинары.",
          href: "/etkinlikler",
        },
        {
          title: "Совместные академические проекты",
          desc: "Международные инициативы в области учебных программ и цифрового образования.",
          href: "/projeler",
        },
        {
          title: "Научные публикации и отчеты",
          desc: "Рецензируемые журналы, материалы конгрессов, книги и аналитика.",
          href: "/yayinlar",
        },
        {
          title: "Молодежь и лидерство",
          desc: "Международные студенческие встречи, волонтерство и проверенные стипендии.",
          href: "/genclik",
        },
        {
          title: "Межуниверситетское сотрудничество",
          desc: "Протокольные партнерства, академическая мобильность и научные центры.",
          href: "/is-birlikleri",
        },
      ],
      projectsEyebrow: "СТРАТЕГИЧЕСКИЕ ИНИЦИАТИВЫ",
      projectsTitle: "Ключевые проекты",
      projectsViewAll: "Все проекты",
      partnersEyebrow: "ИНСТИТУЦИОНАЛЬНАЯ ЭКОСИСТЕМА",
      partnersTitle: "Международные партнерства",
      partnersSubtitle:
        "Официальные партнерства и академические протоколы с университетами, ведомствами и образовательными организациями.",
      partnersViewAll: "Все партнерства",
      eventsEyebrow: "АКАДЕМИЧЕСКИЙ КАЛЕНДАРЬ",
      eventsTitle: "Предстоящие события и конгрессы",
      eventsViewAll: "Все события",
      newsEyebrow: "НОВОСТИ ОРГАНИЗАЦИИ",
      newsTitle: "Последние новости и объявления",
      newsViewAll: "Все новости",
      publicationsEyebrow: "БИБЛИОТЕКА ЗНАНИЙ",
      publicationsTitle: "Академические публикации",
      publicationsViewAll: "Все публикации",
      youthEyebrow: "ЛИДЕРЫ БУДУЩЕГО",
      youthTitle: "Возможности для молодежи и молодых ученых",
      youthSubtitle:
        "Проверенные программы лидерства, волонтерства и академического развития для студентов тюркского мира.",
      youthCta: "Перейти на молодежную платформу",
      ctaEyebrow: "ПРИГЛАШЕНИЕ К СОТРУДНИЧЕСТВУ",
      ctaTitle: "Построим общее будущее образования вместе",
      ctaBody:
        "Подайте заявку на институциональное партнерство, проведение совместного конгресса или членство от имени вашего университета или организации.",
      ctaPrimary: "Сотрудничество и контакты",
      ctaSecondary: "Заявка на членство",
    },
    statusLabels: {
      ACTIVE: "Активный",
      COMPLETED: "Завершен",
      PLANNED: "Запланирован",
      ONLINE: "Онлайн",
      IN_PERSON: "Очно",
      HYBRID: "Гибрид",
      MEMBER: "Страна тюркского мира",
      OBSERVER: "Наблюдатель / Партнер",
      VALID: "Действителен",
      REVOKED: "Аннулирован",
    },
    common: {
      readMore: "Подробнее",
      details: "Смотреть детали",
      applyNow: "Подать заявку",
      registerNow: "Онлайн-регистрация",
      downloadPdf: "Скачать PDF",
      previewPdf: "Открыть PDF",
      backToList: "Назад к списку",
      all: "Все",
      searchPlaceholder: "Поиск...",
      noResults: "Записи не найдены.",
      loading: "Загрузка...",
      submit: "Отправить",
      submitting: "Отправка...",
      successTitle: "Ваша заявка успешно сохранена",
      demoContentNote:
        "Данная запись является [DEMO] материалом для предпросмотра платформы и легко редактируется в панели администратора.",
      verifiedInfoNote:
        "Информация о странах и системах образования публикуется только уполномоченными редакторами.",
      publishedAt: "Дата публикации",
      author: "Автор",
      date: "Дата",
      location: "Место",
      country: "Страна",
      institution: "Организация",
      close: "Закрыть",
    },
    footer: {
      description:
        "Международная цифровая платформа, объединяющая образование, науку, академическое развитие, молодежные проекты и культурное сотрудничество тюркского мира.",
      colInstitutional: "Об организации",
      colPrograms: "Разделы платформы",
      colResources: "Ресурсы и проверка",
      colLegal: "Правовая информация",
      kvkk: "Защита данных",
      privacy: "Политика конфиденциальности",
      cookies: "Политика файлов cookie",
      rights: "Центр образования и развития тюркского мира (TDTIM). Все права защищены.",
      demoFooterNote:
        "Демонстрационные материалы отмечены тегом [DEMO] и могут быть заменены в панели администратора.",
    },
    cookieBanner: {
      title: "Настройки файлов cookie и конфиденциальность",
      description:
        "Необходимые файлы cookie используются для безопасности, авторизации и сохранения выбранного языка.",
      acceptAll: "Принять все",
      necessaryOnly: "Только необходимые",
      settings: "Настройки",
      policyLink: "Политика cookie",
    },
  },
};

export function getDictionary(locale: Locale): SiteDictionary {
  return DICTIONARIES[locale] || DICTIONARIES.tr;
}
