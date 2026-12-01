import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const ALL_PUBLISHED = JSON.stringify({
  tr: "PUBLISHED",
  az: "PUBLISHED",
  en: "PUBLISHED",
  ru: "PUBLISHED",
  kk: "PUBLISHED",
  uz: "PUBLISHED",
});

function loc(
  tr: string,
  az: string,
  en: string,
  ru: string,
  kk: string,
  uz: string
) {
  return JSON.stringify({ tr, az, en, ru, kk, uz });
}

function createInstitutionalPdf(filePath: string, title: string, lines: string[]) {
  const esc = (s: string) =>
    s
      .replace(/[^\x20-\x7E]/g, (ch) => {
        const map: Record<string, string> = {
          "ğ": "g", "Ğ": "G", "ü": "u", "Ü": "U", "ş": "s", "Ş": "S",
          "ı": "i", "İ": "I", "ö": "o", "Ö": "O", "ç": "c", "Ç": "C",
          "ə": "e", "Ə": "E", "–": "-", "—": "-", "·": "-",
        };
        return map[ch] || " ";
      })
      .replace(/\\/g, "\\\\")
      .replace(/\(/g, "\\(")
      .replace(/\)/g, "\\)");

  const streamLines = [
    "BT",
    "/F1 16 Tf",
    "50 760 Td",
    `(${esc("TDTIM - Turk Dunyasi Egitim ve Gelisim Merkezi")}) Tj`,
    "/F1 13 Tf",
    "0 -28 Td",
    `(${esc(title)}) Tj`,
    "/F1 10 Tf",
    "0 -24 Td",
    ...lines.flatMap((l) => [`(${esc(l)}) Tj`, "0 -17 Td"]),
    "ET",
  ].join("\n");

  const objects: string[] = [];
  objects.push("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
  objects.push("2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");
  objects.push(
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n"
  );
  objects.push(
    `4 0 obj\n<< /Length ${Buffer.byteLength(streamLines, "ascii")} >>\nstream\n${streamLines}\nendstream\nendobj\n`
  );
  objects.push(
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n"
  );

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, "ascii"));
    pdf += obj;
  }
  const xrefPos = Buffer.byteLength(pdf, "ascii");
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;

  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, pdf, "ascii");
}

