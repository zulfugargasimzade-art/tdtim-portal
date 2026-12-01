import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import { prisma } from "@/lib/prisma";
import {
  getDictionary,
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
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = resolveLocale(raw);
  const dict = getDictionary(locale);
  return buildPageMetadata({
    locale,
    path: "/yayinlar",
    title: `${dict.nav.publications} — ${dict.brand.acronym}`,
    description: dict.pages.publicationsSubtitle,
  });
}

const PUB_TYPE_KEYS = ["", "BOOK", "ARTICLE", "REPORT", "JOURNAL", "PROCEEDINGS"];

export default async function PublicationsPage({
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

  const items = await prisma.publication.findMany({
    where: type ? { type } : undefined,
    orderBy: [{ publishYear: "desc" }, { createdAt: "desc" }],
  });

  return (
    <div>
      <PageHero
        eyebrow={dict.home.publicationsEyebrow}
        title={dict.nav.publications}
        subtitle={dict.pages.publicationsSubtitle}
        breadcrumbs={[
          { name: dict.nav.home, url: `/${locale}` },
          { name: dict.nav.publications, url: `/${locale}/yayinlar` },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14 space-y-10">
        <div className="flex flex-wrap gap-2">
          {PUB_TYPE_KEYS.map((key) => {
            const active = (type || "") === key;
            const label = key
              ? dict.categories.publications[key] || key
              : dict.common.all;
            return (
              <Link
                key={key || "all"}
                href={key ? `/${locale}/yayinlar?type=${key}` : `/${locale}/yayinlar`}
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {items.map((pub) => {
            const title = parseLocalized(pub.titleJson, locale);
            return (
              <div
                key={pub.id}
                className="rounded-2xl bg-white border border-ivory-200 p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row gap-5"
              >
                <div className="w-full sm:w-32 h-44 rounded-xl overflow-hidden bg-navy-900 shrink-0 border border-gold-500/30">
                  <img
                    src={pub.coverImageUrl || "/images/heritage-science.jpg"}
                    alt={title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 flex flex-col justify-between space-y-4 min-w-0">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gold-100 text-gold-600 font-bold">
                        <BookOpen className="w-3 h-3" />
                        {dict.categories.publications[pub.type] || pub.type} · {pub.publishYear}
                      </span>
                    </div>
                    <h2 className="font-serif text-lg font-bold text-navy-950 leading-snug">
                      {title}
                    </h2>
                    <p className="text-xs font-semibold text-gold-600">
                      {pub.authors}
                      {pub.isbnOrIssn ? ` · ${pub.isbnOrIssn}` : ""}
                    </p>
                    <p className="text-sm text-navy-700 leading-relaxed">
                      {parseLocalized(pub.abstractJson, locale)}
                    </p>
                  </div>
                  {pub.pdfUrl && (
                    <PdfActionButtons
                      pdfUrl={pub.pdfUrl}
                      title={title}
                      previewLabel={dict.common.previewPdf}
                      downloadLabel={dict.common.downloadPdf}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
