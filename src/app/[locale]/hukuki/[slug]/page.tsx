import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { getDictionary, resolveLocale, type Locale } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/SectionHeader";

type LegalKey = "kvkk" | "gizlilik-politikasi" | "cerez-politikasi";
const LEGAL_KEYS: LegalKey[] = ["kvkk", "gizlilik-politikasi", "cerez-politikasi"];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  if (!LEGAL_KEYS.includes(slug as LegalKey)) return {};
  const locale = resolveLocale(raw);
  const dict = getDictionary(locale);
  const doc = dict.legalDocs[slug as LegalKey];
  return buildPageMetadata({
    locale,
    path: `/hukuki/${slug}`,
    title: `${doc.title} — ${dict.brand.acronym}`,
    description: doc.subtitle,
  });
}

export default async function LegalPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  if (!LEGAL_KEYS.includes(slug as LegalKey)) notFound();
  const locale: Locale = resolveLocale(raw);
  const dict = getDictionary(locale);
  const doc = dict.legalDocs[slug as LegalKey];

  return (
    <div>
      <PageHero
        eyebrow={dict.pages.legalEyebrow}
        title={doc.title}
        subtitle={doc.subtitle}
        breadcrumbs={[
          { name: dict.nav.home, url: `/${locale}` },
          { name: doc.title, url: `/${locale}/hukuki/${slug}` },
        ]}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14 space-y-6">
        <div className="rounded-2xl bg-white border border-ivory-200 p-6 sm:p-10 shadow-sm space-y-7">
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
          <p className="leading-relaxed">{dict.pages.legalFooterNote}</p>
        </div>
      </div>
    </div>
  );
}
