import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, CheckCircle2, MapPin } from "lucide-react";
import { prisma } from "@/lib/prisma";
import {
  getDictionary,
  parseLocalized,
  resolveLocale,
  type Locale,
} from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/SectionHeader";
import { TurkicWorldMap } from "@/components/TurkicWorldMap";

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
    path: "/turk-dunyasi",
    title: `${dict.nav.turkicWorld} — ${dict.brand.acronym}`,
    description: dict.home.mapSubtitle,
  });
}

export default async function TurkicWorldIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = resolveLocale(raw);
  const dict = getDictionary(locale);
  const countries = await prisma.country.findMany({
    orderBy: { orderIndex: "asc" },
  });

  return (
    <div>
      <PageHero
        eyebrow={dict.home.mapEyebrow}
        title={dict.nav.turkicWorld}
        subtitle={dict.home.mapSubtitle}
        breadcrumbs={[
          { name: dict.nav.home, url: `/${locale}` },
          { name: dict.nav.turkicWorld, url: `/${locale}/turk-dunyasi` },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
        <TurkicWorldMap countries={countries} locale={locale} dict={dict} />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {countries.map((c) => (
            <Link
              key={c.id}
              href={`/${locale}/turk-dunyasi/${c.slug}`}
              className="group rounded-2xl bg-white border border-ivory-200 hover:border-gold-500/60 p-6 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="px-2.5 py-0.5 rounded-full bg-gold-100 text-gold-600 font-bold">
                    {c.code}
                  </span>
                  {c.isVerified && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {dict.brand.verifiedTag}
                    </span>
                  )}
                </div>
                <div>
                  <h2 className="font-serif text-xl font-bold text-navy-950 group-hover:text-gold-600 transition-colors">
                    {parseLocalized(c.nameJson, locale)}
                  </h2>
                  <p className="text-xs text-navy-600 flex items-center gap-1 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-gold-600" />
                    {parseLocalized(c.capitalJson, locale)}
                  </p>
                </div>
                <p className="text-xs text-navy-700 leading-relaxed line-clamp-4">
                  {parseLocalized(c.introJson, locale)}
                </p>
              </div>
              <div className="pt-4 border-t border-ivory-200 inline-flex items-center gap-1.5 text-xs font-bold text-navy-900">
                <span>{dict.home.mapViewCountry}</span>
                <ArrowRight className="w-3.5 h-3.5 text-gold-600" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
