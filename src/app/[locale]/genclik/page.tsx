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

const CATEGORY_KEYS = [
  "",
  "LEADERSHIP",
  "VOLUNTEERING",
  "SCHOLARSHIP",
  "ACADEMIC",
  "STUDENT_MEETUP",
  "PROJECT",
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
        title={dict.pages.youthHeroTitle}
        subtitle={dict.home.youthSubtitle}
        breadcrumbs={[
          { name: dict.nav.home, url: `/${locale}` },
          { name: dict.nav.youth, url: `/${locale}/genclik` },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14 space-y-10 sm:space-y-12">
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 flex items-start gap-3 text-xs sm:text-sm text-emerald-950">
          <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">{dict.pages.youthPolicyTitle}</p>
            <p className="mt-0.5 text-emerald-900">{dict.pages.youthPolicyBody}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORY_KEYS.map((key) => {
            const active = (category || "") === key;
            const label = key ? dict.categories.youth[key] || key : dict.common.all;
            return (
              <Link
                key={key || "all"}
                href={key ? `/${locale}/genclik?category=${key}` : `/${locale}/genclik`}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                  active
                    ? "bg-navy-900 text-gold-400"
                    : "bg-white text-navy-800 border border-ivory-200 hover:bg-ivory-100"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10">
          <div className="lg:col-span-7 space-y-5">
            {opportunities.length > 0 ? (
              opportunities.map((op) => (
                <div
                  key={op.id}
                  className="rounded-2xl bg-white border border-ivory-200 p-6 sm:p-7 shadow-sm space-y-3"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-md bg-navy-900 text-gold-400 text-[10px] font-bold">
                      {dict.categories.youth[op.category] || op.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {dict.brand.verifiedTag}
                    </span>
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
                        {dict.pages.youthDeadlineLabel}: {op.deadline}
                      </span>
                    )}
                    <span>
                      {dict.pages.youthEligibilityLabel}:{" "}
                      {parseLocalized(op.eligibilityJson, locale)}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-navy-600">{dict.common.noResults}</p>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="sticky top-28">
              <ApplicationForm
                type="YOUTH"
                targetTitle={dict.pages.youthHeroTitle}
                dict={dict}
                heading={dict.pages.youthFormHeading}
                extraFieldLabel={dict.pages.youthFormExtraLabel}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
