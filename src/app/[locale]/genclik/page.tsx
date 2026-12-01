import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Calendar, CheckCircle2, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import {
  getDictionary,
  parseLocalized,
  resolveLocale,
  type Locale,
} from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/SectionHeader";
import { ApplicationForm } from "@/components/ApplicationForm";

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
    path: "/genclik",
    title: `${dict.nav.youth} — ${dict.brand.acronym}`,
    description: dict.home.youthSubtitle,
  });
}

const CATEGORIES = [
  { key: "", label: "Tümü" },
  { key: "LEADERSHIP", label: "Liderlik" },
  { key: "VOLUNTEERING", label: "Gönüllülük" },
  { key: "SCHOLARSHIP", label: "Doğrulanmış Burslar" },
  { key: "ACADEMIC", label: "Akademik Gelişim" },
  { key: "STUDENT_MEETUP", label: "Öğrenci Buluşmaları" },
  { key: "PROJECT", label: "Gençlik Projeleri" },
];

export default async function YouthPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string }>;
}) {
  const { locale: raw } = await params;
  const { category } = await searchParams;
  const locale: Locale = resolveLocale(raw);
  const dict = getDictionary(locale);

  const opportunities = await prisma.youthOpportunity.findMany({
    where: {
      isPublished: true,
      verifiedByAuthority: true,
      ...(category ? { category } : {}),
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <PageHero
        eyebrow={dict.home.youthEyebrow}
        title="Gençlik ve Akademik Gelişim Platformu"
        subtitle={dict.home.youthSubtitle}
        breadcrumbs={[
          { name: dict.nav.home, url: `/${locale}` },
          { name: dict.nav.youth, url: `/${locale}/genclik` },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
        {/* Authority verification policy notice */}
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 flex items-start gap-3 text-xs sm:text-sm text-emerald-950">
          <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Doğrulanmış Burs ve Fırsat Politikası</p>
            <p className="mt-0.5 text-emerald-900">
              Bu platformda yer alan burs, liderlik ve öğrenci fırsatları yalnızca yetkili koordinatörler tarafından doğrulandıktan sonra yayınlanır.
            </p>
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const active = (category || "") === cat.key;
            return (
              <Link
                key={cat.key}
                href={cat.key ? `/${locale}/genclik?category=${cat.key}` : `/${locale}/genclik`}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                  active
                    ? "bg-navy-900 text-gold-400"
                    : "bg-white text-navy-800 border border-ivory-200 hover:bg-ivory-100"
                }`}
              >
                {cat.label}
              </Link>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-5">
            {opportunities.length > 0 ? (
              opportunities.map((op) => (
                <div
                  key={op.id}
                  className="rounded-2xl bg-white border border-ivory-200 p-6 sm:p-7 shadow-sm space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-md bg-navy-900 text-gold-400 text-[10px] font-bold">
                        {op.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {op.verifierName}
                      </span>
                    </div>
                  </div>

                  <h2 className="font-serif text-xl font-bold text-navy-950">
                    {parseLocalized(op.titleJson, locale)}
                  </h2>
                  <p className="text-sm text-navy-700 leading-relaxed">
                    {parseLocalized(op.detailsJson, locale)}
                  </p>
                  <div className="pt-3 border-t border-ivory-100 flex flex-wrap gap-4 text-xs text-navy-600">
                    {op.deadline && (
                      <span className="inline-flex items-center gap-1 font-semibold text-navy-800">
                        <Calendar className="w-3.5 h-3.5 text-gold-600" />
                        Son Başvuru: {op.deadline}
                      </span>
                    )}
                    <span>
                      Koşul: {parseLocalized(op.eligibilityJson, locale)}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-navy-600">{dict.common.noResults}</p>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="sticky top-32">
              <ApplicationForm
                type="YOUTH"
                targetTitle="TDTİM Gençlik ve Akademik Gelişim Programları"
                dict={dict}
                heading="Gençlik Programları Başvuru Formu"
                extraFieldLabel="İlgilendiğiniz Program / Gönüllülük veya Liderlik Alanı"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
