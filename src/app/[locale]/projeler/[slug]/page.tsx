import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  Calendar,
  CheckCircle2,
  FileText,
  Globe2,
  Handshake,
  Newspaper,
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
  const project = await prisma.project.findUnique({ where: { slug } });
  if (!project) return {};
  return buildPageMetadata({
    locale,
    path: `/projeler/${slug}`,
    title: parseLocalized(project.titleJson, locale),
    description: parseLocalized(project.summaryJson, locale),
    ogImage: project.imageUrl,
  });
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  const locale: Locale = resolveLocale(raw);
  const dict = getDictionary(locale);

  const project = await prisma.project.findUnique({ where: { slug } });
  if (!project) notFound();

  const relatedNews = await prisma.news.findMany({
    where: { projectSlug: slug, isPublished: true },
    orderBy: { publishedAt: "desc" },
  });

  const title = parseLocalized(project.titleJson, locale);
  const objectives = parseJsonSafe<string[]>(project.objectivesJson, []);
  const partners = parseJsonSafe<string[]>(project.partnersJson, []);
  const countries = parseJsonSafe<string[]>(project.countriesJson, []);

  return (
    <div>
      <PageHero
        eyebrow={`${dict.nav.projects} · ${
          dict.statusLabels[project.status as keyof typeof dict.statusLabels] ||
          project.status
        }`}
        title={title}
        subtitle={parseLocalized(project.summaryJson, locale)}
        breadcrumbs={[
          { name: dict.nav.home, url: `/${locale}` },
          { name: dict.nav.projects, url: `/${locale}/projeler` },
          { name: title, url: `/${locale}/projeler/${slug}` },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-8">
          <div className="rounded-2xl overflow-hidden border border-ivory-200 shadow-sm h-72 sm:h-96 bg-navy-900">
            <img
              src={project.imageUrl || "/images/hero-turkic-world.jpg"}
              alt={title}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="rounded-2xl bg-white border border-ivory-200 p-6 sm:p-9 space-y-4 shadow-sm">
            <h2 className="font-serif text-2xl font-bold text-navy-950">
              {dict.pages.projectDescriptionTitle}
            </h2>
            {parseLocalized(project.descriptionJson, locale)
              .split("\n\n")
              .map((para, idx) => (
                <p key={idx} className="text-base text-navy-800 leading-relaxed">
                  {para}
                </p>
              ))}
          </div>

          {objectives.length > 0 && (
            <div className="rounded-2xl bg-white border border-ivory-200 p-6 sm:p-7 space-y-4 shadow-sm">
              <h2 className="font-serif text-2xl font-bold text-navy-950">
                {dict.pages.projectObjectivesTitle}
              </h2>
              <ul className="space-y-3">
                {objectives.map((obj, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 p-3.5 rounded-xl bg-ivory-50 border border-ivory-200 text-sm text-navy-800"
                  >
                    <CheckCircle2 className="w-4 h-4 text-gold-600 shrink-0 mt-0.5" />
                    <span>{parseLocalized(obj, locale)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {relatedNews.length > 0 && (
            <div className="rounded-2xl bg-white border border-ivory-200 p-6 sm:p-7 space-y-4 shadow-sm">
              <h2 className="font-serif text-xl font-bold text-navy-950 flex items-center gap-2">
                <Newspaper className="w-5 h-5 text-gold-600" />
                <span>{dict.pages.projectNewsTitle}</span>
              </h2>
              <div className="space-y-3">
                {relatedNews.map((n) => (
                  <Link
                    key={n.id}
                    href={`/${locale}/haberler/${n.slug}`}
                    className="block p-4 rounded-xl bg-ivory-50 hover:bg-gold-100/50 transition-colors"
                  >
                    <p className="font-semibold text-navy-950 text-sm">
                      {parseLocalized(n.titleJson, locale)}
                    </p>
                    <p className="text-xs text-navy-600 mt-1">
                      {parseLocalized(n.excerptJson, locale)}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        <aside className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl bg-navy-950 text-white p-6 sm:p-7 border border-gold-500/35 space-y-5">
            <h3 className="font-serif text-xl font-bold text-gold-400">
              {dict.pages.projectMetaTitle}
            </h3>
            <div className="space-y-4 text-sm">
              <div>
                <p className="text-xs text-ivory-200/60 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-gold-400" />
                  <span>{dict.pages.projectDatesLabel}</span>
                </p>
                <p className="font-semibold mt-1">
                  {project.startDate || "2026"} — {project.endDate || dict.pages.projectOngoing}
                </p>
              </div>
              <div>
                <p className="text-xs text-ivory-200/60 flex items-center gap-1.5">
                  <Handshake className="w-3.5 h-3.5 text-gold-400" />
                  <span>{dict.pages.projectPartnersLabel}</span>
                </p>
                <ul className="mt-1.5 space-y-1 text-xs text-ivory-100">
                  {partners.map((pt) => (
                    <li key={pt}>• {pt}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs text-ivory-200/60 flex items-center gap-1.5">
                  <Globe2 className="w-3.5 h-3.5 text-gold-400" />
                  <span>{dict.pages.projectCountriesLabel}</span>
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {countries.map((c) => (
                    <Link
                      key={c}
                      href={`/${locale}/turk-dunyasi/${c}`}
                      className="px-2.5 py-1 rounded bg-white/10 hover:bg-gold-500 hover:text-navy-950 text-xs font-semibold uppercase transition-colors"
                    >
                      {c}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {project.reportPdfUrl && (
            <div className="rounded-2xl bg-white border border-ivory-200 p-6 space-y-3 shadow-sm">
              <div className="flex items-center gap-2 font-serif text-lg font-bold text-navy-950">
                <FileText className="w-5 h-5 text-gold-600" />
                <span>{dict.pages.projectReportsTitle}</span>
              </div>
              <p className="text-xs text-navy-600">{dict.pages.projectReportsDesc}</p>
              <PdfActionButtons
                pdfUrl={project.reportPdfUrl}
                title={title}
                previewLabel={dict.common.previewPdf}
                downloadLabel={dict.common.downloadPdf}
              />
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
