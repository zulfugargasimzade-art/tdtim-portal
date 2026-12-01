import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Building2, CheckCircle2, FileCheck2, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import {
  getDictionary,
  parseLocalized,
  resolveLocale,
  type Locale,
} from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/SectionHeader";

export const dynamic = "force-dynamic";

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
    path: "/is-birlikleri",
    title: `${dict.nav.partnerships} — ${dict.brand.acronym}`,
    description: dict.home.partnersSubtitle,
  });
}

const PARTNER_TYPES = [
  { key: "", label: "Tümü" },
  { key: "UNIVERSITY", label: "Üniversiteler" },
  { key: "EDUCATION", label: "Eğitim Kuruluşları" },
  { key: "PUBLIC", label: "Kamu Kurumları" },
  { key: "NGO", label: "Sivil Toplum Kuruluşları" },
];

export default async function PartnershipsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ type?: string }>;
}) {
  const { locale: raw } = await params;
  const { type } = await searchParams;
  const locale: Locale = resolveLocale(raw);
  const dict = getDictionary(locale);

  const partners = await prisma.partner.findMany({
    where: {
      isVerified: true,
      ...(type ? { type } : {}),
    },
    orderBy: { orderIndex: "asc" },
  });

  return (
    <div>
      <PageHero
        eyebrow={dict.home.partnersEyebrow}
        title={dict.nav.partnerships}
        subtitle={dict.home.partnersSubtitle}
        breadcrumbs={[
          { name: dict.nav.home, url: `/${locale}` },
          { name: dict.nav.partnerships, url: `/${locale}/is-birlikleri` },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
        <div className="rounded-2xl bg-gold-100/80 border border-gold-200 p-5 text-xs sm:text-sm text-navy-900 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-gold-600 shrink-0 mt-0.5" />
          <p>
            <strong>Şeffaflık ve Doğrulama İlkesi:</strong> TDTİM portalında yalnızca resmi olarak kurulmuş ve onaylanmış kurumsal iş birlikleri ve protokoller yayınlanır.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {PARTNER_TYPES.map((t) => {
            const active = (type || "") === t.key;
            return (
              <Link
                key={t.key || "all"}
                href={t.key ? `/${locale}/is-birlikleri?type=${t.key}` : `/${locale}/is-birlikleri`}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                  active
                    ? "bg-navy-900 text-gold-400"
                    : "bg-white text-navy-800 border border-ivory-200 hover:bg-ivory-100"
                }`}
              >
                {t.label}
              </Link>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {partners.map((p) => (
            <div
              key={p.id}
              className="rounded-2xl bg-white border border-ivory-200 p-7 shadow-sm space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-navy-900 text-gold-400 flex items-center justify-center shrink-0">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase text-gold-600">
                      {p.type} · {p.country}
                    </span>
                    <h2 className="font-serif text-xl font-bold text-navy-950">
                      {parseLocalized(p.nameJson, locale)}
                    </h2>
                  </div>
                </div>
              </div>

              <p className="text-sm text-navy-700 leading-relaxed">
                {parseLocalized(p.descriptionJson, locale)}
              </p>

              {p.protocolTitleJson && (
                <div className="p-4 rounded-xl bg-ivory-50 border border-ivory-200 flex items-start gap-2.5 text-xs">
                  <FileCheck2 className="w-4 h-4 text-gold-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-navy-950">
                      {parseLocalized(p.protocolTitleJson, locale)}
                    </p>
                    {p.protocolDate && (
                      <p className="text-navy-600 mt-0.5">Protokol Yılı: {p.protocolDate}</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="rounded-2xl bg-navy-950 text-white p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-gold-500/35">
          <div>
            <h3 className="font-serif text-2xl font-bold">
              Kurumsal İş Birliği Protokolü Önerin
            </h3>
            <p className="text-sm text-ivory-200/80 mt-1">
              Üniversiteniz veya eğitim kuruluşunuz adına resmi iş birliği sürecini başlatın.
            </p>
          </div>
          <Link
            href={`/${locale}/iletisim`}
            className="shrink-0 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gold-500 hover:bg-gold-400 text-navy-950 font-bold text-sm"
          >
            <span>{dict.nav.contact}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
