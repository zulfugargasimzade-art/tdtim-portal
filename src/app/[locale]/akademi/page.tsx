import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  Calendar,
  GraduationCap,
  MapPin,
  ShieldCheck,
  UserCheck,
  Users,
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
    path: "/akademi",
    title: `${dict.nav.academy} — ${dict.brand.acronym}`,
    description: dict.hero.pillars[0].subtitle,
  });
}

export default async function AcademyPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ mode?: string }>;
}) {
  const { locale: raw } = await params;
  const { mode } = await searchParams;
  const locale: Locale = resolveLocale(raw);
  const dict = getDictionary(locale);

  const validMode =
    mode && ["ONLINE", "IN_PERSON", "HYBRID"].includes(mode) ? mode : undefined;

  const [programs, instructors] = await Promise.all([
    prisma.trainingProgram.findMany({
      where: { isPublished: true, ...(validMode ? { mode: validMode } : {}) },
      include: { instructor: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.instructor.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  const modes = [
    { key: "", label: dict.common.all },
    { key: "ONLINE", label: dict.statusLabels.ONLINE },
    { key: "IN_PERSON", label: dict.statusLabels.IN_PERSON },
    { key: "HYBRID", label: dict.statusLabels.HYBRID },
  ];

  return (
    <div>
      <PageHero
        eyebrow={dict.brand.acronym}
        title={dict.nav.academy}
        subtitle="Online, yüz yüze ve hibrit sertifikalı eğitim programları, eğitmen profilleri, katılımcı hesapları ve QR kodlu sertifika doğrulama sistemi."
        breadcrumbs={[
          { name: dict.nav.home, url: `/${locale}` },
          { name: dict.nav.academy, url: `/${locale}/akademi` },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
        {/* Quick Academy Action Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-ivory-200">
          <div className="flex flex-wrap gap-2">
            {modes.map((m) => {
              const active = (validMode || "") === m.key;
              return (
                <Link
                  key={m.key}
                  href={m.key ? `/${locale}/akademi?mode=${m.key}` : `/${locale}/akademi`}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                    active
                      ? "bg-navy-900 text-gold-400"
                      : "bg-white text-navy-800 border border-ivory-200 hover:bg-ivory-100"
                  }`}
                >
                  {m.label}
                </Link>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href={`/${locale}/sertifika-dogrulama`}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-navy-950 text-xs font-bold transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{dict.nav.verifyCert}</span>
            </Link>
            <Link
              href={`/${locale}/hesabim`}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold transition-colors"
            >
              <UserCheck className="w-4 h-4 text-gold-400" />
              <span>{dict.nav.participantPortal}</span>
            </Link>
          </div>
        </div>

        {/* Programs Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {programs.map((prog) => {
            const modeLabel =
              dict.statusLabels[prog.mode as keyof typeof dict.statusLabels] ||
              prog.mode;
            return (
              <div
                key={prog.id}
                className="rounded-2xl bg-white border border-ivory-200 hover:border-gold-500/60 overflow-hidden shadow-sm hover:shadow-xl transition-all flex flex-col"
              >
                <div className="relative h-48 bg-navy-900">
                  <img
                    src={prog.imageUrl || "/images/academy-symposium.jpg"}
                    alt={parseLocalized(prog.titleJson, locale)}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 flex gap-1.5">
                    <span className="px-2.5 py-1 rounded-md bg-navy-950/90 text-gold-400 text-[11px] font-bold">
                      {modeLabel}
                    </span>
                  </div>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <span className="text-[11px] font-bold text-gold-600 uppercase">
                      {prog.category}
                    </span>
                    <h2 className="font-serif text-xl font-bold text-navy-950 leading-snug">
                      {parseLocalized(prog.titleJson, locale)}
                    </h2>
                    <p className="text-sm text-navy-700 leading-relaxed line-clamp-3">
                      {parseLocalized(prog.summaryJson, locale)}
                    </p>
                    <div className="pt-2 space-y-1.5 text-xs text-navy-600">
                      <p className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-gold-600" />
                        <span>
                          {prog.startDate || "TBA"} · {parseLocalized(prog.scheduleTextJson, locale)}
                        </span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-gold-600" />
                        <span>{parseLocalized(prog.locationJson, locale)}</span>
                      </p>
                      {prog.instructor && (
                        <p className="flex items-center gap-1.5">
                          <GraduationCap className="w-3.5 h-3.5 text-gold-600" />
                          <span>{prog.instructor.fullName}</span>
                        </p>
                      )}
                    </div>
                  </div>
                  <Link
                    href={`/${locale}/akademi/${prog.slug}`}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold transition-colors"
                  >
                    <span>{dict.common.details} & {dict.common.applyNow}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-gold-400" />
                  </Link>
                </div>
              </div>
            );
          })}
        </section>

        {/* Academic Instructors */}
        <section className="space-y-6 pt-6 border-t border-ivory-200">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-gold-600" />
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-navy-950">
              Eğitmen ve Akademisyen Profilleri
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {instructors.map((inst) => {
              const expertise = parseJsonSafe<string[]>(inst.expertiseJson, []);
              return (
                <div
                  key={inst.id}
                  className="rounded-2xl bg-white border border-ivory-200 p-6 flex flex-col sm:flex-row gap-5 shadow-sm"
                >
                  <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-gold-500/40 shrink-0 bg-navy-900">
                    <img
                      src={inst.photoUrl || "/images/academy-symposium.jpg"}
                      alt={inst.fullName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-serif text-lg font-bold text-navy-950">
                      {inst.fullName}
                    </h3>
                    <p className="text-xs font-bold text-gold-600">
                      {parseLocalized(inst.titleJson, locale)}
                    </p>
                    <p className="text-xs text-navy-600">
                      {parseLocalized(inst.institutionJson, locale)} · {inst.country}
                    </p>
                    <p className="text-sm text-navy-700 leading-relaxed">
                      {parseLocalized(inst.bioJson, locale)}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {expertise.map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded bg-ivory-100 text-navy-800 text-[11px] font-medium"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
