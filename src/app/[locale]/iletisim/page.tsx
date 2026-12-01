import React from "react";
import type { Metadata } from "next";
import { Mail, MapPin, ShieldCheck, Globe } from "lucide-react";
import { getDictionary, resolveLocale, type Locale } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/SectionHeader";
import { ContactForm } from "@/components/ContactForm";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = resolveLocale(raw);
  const dict = getDictionary(locale);
  return buildPageMetadata({
    locale,
    path: "/iletisim",
    title: `${dict.nav.contact} — ${dict.brand.acronym}`,
    description: "TDTİM kurumsal iletişim, uluslararası iş birliği protokolü ve bilgi talepleri.",
  });
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = resolveLocale(raw);
  const dict = getDictionary(locale);

  return (
    <div>
      <PageHero
        eyebrow={dict.brand.acronym}
        title={dict.nav.contact}
        subtitle="Uluslararası iş birliği, ortak projeler, kongre önerileri ve kurumsal sorularınız için bizimle iletişime geçin."
        breadcrumbs={[
          { name: dict.nav.home, url: `/${locale}` },
          { name: dict.nav.contact, url: `/${locale}/iletisim` },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl bg-navy-950 text-white p-8 border border-gold-500/35 space-y-6">
            <h2 className="font-serif text-2xl font-bold text-gold-400">
              Kurumsal Koordinasyon
            </h2>
            <div className="space-y-4 text-sm text-ivory-200/85">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-gold-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-white">Koordinasyon Ofisleri</p>
                  <p>Ankara (Türkiye) · Bakü (Azerbaycan)</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-gold-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-white">E-posta</p>
                  <p>info@tdtim.org</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Globe className="w-5 h-5 text-gold-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-white">Çalışma Dilleri</p>
                  <p>Türkçe · Azərbaycan Türkcəsi · English · Русский</p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-ivory-200 p-6 flex items-start gap-3 text-xs text-navy-700 shadow-sm">
            <ShieldCheck className="w-5 h-5 text-gold-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              İletişim formları spam koruması ve hız sınırlaması ile korunmaktadır. Gönderilen mesajlar doğrudan TDTİM Yönetim Paneli güvenli mesaj kutusuna kaydedilir.
            </p>
          </div>
        </div>

        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
