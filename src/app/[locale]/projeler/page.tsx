import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Calendar } from "lucide-react";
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
    path: "/projeler",
    title: `${dict.nav.projects} — ${dict.brand.acronym}`,
    description: "Ulusal ve uluslararası Türk dünyası eğitim ve akademik iş birliği projeleri.",
  });
}

export default async function ProjectsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ status?: string }>;
}) {
  const { locale: raw } = await params;
  const { status } = await searchParams;
  const locale: Locale = resolveLocale(raw);
  const dict = getDictionary(locale);

  const validStatus =
    status && ["ACTIVE", "COMPLETED", "PLANNED"].includes(status)
      ? status
      : undefined;

  const projects = await prisma.project.findMany({
    where: validStatus ? { status: validStatus } : undefined,
    orderBy: { createdAt: "desc" },
  });

  const tabs = [
    { key: "", label: dict.common.all },
    { key: "ACTIVE", label: dict.statusLabels.ACTIVE },
    { key: "COMPLETED", label: dict.statusLabels.COMPLETED },
    { key: "PLANNED", label: dict.statusLabels.PLANNED },
  ];

  return (
    <div>
      <PageHero
        eyebrow={dict.home.projectsEyebrow}
        title={dict.nav.projects}
        subtitle="Türk dünyasında aktif, tamamlanmış ve planlanan ulusal ve uluslararası eğitim projeleri."
        breadcrumbs={[
          { name: dict.nav.home, url: `/${locale}` },
          { name: dict.nav.projects, url: `/${locale}/projeler` },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => {
            const active = (validStatus || "") === t.key;
            return (
              <Link
                key={t.key}
                href={t.key ? `/${locale}/projeler?status=${t.key}` : `/${locale}/projeler`}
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((p) => (
            <Link
              key={p.id}
              href={`/${locale}/projeler/${p.slug}`}
              className="group rounded-2xl bg-white border border-ivory-200 hover:border-gold-500/60 overflow-hidden shadow-sm hover:shadow-xl transition-all flex flex-col"
            >
              <div className="relative h-52 bg-navy-900 overflow-hidden">
                <img
                  src={p.imageUrl || "/images/hero-turkic-world.jpg"}
                  alt={parseLocalized(p.titleJson, locale)}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 flex gap-1.5">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                      p.status === "ACTIVE"
                        ? "bg-emerald-600 text-white"
                        : p.status === "COMPLETED"
                        ? "bg-navy-900 text-gold-400"
                        : "bg-gold-500 text-navy-950"
                    }`}
                  >
                    {dict.statusLabels[p.status as keyof typeof dict.statusLabels] || p.status}
                  </span>
                </div>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <h2 className="font-serif text-xl font-bold text-navy-950 group-hover:text-gold-600 transition-colors">
                    {parseLocalized(p.titleJson, locale)}
                  </h2>
                  <p className="text-sm text-navy-700 leading-relaxed line-clamp-3">
                    {parseLocalized(p.summaryJson, locale)}
                  </p>
                </div>
                <div className="pt-4 border-t border-ivory-200 flex items-center justify-between text-xs text-navy-600">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-gold-600" />
                    {p.startDate} — {p.endDate}
                  </span>
                  <span className="font-bold text-navy-900 inline-flex items-center gap-1">
                    {dict.common.details}
                    <ArrowRight className="w-3.5 h-3.5 text-gold-600" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
