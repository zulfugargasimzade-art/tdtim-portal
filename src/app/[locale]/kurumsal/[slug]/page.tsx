import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  CheckCircle2,
  UserCircle2,
  FileText,
  Network,
  Landmark,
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
  const page = await prisma.corporatePage.findUnique({ where: { slug } });
  if (!page) return {};
  return buildPageMetadata({
    locale,
    path: `/kurumsal/${slug}`,
    title: parseLocalized(page.seoTitleJson || page.titleJson, locale),
    description: parseLocalized(page.seoDescJson || page.subtitleJson, locale),
  });
}

export default async function CorporateSubPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  const locale: Locale = resolveLocale(raw);
  const dict = getDictionary(locale);

  const [page, allPages] = await Promise.all([
    prisma.corporatePage.findUnique({ where: { slug } }),
    prisma.corporatePage.findMany({ orderBy: { orderIndex: "asc" } }),
  ]);

  if (!page) notFound();

  const title = parseLocalized(page.titleJson, locale);
  const subtitle = parseLocalized(page.subtitleJson, locale);
  const content = parseLocalized(page.contentJson, locale);
  const structured = parseJsonSafe<Record<string, unknown>>(
    page.structuredDataJson,
    {}
  );

  return (
    <div>
      <PageHero
        eyebrow={dict.nav.corporate}
        title={title}
        subtitle={subtitle}
        isDemo={page.isDemo}
        demoTag={dict.brand.demoTag}
        breadcrumbs={[
          { name: dict.nav.home, url: `/${locale}` },
          { name: dict.nav.corporate, url: `/${locale}/kurumsal/hakkimizda` },
          { name: title, url: `/${locale}/kurumsal/${slug}` },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Sidebar Navigation for all 9 corporate sections */}
        <aside className="lg:col-span-3">
          <div className="sticky top-32 rounded-2xl bg-white border border-ivory-200 p-4 shadow-sm space-y-1">
            <p className="px-3 py-2 text-xs font-bold uppercase tracking-widest text-gold-600 flex items-center gap-1.5">
              <Landmark className="w-3.5 h-3.5" />
              <span>{dict.nav.corporate}</span>
            </p>
            {allPages.map((p) => {
              const active = p.slug === slug;
              return (
                <Link
                  key={p.id}
                  href={`/${locale}/kurumsal/${p.slug}`}
                  className={`block px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    active
                      ? "bg-navy-900 text-gold-400 font-semibold"
                      : "text-navy-800 hover:bg-ivory-100"
                  }`}
                >
                  {parseLocalized(p.titleJson, locale)}
                </Link>
              );
            })}
          </div>
        </aside>

        {/* Main CMS Content Area */}
        <article className="lg:col-span-9 space-y-10">
          <div className="rounded-2xl bg-white border border-ivory-200 p-7 sm:p-10 shadow-sm space-y-5">
            {content.split("\n\n").map((para, i) => (
              <p key={i} className="text-base text-navy-800 leading-relaxed">
                {para}
              </p>
            ))}
          </div>

          {/* Structured Mission & Vision Boxes */}
          {typeof structured.mission === "string" &&
            typeof structured.vision === "string" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="rounded-2xl bg-navy-950 text-white p-8 border border-gold-500/40 space-y-3">
                  <span className="text-xs font-bold uppercase tracking-widest text-gold-400">
                    MİSYON / MISSION
                  </span>
                  <p className="font-serif text-lg leading-relaxed">
                    {parseLocalized(structured.mission, locale)}
                  </p>
                </div>
                <div className="rounded-2xl bg-white p-8 border border-gold-500/40 shadow-sm space-y-3">
                  <span className="text-xs font-bold uppercase tracking-widest text-gold-600">
                    VİZYON / VISION
                  </span>
                  <p className="font-serif text-lg text-navy-950 leading-relaxed">
                    {parseLocalized(structured.vision, locale)}
                  </p>
                </div>
              </div>
            )}

          {/* Structured Timeline Milestones (Tarihçemiz) */}
          {Array.isArray(structured.milestones) && (
            <div className="space-y-4">
              {(structured.milestones as { year: string; title: string; desc: string }[]).map(
                (m, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl bg-white border border-ivory-200 p-6 flex flex-col sm:flex-row gap-4 shadow-sm"
                  >
                    <div className="shrink-0">
                      <span className="inline-block px-3.5 py-1.5 rounded-lg bg-navy-900 text-gold-400 text-xs font-bold">
                        {m.year}
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="font-serif text-lg font-bold text-navy-950">
                        {parseLocalized(m.title, locale)}
                      </h3>
                      <p className="text-sm text-navy-700 leading-relaxed">
                        {parseLocalized(m.desc, locale)}
                      </p>
                    </div>
                  </div>
                )
              )}
            </div>
          )}

          {/* Structured Core Values or Activity Areas */}
          {(Array.isArray(structured.values) || Array.isArray(structured.areas)) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {(
                (structured.values || structured.areas) as {
                  title: string;
                  desc: string;
                }[]
              ).map((v, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-white border border-ivory-200 p-6 shadow-sm space-y-2.5"
                >
                  <CheckCircle2 className="w-6 h-6 text-gold-600" />
                  <h3 className="font-serif text-lg font-bold text-navy-950">
                    {parseLocalized(v.title, locale)}
                  </h3>
                  <p className="text-sm text-navy-700 leading-relaxed">
                    {parseLocalized(v.desc, locale)}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Board / Advisory Board Members */}
          {Array.isArray(structured.members) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {(
                structured.members as {
                  name: string;
                  role: string;
                  institution: string;
                  country: string;
                  bio: string;
                }[]
              ).map((member, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-white border border-ivory-200 p-6 shadow-sm space-y-3"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-full bg-navy-900 text-gold-400 flex items-center justify-center shrink-0 border-2 border-gold-500/40">
                      <UserCircle2 className="w-8 h-8" />
                    </div>
                    <div>
                      <h3 className="font-serif text-lg font-bold text-navy-950">
                        {member.name}
                      </h3>
                      <p className="text-xs font-bold text-gold-600">
                        {parseLocalized(member.role, locale)}
                      </p>
                      <p className="text-xs text-navy-600 mt-0.5">
                        {member.institution} · {member.country}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-navy-700 leading-relaxed pt-2 border-t border-ivory-100">
                    {parseLocalized(member.bio, locale)}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Organizational Chart */}
          {structured.orgChart && typeof structured.orgChart === "object" ? (
            (() => {
              const oc = structured.orgChart as {
                top: string;
                executive: string;
                advisory: string;
                departments: string[];
              };
              return (
                <div className="rounded-2xl bg-navy-950 text-white p-8 border border-gold-500/35 space-y-6">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gold-400">
                    <Network className="w-4 h-4" />
                    <span>{dict.corporateLinks["organizasyon-semasi"]}</span>
                  </div>
                  <div className="flex flex-col items-center space-y-4">
                    <div className="px-6 py-3 rounded-xl bg-gold-500 text-navy-950 font-serif font-bold text-center shadow">
                      {parseLocalized(oc.top, locale)}
                    </div>
                    <div className="h-6 w-px bg-gold-500/50" />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-2xl">
                      <div className="px-5 py-4 rounded-xl bg-navy-800 border border-gold-500/50 text-center font-serif font-semibold">
                        {parseLocalized(oc.executive, locale)}
                      </div>
                      <div className="px-5 py-4 rounded-xl bg-navy-800 border border-white/20 text-center font-serif font-semibold text-ivory-200">
                        {parseLocalized(oc.advisory, locale)}
                      </div>
                    </div>
                    <div className="h-6 w-px bg-gold-500/50" />
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 w-full">
                      {oc.departments.map((d, idx) => (
                        <div
                          key={idx}
                          className="p-4 rounded-xl bg-white/5 border border-gold-500/25 text-xs font-semibold text-center text-ivory-100"
                        >
                          {parseLocalized(d, locale)}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })()
          ) : null}

          {/* Institutional Documents with real PDF preview & download */}
          {Array.isArray(structured.documents) && (
            <div className="space-y-4">
              {(
                structured.documents as {
                  title: string;
                  category: string;
                  year: string;
                  pdfUrl: string;
                }[]
              ).map((doc, idx) => {
                const docTitle = parseLocalized(doc.title, locale);
                return (
                  <div
                    key={idx}
                    className="rounded-2xl bg-white border border-ivory-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="p-3 rounded-xl bg-navy-900 text-gold-400 shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="text-[11px] font-bold text-gold-600 uppercase">
                          {doc.category} · {doc.year}
                        </span>
                        <h3 className="font-serif text-base font-bold text-navy-950">
                          {docTitle}
                        </h3>
                      </div>
                    </div>
                    <PdfActionButtons
                      pdfUrl={doc.pdfUrl}
                      title={docTitle}
                      previewLabel={dict.common.previewPdf}
                      downloadLabel={dict.common.downloadPdf}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </article>
      </div>
    </div>
  );
}
