export const LOCALES = ["tr", "az", "en", "ru", "kk", "uz"] as const;
export type Locale = (typeof LOCALES)[number];

export const TRANSLATION_STATUSES = [
  "DRAFT",
  "PENDING_TRANSLATION",
  "TRANSLATED",
  "IN_REVIEW",
  "PUBLISHED",
] as const;
export type TranslationStatus = (typeof TRANSLATION_STATUSES)[number];

export const LOCALE_META: Record<
  Locale,
  {
    code: Locale;
    label: string;
    nativeName: string;
    short: string;
    bcp47: string;
    dir: "ltr";
  }
> = {
  tr: { code: "tr", label: "Turkish", nativeName: "Türkçe", short: "TR", bcp47: "tr-TR", dir: "ltr" },
  az: { code: "az", label: "Azerbaijani", nativeName: "Azərbaycan", short: "AZ", bcp47: "az-AZ", dir: "ltr" },
  en: { code: "en", label: "English", nativeName: "English", short: "EN", bcp47: "en-US", dir: "ltr" },
  ru: { code: "ru", label: "Russian", nativeName: "Русский", short: "RU", bcp47: "ru-RU", dir: "ltr" },
  kk: { code: "kk", label: "Kazakh", nativeName: "Қазақша", short: "KK", bcp47: "kk-KZ", dir: "ltr" },
  uz: { code: "uz", label: "Uzbek", nativeName: "Oʻzbekcha", short: "UZ", bcp47: "uz-UZ", dir: "ltr" },
};

export interface LegalDocEntry {
  title: string;
  subtitle: string;
  sections: { heading: string; body: string }[];
}

export interface SiteDictionary {
  brand: {
    acronym: string;
    fullName: string;
    subtitle: string;
    verifiedTag: string;
    valuesBannerLine: string;
    countriesCountLabel: string;
    officesSummary: string;
    workingLanguagesList: string;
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
    languageLabel: string;
    openMenu: string;
    closeMenu: string;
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
    mapNetworkBanner: string;
    mapHint: string;
    mapViewCountry: string;
    mapZoomIn: string;
    mapZoomOut: string;
    mapReset: string;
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
  pages: {
    missionLabel: string;
    visionLabel: string;
    countryIntroTitle: string;
    countryEducationTitle: string;
    countryUniversitiesTitle: string;
    countryCooperationsTitle: string;
    countryJointProjectsTitle: string;
    academySubtitle: string;
    academyInstructorsTitle: string;
    academyCalendarLabel: string;
    academyLocationLabel: string;
    academyCapacityLabel: string;
    academyParticipantsUnit: string;
    academyCurriculumTitle: string;
    academyInstructorLabel: string;
    academyCertBoxTitle: string;
    academyCertBoxBody: string;
    academyApplyHeading: string;
    projectsSubtitle: string;
    projectDescriptionTitle: string;
    projectObjectivesTitle: string;
    projectNewsTitle: string;
    projectMetaTitle: string;
    projectDatesLabel: string;
    projectOngoing: string;
    projectPartnersLabel: string;
    projectCountriesLabel: string;
    projectReportsTitle: string;
    projectReportsDesc: string;
    youthHeroTitle: string;
    youthPolicyTitle: string;
    youthPolicyBody: string;
    youthDeadlineLabel: string;
    youthEligibilityLabel: string;
    youthFormHeading: string;
    youthFormExtraLabel: string;
    newsSubtitle: string;
    publicationsSubtitle: string;
    eventsHeroTitle: string;
    eventsSubtitle: string;
    eventsSpeakersCount: string;
    eventAboutTitle: string;
    eventSpeakersTitle: string;
    eventGalleryTitle: string;
    eventReportTitle: string;
    eventRegHeading: string;
    eventRegExtraLabel: string;
    eventRegClosed: string;
    partnersPolicyTitle: string;
    partnersPolicyBody: string;
    partnersProtocolYear: string;
    partnersCtaTitle: string;
    partnersCtaBody: string;
    contactSubtitle: string;
    contactCoordTitle: string;
    contactOfficesLabel: string;
    contactEmailLabel: string;
    contactLangsLabel: string;
    contactSecurityNote: string;
    membershipHeroTitle: string;
    membershipSubtitle: string;
    membershipCategoriesTitle: string;
    membershipCategories: string[];
    membershipFormHeading: string;
    membershipFormExtraLabel: string;
    verifyCertSubtitle: string;
    participantSubtitle: string;
    legalEyebrow: string;
    legalFooterNote: string;
  };
  categories: {
    news: Record<string, string>;
    publications: Record<string, string>;
    events: Record<string, string>;
    youth: Record<string, string>;
    partners: Record<string, string>;
  };
  forms: {
    fullName: string;
    fullNamePlaceholder: string;
    email: string;
    emailPlaceholder: string;
    phone: string;
    phonePlaceholder: string;
    countryPlaceholder: string;
    institutionLabel: string;
    institutionPlaceholder: string;
    noteLabel: string;
    notePlaceholder: string;
    subject: string;
    subjectPlaceholder: string;
    message: string;
    contactHeading: string;
    contactSubmit: string;
    contactSentTitle: string;
    contactSentBody: string;
    sendAnother: string;
    appRefLabel: string;
    appFollowUp: string;
    newApplication: string;
    errorSubmit: string;
    errorNetwork: string;
  };
  certificate: {
    inputPlaceholder: string;
    sampleCodesLabel: string;
    notFoundTitle: string;
    notFoundFallback: string;
    serverError: string;
    printButton: string;
    diplomaHeading: string;
    awardedTo: string;
    completionStatement: string;
    codeLabel: string;
    issueDateLabel: string;
    qrVerifiable: string;
    issuedByLabel: string;
    statusLabel: string;
  };
  portal: {
    loginTab: string;
    registerTab: string;
    emailLabel: string;
    passwordLabel: string;
    passwordMinLabel: string;
    fullNameLabel: string;
    institutionLabel: string;
    countryLabel: string;
    loginButton: string;
    loggingIn: string;
    registerButton: string;
    registering: string;
    loginFailed: string;
    registerFailed: string;
    logout: string;
    myCertificates: string;
    noCertificates: string;
    viewQr: string;
    myApplications: string;
    noApplications: string;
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
    PENDING: string;
    APPROVED: string;
    REJECTED: string;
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
    missingTranslation: string;
    loading: string;
    submit: string;
    submitting: string;
    successTitle: string;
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
  };
  cookieBanner: {
    title: string;
    description: string;
    acceptAll: string;
    necessaryOnly: string;
    settings: string;
    policyLink: string;
    essentialLabel: string;
    activeLabel: string;
    analyticsLabel: string;
  };
  legalDocs: {
    kvkk: LegalDocEntry;
    "gizlilik-politikasi": LegalDocEntry;
    "cerez-politikasi": LegalDocEntry;
  };
}
