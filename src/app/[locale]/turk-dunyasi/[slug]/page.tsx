import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  Building2,
  CheckCircle2,
  Handshake,
  Layers,
  Calendar,
  Newspaper,
  BookOpen,
  ArrowRight,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import {
  getDictionary,
  parseJsonSafe,
  parseLocalized,
  resolveLocale,
  type Locale,
} from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/SectionHeader";
import { PdfActionButtons } from "@/components/PdfPreviewModal";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  const locale = resolveLocale(raw);
  const country = await prisma.country.findUnique({ where: { slug } });
  if (!country) return {};
  return buildPageMetadata({
    locale,
    path: `/turk-dunyasi/${slug}`,
    title: `${parseLocalized(country.nameJson, locale)} — TDTİM`,
    description: parseLocalized(country.introJson, locale),
  });
}

export default async function CountryDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  const locale: Locale = resolveLocale(raw);
  const dict = getDictionary(locale);

  const country = await prisma.country.findUnique({ where: { slug } });
  if (!country) notFound();

  const [allProjects, events, news, publications] = await Promise.all([
    prisma.project.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.event.findMany({
      where: { countrySlug: slug },
      orderBy: { startDate: "asc" },
    }),
    prisma.news.findMany({
      where: { countrySlug: slug, isPublished: true },
      orderBy: { publishedAt: "desc" },
    }),
    prisma.publication.findMany({
      where: { countrySlug: slug },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const relatedProjects = allProjects.filter((p) => {
    const arr = parseJsonSafe<string[]>(p.countriesJson, []);
    return arr.includes(slug);
  });

  const universities = parseJsonSafe<
    { name: string; city?: string; focus?: string }[]
  >(country.universitiesJson, []);
  const cooperations = parseJsonSafe<string[]>(country.cooperationsJson, []);
  const countryName = parseLocalized(country.nameJson, locale);

  return (
    <div>
      <PageHero
        eyebrow={`${dict.nav.turkicWorld} · ${country.code}`}
        title={countryName}
        subtitle={`${parseLocalized(country.capitalJson, locale)} · ${
          country.status === "OBSERVER"
            ? dict.statusLabels.OBSERVER
            : dict.statusLabels.MEMBER
        }`}
        breadcrumbs={[
          { name: dict.nav.home, url: `/${locale}` },
          { name: dict.nav.turkicWorld, url: `/${locale}/turk-dunyasi` },
          { name: countryName, url: `/${locale}/turk-dunyasi/${slug}` },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
        {/* Verification Disclaimer */}
        <div className="rounded-xl bg-gold-100/80 border border-gold-200 px-5 py-3.5 text-xs text-navy-900 flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-gold-600 shrink-0" />
          <span>{dict.common.verifiedInfoNote}</span>
        </div>

        {/* 1. Intro & Verified Education System */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-white border border-ivory-200 p-6 sm:p-7 shadow-sm space-y-3">
            <h2 className="font-serif text-2xl font-bold text-navy-950">
              {dict.pages.countryIntroTitle}
            </h2>
            <p className="text-sm sm:text-base text-navy-700 leading-relaxed">
              {parseLocalized(country.introJson, locale)}
            </p>
          </div>
          <div className="rounded-2xl bg-navy-950 text-white border border-gold-500/35 p-6 sm:p-7 shadow-sm space-y-3">
            <h2 className="font-serif text-2xl font-bold text-gold-400">
              {dict.pages.countryEducationTitle}
            </h2>
            <p className="text-sm sm:text-base text-ivory-200/85 leading-relaxed">
              {parseLocalized(country.educationSystemJson, locale)}
            </p>
          </div>
        </div>

        {/* 2. Universities & Academic Cooperations */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-white border border-ivory-200 p-6 sm:p-7 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-gold-600 shrink-0" />
              <h2 className="font-serif text-xl font-bold text-navy-950">
                {dict.pages.countryUniversitiesTitle}
              </h2>
            </div>
            <div className="space-y-3">
              {universities.map((u, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-ivory-50 border border-ivory-200"
                >
                  <p className="font-semibold text-sm text-navy-950">{u.name}</p>
                  {u.city && (
                    <p className="text-xs text-gold-600 font-medium mt-0.5">{u.city}</p>
                  )}
                  {u.focus && (
                    <p className="text-xs text-navy-700 mt-1">{u.focus}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-ivory-200 p-6 sm:p-7 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <Handshake className="w-5 h-5 text-gold-600 shrink-0" />
              <h2 className="font-serif text-xl font-bold text-navy-950">
                {dict.pages.countryCooperationsTitle}
              </h2>
            </div>
            <ul className="space-y-2.5">
              {cooperations.map((coop, idx) => (
                <li
                  key={idx}
                  className="p-4 rounded-xl bg-ivory-50 border border-ivory-200 text-sm text-navy-800 flex items-start gap-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-gold-600 shrink-0 mt-0.5" />
                  <span>{parseLocalized(coop, locale)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 3. Joint Projects */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-gold-600 shrink-0" />
            <h2 className="font-serif text-2xl font-bold text-navy-950">
              {dict.pages.countryJointProjectsTitle}
            </h2>
          </div>
          {relatedProjects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {relatedProjects.map((p) => (
                <Link
                  key={p.id}
                  href={`/${locale}/projeler/${p.slug}`}
                  className="rounded-2xl bg-white border border-ivory-200 hover:border-gold-500 p-5 shadow-sm transition-all space-y-2"
                >
                  <span className="text-[11px] font-bold text-gold-600">
                    {dict.statusLabels[p.status as keyof typeof dict.statusLabels] || p.status}
                  </span>
                  <h3 className="font-serif text-lg font-bold text-navy-950">
                    {parseLocalized(p.titleJson, locale)}
                  </h3>
                  <p className="text-xs text-navy-700 line-clamp-3">
                    {parseLocalized(p.summaryJson, locale)}
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm text-navy-600">{dict.common.noResults}</p>
          )}
        </section>

        {/* 4. Events, News & Publications */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="rounded-2xl bg-white border border-ivory-200 p-6 space-y-4">
            <h3 className="font-serif text-lg font-bold text-navy-950 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gold-600" />
              <span>{dict.nav.events}</span>
            </h3>
            {events.length > 0 ? (
              events.map((ev) => (
                <Link
                  key={ev.id}
                  href={`/${locale}/etkinlikler/${ev.slug}`}
                  className="block p-3.5 rounded-xl bg-ivory-50 hover:bg-gold-100/50 transition-colors"
                >
                  <span className="text-[11px] font-bold text-gold-600">{ev.startDate}</span>
                  <p className="text-sm font-semibold text-navy-950 mt-0.5">
                    {parseLocalized(ev.titleJson, locale)}
                  </p>
                </Link>
              ))
            ) : (
              <p className="text-xs text-navy-600">{dict.common.noResults}</p>
            )}
          </div>

          <div className="rounded-2xl bg-white border border-ivory-200 p-6 space-y-4">
            <h3 className="font-serif text-lg font-bold text-navy-950 flex items-center gap-2">
              <Newspaper className="w-4 h-4 text-gold-600" />
              <span>{dict.nav.news}</span>
            </h3>
            {news.length > 0 ? (
              news.map((n) => (
                <Link
                  key={n.id}
                  href={`/${locale}/haberler/${n.slug}`}
                  className="block p-3.5 rounded-xl bg-ivory-50 hover:bg-gold-100/50 transition-colors"
                >
                  <p className="text-sm font-semibold text-navy-950">
                    {parseLocalized(n.titleJson, locale)}
                  </p>
                  <span className="inline-flex items-center gap-1 text-[11px] text-gold-600 font-semibold mt-1">
                    {dict.common.readMore} <ArrowRight className="w-3 h-3" />
                  </span>
                </Link>
              ))
            ) : (
              <p className="text-xs text-navy-600">{dict.common.noResults}</p>
            )}
          </div>

          <div className="rounded-2xl bg-white border border-ivory-200 p-6 space-y-4">
            <h3 className="font-serif text-lg font-bold text-navy-950 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-gold-600" />
              <span>{dict.nav.publications}</span>
            </h3>
            {publications.length > 0 ? (
              publications.map((pub) => {
                const pubTitle = parseLocalized(pub.titleJson, locale);
                return (
                  <div
                    key={pub.id}
                    className="p-3.5 rounded-xl bg-ivory-50 space-y-2"
                  >
                    <p className="text-sm font-semibold text-navy-950">{pubTitle}</p>
                    {pub.pdfUrl && (
                      <PdfActionButtons
                        pdfUrl={pub.pdfUrl}
                        title={pubTitle}
                        previewLabel={dict.common.previewPdf}
                        downloadLabel={dict.common.downloadPdf}
                      />
                    )}
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-navy-600">{dict.common.noResults}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
