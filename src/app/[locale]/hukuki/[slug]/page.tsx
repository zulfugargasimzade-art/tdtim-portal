import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { getDictionary, resolveLocale, type Locale } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/SectionHeader";

const LEGAL_DOCS: Record<
  string,
  { title: string; subtitle: string; sections: { heading: string; body: string }[] }
> = {
  kvkk: {
    title: "KVKK Aydınlatma Metni",
    subtitle: "6698 Sayılı Kişisel Verilerin Korunması Kanunu kapsamında bilgilendirme",
    sections: [
      {
        heading: "1. Veri Sorumlusu",
        body: "Türk Dünyası Eğitim ve Gelişim Merkezi (TDTİM) olarak kişisel verilerinizin güvenliğine ve mahremiyetine en üst düzeyde özen gösteriyoruz. Platform üzerinden paylaşılan veriler yürürlükteki veri koruma mevzuatına uygun biçimde işlenmektedir.",
      },
      {
        heading: "2. Kişisel Verilerin İşlenme Amaçları",
        body: "Eğitim akademisi başvuruları, kongre ve etkinlik kayıtları, üyelik ve iletişim formları, katılımcı hesapları ile QR kodlu sertifika doğrulama süreçlerinde toplanan ad-soyad, e-posta, kurum ve iletişim bilgileri yalnızca ilgili başvuruların değerlendirilmesi, eğitim organizasyonu ve sertifika doğrulama hizmetlerinin yürütülmesi amacıyla işlenir.",
      },
      {
        heading: "3. İlgili Kişinin Hakları",
        body: "İlgili kişiler; kişisel verilerinin işlenip işlenmediğini öğrenme, bilgi talep etme, verilerin düzeltilmesini veya silinmesini isteme haklarına sahiptir. Taleplerinizi kurumsal iletişim kanallarımız üzerinden iletebilirsiniz.",
      },
    ],
  },
  "gizlilik-politikasi": {
    title: "Gizlilik Politikası",
    subtitle: "Dijital platform bilgi güvenliği ve veri koruma ilkeleri",
    sections: [
      {
        heading: "1. Veri Güvenliği ve Şifreleme",
        body: "Platformda kullanıcı parolaları bcrypt algoritması ile tek yönlü olarak şifrelenir, oturumlar HMAC-SHA256 imzalı HTTP-only çerezlerle korunur ve yönetici işlemleri denetim kaydına (Audit Log) alınır.",
      },
      {
        heading: "2. Üçüncü Taraf Paylaşımı",
        body: "Kişisel veriler yetkisiz üçüncü taraflarla paylaşılmaz. Sertifika doğrulama ekranında yalnızca yetkili yönetici tarafından kamuya açık doğrulama amacıyla onaylanan sertifika bilgileri görüntülenir.",
      },
    ],
  },
  "cerez-politikasi": {
    title: "Çerez Politikası",
    subtitle: "Platform çerez kullanımı ve tercih yönetimi",
    sections: [
      {
        heading: "1. Zorunlu Çerezler",
        body: "Oturum güvenliği (tdtim_session), dil tercihi ve çerez onay durumunun saklanması için yalnızca platformun çalışması açısından zorunlu mekanizmalar varsayılan olarak aktiftir.",
      },
      {
        heading: "2. Analitik ve Tercih Çerezleri",
        body: "İsteğe bağlı analitik çerezler yalnızca kullanıcı açık rıza verdiğinde etkinleştirilir. Çerez tercihlerinizi tarayıcı ayarlarından veya çerez yönetim aracından her zaman güncelleyebilirsiniz.",
      },
    ],
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  const locale = resolveLocale(raw);
  const doc = LEGAL_DOCS[slug];
  if (!doc) return {};
  return buildPageMetadata({
    locale,
    path: `/hukuki/${slug}`,
    title: `${doc.title} — TDTİM`,
    description: doc.sections[0].body,
  });
}

export default async function LegalPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  const locale: Locale = resolveLocale(raw);
  const dict = getDictionary(locale);
  const doc = LEGAL_DOCS[slug];
  if (!doc) notFound();

  return (
    <div>
      <PageHero
        eyebrow="HUKUKİ BİLGİLENDİRME"
        title={doc.title}
        subtitle={doc.subtitle}
        breadcrumbs={[
          { name: dict.nav.home, url: `/${locale}` },
          { name: doc.title, url: `/${locale}/hukuki/${slug}` },
        ]}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6">
        <div className="rounded-2xl bg-white border border-ivory-200 p-8 sm:p-10 shadow-sm space-y-7">
          {doc.sections.map((s) => (
            <div key={s.heading} className="space-y-2">
              <h2 className="font-serif text-xl font-bold text-navy-950">
                {s.heading}
              </h2>
              <p className="text-sm sm:text-base text-navy-700 leading-relaxed">
                {s.body}
              </p>
            </div>
          ))}
        </div>

        <div className="rounded-2xl bg-ivory-100 border border-ivory-200 p-5 flex items-start gap-3 text-xs text-navy-700">
          <ShieldCheck className="w-5 h-5 text-gold-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            Resmi hukuki güncellemeler TDTİM Hukuk ve Uyum Birimi tarafından yayımlanır ve bu sayfada güncel sürümüyle paylaşılır.
          </p>
        </div>
      </div>
    </div>
  );
}
