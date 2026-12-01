import React from "react";
import type { Metadata } from "next";
import { CheckCircle2 } from "lucide-react";
import { getDictionary, resolveLocale, type Locale } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/SectionHeader";
import { ApplicationForm } from "@/components/ApplicationForm";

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
    path: "/uyelik",
    title: `${dict.nav.membership} — ${dict.brand.acronym}`,
    description: "TDTİM bireysel akademisyen/eğitimci ve kurumsal üyelik başvurusu.",
  });
}

export default async function MembershipPage({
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
        title="Bireysel ve Kurumsal Üyelik"
        subtitle="Türk dünyası eğitim ve bilim ağına akademisyen, eğitim yöneticisi, öğrenci veya kurumsal paydaş olarak katılın."
        breadcrumbs={[
          { name: dict.nav.home, url: `/${locale}` },
          { name: dict.nav.membership, url: `/${locale}/uyelik` },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl bg-white border border-ivory-200 p-7 shadow-sm space-y-4">
            <h2 className="font-serif text-2xl font-bold text-navy-950">
              Üyelik Kategorileri
            </h2>
            {[
              "Bireysel Eğitimci / Akademisyen Üyeliği",
              "Kurumsal Üniversite / Eğitim Kurumu Paydaşlığı",
              "Genç Araştırmacı ve Lisansüstü Üyelik",
              "Uluslararası Gözlemci ve Danışma Ağı",
            ].map((item) => (
              <div key={item} className="flex items-start gap-2.5 text-sm text-navy-800">
                <CheckCircle2 className="w-4 h-4 text-gold-600 shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="lg:col-span-7">
          <ApplicationForm
            type="MEMBERSHIP"
            targetTitle="TDTİM Bireysel / Kurumsal Üyelik Başvurusu"
            dict={dict}
            heading="Üyelik Başvuru Formu"
            extraFieldLabel="Üyelik Türü (Bireysel / Kurumsal / Genç Araştırmacı) & Kısa Özgeçmiş"
          />
        </div>
      </div>
    </div>
  );
}