async function main() {
  console.log("Seeding 6-language TDTİM database (TR, AZ, EN, RU, KK, UZ)...");

  const docsDir = path.join(process.cwd(), "public", "uploads", "docs");
  createInstitutionalPdf(
    path.join(docsDir, "tdtim-egitim-is-birligi-raporu-2026.pdf"),
    "Turk Dunyasi Egitim Is Birligi Cerceve Raporu 2026",
    [
      "Kurum: Turk Dunyasi Egitim ve Gelisim Merkezi (TDTIM)",
      "Yayin Yili: 2026",
      "Kapsam: Yuksekogretim hareketliligi, ogretmen gelisimi ve ortak dijital egitim standartlari.",
      "Bu dokuman TDTIM Akademik Yayin Kurulu tarafindan dijital erisim icin hazirlanmistir.",
    ]
  );
  createInstitutionalPdf(
    path.join(docsDir, "tdtim-kongre-bildiri-ozetleri-2026.pdf"),
    "Uluslararasi Turk Dunyasi Egitim Kongresi Bildiri Kitabi",
    [
      "Kurum: Turk Dunyasi Egitim ve Gelisim Merkezi (TDTIM)",
      "Yayin Turu: Kongre Bildiri Kitabi",
      "Kapsam: Egitim yonetimi, dijital pedagoji, kultur diplomasi ve genclik liderligi bildirileri.",
    ]
  );
  createInstitutionalPdf(
    path.join(docsDir, "tdtim-kurumsal-calisma-ilkeleri.pdf"),
    "TDTIM Kurumsal Calisma Ilkeleri ve Akademik Etik Rehberi",
    [
      "Kurum: Turk Dunyasi Egitim ve Gelisim Merkezi (TDTIM)",
      "Kapsam: Bilimsel tarafsizlik, kurumsal seffaflik ve uluslararasi is birligi ilkeleri.",
    ]
  );

  // 1. Users
  const adminHash = await bcrypt.hash("Admin1234!", 12);
  const editorHash = await bcrypt.hash("Editor1234!", 12);
  const contentHash = await bcrypt.hash("Content1234!", 12);
  const memberHash = await bcrypt.hash("Member1234!", 12);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@tdtim.org" },
    update: {},
    create: {
      email: "admin@tdtim.org",
      passwordHash: adminHash,
      fullName: "TDTİM Genel Yönetici",
      role: "SUPER_ADMIN",
      institution: "TDTİM Genel Merkez",
      country: "Türkiye / Azerbaycan",
    },
  });

  await prisma.user.upsert({
    where: { email: "editor@tdtim.org" },
    update: {},
    create: {
      email: "editor@tdtim.org",
      passwordHash: editorHash,
      fullName: "TDTİM Yayın Editörü",
      role: "EDITOR",
      institution: "TDTİM Yayın Kurulu",
      country: "Türkiye",
    },
  });

  await prisma.user.upsert({
    where: { email: "content@tdtim.org" },
    update: {},
    create: {
      email: "content@tdtim.org",
      passwordHash: contentHash,
      fullName: "TDTİM İçerik Yöneticisi",
      role: "CONTENT_MANAGER",
      institution: "TDTİM Eğitim Akademisi",
      country: "Azerbaycan",
    },
  });

  const memberUser = await prisma.user.upsert({
    where: { email: "katilimci@tdtim.org" },
    update: {},
    create: {
      email: "katilimci@tdtim.org",
      passwordHash: memberHash,
      fullName: "Dr. Aysel Məmmədova",
      role: "MEMBER",
      institution: "Bakü Eğitim Araştırmaları Enstitüsü",
      country: "Azerbaycan",
      phone: "+994 12 000 00 00",
    },
  });

  // 2. Site Settings including Kazakh & Uzbek Script Standards
  const defaultSettings: { key: string; value: object }[] = [
    {
      key: "language_standards",
      value: {
        kazakhScript: "cyrillic",
        uzbekScript: "latin",
        requireEditorReviewForAutoTranslation: true,
        supportedLocales: ["tr", "az", "en", "ru", "kk", "uz"],
      },
    },
    {
      key: "general",
      value: {
        siteName: "Türk Dünyası Eğitim ve Gelişim Merkezi (TDTİM)",
        contactEmail: "info@tdtim.org",
        headquarters: "Ankara / Bakü",
        googleVerificationCode: "",
      },
    },
    {
      key: "seo",
      value: {
        defaultTitleTr: "TDTİM — Türk Dünyası Eğitim ve Gelişim Merkezi",
        defaultTitleAz: "TDTİM — Türk Dünyası Təhsil İnkişaf Mərkəzi",
        defaultTitleEn: "TDTIM — Turkic World Center for Education and Development",
        defaultTitleRu: "TDTIM — Центр образования и развития тюркского мира",
        defaultTitleKk: "TDTİM — Түркі әлемі білім беру және даму орталығы",
        defaultTitleUz: "TDTIM — Turkiy Dunyo Taʼlim va Rivojlanish Markazi",
      },
    },
    {
      key: "navigation",
      value: {
        items: [
          { key: "corporate", path: "/kurumsal/hakkimizda", enabled: true },
          { key: "turkicWorld", path: "/turk-dunyasi", enabled: true },
          { key: "academy", path: "/akademi", enabled: true },
          { key: "projects", path: "/projeler", enabled: true },
          { key: "youth", path: "/genclik", enabled: true },
          { key: "events", path: "/etkinlikler", enabled: true },
          { key: "publications", path: "/yayinlar", enabled: true },
          { key: "news", path: "/haberler", enabled: true },
          { key: "partnerships", path: "/is-birlikleri", enabled: true },
        ],
      },
    },
  ];

  for (const s of defaultSettings) {
    await prisma.siteSetting.upsert({
      where: { key: s.key },
      update: { value: JSON.stringify(s.value) },
      create: { key: s.key, value: JSON.stringify(s.value) },
    });
  }

  // 3. Corporate Pages (9 pages x 6 languages)
  const corporatePages = [
    {
      slug: "hakkimizda",
      orderIndex: 1,
      titleJson: loc("Hakkımızda", "Haqqımızda", "About Us", "О нас", "Біз туралы", "Biz haqimizda"),
      subtitleJson: loc(
        "Türk dünyasında eğitim, bilim ve akademik gelişim için uluslararası kurumsal platform",
        "Türk dünyasında təhsil, elm və akademik inkişaf üçün beynəlxalq qurumsal platforma",
        "An international institutional platform for education, science, and academic advancement",
        "Международная институциональная платформа образования, науки и развития",
        "Түркі әлеміндегі білім беру, ғылым және академиялық дамуға арналған халықаралық платформа",
        "Turkiy dunyoda taʼlim, ilm-fan va akademik rivojlanish uchun xalqaro institutsional platforma"
      ),
      contentJson: loc(
        "Türk Dünyası Eğitim ve Gelişim Merkezi (TDTİM), Türk dünyası coğrafyasında eğitim kalitesinin yükseltilmesi, üniversiteler ve eğitim kurumları arasında kalıcı akademik köprülerin kurulması, öğretmen ve yönetici kapasitesinin güçlendirilmesi ve genç kuşakların bilimsel üretime teşvik edilmesi amacıyla kurulmuş uluslararası bir eğitim ve gelişim platformudur.\n\nKurum; bilimsel tarafsızlık, doğrulanabilir bilgi, uluslararası akademik etik ve ortak kültürel miras ilkeleri doğrultusunda kongreler, sertifikalı eğitim programları, karşılaştırmalı eğitim araştırmaları ve gençlik projeleri yürütür.",
        "Türk Dünyası Təhsil İnkişaf Mərkəzi (TDTİM) Türk dünyası coğrafiyasında təhsilin keyfiyyətinin artırılması, universitetlər arasında dayanıqlı akademik körpülərin qurulması və gənclərin elmi inkişafının dəstəklənməsi məqsədilə qurulmuş beynəlxalq platformadır.\n\nMərkəz elmi obyektivlik, təsdiqlənmiş bilik və akademik etika prinsipləri əsasında konqreslər, sertifikatlı təlim proqramları və elmi tədqiqatlar həyata keçirir.",
        "The Turkic World Center for Education and Development (TDTIM) is an international institutional platform dedicated to elevating educational standards, building durable inter-university partnerships, strengthening educator capacity, and supporting emerging scholars across the Turkic world.\n\nGuided by scientific objectivity, verifiable knowledge, academic ethics, and shared heritage, TDTIM convenes international congresses, certified executive programs, comparative research, and youth initiatives.",
        "Центр образования и развития тюркского мира (TDTIM) — международная платформа, созданная для повышения качества образования, развития межуниверситетских связей, повышения квалификации педагогов и поддержки молодых исследователей тюркского мира.\n\nРуководствуясь принципами научной объективности и академической этики, центр проводит конгрессы, сертифицированные программы и сравнительные исследования.",
        "Түркі әлемі білім беру және даму орталығы (TDTİM) — түркі әлемі кеңістігінде білім сапасын арттыру, университеттер арасында тұрақты академиялық көпірлер орнату, педагогтер мен басшылардың әлеуетін күшейту және жас ғалымдарды қолдау мақсатында құрылған халықаралық платформа.\n\nОрталық ғылыми бейтараптық, расталған білім және академиялық этика қағидаттарына сүйене отырып, халықаралық конгрестер, сертификатталған оқу бағдарламалары және салыстырмалы зерттеулер жүргізеді.",
        "Turkiy Dunyo Taʼlim va Rivojlanish Markazi (TDTIM) — turkiy dunyo hududida taʼlim sifatini oshirish, universitetlar oʻrtasida barqaror akademik koʻpriklar qurish, pedagoglar va rahbarlar salohiyatini mustahkamlash hamda yosh tadqiqotchilarni qoʻllab-quvvatlash maqsadida tashkil etilgan xalqaro platformadir.\n\nMarkaz ilmiy xolislik, tasdiqlangan bilim va akademik etika tamoyillari asosida xalqaro kongresslar, sertifikatlangan dasturlar hamda qiyosiy tadqiqotlar olib boradi."
      ),
      structuredDataJson: JSON.stringify({}),
    },
    {
      slug: "tarihcemiz",
      orderIndex: 2,
      titleJson: loc("Tarihçemiz", "Tariximiz", "Our History", "История", "Тарихымыз", "Tariximiz"),
      subtitleJson: loc(
        "Kurumsal gelişim adımları ve uluslararası kilometre taşları",
        "Qurumsal inkişaf mərhələləri və beynəlxalq addımlar",
        "Institutional milestones and international evolution",
        "Этапы институционального развития",
        "Институционалдық даму кезеңдері мен халықаралық белестер",
        "Institutsional rivojlanish bosqichlari va xalqaro marrаlar"
      ),
      contentJson: loc(
        "TDTİM; Türk dünyasının farklı ülkelerinden akademisyenlerin, eğitim yöneticilerinin ve bilim insanlarının ortak bir eğitim ve araştırma zemini oluşturma vizyonuyla şekillenmiştir.",
        "TDTİM Türk dünyasının müxtəlif ölkələrindən olan alimlərin və təhsil idarəçilərinin ortaq elmi platforma yaratmaq vizyonu ilə formalaşmışdır.",
        "TDTIM emerged from a shared vision among scholars and educational leaders across the Turkic world to create a permanent institutional hub for research, training, and cross-border academic dialogue.",
        "TDTIM сформировался на основе общей инициативы ученых и руководителей образования стран тюркского мира по созданию единого центра сотрудничества.",
        "TDTİM түркі әлемінің түрлі елдеріндегі ғалымдар мен білім беру саласының жетекшілерінің ортақ академиялық платформа құру бастамасымен қалыптасты.",
        "TDTIM turkiy dunyoning turli davlatlaridagi olimlar va taʼlim rahbarlarining umumiy akademik platforma yaratish tashabbusi asosida shakllandi."
      ),
      structuredDataJson: JSON.stringify({
        milestones: [
          {
            year: "I",
            title: loc(
              "Kuruluş Vizyonu ve Akademik İstişare",
              "Təsis Vizyonu və Akademik Məsləhətləşmə",
              "Founding Vision & Academic Consultation",
              "Концепция создания и академические консультации",
              "Құрылу пайымы және академиялық кеңес",
              "Tashkil etish qarashi va akademik maslahatlashuv"
            ),
            desc: loc(
              "Türk dünyasından eğitim yöneticileri ve akademisyenlerin ortak kurumsal platform temellerini atması.",
              "Türk dünyasından təhsil idarəçiləri və alimlərin ortaq qurumsal platforma təməlini qoyması.",
              "Educators and scholars laying the institutional foundations for multilateral academic cooperation.",
              "Педагоги и ученые заложили институциональную основу многостороннего сотрудничества.",
              "Түркі әлемі педагогтері мен ғалымдарының көпжақты академиялық ынтымақтастық негізін қалауы.",
              "Turkiy dunyo pedagoglari va olimlari koʻp tomonlama akademik hamkorlik poydevorini qoʻydi."
            ),
          },
          {
            year: "II",
            title: loc(
              "Eğitim Akademisi ve Dijital Altyapı",
              "Təhsil Akademiyası və Rəqəmsal İnfrastruktur",
              "Education Academy & Digital Infrastructure",
              "Академия образования и цифровая инфраструктура",
              "Білім академиясы және цифрлық инфрақұрылым",
              "Taʼlim akademiyasi va raqamli infratuzilma"
            ),
            desc: loc(
              "Altı dilli dijital eğitim portalı, QR kodlu sertifika doğrulama ve akademik yayın arşivinin devreye alınması.",
              "Altıdilli rəqəmsal təhsil portalı, QR sertifikat sistemi və elmi nəşrlər arxivinin yaradılması.",
              "Launch of the six-language digital academy, QR-verifiable certification, and open publications archive.",
              "Запуск шестиязычного портала, системы QR-сертификации и библиотеки научных публикаций.",
              "Алты тілді цифрлық білім порталы, QR сертификат тексеру және ғылыми басылымдар мұрағатын іске қосу.",
              "Olti tilli raqamli taʼlim portali, QR sertifikat tekshiruvi va ilmiy nashrlar arxivini ishga tushirish."
            ),
          },
          {
            year: "III",
            title: loc(
              "Uluslararası Kongreler ve Gençlik Ağı",
              "Beynəlxalq Konqreslər və Gənclik Şəbəkəsi",
              "International Congresses & Youth Network",
              "Международные конгрессы и молодежная сеть",
              "Халықаралық конгрестер мен жастар желісі",
              "Xalqaro kongresslar va yoshlar tarmogʻi"
            ),
            desc: loc(
              "Üniversiteler arası protokollerin genişletilmesi ve Türk dünyası gençlik liderlik programlarının yürütülmesi.",
              "Universitetlərarası protokolların genişləndirilməsi və gənclik liderlik proqramlarının icrası.",
              "Expansion of inter-university protocols and Turkic world youth leadership initiatives.",
              "Расширение межуниверситетских протоколов и молодежных лидерских программ.",
              "Университетаралық хаттамаларды кеңейту және түркі әлемі жастарының көшбасшылық бағдарламаларын дамыту.",
              "Universitetlararo protokollarni kengaytirish va turkiy dunyo yoshlar yetakchiligi dasturlarini rivojlantirish."
            ),
          },
        ],
      }),
    },
    {
      slug: "misyon-vizyon",
      orderIndex: 3,
      titleJson: loc("Misyon ve Vizyon", "Missiya və Vizyon", "Mission & Vision", "Миссия и видение", "Миссия және пайым", "Missiya va qarash"),
      subtitleJson: loc(
        "Eğitimde uluslararası mükemmeliyet ve ortak gelecek perspektifi",
        "Təhsildə beynəlxalq mükəmməllik və ortaq gələcək perspektivi",
        "International excellence in education and a shared future perspective",
        "Международное совершенство в образовании и общее будущее",
        "Білім берудегі халықаралық кемелдік және ортақ болашақ көкжиегі",
        "Taʼlimda xalqaro mukammallik va umumiy kelajak istiqboli"
      ),
      contentJson: loc(
        "TDTİM; Türk dünyasındaki eğitim kurumlarını, akademisyenleri, öğretmenleri ve öğrencileri bilimsel iş birliği, yenilikçi pedagoji ve ortak kültürel değerler ekseninde bir araya getirerek sürdürülebilir eğitim gelişimine katkı sunar.",
        "TDTİM Türk dünyasındakı təhsil müəssisələrini, akademikləri, müəllimləri və tələbələri elmi əməkdaşlıq və ortaq dəyərlər ətrafında birləşdirərək dayanıqlı təhsil inkişafına töhfə verir.",
        "TDTIM advances sustainable educational development by uniting institutions, scholars, educators, and students across the Turkic world through scientific cooperation and modern pedagogy.",
        "TDTIM содействует устойчивому развитию образования, объединяя вузы, ученых, педагогов и студентов тюркского мира на основе научного сотрудничества.",
        "TDTİM түркі әлеміндегі білім беру мекемелерін, ғалымдарды, ұстаздар мен студенттерді ғылыми ынтымақтастық пен заманауи педагогика аясында біріктіреді.",
        "TDTIM turkiy dunyodagi taʼlim muassasalari, olimlar, oʻqituvchilar va talabalarni ilmiy hamkorlik va zamonaviy pedagogika asosida birlashtiradi."
      ),
      structuredDataJson: JSON.stringify({
        mission: loc(
          "Türk dünyasında eğitim teorisyenlerini, uygulayıcılarını ve genç araştırmacıları aynı uluslararası platformda buluşturarak bilimsel, teknolojik ve kültürel gelişimi desteklemek.",
          "Türk dünyasında təhsil mütəxəssislərini və gənc tədqiqatçıları vahid beynəlxalq platformada birləşdirərək elmi və mədəni inkişafı dəstəkləmək.",
          "Connecting educational theorists, practitioners, and emerging scholars across the Turkic world on one trusted international platform.",
          "Объединение теоретиков, практиков образования и молодых ученых тюркского мира на единой платформе.",
          "Түркі әлеміндегі білім теоретиктерін, практиктерін және жас зерттеушілерді бірыңғай халықаралық платформада біріктіру.",
          "Turkiy dunyoda taʼlim nazariyotchilari, amaliyotchilari va yosh tadqiqotchilarni yagona xalqaro platformada birlashtirish."
        ),
        vision: loc(
          "Uluslararası standartlarda eğitim programları, doğrulanmış akademik veriler ve protokol temelli üniversite iş birlikleriyle Türk dünyasının referans eğitim merkezi olmak.",
          "Beynəlxalq standartlı proqramlar və təsdiqlənmiş universitet əməkdaşlıqları ilə Türk dünyasının aparıcı təhsil mərkəzi olmaq.",
          "Becoming the premier reference institution for certified programs, verified academic intelligence, and university alliances across the Turkic world.",
          "Стать ведущим референсным образовательным центром тюркского мира с международными программами и проверенными партнерствами.",
          "Халықаралық стандартты бағдарламалар мен университеттер одағы арқылы түркі әлемінің жетекші білім орталығына айналу.",
          "Xalqaro standartdagi dasturlar va universitetlar ittifoqi orqali turkiy dunyoning yetakchi taʼlim markaziga aylanish."
        ),
      }),
    },
    {
      slug: "temel-degerlerimiz",
      orderIndex: 4,
      titleJson: loc("Temel Değerlerimiz", "Əsas Dəyərlərimiz", "Core Values", "Ключевые ценности", "Негізгі құндылықтар", "Asosiy qadriyatlar"),
      subtitleJson: loc(
        "Kurumsal kültürümüzü ve akademik çalışmalarımızı yönlendiren ilkeler",
        "Qurumsal mədəniyyətimizi yönləndirən əsas prinsiplər",
        "Principles guiding our institutional culture and scholarship",
        "Принципы нашей институциональной и научной культуры",
        "Институционалдық мәдениетіміз бен ғылыми қызметімізді айқындайтын қағидаттар",
        "Institutsional madaniyatimiz va ilmiy faoliyatimizni belgilovchi tamoyillar"
      ),
      contentJson: loc(
        "TDTİM'in tüm eğitim, yayın, proje ve iş birliği süreçleri aşağıdaki temel kurumsal değerler çerçevesinde yürütülür.",
        "TDTİM-in bütün təhsil, nəşr, layihə və əməkdaşlıq fəaliyyətləri aşağıdakı əsas dəyərlər çərçivəsində həyata keçirilir.",
        "All TDTIM programs, publications, projects, and institutional partnerships are governed by the core values outlined below.",
        "Все программы, публикации и проекты TDTIM реализуются на основе следующих ценностей.",
        "TDTİM-нің барлық білім беру, баспа, жоба және серіктестік үдерістері төмендегі негізгі құндылықтарға негізделеді.",
        "TDTIMning barcha taʼlim, nashr, loyiha va hamkorlik jarayonlari quyidagi asosiy qadriyatlar asosida olib boriladi."
      ),
      structuredDataJson: JSON.stringify({
        values: [
          {
            title: loc("Bilimsel Tarafsızlık ve Akademik Etik", "Elmi Obyektivlik və Akademik Etika", "Scientific Integrity & Academic Ethics", "Научная объективность и этика", "Ғылыми бейтараптық және академиялық этика", "Ilmiy xolislik va akademik etika"),
            desc: loc("Doğrulanabilir bilgiye, hakemli değerlendirmeye ve şeffaf kaynak kullanımına bağlılık.", "Təsdiqlənmiş biliyə və şəffaf mənbə istifadəsinə sadiqlik.", "Commitment to verifiable knowledge, peer review, and transparent sourcing.", "Приверженность проверенным знаниям и прозрачности источников.", "Расталған білімге, рецензиялауға және ашық дереккөздерге адалдық.", "Tasdiqlangan bilimga, taqrizga va shaffof manbalarga sodiqlik."),
          },
          {
            title: loc("Ortak Kültürel Miras ve Kardeşlik", "Ortaq Mədəni İrs və Qardaşlıq", "Shared Heritage & Solidarity", "Общее наследие и солидарность", "Ортақ мәдени мұра және бауырластық", "Umumiy madaniy meros va qardoshlik"),
            desc: loc("Türk dünyasının zengin dil, bilim ve medeniyet birikimini gelecek nesillere aktarma sorumluluğu.", "Türk dünyasının zəngin dil, elm və mədəniyyət irsini gələcək nəsillərə ötürmək.", "Preserving and advancing the linguistic, scientific, and cultural heritage of the Turkic world.", "Сохранение и развитие языкового, научного и культурного наследия тюркского мира.", "Түркі әлемінің бай тіл, ғылым және өркениет мұрасын келер ұрпаққа жеткізу.", "Turkiy dunyoning boy til, ilm va madaniyat merosini kelajak avlodlarga yetkazish."),
          },
          {
            title: loc("Yenilikçilik ve Dijital Dönüşüm", "İnnovasiya və Rəqəmsal Transformasiya", "Innovation & Digital Transformation", "Инновации и цифровая трансформация", "Инновация және цифрлық трансформация", "Innovatsiya va raqamli transformatsiya"),
            desc: loc("Eğitim teknolojileri, uzaktan öğrenme ve modern ölçme-değerlendirme yaklaşımlarının benimsenmesi.", "Müasir təhsil texnologiyaları və rəqəmsal öyrənmə metodlarının tətbiqi.", "Adopting modern educational technology, digital pedagogy, and verifiable credentials.", "Внедрение современных образовательных технологий и цифровой педагогики.", "Заманауи білім технологиялары мен цифрлық педагогиканы енгізу.", "Zamonaviy taʼlim texnologiyalari va raqamli pedagogikani joriy etish."),
          },
          {
            title: loc("Şeffaf ve Katılımcı Yönetişim", "Şəffaf və İştirakçı İdarəçilik", "Transparent & Inclusive Governance", "Прозрачное управление", "Ашық және қатысушы басқару", "Shaffof va ishtirokchi boshqaruv"),
            desc: loc("Hesap verebilirlik, veri güvenliği standartlarına saygı ve çok paydaşlı kurumsal karar alma.", "Hesabatlılıq, məlumat təhlükəsizliyi və çoxtərəfli əməkdaşlıq.", "Accountability, data protection compliance, and multi-stakeholder collaboration.", "Подотчетность, защита данных и открытое партнерство.", "Есептілік, деректер қауіпсіздігі және көпжақты ашық серіктестік.", "Hisobdorlik, maʼlumotlar xavfsizligi va koʻp tomonlama hamkorlik."),
          },
        ],
      }),
    },
    {
      slug: "yonetim-kurulu",
      orderIndex: 5,
      titleJson: loc("Yönetim Kurulu", "İdarə Heyəti", "Board of Directors", "Правление", "Басқарма кеңесі", "Boshqaruv kengashi"),
      subtitleJson: loc(
        "Kurumsal liderlik ve yürütme organları",
        "Qurumsal liderlik və icra orqanları",
        "Institutional leadership and executive governance",
        "Руководство и исполнительные органы",
        "Институционалдық көшбасшылық және атқарушы органдар",
        "Institutsional yetakchilik va ijroiya organlari"
      ),
      contentJson: loc(
        "TDTİM Yönetim Kurulu; stratejik eğitim politikalarının belirlenmesi, uluslararası iş birliği protokollerinin yürütülmesi ve Eğitim Akademisi standartlarının gözetilmesinden sorumludur.",
        "TDTİM İdarə Heyəti strateji təhsil siyasətinin müəyyən edilməsi, beynəlxalq əməkdaşlıq protokollarının icrası və Akademiya standartlarının qorunmasına məsuldur.",
        "The TDTIM Board of Directors oversees institutional strategy, multilateral cooperation protocols, and Education Academy governance.",
        "Правление TDTIM отвечает за стратегическое развитие, международные протоколы и стандарты Академии образования.",
        "TDTİM Басқарма кеңесі стратегиялық білім саясатын айқындау, халықаралық хаттамаларды іске асыру және Академия стандарттарын бақылауға жауапты.",
        "TDTIM Boshqaruv kengashi strategik taʼlim siyosatini belgilash, xalqaro hamkorlik protokollarini amalga oshirish va Akademiya standartlarini nazorat qilish uchun masʼuldir."
      ),
      structuredDataJson: JSON.stringify({
        members: [
          {
            name: "TDTİM",
            role: loc("Yönetim Kurulu Başkanlığı", "İdarə Heyətinin Sədrliyi", "Office of the Chair", "Председатель правления", "Басқарма төрағасы", "Boshqaruv kengashi raisi"),
            institution: "TDTİM",
            country: "TR / AZ",
            bio: loc(
              "Stratejik vizyon, uluslararası kurumsal temsil ve yüksek istişare koordinasyonu.",
              "Strateji vizyon, beynəlxalq təmsilçilik və ali məşvərət koordinasiyası.",
              "Strategic leadership, international representation, and high-level institutional coordination.",
              "Стратегическое руководство и международное представительство.",
              "Стратегиялық басшылық, халықаралық өкілдік және жоғары деңгейдегі үйлестіру.",
              "Strategik rahbarlik, xalqaro vakillik va oliy darajadagi muvofiqlashtirish."
            ),
          },
          {
            name: "TDTİM Akademi",
            role: loc("Akademik İşler Başkan Yardımcılığı", "Akademik İşlər üzrə Sədr Müavini", "Vice Chair for Academic Affairs", "Заместитель по академическим вопросам", "Академиялық істер жөніндегі орынбасар", "Akademik ishlar boʻyicha oʻrinbosar"),
            institution: "TDTİM",
            country: "AZ",
            bio: loc(
              "Eğitim programları, akademik yayınlar, hakem kurulları ve uluslararası kongre koordinasyonu.",
              "Təhsil proqramları, akademik nəşrlər və beynəlxalq konqres koordinasiyası.",
              "Oversight of training programs, scholarly publishing, and international academic congresses.",
              "Координация образовательных программ, публикаций и конгрессов.",
              "Білім беру бағдарламалары, ғылыми басылымдар және халықаралық конгрестерді үйлестіру.",
              "Taʼlim dasturlari, ilmiy nashrlar va xalqaro kongresslarni muvofiqlashtirish."
            ),
          },
          {
            name: "TDTİM Sekreterya",
            role: loc("Genel Sekreter ve Uluslararası İlişkiler", "Baş Katib və Beynəlxalq Əlaqələr", "Secretary General & International Relations", "Генеральный секретарь", "Бас хатшы және халықаралық байланыстар", "Bosh kotib va xalqaro aloqalar"),
            institution: "TDTİM",
            country: "KZ",
            bio: loc(
              "Üniversite protokolleri, Türk dünyası ülke koordinasyonu ve kurumsal iletişim yönetimi.",
              "Universitet protokolları, ölkə koordinasiyası və qurumsal kommunikasiya idarəçiliyi.",
              "Inter-university protocols, regional country desks, and institutional communications.",
              "Университетские протоколы и международные коммуникации.",
              "Университетаралық хаттамалар, елдік үйлестіру және халықаралық байланыстар.",
              "Universitetlararo protokollar, davlatlararo muvofiqlashtirish va xalqaro aloqalar."
            ),
          },
          {
            name: "TDTİM Gençlik",
            role: loc("Gençlik, Projeler ve Dijital Sistemler", "Gənclik, Layihələr və Rəqəmsal Sistemlər", "Board Member for Youth & Digital Systems", "Член правления по молодежи и проектам", "Жастар, жобалар және цифрлық жүйелер", "Yoshlar, loyihalar va raqamli tizimlar"),
            institution: "TDTİM",
            country: "UZ",
            bio: loc(
              "Uluslararası gençlik projeleri, burs koordinasyonu ve dijital eğitim altyapısı geliştirme.",
              "Beynəlxalq gənclik layihələri, təqaüd koordinasiyası və rəqəmsal akademiya inkişafı.",
              "International youth initiatives, scholarship oversight, and digital academy operations.",
              "Международные молодежные проекты и развитие цифровой академии.",
              "Халықаралық жастар жобалары, стипендиялар және цифрлық академияны дамыту.",
              "Xalqaro yoshlar loyihalari, stipendiyalar va raqamli akademiyani rivojlantirish."
            ),
          },
        ],
      }),
    },
    {
      slug: "danisma-kurulu",
      orderIndex: 6,
      titleJson: loc("Danışma Kurulu", "Məşvərət Şurası", "Advisory Board", "Консультативный совет", "Консультативтік кеңес", "Maslahat kengashi"),
      subtitleJson: loc(
        "Uluslararası akademisyenler ve eğitim politikası uzmanları",
        "Beynəlxalq akademiklər və təhsil siyasəti mütəxəssisləri",
        "International scholars and education policy advisors",
        "Международные ученые и эксперты образовательной политики",
        "Халықаралық ғалымдар мен білім беру саясатының сарапшылары",
        "Xalqaro olimlar va taʼlim siyosati ekspertlari"
      ),
      contentJson: loc(
        "Bilim ve Danışma Kurulu; Türk dünyasından yükseköğretim liderleri, eğitim bilimcileri ve kıdemli politika uzmanlarının akademik rehberliğini kurumsal projelere yansıtır.",
        "Elm və Məşvərət Şurası Türk dünyasından görkəmli akademiklər və təhsil ekspertlərinin elmi tövsiyələrini qurumsal layihələrə yönəldir.",
        "The Scientific Advisory Board channels the expertise of senior scholars and higher education policy leaders across the Turkic world.",
        "Научно-консультативный совет объединяет экспертов в области высшего образования и науки стран тюркского мира.",
        "Ғылыми-консультативтік кеңес түркі әлеміндегі жоғары білім жетекшілері мен жетекші ғалымдардың сараптамасын біріктіреді.",
        "Ilmiy-maslahat kengashi turkiy dunyodagi oliy taʼlim yetakchilari va yetakchi olimlarning ekspertizasini birlashtiradi."
      ),
      structuredDataJson: JSON.stringify({
        members: [
          {
            name: "TDTİM Policy Board",
            role: loc("Eğitim Yönetimi ve Akreditasyon Danışmanlığı", "Təhsil İdarəçiliyi və Akkreditasiya Müşavirliyi", "Education Policy & Accreditation Advisory", "Совет по образовательной политике", "Білім беру саясаты және аккредитация кеңесі", "Taʼlim siyosati va akkreditatsiya kengashi"),
            institution: "TDTİM",
            country: "TR",
            bio: loc("Yükseköğretim kalite güvencesi ve uluslararası akreditasyon çalışmaları.", "Ali təhsildə keyfiyyət təminatı və akkreditasiya tədqiqatları.", "Higher education quality assurance and international accreditation frameworks.", "Обеспечение качества высшего образования и аккредитация.", "Жоғары білім сапасын қамтамасыз ету және халықаралық аккредитация.", "Oliy taʼlim sifatini taʼminlash va xalqaro akkreditatsiya."),
          },
          {
            name: "TDTİM Turkology Board",
            role: loc("Dil, Tarih ve Ortak Müfredat Danışmanlığı", "Dil, Tarix və Ortaq Kurikulum Müşavirliyi", "Comparative Turkology & Curriculum Advisory", "Совет по тюркологии и учебным программам", "Түркология және оқу бағдарламалары кеңесі", "Turkiyshunoslik va oʻquv dasturlari kengashi"),
            institution: "TDTİM",
            country: "AZ",
            bio: loc("Ortak tarih, edebiyat ve eğitim tarihi araştırmaları.", "Ortaq tarix, ədəbiyyat və təhsil tarixi tədqiqatları.", "Shared history, literature, and comparative educational heritage studies.", "Исследования общей истории, литературы и педагогического наследия.", "Ортақ тарих, әдебиет және педагогикалық мұра зерттеулері.", "Umumiy tarix, adabiyot va pedagogik meros tadqiqotlari."),
          },
          {
            name: "TDTİM EdTech Board",
            role: loc("Dijital Pedagoji ve İnovasyon Danışmanlığı", "Rəqəmsal Pedaqogika və İnnovasiya Müşavirliyi", "EdTech & AI in Education Advisory", "Совет по образовательным технологиям", "Цифрлық педагогика және инновация кеңесі", "Raqamli pedagogika va innovatsiya kengashi"),
            institution: "TDTİM",
            country: "KZ",
            bio: loc("Dijital pedagoji, uzaktan eğitim ve açık eğitim kaynakları geliştirme.", "Rəqəmsal pedaqogika və açıq təhsil resurslarının inkişafı.", "Digital pedagogy, online learning standards, and open educational resources.", "Цифровая педагогика и открытые образовательные ресурсы.", "Цифрлық педагогика және ашық білім беру ресурстарын дамыту.", "Raqamli pedagogika va ochiq taʼlim resurslarini rivojlantirish."),
          },
        ],
      }),
    },
    {
      slug: "organizasyon-semasi",
      orderIndex: 7,
      titleJson: loc("Organizasyon Şeması", "Təşkilati Struktur", "Organizational Chart", "Организационная структура", "Ұйымдық құрылым", "Tashkiliy tuzilma"),
      subtitleJson: loc(
        "Kurumsal yönetişim ve uzmanlık birimleri yapısı",
        "Qurumsal idarəetmə və bölmələr strukturu",
        "Governance hierarchy and specialized directorates",
        "Иерархия управления и профильные департаменты",
        "Басқару иерархиясы және бейінді дирекциялар",
        "Boshqaruv iyerarxiyasi va ixtisoslashgan boʻlimlar"
      ),
      contentJson: loc(
        "TDTİM organizasyon şeması; stratejik karar alma organları ile uzmanlık koordinatörlükleri arasında etkin, şeffaf ve sürdürülebilir bir iş bölümü sağlar.",
        "TDTİM-in təşkilati strukturu strateji idarəetmə və ixtisaslaşmış koordinasiya bölmələri arasında səmərəli əməkdaşlıq təmin edir.",
        "TDTIM's organizational structure ensures transparent governance and effective coordination across all academic and operational directorates.",
        "Организационная структура TDTIM обеспечивает прозрачное взаимодействие между руководством и профильными подразделениями.",
        "TDTİM ұйымдық құрылымы басшылық пен бейінді үйлестіру бөлімдері арасында ашық әрі тиімді өзара іс-қимылды қамтамасыз етеді.",
        "TDTIM tashkiliy tuzilmasi rahbariyat va ixtisoslashgan muvofiqlashtirish boʻlimlari oʻrtasida shaffof hamkorlikni taʼminlaydi."
      ),
      structuredDataJson: JSON.stringify({
        orgChart: {
          top: loc("Genel Kurul ve Yüksek İstişare", "Ümumi Yığıncaq və Ali Məşvərət", "General Assembly & High Council", "Общее собрание", "Жалпы жиналыс және Жоғары кеңес", "Umumiy yigʻilish va Oliy kengash"),
          executive: loc("Yönetim Kurulu Başkanlığı", "İdarə Heyətinin Sədrliyi", "Board of Directors", "Правление", "Басқарма кеңесі", "Boshqaruv kengashi"),
          advisory: loc("Bilim ve Danışma Kurulu", "Elm və Məşvərət Şurası", "Scientific Advisory Board", "Научно-консультативный совет", "Ғылыми-консультативтік кеңес", "Ilmiy-maslahat kengashi"),
          departments: [
            loc("Eğitim Akademisi Koordinatörlüğü", "Təhsil Akademiyası Koordinasiyası", "Education Academy Directorate", "Дирекция Академии образования", "Білім академиясы дирекциясы", "Taʼlim akademiyasi direksiyasi"),
            loc("Türk Dünyası ve Uluslararası İlişkiler", "Türk Dünyası və Beynəlxalq Əlaqələr", "Turkic World & International Relations", "Международные связи и тюркский мир", "Халықаралық байланыстар және түркі әлемі", "Xalqaro aloqalar va turkiy dunyo"),
            loc("Bilimsel Araştırma ve Yayın Kurulu", "Elmi Tədqiqat və Nəşr Şurası", "Research & Publications Board", "Совет по исследованиям и публикациям", "Ғылыми зерттеулер және басылымдар кеңесі", "Ilmiy tadqiqotlar va nashrlar kengashi"),
            loc("Gençlik, Burs ve Liderlik Merkezi", "Gənclik, Təqaüd və Liderlik Mərkəzi", "Youth, Fellowship & Leadership Office", "Центр молодежи и лидерства", "Жастар, стипендия және көшбасшылық орталығы", "Yoshlar, stipendiya va yetakchilik markazi"),
            loc("Kongre, Proje ve Dijital Sistemler", "Konqres, Layihə və Rəqəmsal Sistemlər", "Congresses, Projects & Digital Systems", "Конгрессы, проекты и цифровые системы", "Конгрестер, жобалар және цифрлық жүйелер", "Kongresslar, loyihalar va raqamli tizimlar"),
          ],
        },
      }),
    },
    {
      slug: "faaliyet-alanlarimiz",
      orderIndex: 8,
      titleJson: loc("Faaliyet Alanlarımız", "Fəaliyyət Sahələrimiz", "Fields of Activity", "Направления деятельности", "Қызмет бағыттары", "Faoliyat yoʻnalishlari"),
      subtitleJson: loc(
        "Eğitimden bilimsel yayıncılığa çok boyutlu kurumsal çalışma başlıkları",
        "Təhsildən elmi nəşriyyata çoxşaxəli fəaliyyət istiqamətləri",
        "Multi-dimensional scope from executive training to scholarly publishing",
        "Ключевые направления от образования до научных изданий",
        "Білім беруден ғылыми басылымдарға дейінгі көпқырлы қызмет бағыттары",
        "Taʼlimdan ilmiy nashriyotgacha boʻlgan koʻp qirrali faoliyat yoʻnalishlari"
      ),
      contentJson: loc(
        "TDTİM; eğitim yöneticileri, öğretmenler, akademisyenler ve genç liderler için yıl boyu düzenli, ölçülebilir ve uluslararası standartlarda programlar yürütür.",
        "TDTİM təhsil mütəxəssisləri, akademiklər və gənclər üçün il boyu beynəlxalq standartlarda proqramlar həyata keçirir.",
        "TDTIM runs year-round, international-standard programs serving educational leaders, teachers, researchers, and youth.",
        "TDTIM реализует круглогодичные международные программы для педагогов, исследователей и молодежи.",
        "TDTİM педагогтер, зерттеушілер және жас көшбасшылар үшін жыл бойы халықаралық стандарттағы бағдарламаларды жүзеге асырады.",
        "TDTIM pedagoglar, tadqiqotchilar va yosh yetakchilar uchun yil davomida xalqaro standartdagi dasturlarni amalga oshiradi."
      ),
      structuredDataJson: JSON.stringify({
        areas: [
          {
            title: loc("Eğitim Yönetimi ve Öğretmen Gelişimi", "Təhsil İdarəçiliyi və Müəllim İnkişafı", "Educational Leadership & Teacher Development", "Управление образованием и развитие педагогов", "Білім беруді басқару және педагогтерді дамыту", "Taʼlim boshqaruvi va pedagoglarni rivojlantirish"),
            desc: loc("Online ve yüz yüze hizmet içi eğitimler, sertifika programları ve yöneticilik çalıştayları.", "Onlayn və əyani ixtisasartırma proqramları və sertifikatlı təlimlər.", "Online and in-person executive training, certified modules, and leadership workshops.", "Онлайн и очные сертифицированные программы повышения квалификации.", "Онлайн және офлайн біліктілікті арттыру бағдарламалары мен семинарлар.", "Onlayn va oflayn malaka oshirish dasturlari hamda seminarlar."),
          },
          {
            title: loc("Uluslararası Kongre ve Forumlar", "Beynəlxalq Konqres və Forumlar", "International Congresses & Forums", "Международные конгрессы и форумы", "Халықаралық конгрестер мен форумдар", "Xalqaro kongresslar va forumlar"),
            desc: loc("Türk dünyası eğitim forumları, tematik sempozyumlar ve karşılaştırmalı politika zirveleri.", "Türk dünyası təhsil forumları və beynəlxalq elmi simpoziumlar.", "Turkic world education forums, symposia, and policy summits.", "Образовательные форумы, симпозиумы и политические саммиты.", "Түркі әлемі білім форумдары, симпозиумдар және сараптамалық саммиттер.", "Turkiy dunyo taʼlim forumlari, simpoziumlar va sammitlar."),
          },
          {
            title: loc("Akademik Yayıncılık ve Araştırma", "Akademik Nəşriyyat və Tədqiqat", "Academic Publishing & Research", "Научные публикации и исследования", "Ғылыми баспа және зерттеулер", "Ilmiy nashriyot va tadqiqotlar"),
            desc: loc("Kongre bildiri kitapları, hakemli dergiler, ülke eğitim raporları ve açık erişimli kaynaklar.", "Konqres topluları, elmi jurnallar və müqayisəli hesabatlar.", "Proceedings, peer-reviewed journals, comparative reports, and open-access publications.", "Сборники докладов, журналы и аналитические отчеты.", "Конгресс жинақтары, рецензияланған журналдар және салыстырмалы есептер.", "Kongress toʻplamlari, jurnallar va qiyosiy hisobotlar."),
          },
          {
            title: loc("Gençlik Liderliği ve Akademik Hareketlilik", "Gənclik Liderliyi və Akademik Mobillik", "Youth Leadership & Academic Mobility", "Молодежное лидерство и мобильность", "Жастар көшбасшылығы және академиялық ұтқырлық", "Yoshlar yetakchiligi va akademik harakatchanlik"),
            desc: loc("Uluslararası öğrenci buluşmaları, gönüllülük projeleri ve doğrulanmış burs rehberliği.", "Beynəlxalq tələbə görüşləri, könüllülük və təsdiqlənmiş təqaüd imkanları.", "International student summits, volunteering tracks, and verified scholarship notices.", "Студенческие саммиты, волонтерство и проверенные стипендии.", "Халықаралық студенттік саммиттер, еріктілік және расталған стипендиялар.", "Xalqaro talabalar sammitlari, volontyorlik va tasdiqlangan stipendiyalar."),
          },
        ],
      }),
    },
    {
      slug: "kurumsal-belgeler",
      orderIndex: 9,
      titleJson: loc("Kurumsal Belgeler", "Qurumsal Sənədlər", "Institutional Documents", "Официальные документы", "Ресми құжаттар", "Rasmiy hujjatlar"),
      subtitleJson: loc(
        "Çalışma ilkeleri, etik rehberler ve kurumsal çerçeve raporları",
        "Fəaliyyət prinsipləri, etika bələdçiləri və qurumsal hesabatlar",
        "Governance principles, ethics guides, and institutional reports",
        "Принципы деятельности, этические нормы и отчеты",
        "Қызмет қағидаттары, этикалық нұсқаулықтар және есептер",
        "Faoliyat tamoyillari, etika qoʻllanmalari va hisobotlar"
      ),
      contentJson: loc(
        "TDTİM kurumsal çalışma ilkeleri, akademik yayın etik rehberleri ve dönemsel çerçeve raporlarını aşağıdan çevrimiçi görüntüleyebilir veya PDF formatında indirebilirsiniz.",
        "TDTİM-in qurumsal fəaliyyət prinsipləri, akademik etika bələdçisi və hesabatlarını aşağıdan onlayn oxuya və ya PDF formatında yükləyə bilərsiniz.",
        "Access TDTIM's governance principles, academic publishing ethics guide, and annual framework reports online or download in PDF format below.",
        "Ознакомьтесь с принципами деятельности, академической этикой и аналитическими отчетами TDTIM в формате PDF.",
        "TDTİM-нің қызмет қағидаттары, академиялық этика нұсқаулығы және есептерін онлайн қараңыз немесе PDF форматында жүктеп алыңыз.",
        "TDTIMning faoliyat tamoyillari, akademik etika qoʻllanmasi va hisobotlarini onlayn koʻring yoki PDF formatida yuklab oling."
      ),
      structuredDataJson: JSON.stringify({
        documents: [
          {
            title: loc("TDTİM Kurumsal Çalışma İlkeleri ve Etik Rehberi", "TDTİM Qurumsal Fəaliyyət Prinsipləri və Etika Bələdçisi", "TDTIM Institutional Principles & Ethics Guide", "Принципы деятельности и кодекс этики TDTIM", "TDTİM қызмет қағидаттары және этика кодексі", "TDTIM faoliyat tamoyillari va etika kodeksi"),
            category: "PDF",
            year: "2026",
            pdfUrl: "/uploads/docs/tdtim-kurumsal-calisma-ilkeleri.pdf",
          },
          {
            title: loc("Türk Dünyası Eğitim İş Birliği Çerçeve Raporu 2026", "Türk Dünyası Təhsil Əməkdaşlığı Çərçivə Hesabatı 2026", "Turkic World Education Cooperation Framework Report 2026", "Рамочный отчет по образовательному сотрудничеству 2026", "Түркі әлемі білім ынтымақтастығы есебі 2026", "Turkiy dunyo taʼlim hamkorligi hisoboti 2026"),
            category: "PDF",
            year: "2026",
            pdfUrl: "/uploads/docs/tdtim-egitim-is-birligi-raporu-2026.pdf",
          },
          {
            title: loc("Uluslararası Eğitim Kongresi Yayın ve Bildiri Kılavuzu", "Beynəlxalq Təhsil Konqresi Nəşr Bələdçisi", "International Education Congress Publishing Guide", "Руководство по публикациям международного конгресса", "Халықаралық білім конгресінің жарияланым нұсқаулығы", "Xalqaro taʼlim kongressi nashr qoʻllanmasi"),
            category: "PDF",
            year: "2026",
            pdfUrl: "/uploads/docs/tdtim-kongre-bildiri-ozetleri-2026.pdf",
          },
        ],
      }),
    },
  ];

  for (const page of corporatePages) {
    await prisma.corporatePage.upsert({
      where: { slug: page.slug },
      update: {
        ...page,
        seoTitleJson: page.titleJson,
        seoDescJson: page.subtitleJson,
        translationStatusJson: ALL_PUBLISHED,
        isDemo: false,
      },
      create: {
        ...page,
        seoTitleJson: page.titleJson,
        seoDescJson: page.subtitleJson,
        translationStatusJson: ALL_PUBLISHED,
        isDemo: false,
      },
    });
  }

  // 4. Turkic World Countries (8 countries x 6 languages)
  const countries = [
    {
      slug: "turkiye",
      code: "TR",
      status: "MEMBER",
      mapX: 28,
      mapY: 56,
      orderIndex: 1,
      nameJson: loc("Türkiye", "Türkiyə", "Türkiye", "Турция", "Түркия", "Turkiya"),
      capitalJson: loc("Ankara", "Ankara", "Ankara", "Анкара", "Анкара", "Anqara"),
      introJson: loc(
        "Türkiye Cumhuriyeti, köklü yükseköğretim geleneği, uluslararası akademik değişim ağları ve eğitim teknolojileri ekosistemiyle Türk dünyası eğitim iş birliklerinin ana merkezlerinden biridir.",
        "Türkiyə Respublikası zəngin ali təhsil ənənəsi, beynəlxalq akademik şəbəkələri və təhsil texnologiyaları ilə Türk dünyası təhsil əməkdaşlığının aparıcı mərkəzlərindəndir.",
        "The Republic of Türkiye is a foundational center of Turkic world educational cooperation with an extensive university network, teacher-training heritage, and academic exchange programs.",
        "Турецкая Республика — один из ведущих центров образовательного сотрудничества тюркского мира с развитой университетской сетью и программами академического обмена.",
        "Түркия Республикасы — терең жоғары білім дәстүрі, халықаралық академиялық алмасу желілері және білім технологияларымен түркі әлемі ынтымақтастығының басты орталықтарының бірі.",
        "Turkiya Respublikasi — boy oliy taʼlim anʼanasi, xalqaro akademik almashinuv tarmoqlari va taʼlim texnologiyalari bilan turkiy dunyo taʼlim hamkorligining yetakchi markazlaridan biridir."
      ),
      educationSystemJson: loc(
        "Eğitim sistemi; okul öncesi, 12 yıllık zorunlu ilköğretim ve ortaöğretim kademeleri ile Yükseköğretim Kurulu (YÖK) çerçevesinde faaliyet gösteren devlet ve vakıf üniversitelerinden oluşur. Yükseköğretim dereceleri Bologna Süreci ile uyumludur.",
        "Təhsil sistemi məktəbəqədər, 12 illik icbari orta təhsil və Bolonya prosesinə uyğun dövlət və vəqf universitetlərindən ibarətdir.",
        "The education system spans pre-primary, 12-year compulsory primary and secondary schooling, and state and foundation universities aligned with the Bologna Process.",
        "Система образования включает дошкольное, 12-летнее обязательное среднее и высшее образование, соответствующее стандартам Болонского процесса.",
        "Білім беру жүйесі мектепке дейінгі, 12 жылдық міндетті орта білім және Болон үдерісіне сәйкес мемлекеттік және қор университеттерін қамтиды.",
        "Taʼlim tizimi maktabgacha taʼlim, 12 yillik majburiy oʻrta taʼlim hamda Bolonya jarayoniga mos davlat va vaqf universitetlarini oʻz ichiga oladi."
      ),
      universitiesJson: JSON.stringify([
        { name: "Türkiye Yükseköğretim Akademik Ağı", city: "Ankara / İstanbul / İzmir", focus: "Education Sciences · Turkology · Engineering" },
      ]),
      cooperationsJson: JSON.stringify([
        loc("Ortak Eğitim Yönetimi Seminerleri ve Akademik Değişim Çerçevesi", "Ortaq Təhsil İdarəçiliyi Seminarları və Akademik Mübadilə", "Joint Educational Leadership Seminars & Academic Exchange Framework", "Совместные семинары по управлению образованием и академический обмен", "Білім беруді басқару бойынша бірлескен семинарлар және академиялық алмасу", "Taʼlim boshqaruvi boʻyicha qoʻshma seminarlar va akademik almashinuv"),
      ]),
    },
    {
      slug: "azerbaycan",
      code: "AZ",
      status: "MEMBER",
      mapX: 46,
      mapY: 54,
      orderIndex: 2,
      nameJson: loc("Azerbaycan", "Azərbaycan", "Azerbaijan", "Азербайджан", "Әзербайжан", "Ozarbayjon"),
      capitalJson: loc("Bakü", "Bakı", "Baku", "Баку", "Баку", "Boku"),
      introJson: loc(
        "Azerbaycan Cumhuriyeti; güçlü bilimsel mirası, yenilikçi eğitim reformları ve Türk dünyası kültürel diplomasi vizyonuyla TDTİM faaliyetlerinin stratejik ortak ülkelerindendir.",
        "Azərbaycan Respublikası zəngin elmi irsi, müasir təhsil islahatları və Türk dünyası əməkdaşlıq vizyonu ilə TDTİM fəaliyyətlərinin aparıcı tərəfdaş ölkələrindəndir.",
        "The Republic of Azerbaijan plays a vital strategic role in Turkic world academic cooperation through its rich scientific tradition, education modernization, and cultural diplomacy.",
        "Азербайджанская Республика играет стратегическую роль в научном и образовательном сотрудничестве тюркского мира благодаря богатому научному наследию и современным реформам.",
        "Әзербайжан Республикасы — бай ғылыми мұрасы, заманауи білім реформалары және мәдени дипломатиясымен TDTİM қызметінің стратегиялық серіктес елдерінің бірі.",
        "Ozarbayjon Respublikasi — boy ilmiy merosi, zamonaviy taʼlim islohotlari va madaniy diplomatiyasi bilan TDTIM faoliyatining strategik hamkor davlatlaridan biridir."
      ),
      educationSystemJson: loc(
        "Eğitim sistemi; okul öncesi, genel ortaöğretim, mesleki-teknik eğitim ve Bologna Süreci standartlarına uyumlu lisans, yüksek lisans ve doktora düzeylerindeki yükseköğretim kurumlarını kapsar.",
        "Təhsil sistemi məktəbəqədər, ümumi orta, peşə-texniki və Bolonya prosesinə uyğun bakalavr, magistr və doktorantura pillələrini əhatə edir.",
        "Azerbaijan's education framework spans pre-school, general secondary, vocational-technical tracks, and Bologna-aligned Bachelor's, Master's, and Doctoral higher education degrees.",
        "Система образования Азербайджана охватывает дошкольное, общее среднее, профессионально-техническое и трехуровневое высшее образование в рамках Болонского процесса.",
        "Әзербайжанның білім жүйесі мектепке дейінгі, жалпы орта, кәсіптік-техникалық және Болон үдерісіне сәйкес үш сатылы жоғары білімді қамтиды.",
        "Ozarbayjon taʼlim tizimi maktabgacha, umumiy oʻrta, kasbiy-texnik hamda Bolonya jarayoniga mos uch bosqichli oliy taʼlimni qamrab oladi."
      ),
      universitiesJson: JSON.stringify([
        { name: "Azərbaycan Ali Təhsil Akademik Şəbəkəsi", city: "Bakı / Gəncə / Naxçıvan", focus: "Pedagogy · Digital Learning · International Relations" },
      ]),
      cooperationsJson: JSON.stringify([
        loc("Bakü–Ankara Akademik Köprü ve Genç Araştırmacılar Programı", "Bakı–Ankara Akademik Körpü və Gənc Tədqiqatçılar Proqramı", "Baku–Ankara Academic Bridge & Young Scholars Program", "Академический мост Баку–Анкара для молодых ученых", "Баку–Анкара академиялық көпірі және жас зерттеушілер бағдарламасы", "Boku–Anqara akademik koʻprigi va yosh tadqiqotchilar dasturi"),
      ]),
    },
    {
      slug: "kazakistan",
      code: "KZ",
      status: "MEMBER",
      mapX: 66,
      mapY: 36,
      orderIndex: 3,
      nameJson: loc("Kazakistan", "Qazaxıstan", "Kazakhstan", "Казахстан", "Қазақстан", "Qozogʻiston"),
      capitalJson: loc("Astana", "Astana", "Astana", "Астана", "Астана", "Ostona"),
      introJson: loc(
        "Kazakistan, Avrasya'nın kalbindeki uluslararası üniversite kampüsleri, STEM odaklı eğitim yatırımları ve çok taraflı akademik diplomasiyle Türk dünyası bilim ağının temel paydaşlarındandır.",
        "Qazaxıstan Avrasiyanın mərkəzində yerləşən beynəlxalq universitetləri, STEM təhsil yatırımları və akademik diplomatiyası ilə mühüm tərəfdaşdır.",
        "Located at the heart of Eurasia, Kazakhstan is a key pillar of the Turkic scientific network with international university hubs and strong STEM education initiatives.",
        "Казахстан — один из ключевых партнеров научной сети тюркского мира благодаря международным университетам и развитию STEM-образования.",
        "Еуразияның жүрегінде орналасқан Қазақстан халықаралық университеттері, STEM білім бастамалары және көпжақты академиялық дипломатиясымен түркі ғылыми желісінің тірегі саналады.",
        "Yevrosiyoning markazida joylashgan Qozogʻiston xalqaro universitetlari, STEM taʼlim tashabbuslari va akademik diplomatiyasi bilan turkiy ilmiy tarmoqning muhim hamkoridir."
      ),
      educationSystemJson: loc(
        "Eğitim sistemi; okul öncesi, ilk-orta öğretim, teknik-mesleki eğitim ve uluslararası kredi transferine uyumlu üç kademeli (lisans, yüksek lisans, doktora) yükseköğretim yapısından oluşur.",
        "Təhsil sistemi məktəbəqədər, orta, texniki-peşə və beynəlxalq kredit sisteminə uyğun üçpilləli ali təhsil strukturundan ibarətdir.",
        "Kazakhstan operates pre-primary, secondary, technical-vocational, and three-cycle higher education aligned with international academic mobility standards.",
        "Система образования Казахстана включает дошкольное, среднее, профессионально-техническое и трехуровневое высшее образование.",
        "Қазақстанның білім беру жүйесі мектепке дейінгі, орта, техникалық-кәсіптік және халықаралық кредит жүйесіне сәйкес үш деңгейлі жоғары білімнен тұрады.",
        "Qozogʻiston taʼlim tizimi maktabgacha, oʻrta, kasbiy-texnik hamda xalqaro kredit tizimiga mos uch bosqichli oliy taʼlimdan iborat."
      ),
      universitiesJson: JSON.stringify([
        { name: "Қазақстан Жоғары Білім Академиялық Желісі", city: "Астана / Алматы / Түркістан", focus: "STEM · Turkology · Research Management" },
      ]),
      cooperationsJson: JSON.stringify([
        loc("Türkistan–Astana Uluslararası Akademik Sempozyum Ağı", "Türküstan–Astana Beynəlxalq Akademik Simpozium Şəbəkəsi", "Turkistan–Astana International Academic Symposium Network", "Международная сеть симпозиумов Туркестан–Астана", "Түркістан–Астана халықаралық академиялық симпозиум желісі", "Turkiston–Ostona xalqaro akademik simpozium tarmogʻi"),
      ]),
    },
    {
      slug: "ozbekistan",
      code: "UZ",
      status: "MEMBER",
      mapX: 64,
      mapY: 56,
      orderIndex: 4,
      nameJson: loc("Özbekistan", "Özbəkistan", "Uzbekistan", "Узбекистан", "Өзбекстан", "Oʻzbekiston"),
      capitalJson: loc("Taşkent", "Daşkənd", "Tashkent", "Ташкент", "Ташкент", "Toshkent"),
      introJson: loc(
        "Semerkant, Buhara ve Taşkent'in köklü ilim mirasını çağdaş yükseköğretim vizyonuyla birleştiren Özbekistan, Türk dünyasının bilim ve kültür tarihindeki en önemli merkezlerden biridir.",
        "Səmərqənd, Buxara və Daşkəndin qədim elm irsini müasir ali təhsil vizyonu ilə birləşdirən Özbəkistan Türk dünyasının mühüm elm mərkəzlərindəndir.",
        "Uniting the historic scholarly legacy of Samarkand, Bukhara, and Tashkent with modern higher education reform, Uzbekistan is a cornerstone of Turkic academic cooperation.",
        "Узбекистан объединяет многовековое научное наследие Самарканда, Бухары и Ташкента с современными реформами высшего образования.",
        "Самарқанд, Бұхара және Ташкенттің ежелгі ғылым мұрасын заманауи жоғары білім реформаларымен ұштастырған Өзбекстан — түркі әлемінің ірі ғылым орталықтарының бірі.",
        "Samarqand, Buxoro va Toshkentning qadimiy ilm-fan merosini zamonaviy oliy taʼlim islohotlari bilan uygʻunlashtirgan Oʻzbekiston turkiy dunyoning eng muhim ilm markazlaridan biridir."
      ),
      educationSystemJson: loc(
        "Eğitim sistemi; okul öncesi eğitim, genel ortaöğretim, mesleki-teknik eğitim ve üniversiteler ile bilim akademileri bünyesindeki lisans ve lisansüstü programlardan oluşur.",
        "Təhsil sistemi məktəbəqədər, ümumi orta, peşə-texniki və universitetlər nəzdindəki ali təhsil pillələrini əhatə edir.",
        "Uzbekistan's education structure covers early childhood education, general secondary schooling, vocational tracks, and higher education universities and academies.",
        "Система образования Узбекистана охватывает дошкольное, общее среднее, профессиональное и высшее университетское образование.",
        "Өзбекстанның білім беру жүйесі мектепке дейінгі, жалпы орта, кәсіптік-техникалық және университеттер мен академиялардағы жоғары білімді қамтиды.",
        "Oʻzbekiston taʼlim tizimi maktabgacha taʼlim, umumiy oʻrta taʼlim, kasb-hunar taʼlimi hamda universitetlar va akademiyalardagi oliy taʼlimni oʻz ichiga oladi."
      ),
      universitiesJson: JSON.stringify([
        { name: "Oʻzbekiston Oliy Taʼlim Akademik Tarmogʻi", city: "Toshkent / Samarqand / Buxoro", focus: "History of Science · Pedagogy · Engineering" },
      ]),
      cooperationsJson: JSON.stringify([
        loc("Semerkant Bilim Mirası ve Modern Eğitim Çalıştayı", "Səmərqənd Elm İrsi və Müasir Təhsil Seminarı", "Samarkand Scientific Heritage & Modern Education Workshop", "Семинар «Научное наследие Самарканда и современное образование»", "«Самарқанд ғылыми мұрасы және заманауи білім» семинары", "«Samarqand ilmiy merosi va zamonaviy taʼlim» seminari"),
      ]),
    },
    {
      slug: "kirgizistan",
      code: "KG",
      status: "MEMBER",
      mapX: 77,
      mapY: 51,
      orderIndex: 5,
      nameJson: loc("Kırgızistan", "Qırğızıstan", "Kyrgyzstan", "Кыргызстан", "Қырғызстан", "Qirgʻiziston"),
      capitalJson: loc("Bişkek", "Bişkek", "Bishkek", "Бишкек", "Бішкек", "Bishkek"),
      introJson: loc(
        "Kırgızistan, ortak üniversite modelleri, zengin sözlü kültür mirası ve gençlik odaklı akademik iş birlikleriyle Türk dünyası eğitim ekosisteminde özel bir yere sahiptir.",
        "Qırğızıstan ortaq universitet modelləri, zəngin mədəni irsi və gənclik yönümlü akademik əməkdaşlıqları ilə Türk dünyası təhsil ekosistemində xüsusi yer tutur.",
        "Kyrgyzstan holds a distinctive place in the Turkic education ecosystem through joint international university models, cultural heritage studies, and youth programs.",
        "Кыргызстан занимает особое место в образовательной экосистеме тюркского мира благодаря совместным университетам и молодежным программам.",
        "Қырғызстан бірлескен халықаралық университет модельдері, бай мәдени мұрасы және жастар бағдарламаларымен түркі әлемі білім экожүйесінде ерекше орын алады.",
        "Qirgʻiziston qoʻshma xalqaro universitet modellari, boy madaniy merosi va yoshlar dasturlari bilan turkiy dunyo taʼlim ekotizimida alohida oʻrin tutadi."
      ),
      educationSystemJson: loc(
        "Eğitim sistemi; okul öncesi, temel ve orta öğretim, mesleki eğitim ile lisans, yüksek lisans ve doktora düzeylerinde faaliyet gösteren yükseköğretim kurumlarından oluşur.",
        "Təhsil sistemi məktəbəqədər, orta, peşə və bakalavr, magistr, doktorantura səviyyələrində fəaliyyət göstərən ali məktəblərdən ibarətdir.",
        "Kyrgyzstan's education system includes pre-school, general secondary, vocational training, and higher education institutions offering undergraduate and postgraduate degrees.",
        "Система образования Кыргызстана включает дошкольное, среднее, профессиональное и высшее образование.",
        "Қырғызстанның білім жүйесі мектепке дейінгі, жалпы орта, кәсіптік және жоғары оқу орындарын қамтиды.",
        "Qirgʻiziston taʼlim tizimi maktabgacha, umumiy oʻrta, kasbiy va oliy taʼlim muassasalarini oʻz ichiga oladi."
      ),
      universitiesJson: JSON.stringify([
        { name: "Kyrgyzstan Inter-University Academic Network", city: "Bishkek / Osh", focus: "Joint University Programs · Turkology · Youth Leadership" },
      ]),
      cooperationsJson: JSON.stringify([
        loc("Bişkek Uluslararası Gençlik ve Eğitim Forumu", "Bişkek Beynəlxalq Gənclik və Təhsil Forumu", "Bishkek International Youth & Education Forum", "Бишкекский международный молодежно-образовательный форум", "Бішкек халықаралық жастар және білім форумы", "Bishkek xalqaro yoshlar va taʼlim forumi"),
      ]),
    },
    {
      slug: "turkmenistan",
      code: "TM",
      status: "MEMBER",
      mapX: 56,
      mapY: 60,
      orderIndex: 6,
      nameJson: loc("Türkmenistan", "Türkmənistan", "Turkmenistan", "Туркменистан", "Түрікменстан", "Turkmaniston"),
      capitalJson: loc("Aşkabat", "Aşqabad", "Ashgabat", "Ашхабад", "Ашхабад", "Ashxobod"),
      introJson: loc(
        "Türkmenistan; köklü edebiyat ve dil mirası, kültürel diplomasi ve eğitimde uluslararası akademik iş birliği potansiyeliyle Türk dünyasının önemli ülkelerinden biridir.",
        "Türkmənistan zəngin dil və ədəbiyyat irsi, mədəni diplomatiya və beynəlxalq təhsil əməkdaşlığı potensialı ilə Türk dünyasının mühüm ölkələrindəndir.",
        "Turkmenistan is an integral part of the Turkic world with deep literary and linguistic heritage, cultural diplomacy, and growing academic exchange potential.",
        "Туркменистан обладает богатым культурным и языковым наследием и развивает международный академический диалог.",
        "Түрікменстан — бай әдеби және тілдік мұрасы, мәдени дипломатиясы және халықаралық академиялық ынтымақтастық әлеуеті бар маңызды ел.",
        "Turkmaniston — boy adabiy va til merosi, madaniy diplomatiyasi hamda xalqaro akademik hamkorlik salohiyatiga ega muhim davlatdir."
      ),
      educationSystemJson: loc(
        "Eğitim sistemi; okul öncesi, genel ortaöğretim, orta mesleki eğitim ve üniversiteler ile uzmanlık enstitülerinden oluşan yükseköğretim kademelerini kapsar.",
        "Təhsil sistemi məktəbəqədər, ümumi orta, orta peşə və universitetlərdən ibarət ali təhsil pillələrini əhatə edir.",
        "Turkmenistan's educational structure encompasses pre-school, general secondary, specialized vocational schools, and higher education institutes and universities.",
        "Система образования Туркменистана включает дошкольное, среднее, профессиональное и высшее образование.",
        "Түрікменстанның білім жүйесі мектепке дейінгі, жалпы орта, кәсіптік және жоғары оқу орындарынан тұрады.",
        "Turkmaniston taʼlim tizimi maktabgacha, umumiy oʻrta, kasbiy hamda oliy taʼlim muassasalaridan iborat."
      ),
      universitiesJson: JSON.stringify([
        { name: "Turkmenistan Academic Dialogue Network", city: "Ashgabat", focus: "Language · Literature · Cultural Heritage" },
      ]),
      cooperationsJson: JSON.stringify([
        loc("Ortak Kültürel Miras ve Akademik Yayın Diyaloğu", "Ortaq Mədəni İrs və Akademik Nəşr Dialoqu", "Shared Cultural Heritage & Scholarly Dialogue", "Диалог по общему культурному наследию и научным изданиям", "Ортақ мәдени мұра және ғылыми басылымдар диалогы", "Umumiy madaniy meros va ilmiy nashrlar muloqoti"),
      ]),
    },
    {
      slug: "kktc",
      code: "KKTC",
      status: "OBSERVER",
      mapX: 25,
      mapY: 68,
      orderIndex: 7,
      nameJson: loc("KKTC", "ŞKTR", "TRNC", "ТРСК", "СКТР", "SKTR"),
      capitalJson: loc("Lefkoşa", "Lefkoşa", "Nicosia", "Никосия", "Никосия", "Nikosiya"),
      introJson: loc(
        "Kuzey Kıbrıs Türk Cumhuriyeti, Doğu Akdeniz'deki uluslararası üniversite kampüsleri ve çok kültürlü yükseköğretim ortamıyla Türk dünyası akademik iş birliklerine önemli katkı sunmaktadır.",
        "Şimali Kipr Türk Respublikası Şərqi Aralıq dənizindəki beynəlxalq universitetləri ilə Türk dünyası akademik əməkdaşlığına mühüm töhfə verir.",
        "Northern Cyprus contributes actively to Turkic world higher education cooperation through its international university campuses in the Eastern Mediterranean.",
        "Северный Кипр вносит заметный вклад в межуниверситетское сотрудничество тюркского мира благодаря международным университетским кампусам.",
        "Солтүстік Кипр Шығыс Жерорта теңізіндегі халықаралық университеттері арқылы түркі әлемінің академиялық ынтымақтастығына елеулі үлес қосады.",
        "Shimoliy Kipr Sharqiy Oʻrtayer dengizidagi xalqaro universitetlari orqali turkiy dunyoning akademik hamkorligiga muhim hissa qoʻshmoqda."
      ),
      educationSystemJson: loc(
        "Eğitim sistemi; okul öncesi, ilköğretim, ortaöğretim ve uluslararası öğrenci çeşitliliğine sahip, yükseköğretim akreditasyon standartlarıyla uyumlu üniversitelerden oluşur.",
        "Təhsil sistemi məktəbəqədər, orta və beynəlxalq tələbə müxtəlifliyinə malik ali təhsil müəssisələrindən ibarətdir.",
        "The education system includes pre-primary, primary, secondary, and internationally oriented higher education institutions with diverse student communities.",
        "Система образования включает дошкольное, среднее и международно ориентированное высшее образование.",
        "Білім беру жүйесі мектепке дейінгі, орта және халықаралық стандарттарға сай жоғары оқу орындарынан тұрады.",
        "Taʼlim tizimi maktabgacha, oʻrta va xalqaro standartlarga mos oliy taʼlim muassasalaridan iborat."
      ),
      universitiesJson: JSON.stringify([
        { name: "Eastern Mediterranean Higher Education Network", city: "Nicosia / Famagusta / Kyrenia", focus: "International Education · Technology · Youth Summits" },
      ]),
      cooperationsJson: JSON.stringify([
        loc("Akdeniz Türk Dünyası Öğrenci ve Akademisyen Buluşması", "Aralıq dənizi Türk Dünyası Tələbə və Akademik Görüşü", "Mediterranean Turkic World Student & Scholar Gathering", "Средиземноморская встреча студентов и ученых тюркского мира", "Жерорта теңізі түркі әлемі студенттері мен ғалымдарының кездесуі", "Oʻrtayer dengizi turkiy dunyo talabalari va olimlari uchrashuvi"),
      ]),
    },
    {
      slug: "macaristan",
      code: "HU",
      status: "OBSERVER",
      mapX: 14,
      mapY: 36,
      orderIndex: 8,
      nameJson: loc("Macaristan", "Macarıstan", "Hungary", "Венгрия", "Мажарстан", "Vengriya"),
      capitalJson: loc("Budapeşte", "Budapeşt", "Budapest", "Будапешт", "Будапешт", "Budapesht"),
      introJson: loc(
        "Türk Devletleri Teşkilatı gözlemci üyesi olan Macaristan, Avrupa yükseköğretim alanı ile Türk dünyası üniversiteleri arasında köprü görevi gören köklü bir akademik ortaktır.",
        "Türk Dövlətləri Təşkilatının müşahidəçi üzvü olan Macarıstan Avropa və Türk dünyası universitetləri arasında körpü rolunu oynayan mühüm akademik tərəfdaşdır.",
        "As an observer state of the Organization of Turkic States, Hungary serves as a key academic bridge connecting European higher education with universities across the Turkic world.",
        "Как государство-наблюдатель ОТГ, Венгрия служит важным академическим мостом между европейским и тюркским образовательным пространством.",
        "Түркі мемлекеттері ұйымының бақылаушы мүшесі Мажарстан Еуропа мен түркі әлемі университеттері арасындағы маңызды академиялық көпір болып табылады.",
        "Turkiy davlatlar tashkilotining kuzatuvchi aʼzosi boʻlgan Vengriya Yevropa va turkiy dunyo universitetlari oʻrtasidagi muhim akademik koʻprikdir."
      ),
      educationSystemJson: loc(
        "Avrupa Yükseköğretim Alanı (Bologna) standartlarında faaliyet gösteren köklü araştırma üniversiteleri, Türkoloji kürsüleri ve uluslararası burs programları ile öne çıkar.",
        "Avropa Ali Təhsil Məkanı standartlarında fəaliyyət göstərən tədqiqat universitetləri, türkologiya kafedraları və beynəlxalq təqaüd proqramları ilə seçilir.",
        "Operating within the European Higher Education Area (Bologna framework), Hungary hosts historic research universities, Turkology chairs, and international scholarship programs.",
        "Университеты Венгрии работают в рамках Европейского пространства высшего образования и известны кафедрами тюркологии и стипендиальными программами.",
        "Мажарстан университеттері Еуропалық жоғары білім кеңістігі (Болон жүйесі) стандарттарында жұмыс істейді және түркология кафедраларымен танымал.",
        "Vengriya universitetlari Yevropa oliy taʼlim makoni (Bolonya tizimi) standartlarida ishlaydi va turkiyshunoslik kafedralari bilan mashhur."
      ),
      universitiesJson: JSON.stringify([
        { name: "Europe–Turkic World Academic Bridge Network", city: "Budapest / Szeged", focus: "Turkology · European Fellowships · Joint Research" },
      ]),
      cooperationsJson: JSON.stringify([
        loc("Budapeşte Avrupa–Türk Dünyası Bilim Köprüsü Çalıştayı", "Budapeşt Avropa–Türk Dünyası Elm Körpüsü Seminarı", "Budapest Europe–Turkic World Science Bridge Workshop", "Будапештский семинар «Научный мост Европа — Тюркский мир»", "Будапешт «Еуропа — Түркі әлемі ғылым көпірі» семинары", "Budapesht «Yevropa — Turkiy dunyo ilm-fan koʻprigi» seminari"),
      ]),
    },
  ];

  for (const c of countries) {
    await prisma.country.upsert({
      where: { slug: c.slug },
      update: { ...c, translationStatusJson: ALL_PUBLISHED, isVerified: true, isDemo: false },
      create: { ...c, translationStatusJson: ALL_PUBLISHED, isVerified: true, isDemo: false },
    });
  }

  // 5. Instructors (6 languages)
  const instructor1 = await prisma.instructor.upsert({
    where: { id: "inst-kerem-yilmaz" },
    update: {},
    create: {
      id: "inst-kerem-yilmaz",
      fullName: "Prof. Dr. Kerem Yılmaz",
      titleJson: loc(
        "Eğitim Yönetimi ve Liderlik Uzmanı",
        "Təhsil İdarəçiliyi və Liderlik Eksperti",
        "Professor of Educational Leadership",
        "Профессор управления образованием",
        "Білім беруді басқару және көшбасшылық профессоры",
        "Taʼlim boshqaruvi va yetakchilik professori"
      ),
      bioJson: loc(
        "Uluslararası eğitim politikaları, yükseköğretim yönetimi, kurumsal kalite güvencesi ve akreditasyon süreçleri üzerine akademik çalışmalar yürütmektedir.",
        "Beynəlxalq təhsil siyasəti, ali təhsil idarəçiliyi və akkreditasiya prosesləri üzrə tədqiqatlar aparır.",
        "Specializes in international education policy, higher education governance, and institutional accreditation.",
        "Специализируется на международной образовательной политике и управлении высшими учебными заведениями.",
        "Халықаралық білім саясаты, жоғары білімді басқару және аккредитация саласында зерттеулер жүргізеді.",
        "Xalqaro taʼlim siyosati, oliy taʼlim boshqaruvi va akkreditatsiya boʻyicha tadqiqotlar olib boradi."
      ),
      institutionJson: loc("TDTİM Eğitim Akademisi", "TDTİM Təhsil Akademiyası", "TDTIM Education Academy", "Академия образования TDTIM", "TDTİM Білім академиясы", "TDTIM Taʼlim akademiyasi"),
      country: "TR",
      photoUrl: "/images/academy-symposium.jpg",
      expertiseJson: JSON.stringify(["Educational Leadership", "Quality Assurance", "Accreditation"]),
      translationStatusJson: ALL_PUBLISHED,
      isDemo: false,
    },
  });

  const instructor2 = await prisma.instructor.upsert({
    where: { id: "inst-leyla-aliyeva" },
    update: {},
    create: {
      id: "inst-leyla-aliyeva",
      fullName: "Doç. Dr. Leyla Əliyeva",
      titleJson: loc(
        "Dijital Pedagoji ve Eğitim Teknolojileri Uzmanı",
        "Rəqəmsal Pedaqogika və Təhsil Texnologiyaları Eksperti",
        "Associate Professor of Digital Pedagogy",
        "Доцент цифровой педагогики",
        "Цифрлық педагогика және білім технологиялары доценті",
        "Raqamli pedagogika va taʼlim texnologiyalari dotsenti"
      ),
      bioJson: loc(
        "Yapay zeka destekli öğretim tasarımı, çevrimiçi ölçme-değerlendirme ve Türk dünyasında dijital eğitim standartları üzerine seminerler vermektedir.",
        "Süni intellekt əsaslı tədris dizaynı və rəqəmsal təhsil standartları üzrə təlimlər keçirir.",
        "Teaches AI-assisted instructional design, digital assessment, and cross-border online pedagogy.",
        "Преподает цифровой педагогический дизайн и современные образовательные технологии.",
        "Жасанды интеллектке негізделген оқыту дизайны және цифрлық білім стандарттары бойынша сабақ береді.",
        "Sunʼiy intellektga asoslangan oʻquv dizayni va raqamli taʼlim standartlari boʻyicha seminarlar oʻtkazadi."
      ),
      institutionJson: loc("TDTİM Dijital Öğrenme Enstitüsü", "TDTİM Rəqəmsal Öyrənmə İnstitutu", "TDTIM Digital Learning Institute", "Институт цифрового обучения TDTIM", "TDTİM Цифрлық оқыту институты", "TDTIM Raqamli taʼlim instituti"),
      country: "AZ",
      photoUrl: "/images/youth-summit.jpg",
      expertiseJson: JSON.stringify(["Digital Pedagogy", "AI in Education", "Curriculum Design"]),
      translationStatusJson: ALL_PUBLISHED,
      isDemo: false,
    },
  });

  // 6. Training Programs (6 languages)
  const prog1 = await prisma.trainingProgram.upsert({
    where: { slug: "egitim-yoneticiligi-ve-uluslararasi-liderlik" },
    update: {},
    create: {
      slug: "egitim-yoneticiligi-ve-uluslararasi-liderlik",
      mode: "HYBRID",
      category: "LEADERSHIP",
      titleJson: loc(
        "Eğitim Yöneticiliği ve Uluslararası Liderlik Programı",
        "Təhsil İdarəçiliyi və Beynəlxalq Liderlik Proqramı",
        "Educational Management & International Leadership Program",
        "Программа управления образованием и международного лидерства",
        "Білім беруді басқару және халықаралық көшбасшылық бағдарламасы",
        "Taʼlim boshqaruvi va xalqaro yetakchilik dasturi"
      ),
      summaryJson: loc(
        "Okul yöneticileri, akademisyenler ve eğitim uzmanları için stratejik liderlik, kalite güvencesi ve Türk dünyası eğitim iş birliği modülleri.",
        "Məktəb rəhbərləri və təhsil mütəxəssisləri üçün strateji liderlik və keyfiyyət təminatı modulları.",
        "Executive curriculum on strategic governance, quality assurance, and cross-border academic cooperation.",
        "Исполнительная программа по стратегическому управлению и обеспечению качества образования.",
        "Білім беру мекемелерінің басшылары мен ғалымдарға арналған стратегиялық көшбасшылық және сапаны қамтамасыз ету модульдері.",
        "Taʼlim muassasalari rahbarlari va olimlar uchun strategik yetakchilik hamda sifat kafolati modullari."
      ),
      curriculumJson: JSON.stringify([
        loc("Modül 1: Karşılaştırmalı Türk Dünyası Eğitim Sistemleri", "Modul 1: Müqayisəli Türk Dünyası Təhsil Sistemləri", "Module 1: Comparative Education Systems of the Turkic World", "Модуль 1: Сравнительные системы образования тюркского мира", "1-модуль: Түркі әлемінің салыстырмалы білім жүйелері", "1-modul: Turkiy dunyoning qiyosiy taʼlim tizimlari"),
        loc("Modül 2: Kurumsal Kalite Güvencesi ve Akreditasyon", "Modul 2: Qurumsal Keyfiyyət Təminatı", "Module 2: Institutional Quality Assurance & Accreditation", "Модуль 2: Обеспечение качества и аккредитация", "2-модуль: Сапаны қамтамасыз ету және аккредитация", "2-modul: Institutsional sifat kafolati va akkreditatsiya"),
        loc("Modül 3: Uluslararası Proje ve Protokol Yönetimi", "Modul 3: Beynəlxalq Layihə və Protokol İdarəçiliyi", "Module 3: International Project & Protocol Management", "Модуль 3: Управление международными проектами", "3-модуль: Халықаралық жобалар мен хаттамаларды басқару", "3-modul: Xalqaro loyihalar va protokollarni boshqarish"),
        loc("Modül 4: Değerlendirme ve QR Kodlu Sertifikasyon", "Modul 4: Qiymətləndirmə və QR Sertifikatlaşdırma", "Module 4: Capstone Evaluation & QR Certification", "Модуль 4: Итоговая аттестация и QR-сертификация", "4-модуль: Қорытынды бағалау және QR сертификаттау", "4-modul: Yakuniy baholash va QR sertifikatlash"),
      ]),
      scheduleTextJson: loc("8 Hafta · Haftada 4 Saat", "8 Həftə · Həftədə 4 Saat", "8 Weeks · 4 Hours/Week", "8 недель · 4 часа в неделю", "8 апта · Аптасына 4 сағат", "8 hafta · Haftasiga 4 soat"),
      locationJson: loc("Online + Ankara / Bakü Hibrit", "Onlayn + Bakı / Ankara Hibrid", "Online + Ankara / Baku Hybrid", "Онлайн + Анкара / Баку (Гибрид)", "Онлайн + Анкара / Баку (Гибрид)", "Onlayn + Anqara / Boku (Gibrid)"),
      startDate: "2027-02-15",
      endDate: "2027-04-12",
      capacity: 60,
      imageUrl: "/images/academy-symposium.jpg",
      instructorId: instructor1.id,
      translationStatusJson: ALL_PUBLISHED,
      isPublished: true,
      isDemo: false,
    },
  });

  await prisma.trainingProgram.upsert({
    where: { slug: "egitimde-yapay-zeka-ve-dijital-pedagoji" },
    update: {},
    create: {
      slug: "egitimde-yapay-zeka-ve-dijital-pedagoji",
      mode: "ONLINE",
      category: "EDTECH",
      titleJson: loc(
        "Eğitimde Yapay Zeka ve Dijital Pedagoji Akademisi",
        "Təhsildə Süni İntellekt və Rəqəmsal Pedaqogika Akademiyası",
        "AI in Education & Digital Pedagogy Academy",
        "Академия ИИ в образовании и цифровой педагогики",
        "Білім берудегі жасанды интеллект және цифрлық педагогика академиясы",
        "Taʼlimda sunʼiy intellekt va raqamli pedagogika akademiyasi"
      ),
      summaryJson: loc(
        "Öğretmenler ve öğretim üyeleri için etik yapay zeka kullanımı, etkileşimli ders tasarımı ve modern ölçme-değerlendirme araçları.",
        "Müəllimlər üçün etik süni intellekt istifadəsi və müasir rəqəmsal dərs dizaynı.",
        "Ethical AI integration, interactive course design, and digital assessment tools for educators.",
        "Этичное применение ИИ, интерактивный дизайн курсов и цифровое оценивание для педагогов.",
        "Ұстаздарға арналған жасанды интеллектті этикалық қолдану, интерактивті курс дизайны және цифрлық бағалау.",
        "Oʻqituvchilar uchun sunʼiy intellektdan etik foydalanish, interaktiv kurs dizayni va raqamli baholash."
      ),
      curriculumJson: JSON.stringify([
        loc("Modül 1: Dijital Pedagoji ve Öğrenme Analitiği", "Modul 1: Rəqəmsal Pedaqogika", "Module 1: Digital Pedagogy & Learning Analytics", "Модуль 1: Цифровая педагогика и аналитика обучения", "1-модуль: Цифрлық педагогика және оқыту аналитикасы", "1-modul: Raqamli pedagogika va taʼlim tahlili"),
        loc("Modül 2: Eğitimde Üretken Yapay Zeka ve Akademik Etik", "Modul 2: Təhsildə Süni İntellekt və Etika", "Module 2: Generative AI & Academic Integrity", "Модуль 2: Генеративный ИИ и академическая этика", "2-модуль: Генеративті ЖИ және академиялық этика", "2-modul: Generativ SI va akademik etika"),
        loc("Modül 3: Çok Dilli Açık Eğitim Materyalleri Üretimi", "Modul 3: Çoxdilli Açıq Təhsil Resursları", "Module 3: Multilingual Open Educational Resources", "Модуль 3: Многоязычные открытые образовательные ресурсы", "3-модуль: Көптілді ашық білім беру ресурстары", "3-modul: Koʻp tilli ochiq taʼlim resurslari"),
      ]),
      scheduleTextJson: loc("6 Hafta · Canlı Online", "6 Həftə · Canlı Onlayn", "6 Weeks · Live Online", "6 недель · Онлайн", "6 апта · Онлайн", "6 hafta · Onlayn"),
      locationJson: loc("TDTİM Dijital Akademi", "TDTİM Rəqəmsal Akademiya", "TDTIM Digital Academy", "Цифровая академия TDTIM", "TDTİM Цифрлық академиясы", "TDTIM Raqamli akademiyasi"),
      startDate: "2027-03-01",
      endDate: "2027-04-15",
      capacity: 120,
      imageUrl: "/images/heritage-science.jpg",
      instructorId: instructor2.id,
      translationStatusJson: ALL_PUBLISHED,
      isPublished: true,
      isDemo: false,
    },
  });

  await prisma.trainingProgram.upsert({
    where: { slug: "turk-dunyasi-genc-akademisyenler-yaz-okulu" },
    update: {},
    create: {
      slug: "turk-dunyasi-genc-akademisyenler-yaz-okulu",
      mode: "IN_PERSON",
      category: "ACADEMIC",
      titleJson: loc(
        "Türk Dünyası Genç Akademisyenler Yaz Okulu",
        "Türk Dünyası Gənc Akademiklər Yay Məktəbi",
        "Turkic World Young Scholars Summer School",
        "Летняя школа молодых ученых тюркского мира",
        "Түркі әлемі жас ғалымдарының жазғы мектебі",
        "Turkiy dunyo yosh olimlari yozgi maktabi"
      ),
      summaryJson: loc(
        "Yüksek lisans ve doktora araştırmacıları için bilimsel yayın yazarlığı, metodoloji ve uluslararası proje geliştirme kampı.",
        "Magistr və doktorantlar üçün elmi məqalə yazımı və beynəlxalq layihə inkişaf düşərgəsi.",
        "Intensive residency on scholarly publishing, research methodology, and international grant writing.",
        "Интенсивная школа по академическому письму, методологии и международным грантам.",
        "Магистранттар мен докторанттарға арналған ғылыми мақала жазу, әдіснама және халықаралық гранттар мектебі.",
        "Magistrantlar va doktorantlar uchun ilmiy maqola yozish, metodologiya va xalqaro grantlar maktabi."
      ),
      curriculumJson: JSON.stringify([
        loc("Modül 1: Uluslararası İndeksli Makale Yazım Metodolojisi", "Modul 1: Beynəlxalq Elmi Məqalə Yazımı", "Module 1: Peer-Reviewed Research Writing", "Модуль 1: Написание рецензируемых научных статей", "1-модуль: Рецензияланған ғылыми мақала жазу әдіснамасы", "1-modul: Taqrizli ilmiy maqola yozish metodologiyasi"),
        loc("Modül 2: Çok Ülkeli Araştırma Konsorsiyumu Kurma", "Modul 2: Çoxölkəli Tədqiqat Konsorsiumu", "Module 2: Building Cross-Border Research Consortia", "Модуль 2: Формирование международных консорциумов", "2-модуль: Халықаралық зерттеу консорциумдарын құру", "2-modul: Xalqaro tadqiqot konsorsiumlarini tuzish"),
      ]),
      scheduleTextJson: loc("10 Gün · Yüz Yüze", "10 Gün · Əyani", "10 Days · In-Person", "10 дней · Очно", "10 күн · Офлайн", "10 kun · Oflayn"),
      locationJson: loc("Semerkant / Bakü", "Səmərqənd / Bakı", "Samarkand / Baku", "Самарканд / Баку", "Самарқанд / Баку", "Samarqand / Boku"),
      startDate: "2027-07-10",
      endDate: "2027-07-20",
      capacity: 40,
      imageUrl: "/images/youth-summit.jpg",
      instructorId: instructor1.id,
      translationStatusJson: ALL_PUBLISHED,
      isPublished: true,
      isDemo: false,
    },
  });

  // 7. Certificates (6 languages)
  await prisma.certificate.upsert({
    where: { code: "TDTIM-2026-0001" },
    update: {},
    create: {
      code: "TDTIM-2026-0001",
      recipientName: "Dr. Aysel Məmmədova",
      recipientEmail: "katilimci@tdtim.org",
      userId: memberUser.id,
      programTitleJson: loc(
        "Eğitim Yöneticiliği ve Uluslararası Liderlik Programı",
        "Təhsil İdarəçiliyi və Beynəlxalq Liderlik Proqramı",
        "Educational Management & International Leadership Program",
        "Программа управления образованием и международного лидерства",
        "Білім беруді басқару және халықаралық көшбасшылық бағдарламасы",
        "Taʼlim boshqaruvi va xalqaro yetakchilik dasturi"
      ),
      programId: prog1.id,
      issueDate: "2026-11-20",
      status: "VALID",
      issuedByName: "TDTİM",
      issuedByUserId: adminUser.id,
      isDemo: false,
    },
  });

  await prisma.certificate.upsert({
    where: { code: "TDTIM-2026-0002" },
    update: {},
    create: {
      code: "TDTIM-2026-0002",
      recipientName: "Murat K. Alimov",
      recipientEmail: "murat.alimov@tdtim.org",
      programTitleJson: loc(
        "Eğitimde Yapay Zeka ve Dijital Pedagoji Akademisi",
        "Təhsildə Süni İntellekt və Rəqəmsal Pedaqogika Akademiyası",
        "AI in Education & Digital Pedagogy Academy",
        "Академия ИИ в образовании и цифровой педагогики",
        "Білім берудегі жасанды интеллект және цифрлық педагогика академиясы",
        "Taʼlimda sunʼiy intellekt va raqamli pedagogika akademiyasi"
      ),
      issueDate: "2026-10-15",
      status: "VALID",
      issuedByName: "TDTİM",
      issuedByUserId: adminUser.id,
      isDemo: false,
    },
  });

  // 8. Projects (6 languages)
  const projects = [
    {
      slug: "ortak-turk-dunyasi-dijital-egitim-koprusu",
      status: "ACTIVE",
      isFeatured: true,
      titleJson: loc(
        "Ortak Türk Dünyası Dijital Eğitim Köprüsü",
        "Ortaq Türk Dünyası Rəqəmsal Təhsil Körpüsü",
        "Turkic World Digital Education Bridge",
        "Цифровой образовательный мост тюркского мира",
        "Түркі әлемінің цифрлық білім көпірі",
        "Turkiy dunyo raqamli taʼlim koʻprigi"
      ),
      summaryJson: loc(
        "Üniversiteler ve öğretmen akademileri arasında açık erişimli dijital ders içerikleri ve ortak çevrimiçi seminer altyapısı kurulması.",
        "Universitetlər arasında açıq rəqəmsal dərs resursları və ortaq onlayn seminar platforması.",
        "Building shared open-access digital course repositories and joint online seminars across partner universities.",
        "Создание открытых цифровых курсов и совместных онлайн-семинаров между университетами.",
        "Университеттер арасында ашық цифрлық оқу ресурстары мен бірлескен онлайн семинарлар инфрақұрылымын құру.",
        "Universitetlar oʻrtasida ochiq raqamli oʻquv resurslari va qoʻshma onlayn seminarlar tizimini yaratish."
      ),
      descriptionJson: loc(
        "Bu proje, Türk dünyası ülkelerindeki eğitim fakülteleri ve öğretmen gelişim merkezleri arasında ortak dijital içerik üretimi, çok dilli eğitim materyalleri paylaşımı ve çevrimiçi akademik etkileşimi artırmayı hedefler.",
        "Layihə Türk dünyası ölkələrinin təhsil fakültələri arasında ortaq rəqəmsal resursların yaradılmasını və akademik əməkdaşlığı gücləndirməyi hədəfləyir.",
        "This initiative strengthens cross-border digital curriculum development, multilingual teacher resources, and joint academic seminars across faculties of education in the Turkic world.",
        "Проект направлен на развитие совместных цифровых учебных материалов и онлайн-семинаров между педагогическими факультетами стран тюркского мира.",
        "Жоба түркі әлемі елдеріндегі педагогикалық факультеттер арасында көптілді цифрлық оқу ресурстарын әзірлеу және онлайн семинарларды дамытуға бағытталған.",
        "Loyiha turkiy dunyo mamlakatlari pedagogika fakultetlari oʻrtasida koʻp tilli raqamli taʼlim materiallari va onlayn seminarlarni rivojlantirishga qaratilgan."
      ),
      objectivesJson: JSON.stringify([
        loc("Çok dilli açık eğitim kaynakları kütüphanesi oluşturmak", "Çoxdilli açıq təhsil kitabxanası yaratmaq", "Establish a multilingual open educational resources library", "Создать многоязычную библиотеку открытых образовательных ресурсов", "Көптілді ашық білім ресурстары кітапханасын құру", "Koʻp tilli ochiq taʼlim resurslari kutubxonasini yaratish"),
        loc("Öğretmenler için ortak dijital pedagoji standartları geliştirmek", "Müəllimlər üçün rəqəmsal pedaqogika standartları hazırlamaq", "Develop shared digital pedagogy guidelines for educators", "Разработать общие стандарты цифровой педагогики", "Педагогтерге арналған ортақ цифрлық педагогика стандарттарын әзірлеу", "Pedagoglar uchun umumiy raqamli pedagogika standartlarini ishlab chiqish"),
      ]),
      partnersJson: JSON.stringify(["TDTİM Academy", "Partner Universities Network"]),
      countriesJson: JSON.stringify(["turkiye", "azerbaycan", "kazakistan", "ozbekistan"]),
      startDate: "2026-01-15",
      endDate: "2027-12-30",
      imageUrl: "/images/hero-turkic-world.jpg",
      reportPdfUrl: "/uploads/docs/tdtim-egitim-is-birligi-raporu-2026.pdf",
    },
    {
      slug: "karsilastirmali-egitim-politikalari-arastirma-programi",
      status: "COMPLETED",
      isFeatured: true,
      titleJson: loc(
        "Karşılaştırmalı Eğitim Politikaları Araştırma Programı",
        "Müqayisəli Təhsil Siyasəti Tədqiqat Proqramı",
        "Comparative Education Policy Research Program",
        "Исследовательская программа сравнительной образовательной политики",
        "Салыстырмалы білім беру саясатын зерттеу бағдарламасы",
        "Qiyosiy taʼlim siyosati tadqiqot dasturi"
      ),
      summaryJson: loc(
        "Türk dünyası ülkelerinde öğretmen yetiştirme ve yükseköğretim kalite güvencesi modellerinin karşılaştırmalı incelemesi.",
        "Türk dünyası ölkələrində müəllim hazırlığı və ali təhsildə keyfiyyət modellərinin müqayisəli təhlili.",
        "Comparative scholarly review of teacher education and higher education quality assurance models.",
        "Сравнительный анализ моделей подготовки педагогов и обеспечения качества высшего образования.",
        "Түркі әлемі елдеріндегі педагог даярлау және жоғары білім сапасын қамтамасыз ету модельдерін салыстырмалы талдау.",
        "Turkiy dunyo mamlakatlarida pedagog tayyorlash va oliy taʼlim sifatini taʼminlash modellarining qiyosiy tahlili."
      ),
      descriptionJson: loc(
        "Tamamlanan araştırma programı çerçevesinde katılımcı ülkelerin eğitim uzmanlarıyla çevrimiçi çalıştaylar düzenlenmiş ve çerçeve politika önerileri derlenmiştir.",
        "Tamamlanmış tədqiqat proqramı çərçivəsində ekspert seminarları keçirilmiş və siyasət tövsiyələri hazırlanmışdır.",
        "Through expert roundtables across participating countries, this completed program synthesized policy recommendations for quality assurance and educator mobility.",
        "В рамках завершенной программы проведены экспертные круглые столы и подготовлены аналитические рекомендации.",
        "Аяқталған зерттеу бағдарламасы аясында сарапшылар дөңгелек үстелдері өткізіліп, білім сапасын арттыру бойынша ұсынымдар әзірленді.",
        "Yakunlangan tadqiqot dasturi doirasida ekspertlar davra suhbatlari oʻtkazilib, taʼlim sifatini oshirish boʻyicha tavsiyalar tayyorlandi."
      ),
      objectivesJson: JSON.stringify([
        loc("Karşılaştırmalı eğitim politikası çerçeve raporu yayınlamak", "Müqayisəli təhsil hesabatı dərc etmək", "Publish a comparative education policy framework report", "Опубликовать сравнительный аналитический отчет", "Салыстырмалы талдамалық есеп жариялау", "Qiyosiy tahliliy hisobot nashr etish"),
      ]),
      partnersJson: JSON.stringify(["TDTİM Research Board"]),
      countriesJson: JSON.stringify(["turkiye", "azerbaycan", "kirgizistan"]),
      startDate: "2025-03-01",
      endDate: "2026-06-30",
      imageUrl: "/images/heritage-science.jpg",
      reportPdfUrl: "/uploads/docs/tdtim-egitim-is-birligi-raporu-2026.pdf",
    },
    {
      slug: "turk-dunyasi-genc-liderler-ve-bilim-elcileri-2027",
      status: "PLANNED",
      isFeatured: true,
      titleJson: loc(
        "Türk Dünyası Genç Liderler ve Bilim Elçileri 2027",
        "Türk Dünyası Gənc Liderlər və Elm Səfirləri 2027",
        "Turkic World Young Leaders & Science Ambassadors 2027",
        "Молодые лидеры и послы науки тюркского мира 2027",
        "Түркі әлемінің жас көшбасшылары мен ғылым елшілері 2027",
        "Turkiy dunyo yosh yetakchilari va ilm elchilari 2027"
      ),
      summaryJson: loc(
        "Lisansüstü öğrenciler için çok ülkeli mentorluk, yaz akademisi ve uluslararası proje geliştirme programı.",
        "Magistr və doktorantlar üçün çoxölkəli mentorluq və yay akademiyası layihəsi.",
        "Planned multi-country mentorship, summer residency, and research collaboration track for graduate students.",
        "Запланированная программа наставничества и летней академии для магистрантов и аспирантов.",
        "Магистранттар мен докторанттарға арналған көпелдік тәлімгерлік, жазғы академия және бірлескен жоба бағдарламасы.",
        "Magistrantlar va doktorantlar uchun koʻp davlatli mentorlik, yozgi akademiya va qoʻshma loyiha dasturi."
      ),
      descriptionJson: loc(
        "2027 yılında başlatılması planlanan program; sekiz ülke ve bölgeden genç araştırmacıları ortak bilimsel projelerde buluşturmayı amaçlamaktadır.",
        "2027-ci ildə başlanması planlaşdırılan proqram gənc tədqiqatçıları ortaq elmi layihələrdə birləşdirəcək.",
        "Scheduled for launch in 2027, this program will unite graduate scholars from across the Turkic world in collaborative research fellowships.",
        "Программа, запуск которой запланирован на 2027 год, объединит молодых исследователей в совместных научных проектах.",
        "2027 жылы басталуы жоспарланған бағдарлама сегіз ел мен өңірдің жас зерттеушілерін бірлескен ғылыми жобаларда біріктіреді.",
        "2027-yilda boshlanishi rejalashtirilgan dastur sakkiz davlat va hududning yosh tadqiqotchilarini qoʻshma ilmiy loyihalarda birlashtiradi."
      ),
      objectivesJson: JSON.stringify([
        loc("Uluslararası genç akademisyen mentorluk ağı kurmak", "Gənc akademiklər üçün mentorluq şəbəkəsi qurmaq", "Launch an international young scholar mentorship network", "Создать международную сеть наставничества", "Жас ғалымдарға арналған халықаралық тәлімгерлік желісін құру", "Yosh olimlar uchun xalqaro mentorlik tarmogʻini yaratish"),
      ]),
      partnersJson: JSON.stringify(["TDTİM Youth Platform"]),
      countriesJson: JSON.stringify(["turkiye", "azerbaycan", "kazakistan", "ozbekistan", "kirgizistan", "turkmenistan", "kktc", "macaristan"]),
      startDate: "2027-05-01",
      endDate: "2028-05-01",
      imageUrl: "/images/youth-summit.jpg",
      reportPdfUrl: null,
    },
  ];

  for (const p of projects) {
    await prisma.project.upsert({
      where: { slug: p.slug },
      update: { ...p, translationStatusJson: ALL_PUBLISHED, isDemo: false },
      create: { ...p, translationStatusJson: ALL_PUBLISHED, isDemo: false },
    });
  }

  // 9. Events (6 languages)
  const events = [
    {
      slug: "uluslararasi-turk-dunyasi-egitim-ve-bilim-kongresi-2027",
      type: "CONGRESS",
      isFeatured: true,
      titleJson: loc(
        "Uluslararası Türk Dünyası Eğitim ve Bilim Kongresi 2027",
        "Beynəlxalq Türk Dünyası Təhsil və Elm Konqresi 2027",
        "International Turkic World Education & Science Congress 2027",
        "Международный конгресс образования и науки тюркского мира 2027",
        "Халықаралық түркі әлемі білім және ғылым конгресі 2027",
        "Xalqaro turkiy dunyo taʼlim va ilm-fan kongressi 2027"
      ),
      summaryJson: loc(
        "Eğitim yönetimi, yükseköğretimde iş birliği, dijital pedagoji ve ortak kültürel miras temalı uluslararası kongre.",
        "Təhsil idarəçiliyi, rəqəmsal pedaqogika və ortaq mədəni irs mövzulu beynəlxalq konqres.",
        "Flagship international congress on educational leadership, digital pedagogy, and inter-university cooperation.",
        "Международный конгресс по управлению образованием, цифровой педагогике и межуниверситетскому сотрудничеству.",
        "Білім беруді басқару, цифрлық педагогика және университетаралық ынтымақтастық жөніндегі халықаралық конгресс.",
        "Taʼlim boshqaruvi, raqamli pedagogika va universitetlararo hamkorlik boʻyicha xalqaro kongress."
      ),
      descriptionJson: loc(
        "Uluslararası Türk Dünyası Eğitim ve Bilim Kongresi; akademisyenleri, eğitim yöneticilerini, öğretmenleri ve lisansüstü araştırmacıları üç gün boyunca paneller, bildiri oturumları ve çalıştaylarda bir araya getirir.",
        "Beynəlxalq konqres akademiklər, təhsil rəhbərləri və gənc tədqiqatçıları üç gün ərzində panel və məruzə sessiyalarında bir araya gətirir.",
        "Bringing together scholars, rectors, educational administrators, and graduate researchers for three days of plenary panels, paper sessions, and workshops.",
        "Конгресс объединяет ученых, руководителей образования и молодых исследователей на три дня панельных дискуссий и научных секций.",
        "Конгресс ғалымдарды, білім басшыларын және жас зерттеушілерді үш күн бойы панельдік пікірталастар мен ғылыми секцияларда біріктіреді.",
        "Kongress olimlar, taʼlim rahbarlari va yosh tadqiqotchilarni uch kun davomida panel muhokamalari va ilmiy shoʻbalarda birlashtiradi."
      ),
      locationJson: loc("Bakü / Hibrit", "Bakı / Hibrid", "Baku / Hybrid", "Баку / Гибрид", "Баку / Гибрид", "Boku / Gibrid"),
      startDate: "2027-04-22",
      endDate: "2027-04-24",
      registrationOpen: true,
      imageUrl: "/images/academy-symposium.jpg",
      speakersJson: JSON.stringify([
        { name: "Prof. Dr. Kerem Yılmaz", role: "Keynote · Education Policy", country: "TR" },
        { name: "Doç. Dr. Leyla Əliyeva", role: "Chair · Digital Pedagogy", country: "AZ" },
        { name: "Prof. Dr. Timur Bekov", role: "Speaker · Higher Education", country: "KZ" },
      ]),
      galleryJson: JSON.stringify(["/images/academy-symposium.jpg", "/images/hero-turkic-world.jpg"]),
      reportPdfUrl: "/uploads/docs/tdtim-kongre-bildiri-ozetleri-2026.pdf",
      countrySlug: "azerbaycan",
    },
    {
      slug: "turk-dunyasi-genclik-ve-akademik-liderlik-bulusmasi",
      type: "YOUTH_MEETUP",
      isFeatured: true,
      titleJson: loc(
        "Türk Dünyası Gençlik ve Akademik Liderlik Buluşması",
        "Türk Dünyası Gənclik və Akademik Liderlik Görüşü",
        "Turkic World Youth & Academic Leadership Summit",
        "Саммит молодежи и академического лидерства тюркского мира",
        "Түркі әлемі жастары және академиялық көшбасшылық саммиті",
        "Turkiy dunyo yoshlari va akademik yetakchilik sammiti"
      ),
      summaryJson: loc(
        "Üniversite öğrencileri ve genç araştırmacılar için uluslararası liderlik, gönüllülük ve ortak proje atölyeleri.",
        "Universitet tələbələri və gənc tədqiqatçılar üçün beynəlxalq liderlik və layihə seminarları.",
        "International leadership, volunteering, and joint project design summit for university students.",
        "Международный саммит по лидерству, волонтерству и проектированию для студентов.",
        "Университет студенттері мен жас зерттеушілерге арналған көшбасшылық, еріктілік және бірлескен жобалар саммиті.",
        "Universitet talabalari va yosh tadqiqotchilar uchun xalqaro yetakchilik, volontyorlik va qoʻshma loyihalar sammiti."
      ),
      locationJson: loc("İstanbul / Hibrit", "İstanbul / Hibrid", "Istanbul / Hybrid", "Стамбул / Гибрид", "Ыстамбұл / Гибрид", "Istanbul / Gibrid"),
      descriptionJson: loc(
        "Gençlik buluşması; Türk dünyası üniversitelerinden öğrencilerin kültürlerarası diyalog, akademik kariyer planlama ve ortak projeler üretmesini destekler.",
        "Gənclik görüşü Türk dünyası tələbələrinin mədəniyyətlərarası dialoq və akademik layihə bacarıqlarını inkişaf etdirir.",
        "Empowering students from Turkic world universities to co-design intercultural initiatives and academic leadership networks.",
        "Саммит поддерживает межкультурный диалог, академическое планирование и совместные молодежные проекты.",
        "Саммит түркі әлемі студенттерінің мәдениетаралық диалогы мен бірлескен академиялық жобаларын қолдайды.",
        "Sammit turkiy dunyo talabalarining madaniyatlararo muloqoti va qoʻshma akademik loyihalarini qoʻllab-quvvatlaydi."
      ),
      startDate: "2027-05-18",
      endDate: "2027-05-20",
      registrationOpen: true,
      imageUrl: "/images/youth-summit.jpg",
      speakersJson: JSON.stringify([
        { name: "Dr. Aysel Məmmədova", role: "Youth Moderator", country: "AZ" },
      ]),
      galleryJson: JSON.stringify(["/images/youth-summit.jpg"]),
      reportPdfUrl: null,
      countrySlug: "turkiye",
    },
    {
      slug: "semerkant-bilim-mirasi-ve-egitim-sempozyumu",
      type: "SYMPOSIUM",
      isFeatured: true,
      titleJson: loc(
        "Semerkant Bilim Mirası ve Çağdaş Eğitim Sempozyumu",
        "Səmərqənd Elm İrsi və Müasir Təhsil Simpoziumu",
        "Samarkand Scientific Heritage & Modern Education Symposium",
        "Симпозиум «Научное наследие Самарканда и современное образование»",
        "«Самарқанд ғылыми мұрасы және заманауи білім» симпозиумы",
        "«Samarqand ilmiy merosi va zamonaviy taʼlim» simpoziumi"
      ),
      summaryJson: loc(
        "Türk bilim geleneğinden modern STEM ve yükseköğretim vizyonuna uzanan uluslararası akademik sempozyum.",
        "Türk dünyası elm ənənəsindən müasir STEM vizyonuna uzanan akademik simpozium.",
        "Scholarly symposium bridging classical Turkic scientific heritage with contemporary STEM education.",
        "Научный симпозиум, связывающий классическое научное наследие с современным STEM-образованием.",
        "Классикалық түркі ғылым мұрасын заманауи STEM білімімен байланыстыратын халықаралық симпозиум.",
        "Klassik turkiy ilm-fan merosini zamonaviy STEM taʼlimi bilan bogʻlovchi xalqaro simpozium."
      ),
      descriptionJson: loc(
        "Sempozyumda bilim tarihi, çağdaş müfredat geliştirme ve uluslararası araştırma iş birlikleri ele alınacaktır.",
        "Simpoziumda elm tarixi və beynəlxalq tədqiqat əməkdaşlıqları müzakirə olunacaq.",
        "Examining history of science, modern curriculum development, and multilateral research alliances.",
        "Обсуждение истории науки, современных учебных программ и международного научного сотрудничества.",
        "Симпозиумда ғылым тарихы, заманауи оқу бағдарламалары және халықаралық ғылыми ынтымақтастық талқыланады.",
        "Simpoziumda ilm-fan tarixi, zamonaviy oʻquv dasturlari va xalqaro ilmiy hamkorlik muhokama qilinadi."
      ),
      locationJson: loc("Semerkant / Hibrit", "Səmərqənd / Hibrid", "Samarkand / Hybrid", "Самарканд / Гибрид", "Самарқанд / Гибрид", "Samarqand / Gibrid"),
      startDate: "2027-06-12",
      endDate: "2027-06-13",
      registrationOpen: true,
      imageUrl: "/images/heritage-science.jpg",
      speakersJson: JSON.stringify([
        { name: "Prof. Dr. Alisher Karimov", role: "History of Science", country: "UZ" },
      ]),
      galleryJson: JSON.stringify(["/images/heritage-science.jpg"]),
      reportPdfUrl: "/uploads/docs/tdtim-egitim-is-birligi-raporu-2026.pdf",
      countrySlug: "ozbekistan",
    },
  ];

  for (const ev of events) {
    await prisma.event.upsert({
      where: { slug: ev.slug },
      update: { ...ev, translationStatusJson: ALL_PUBLISHED, isDemo: false },
      create: { ...ev, translationStatusJson: ALL_PUBLISHED, isDemo: false },
    });
  }

  // 10. News (6 languages)
  const newsItems = [
    {
      slug: "tdtim-uluslararasi-dijital-egitim-platformu-yayinda",
      category: "KURUMSAL",
      isFeatured: true,
      titleJson: loc(
        "TDTİM Altı Dilli Uluslararası Dijital Eğitim Platformu Yayında",
        "TDTİM Altıdilli Beynəlxalq Rəqəmsal Təhsil Platforması İstifadəyə Verildi",
        "TDTIM Launches Six-Language International Digital Education Platform",
        "Запущена шестиязычная международная цифровая платформа TDTIM",
        "TDTİM алты тілді халықаралық цифрлық білім платформасы іске қосылды",
        "TDTIM olti tilli xalqaro raqamli taʼlim platformasi ishga tushirildi"
      ),
      excerptJson: loc(
        "Türkçe, Azerbaycan Türkçesi, İngilizce, Rusça, Kazakça ve Özbekçe dillerinde hizmet veren dijital akademi, gerçek coğrafi harita ve QR sertifika sistemi yayında.",
        "Altı dildə fəaliyyət göstərən rəqəmsal akademiya, real coğrafi Türk dünyası xəritəsi və QR sertifikat yoxlama sistemi istifadəyə verildi.",
        "Serving in Turkish, Azerbaijani, English, Russian, Kazakh, and Uzbek with a real geographic Turkic world map, academy, and QR certificate verification.",
        "Шестиязычная платформа включает географическую карту тюркского мира, академию образования и систему проверки QR-сертификатов.",
        "Түрік, әзербайжан, ағылшын, орыс, қазақ және өзбек тілдерінде жұмыс істейтін цифрлық академия, нақты географиялық карта және QR сертификат жүйесі ашылды.",
        "Turk, ozarbayjon, ingliz, rus, qozoq va oʻzbek tillarida faoliyat yurituvchi raqamli akademiya, haqiqiy geografik xarita va QR sertifikat tizimi ishga tushirildi."
      ),
      contentJson: loc(
        "Türk Dünyası Eğitim ve Gelişim Merkezi (TDTİM) dijital platformu; kurumsal bilgi merkezi, gerçek coğrafi sınırlara dayalı Türk dünyası haritası, eğitim akademisi, akademik yayın arşivi ve QR kodlu sertifika doğrulama sistemiyle altı dilde hizmete açıldı.",
        "Türk Dünyası Təhsil İnkişaf Mərkəzinin yeni rəqəmsal platforması real coğrafi xəritə, təhsil akademiyası və QR sertifikat sistemi ilə altı dildə istifadəyə verilmişdir.",
        "Designed to international standards, the TDTIM portal operates in six languages and integrates a real geographic Turkic world map, certified training academy, scholarly repository, and QR certificate verification.",
        "Цифровая платформа TDTIM работает на шести языках и объединяет географическую карту тюркского мира, сертифицированную академию, библиотеку публикаций и систему QR-сертификатов.",
        "TDTİM цифрлық платформасы алты тілде қызмет көрсетіп, нақты географиялық карта, сертификатталған білім академиясы, ғылыми басылымдар мұрағаты және QR сертификат тексеру жүйесін біріктіреді.",
        "TDTIM raqamli platformasi olti tilda faoliyat yuritib, haqiqiy geografik xarita, sertifikatlangan taʼlim akademiyasi, ilmiy nashrlar arxivi va QR sertifikat tekshirish tizimini birlashtiradi."
      ),
      imageUrl: "/images/hero-turkic-world.jpg",
      ogImageUrl: "/images/hero-turkic-world.jpg",
      authorName: "TDTİM",
      countrySlug: "turkiye",
      projectSlug: "ortak-turk-dunyasi-dijital-egitim-koprusu",
    },
    {
      slug: "turk-dunyasi-egitim-kongresi-bildiri-cagrisi",
      category: "ETKINLIK",
      isFeatured: true,
      titleJson: loc(
        "2027 Uluslararası Eğitim ve Bilim Kongresi Bildiri Çağrısı Açıldı",
        "2027 Beynəlxalq Təhsil və Elm Konqresi Məruzə Qəbulu Başladı",
        "Call for Papers Opens for the 2027 International Education & Science Congress",
        "Открыт прием докладов на Международный конгресс образования и науки 2027",
        "2027 Халықаралық білім және ғылым конгресіне баяндамалар қабылдау ашылды",
        "2027 Xalqaro taʼlim va ilm-fan kongressiga maʼruzalar qabuli ochildi"
      ),
      excerptJson: loc(
        "Eğitim yönetimi, dijital dönüşüm, karşılaştırmalı eğitim politikaları ve gençlik liderliği temalarında bildiri özetleri kabul edilmektedir.",
        "Təhsil idarəçiliyi, rəqəmsal transformasiya və gənclik liderliyi mövzularında məruzə tezisləri qəbul olunur.",
        "Abstract submissions are now open across educational leadership, digital pedagogy, and comparative policy tracks.",
        "Открыт прием тезисов по направлениям управления образованием, цифровой педагогики и молодежного лидерства.",
        "Білім беруді басқару, цифрлық педагогика және жастар көшбасшылығы бағыттары бойынша тезистер қабылдануда.",
        "Taʼlim boshqaruvi, raqamli pedagogika va yoshlar yetakchiligi yoʻnalishlari boʻyicha tezislar qabul qilinmoqda."
      ),
      contentJson: loc(
        "Akademisyenler, eğitim yöneticileri ve lisansüstü araştırmacılar Etkinlikler sayfası üzerinden online kayıt başvurularını iletebilirler.",
        "Akademiklər və tədqiqatçılar Tədbirlər səhifəsindən onlayn qeydiyyatdan keçə bilərlər.",
        "Scholars, administrators, and graduate researchers can register online directly via the Events & Congresses portal.",
        "Ученые и исследователи могут подать онлайн-заявку на странице «События».",
        "Ғалымдар, білім басшылары және жас зерттеушілер «Іс-шаралар» бөлімі арқылы онлайн тіркеле алады.",
        "Olimlar, taʼlim rahbarlari va yosh tadqiqotchilar «Tadbirlar» sahifasi orqali onlayn roʻyxatdan oʻtishlari mumkin."
      ),
      imageUrl: "/images/academy-symposium.jpg",
      ogImageUrl: "/images/academy-symposium.jpg",
      authorName: "TDTİM",
      countrySlug: "azerbaycan",
    },
    {
      slug: "genc-akademisyenler-ve-ogrenci-liderlik-programi-basvurulari",
      category: "GENCLIK",
      isFeatured: true,
      titleJson: loc(
        "Genç Akademisyenler ve Uluslararası Öğrenci Liderlik Programı Duyurusu",
        "Gənc Akademiklər və Beynəlxalq Tələbə Liderlik Proqramı Elanı",
        "Announcement: Young Scholars & International Student Leadership Track",
        "Объявление о программе молодых ученых и студенческого лидерства",
        "Жас ғалымдар және халықаралық студенттік көшбасшылық бағдарламасы туралы хабарландыру",
        "Yosh olimlar va xalqaro talabalar yetakchiligi dasturi haqida eʼlon"
      ),
      excerptJson: loc(
        "Yetkili koordinatörlüklerce doğrulanan gençlik fırsatları ve akademik gelişim duyuruları Gençlik Platformu üzerinden yayınlanıyor.",
        "Səlahiyyətli koordinatorlar tərəfindən təsdiqlənən gənclik və təqaüd imkanları Gənclik Platformasında dərc olunur.",
        "Verified youth leadership fellowships, volunteering tracks, and student summits are published exclusively after authority review.",
        "Проверенные молодежные программы, волонтерство и стипендиальные возможности публикуются на молодежной платформе.",
        "Уәкілетті үйлестірушілер растаған жастар бағдарламалары, еріктілік және стипендиялар Жастар платформасында жарияланады.",
        "Vakolatli koordinatorlar tasdiqlagan yoshlar dasturlari, volontyorlik va stipendiyalar Yoshlar platformasida eʼlon qilinadi."
      ),
      contentJson: loc(
        "Gençlik ve Akademik Gelişim modülü kapsamında doğrulama mührüne sahip fırsatlara doğrudan çevrimiçi başvuru yapılabilmektedir.",
        "Gənclik və Akademik İnkişaf bölməsində təsdiqlənmiş fürsətlərə birbaşa onlayn müraciət etmək mümkündür.",
        "Eligible students can submit applications directly through the Youth & Academic Development platform.",
        "Студенты и молодые ученые могут подать заявку онлайн в разделе «Молодежь».",
        "Студенттер мен жас зерттеушілер Жастар және академиялық даму платформасы арқылы тікелей онлайн өтінім бере алады.",
        "Talabalar va yosh tadqiqotchilar Yoshlar va akademik rivojlanish platformasi orqali bevosita onlayn ariza topshirishlari mumkin."
      ),
      imageUrl: "/images/youth-summit.jpg",
      ogImageUrl: "/images/youth-summit.jpg",
      authorName: "TDTİM",
      countrySlug: "kazakistan",
    },
  ];

  for (const n of newsItems) {
    await prisma.news.upsert({
      where: { slug: n.slug },
      update: { ...n, translationStatusJson: ALL_PUBLISHED, isDemo: false },
      create: {
        ...n,
        seoTitleJson: n.titleJson,
        seoDescJson: n.excerptJson,
        translationStatusJson: ALL_PUBLISHED,
        isPublished: true,
        isDemo: false,
      },
    });
  }

  // 11. Publications (6 languages)
  const publications = [
    {
      slug: "turk-dunyasi-egitim-is-birligi-cerceve-raporu-2026",
      type: "REPORT",
      isFeatured: true,
      titleJson: loc(
        "Türk Dünyası Eğitim İş Birliği Çerçeve Raporu 2026",
        "Türk Dünyası Təhsil Əməkdaşlığı Çərçivə Hesabatı 2026",
        "Turkic World Education Cooperation Framework Report 2026",
        "Рамочный отчет по образовательному сотрудничеству тюркского мира 2026",
        "Түркі әлемі білім ынтымақтастығының негіздемелік есебі 2026",
        "Turkiy dunyo taʼlim hamkorligi boʻyicha tahliliy hisobot 2026"
      ),
      abstractJson: loc(
        "Üniversiteler arası akademik hareketlilik, dijital eğitim altyapıları ve ortak kalite standartları üzerine karşılaştırmalı değerlendirme raporu.",
        "Universitetlərarası mobillik və rəqəmsal təhsil standartları üzrə müqayisəli hesabat.",
        "Comparative framework report examining inter-university mobility, digital learning infrastructure, and shared quality standards.",
        "Сравнительный отчет по академической мобильности, цифровым платформам и стандартам качества.",
        "Университетаралық академиялық ұтқырлық, цифрлық инфрақұрылым және сапа стандарттары бойынша салыстырмалы есеп.",
        "Universitetlararo akademik harakatchanlik, raqamli infratuzilma va sifat standartlari boʻyicha qiyosiy hisobot."
      ),
      authors: "TDTİM Research Board",
      publishYear: 2026,
      isbnOrIssn: "TDTIM-REP-2026-01",
      coverImageUrl: "/images/heritage-science.jpg",
      pdfUrl: "/uploads/docs/tdtim-egitim-is-birligi-raporu-2026.pdf",
      countrySlug: "turkiye",
    },
    {
      slug: "uluslararasi-egitim-kongresi-bildiri-ozetleri-kitabi",
      type: "PROCEEDINGS",
      isFeatured: true,
      titleJson: loc(
        "Uluslararası Türk Dünyası Eğitim Kongresi Bildiri Kitabı",
        "Beynəlxalq Türk Dünyası Təhsil Konqresi Materiallar Toplusu",
        "International Turkic World Education Congress Proceedings",
        "Сборник материалов Международного конгресса образования",
        "Халықаралық түркі әлемі білім конгресінің материалдар жинағы",
        "Xalqaro turkiy dunyo taʼlim kongressi materiallari toʻplami"
      ),
      abstractJson: loc(
        "Eğitim yönetimi, öğretmen eğitimi, yapay zeka ve kültürel diplomasi oturumlarından derlenen tam metin ve özet bildiriler.",
        "Təhsil idarəçiliyi, müəllim hazırlığı və süni intellekt bölmələrindən seçilmiş məruzələr.",
        "Selected full papers and abstracts from plenary and thematic tracks on educational leadership and digital pedagogy.",
        "Избранные доклады и тезисы по управлению образованием и цифровой педагогике.",
        "Білім беруді басқару, педагог даярлау және цифрлық педагогика секцияларының баяндамалар жинағы.",
        "Taʼlim boshqaruvi, pedagoglar tayyorlash va raqamli pedagogika shoʻbalaridan saralangan maʼruzalar toʻplami."
      ),
      authors: "TDTİM Editorial Board",
      publishYear: 2026,
      isbnOrIssn: "TDTIM-PROC-2026-02",
      coverImageUrl: "/images/academy-symposium.jpg",
      pdfUrl: "/uploads/docs/tdtim-kongre-bildiri-ozetleri-2026.pdf",
      countrySlug: "azerbaycan",
    },
    {
      slug: "turk-dunyasi-egitim-arastirmalari-dergisi-sayi-1",
      type: "JOURNAL",
      isFeatured: true,
      titleJson: loc(
        "Türk Dünyası Eğitim Araştırmaları Dergisi — Cilt 1, Sayı 1",
        "Türk Dünyası Təhsil Tədqiqatları Jurnalı — Cild 1, Say 1",
        "Journal of Turkic World Educational Research — Vol. 1, Issue 1",
        "Журнал образовательных исследований тюркского мира — Том 1, Выпуск 1",
        "Түркі әлемі білім зерттеулері журналы — 1-том, 1-шығарылым",
        "Turkiy dunyo taʼlim tadqiqotlari jurnali — 1-jild, 1-son"
      ),
      abstractJson: loc(
        "Çok dilli hakemli akademik dergi: eğitim politikası, yükseköğretim, Türkoloji ve eğitim teknolojileri makaleleri.",
        "Çoxdilli resenziyalı elmi jurnal: təhsil siyasəti, ali təhsil və pedaqogika məqalələri.",
        "Multilingual peer-reviewed journal covering education policy, higher education, Turkology, and educational technology.",
        "Многоязычный рецензируемый научный журнал по образовательной политике и педагогике.",
        "Білім саясаты, жоғары білім, түркология және білім технологиялары бойынша көптілді рецензияланған ғылыми журнал.",
        "Taʼlim siyosati, oliy taʼlim, turkiyshunoslik va taʼlim texnologiyalari boʻyicha koʻp tilli taqrizli ilmiy jurnal."
      ),
      authors: "TDTİM Journal Board",
      publishYear: 2026,
      isbnOrIssn: "TDTIM-JRN-2026-01",
      coverImageUrl: "/images/hero-turkic-world.jpg",
      pdfUrl: "/uploads/docs/tdtim-egitim-is-birligi-raporu-2026.pdf",
      countrySlug: "kazakistan",
    },
    {
      slug: "ortak-bilim-mirasi-ve-cagdas-universite-kitap",
      type: "BOOK",
      isFeatured: false,
      titleJson: loc(
        "Ortak Bilim Mirası ve Çağdaş Üniversite Vizyonu",
        "Ortaq Elm İrsi və Müasir Universitet Vizyonu",
        "Shared Scientific Heritage & Contemporary University Vision",
        "Общее научное наследие и современное видение университета",
        "Ортақ ғылыми мұра және заманауи университет пайымы",
        "Umumiy ilmiy meros va zamonaviy universitet qarashi"
      ),
      abstractJson: loc(
        "Türk dünyasındaki klasik akademi geleneğinin günümüz araştırma üniversitelerine ilham veren yönlerini inceleyen derleme eser.",
        "Klassik elm ənənəsinin müasir tədqiqat universitetlərinə təsirini araşdıran toplu.",
        "Edited volume exploring how classical Turkic scholarly traditions inform modern research universities.",
        "Коллективная монография о преемственности классических научных традиций в современных университетах.",
        "Классикалық түркі ғылыми дәстүрлерінің заманауи зерттеу университеттеріне әсерін зерттейтін ұжымдық монография.",
        "Klassik turkiy ilmiy anʼanalarning zamonaviy tadqiqot universitetlariga taʼsirini oʻrganuvchi jamoaviy monografiya."
      ),
      authors: "TDTİM Scholars",
      publishYear: 2026,
      isbnOrIssn: "TDTIM-BK-2026-04",
      coverImageUrl: "/images/heritage-science.jpg",
      pdfUrl: "/uploads/docs/tdtim-kurumsal-calisma-ilkeleri.pdf",
      countrySlug: "ozbekistan",
    },
  ];

  for (const pub of publications) {
    await prisma.publication.upsert({
      where: { slug: pub.slug },
      update: { ...pub, translationStatusJson: ALL_PUBLISHED, isDemo: false },
      create: { ...pub, translationStatusJson: ALL_PUBLISHED, isDemo: false },
    });
  }

  // 12. Youth Opportunities (6 languages)
  const youthItems = [
    {
      slug: "turk-dunyasi-genc-liderler-akademisi-2027",
      category: "LEADERSHIP",
      titleJson: loc(
        "Türk Dünyası Genç Liderler Akademisi 2027",
        "Türk Dünyası Gənc Liderlər Akademiyası 2027",
        "Turkic World Young Leaders Academy 2027",
        "Академия молодых лидеров тюркского мира 2027",
        "Түркі әлемі жас көшбасшылар академиясы 2027",
        "Turkiy dunyo yosh yetakchilar akademiyasi 2027"
      ),
      summaryJson: loc(
        "Üniversite öğrencileri için uluslararası diplomasi, liderlik ve proje yönetimi sertifika programı.",
        "Universitet tələbələri üçün beynəlxalq diplomatiya və liderlik proqramı.",
        "Certified program in intercultural diplomacy, leadership, and project management for university students.",
        "Сертифицированная программа по дипломатии, лидерству и управлению проектами для студентов.",
        "Университет студенттеріне арналған халықаралық дипломатия, көшбасшылық және жоба басқару бағдарламасы.",
        "Universitet talabalari uchun xalqaro diplomatiya, yetakchilik va loyiha boshqaruvi dasturi."
      ),
      detailsJson: loc(
        "Katılımcılar 6 haftalık çevrimiçi eğitim ve uluslararası kapanış buluşmasına katılırlar. Başvurular yetkili gençlik komisyonu tarafından değerlendirilir.",
        "İştirakçılar 6 həftəlik onlayn təlim və beynəlxalq yekun görüşündə iştirak edirlər.",
        "Fellows complete a 6-week interactive track followed by an international closing summit.",
        "Участники проходят 6-недельный курс и участвуют в международном итоговом саммите.",
        "Қатысушылар 6 апталық интерактивті курстан өтіп, халықаралық қорытынды саммитке қатысады.",
        "Ishtirokchilar 6 haftalik interaktiv kursni tamomlab, xalqaro yakuniy sammitda qatnashadilar."
      ),
      eligibilityJson: loc("Lisans veya lisansüstü öğrencisi olmak", "Bakalavr və ya magistr tələbəsi olmaq", "Enrolled undergraduate or graduate student", "Студент бакалавриата или магистратуры", "Бакалавриат немесе магистратура студенті болу", "Bakalavriat yoki magistratura talabasi boʻlish"),
      deadline: "2027-03-31",
    },
    {
      slug: "uluslararasi-ogrenci-gonulluluk-ve-kultur-elciligi",
      category: "VOLUNTEERING",
      titleJson: loc(
        "Uluslararası Öğrenci Gönüllülük ve Kültür Elçiliği",
        "Beynəlxalq Tələbə Könüllülük və Mədəniyyət Səfirliyi",
        "International Student Volunteering & Cultural Ambassadorship",
        "Международное студенческое волонтерство и культурное посольство",
        "Халықаралық студенттік еріктілік және мәдениет елшілігі",
        "Xalqaro talabalar volontyorligi va madaniyat elchiligi"
      ),
      summaryJson: loc(
        "Kongreler, öğrenci buluşmaları ve dijital eğitim projelerinde aktif rol alacak gönüllü gençlik ağı.",
        "Konqreslər və rəqəmsal təhsil layihələrində iştirak edəcək könüllü gənclik şəbəkəsi.",
        "Volunteer network supporting international congresses, student summits, and digital education outreach.",
        "Волонтерская сеть для поддержки международных конгрессов и студенческих форумов.",
        "Халықаралық конгрестер мен студенттік форумдарды қолдайтын ерікті жастар желісі.",
        "Xalqaro kongresslar va talabalar forumlarini qoʻllab-quvvatlovchi volontyor yoshlar tarmogʻi."
      ),
      detailsJson: loc(
        "Gönüllüler uluslararası organizasyon deneyimi kazanır ve dönem sonunda TDTİM onaylı QR kodlu gönüllülük belgesi alır.",
        "Könüllülər beynəlxalq təşkilatçılıq təcrübəsi və QR kodlu sertifikat əldə edirlər.",
        "Volunteers gain international event coordination experience and receive an admin-verified QR certificate.",
        "Волонтеры получают международный опыт и верифицированный QR-сертификат.",
        "Еріктілер халықаралық ұйымдастыру тәжірибесін жинап, расталған QR сертификат алады.",
        "Volontyorlar xalqaro tashkilotchilik tajribasiga ega boʻlib, tasdiqlangan QR sertifikat oladilar."
      ),
      eligibilityJson: loc("18–30 yaş arası gönüllü gençler", "18–30 yaş arası gənclər", "Young leaders aged 18–30", "Молодежь в возрасте 18–30 лет", "18–30 жас аралығындағы жастар", "18–30 yoshdagi faol yoshlar"),
      deadline: "2027-04-30",
    },
    {
      slug: "dogrulanmis-akademik-gelisim-ve-burs-programi",
      category: "SCHOLARSHIP",
      titleJson: loc(
        "Akademik Gelişim ve Uluslararası Burs Rehberliği Programı",
        "Akademik İnkişaf və Beynəlxalq Təqaüd Bələdçiliyi Proqramı",
        "Academic Development & International Scholarship Guidance Program",
        "Программа академического развития и стипендиального сопровождения",
        "Академиялық даму және халықаралық стипендиялық сүйемелдеу бағдарламасы",
        "Akademik rivojlanish va xalqaro stipendiya yoʻnaltirish dasturi"
      ),
      summaryJson: loc(
        "Resmi kurumlarca doğrulanan yükseköğretim bursları, araştırma fonları ve akademik değişim programlarına rehberlik.",
        "Rəsmi qurumlarca təsdiqlənən ali təhsil təqaüdləri və tədqiqat fondlarına yönləndirmə.",
        "Verified guidance on official higher education scholarships, research grants, and mobility fellowships.",
        "Проверенная информация об официальных стипендиях, исследовательских грантах и программах обмена.",
        "Ресми органдар растаған жоғары білім стипендиялары мен ғылыми гранттар бойынша бағыттау.",
        "Rasmiy tashkilotlar tasdiqlagan oliy taʼlim stipendiyalari va tadqiqot grantlari boʻyicha yoʻnaltirish."
      ),
      detailsJson: loc(
        "Burs ve destek duyuruları yalnızca resmi kurum teyidi ve TDTİM Gençlik Koordinatörlüğü onayı ile bu kanalda yayınlanır.",
        "Təqaüd elanları yalnız rəsmi qurum təsdiqi və TDTİM Gənclik Koordinasiyasının icazəsi ilə dərc olunur.",
        "Scholarship notices are published exclusively upon official institutional verification and TDTIM Youth Directorate approval.",
        "Стипендиальные объявления публикуются исключительно после официального подтверждения.",
        "Стипендиялық хабарландырулар тек ресми тексеруден және TDTİM растауынан кейін жарияланады.",
        "Stipendiya eʼlonlari faqat rasmiy tekshiruv va TDTIM tasdigʻidan soʻng nashr etiladi."
      ),
      eligibilityJson: loc("Resmi duyuru metninde belirtilen doğrulanmış koşullar geçerlidir", "Rəsmi elanda göstərilən şərtlər keçərlidir", "Official verified eligibility criteria apply per published call", "Действуют официальные критерии конкретной программы", "Ресми хабарландыруда көрсетілген талаптар қолданылады", "Rasmiy eʼlonda koʻrsatilgan talablar amal qiladi"),
      deadline: "2027-06-01",
    },
  ];

  for (const y of youthItems) {
    await prisma.youthOpportunity.upsert({
      where: { slug: y.slug },
      update: { ...y, translationStatusJson: ALL_PUBLISHED, verifiedByAuthority: true, isPublished: true, isDemo: false },
      create: {
        ...y,
        translationStatusJson: ALL_PUBLISHED,
        verifiedByAuthority: true,
        verifierName: "TDTİM",
        isPublished: true,
        isDemo: false,
      },
    });
  }

  // 13. Partners (6 languages)
  const partners = [
    {
      slug: "turkiye-universite-akademik-is-birligi",
      type: "UNIVERSITY",
      orderIndex: 1,
      nameJson: loc("Türk Dünyası Üniversiteler Akademik Ağı — Türkiye", "Türk Dünyası Universitetlər Akademik Şəbəkəsi — Türkiyə", "Turkic World Universities Academic Network — Türkiye", "Академическая сеть университетов — Турция", "Түркі әлемі университеттерінің академиялық желісі — Түркия", "Turkiy dunyo universitetlari akademik tarmogʻi — Turkiya"),
      country: "TR",
      descriptionJson: loc("Ortak yükseköğretim sempozyumları, akademisyen değişimi ve karşılaştırmalı eğitim araştırmaları.", "Ortaq ali təhsil simpoziumları, akademik mübadilə və təhsil tədqiqatları.", "Joint higher education symposia, scholar mobility, and comparative educational research.", "Совместные симпозиумы, академическая мобильность и научные исследования.", "Бірлескен жоғары білім симпозиумдары, академиялық ұтқырлық және салыстырмалы зерттеулер.", "Qoʻshma oliy taʼlim simpoziumlari, akademik almashinuv va qiyosiy tadqiqotlar."),
      protocolTitleJson: loc("Akademik Değişim ve Ortak Sempozyum Protokolü", "Akademik Mübadilə və Simpozium Protokolu", "Academic Exchange & Joint Symposium Protocol", "Протокол академического обмена", "Академиялық алмасу және бірлескен симпозиум хаттамасы", "Akademik almashinuv va qoʻshma simpozium protokoli"),
      protocolDate: "2026",
      websiteUrl: "https://tdtim.org",
    },
    {
      slug: "azerbaycan-egitim-gelisim-enstitusu",
      type: "EDUCATION",
      orderIndex: 2,
      nameJson: loc("Eğitim Gelişim ve Öğretmen Akademisi — Azerbaycan", "Təhsil İnkişaf və Müəllim Akademiyası — Azərbaycan", "Education Development & Teacher Academy — Azerbaijan", "Академия развития образования — Азербайджан", "Білім беруді дамыту және педагогтер академиясы — Әзербайжан", "Taʼlimni rivojlantirish va pedagoglar akademiyasi — Ozarbayjon"),
      country: "AZ",
      descriptionJson: loc("Öğretmen mesleki gelişimi, dijital pedagoji modülleri ve hibrit sertifika programları iş birliği.", "Müəllimlərin peşəkar inkişafı, rəqəmsal pedaqogika və hibrid sertifikat proqramları.", "Collaboration on educator capacity building, digital pedagogy modules, and hybrid certified training.", "Сотрудничество по повышению квалификации педагогов и цифровой педагогике.", "Педагогтердің біліктілігін арттыру, цифрлық педагогика және гибридті сертификат бағдарламалары.", "Pedagoglar malakasini oshirish, raqamli pedagogika va gibrid sertifikat dasturlari."),
      protocolTitleJson: loc("Eğitim Akademisi Ortak Sertifika Protokolü", "Təhsil Akademiyası Ortaq Sertifikat Protokolu", "Education Academy Joint Program Protocol", "Совместный протокол Академии образования", "Білім академиясының бірлескен сертификат хаттамасы", "Taʼlim akademiyasining qoʻshma sertifikat protokoli"),
      protocolDate: "2026",
      websiteUrl: "https://tdtim.org",
    },
    {
      slug: "kazakistan-egitim-politikalari-kurumu",
      type: "PUBLIC",
      orderIndex: 3,
      nameJson: loc("Avrasya Eğitim Politikaları Merkezi — Kazakistan", "Avrasiya Təhsil Siyasəti Mərkəzi — Qazaxıstan", "Eurasian Education Policy Center — Kazakhstan", "Евразийский центр образовательной политики — Казахстан", "Еуразия білім беру саясаты орталығы — Қазақстан", "Yevrosiyo taʼlim siyosati markazi — Qozogʻiston"),
      country: "KZ",
      descriptionJson: loc("Karşılaştırmalı eğitim politikaları, STEM standartları ve yükseköğretim kalite güvencesi diyaloğu.", "Müqayisəli təhsil siyasəti, STEM standartları və ali təhsildə keyfiyyət dialoqu.", "Comparative education policy research, STEM frameworks, and quality assurance dialogue.", "Сравнительная образовательная политика, STEM-стандарты и диалог по качеству.", "Салыстырмалы білім саясаты, STEM стандарттары және жоғары білім сапасы жөніндегі диалог.", "Qiyosiy taʼlim siyosati, STEM standartlari va oliy taʼlim sifati boʻyicha muloqot."),
      protocolTitleJson: loc("Eğitim Politikaları ve Gençlik İş Birliği Mutabakatı", "Təhsil Siyasəti Əməkdaşlıq Memorandumu", "MoU on Education Policy & Youth Cooperation", "Меморандум о сотрудничестве в сфере образования", "Білім саясаты және жастар ынтымақтастығы меморандумы", "Taʼlim siyosati va yoshlar hamkorligi memorandumi"),
      protocolDate: "2026",
      websiteUrl: "https://tdtim.org",
    },
    {
      slug: "turk-dunyasi-genc-egitimciler-stk-agi",
      type: "NGO",
      orderIndex: 4,
      nameJson: loc("Türk Dünyası Eğitim ve Kültür Sivil Toplum Ağı", "Türk Dünyası Təhsil və Mədəniyyət QHT Şəbəkəsi", "Turkic World Education & Culture Civil Society Network", "Гражданская сеть образования и культуры тюркского мира", "Түркі әлемі білім және мәдениет қоғамдық желісі", "Turkiy dunyo taʼlim va madaniyat nodavlat tarmogʻi"),
      country: "UZ / KG",
      descriptionJson: loc("Sivil toplum kuruluşları ile ortak kültürel miras, gönüllülük ve uluslararası öğrenci buluşmaları.", "QHT-lərlə ortaq mədəni irs, könüllülük və beynəlxalq tələbə görüşləri.", "Civil society collaboration advancing cultural heritage, volunteering, and student summits.", "Сотрудничество с НПО в сфере волонтерства, студенческих форумов и культурного наследия.", "Қоғамдық ұйымдармен мәдени мұра, еріктілік және халықаралық студенттік форумдар бойынша серіктестік.", "Nodavlat tashkilotlar bilan madaniy meros, volontyorlik va xalqaro talabalar forumlari boʻyicha hamkorlik."),
      protocolTitleJson: loc("Gençlik ve Kültürel İş Birliği Protokolü", "Gənclik və Mədəni Əməkdaşlıq Protokolu", "Youth & Cultural Cooperation Protocol", "Протокол молодежного и культурного сотрудничества", "Жастар және мәдени ынтымақтастық хаттамасы", "Yoshlar va madaniy hamkorlik protokoli"),
      protocolDate: "2026",
      websiteUrl: "https://tdtim.org",
    },
  ];

  for (const pt of partners) {
    await prisma.partner.upsert({
      where: { slug: pt.slug },
      update: { ...pt, translationStatusJson: ALL_PUBLISHED, isVerified: true, isDemo: false },
      create: { ...pt, translationStatusJson: ALL_PUBLISHED, isVerified: true, isDemo: false },
    });
  }

  // 14. Gallery, Application, Message & Audit Log
  await prisma.galleryItem.createMany({
    data: [
      {
        titleJson: loc("Türk Dünyası Akademik Mimari Vizyonu", "Türk Dünyası Akademik Memarlıq Vizyonu", "Turkic World Academic Architecture Vision", "Архитектурное видение тюркского мира", "Түркі әлемінің академиялық сәулет пайымы", "Turkiy dunyo akademik meʼmorchilik qarashi"),
        captionJson: loc("TDTİM görsel arşivi", "TDTİM vizual arxivi", "TDTIM visual archive", "Визуальный архив TDTIM", "TDTİM визуалды мұрағаты", "TDTIM vizual arxivi"),
        category: "KURUMSAL",
        imageUrl: "/images/hero-turkic-world.jpg",
        isDemo: false,
      },
      {
        titleJson: loc("Uluslararası Eğitim Sempozyumu Salonu", "Beynəlxalq Təhsil Simpoziumu Zalı", "International Education Symposium Hall", "Зал международного образовательного симпозиума", "Халықаралық білім симпозиумы залы", "Xalqaro taʼlim simpoziumi zali"),
        captionJson: loc("Kongre ve panel oturumları", "Konqres və panel sessiyaları", "Congress & panel sessions", "Конгрессы и панельные сессии", "Конгресс және панель сессиялары", "Kongress va panel sessiyalari"),
        category: "ETKINLIK",
        imageUrl: "/images/academy-symposium.jpg",
        eventSlug: "uluslararasi-turk-dunyasi-egitim-ve-bilim-kongresi-2027",
        isDemo: false,
      },
    ],
  });

  await prisma.application.create({
    data: {
      type: "TRAINING",
      targetId: prog1.id,
      targetTitle: "Educational Management & International Leadership Program",
      userId: memberUser.id,
      fullName: memberUser.fullName,
      email: memberUser.email,
      phone: memberUser.phone,
      country: "Azerbaijan",
      institution: memberUser.institution,
      message: "Application for the hybrid cohort.",
      status: "APPROVED",
      reviewedBy: adminUser.email,
    },
  });

  await prisma.contactMessage.create({
    data: {
      fullName: "Prof. Dr. Orhan Karadeniz",
      email: "iletisim@universite.edu.tr",
      organization: "Institute of Educational Sciences",
      subject: "International Cooperation Protocol Inquiry",
      message: "We would like to discuss co-hosting a panel at the 2027 Congress.",
      status: "UNREAD",
      ipAddress: "127.0.0.1",
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: adminUser.id,
      userEmail: adminUser.email,
      action: "SYSTEM_INIT_6LANG",
      entityType: "System",
      details: "TDTİM 6 dilli (TR, AZ, EN, RU, KK, UZ) kurumsal veritabanı yapılandırıldı.",
      ipAddress: "127.0.0.1",
    },
  });

  console.log("6-language TDTİM database seeded cleanly!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
