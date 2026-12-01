import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Compass,
  GraduationCap,
  Handshake,
  Layers,
  MapPin,
  Newspaper,
  ShieldCheck,
  Sparkles,
  Users,
  Building2,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import {
  formatDateByLocale,
  getDictionary,
  parseLocalized,
  resolveLocale,
  type Locale,
} from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/seo";
import { TurkicWorldMap } from "@/components/TurkicWorldMap";
import { SectionHeader } from "@/components/SectionHeader";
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
    path: "",
    title: `${dict.brand.acronym} — ${dict.brand.fullName}`,
    description: dict.hero.description,
    ogImage: "/images/hero-turkic-world.jpg",
  });
}

const ACTIVITY_ICONS = [
  GraduationCap,
  Calendar,
  Layers,
  BookOpen,
  Users,
  Handshake,
];

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = resolveLocale(raw);
  const dict = getDictionary(locale);

  const [countries, projects, partners, events, news, publications, youthList] =
    await Promise.all([
      prisma.country.findMany({ orderBy: { orderIndex: "asc" } }),
      prisma.project.findMany({ orderBy: { createdAt: "desc" }, take: 3 }),
      prisma.partner.findMany({
        where: { isVerified: true },
        orderBy: { orderIndex: "asc" },
        take: 4,
      }),
      prisma.event.findMany({ orderBy: { startDate: "asc" }, take: 3 }),
      prisma.news.findMany({
        where: { isPublished: true },
        orderBy: { publishedAt: "desc" },
        take: 3,
      }),
      prisma.publication.findMany({ orderBy: { createdAt: "desc" }, take: 3 }),
      prisma.youthOpportunity.findMany({
        where: { isPublished: true, verifiedByAuthority: true },
        orderBy: { createdAt: "desc" },
        take: 3,
      }),
    ]);

  return (
    <div className="flex flex-col">
      {/* 1. BÜYÜK KURUMSAL KARŞILAMA ALANI (HERO) */}
      <section className="relative bg-navy-950 text-white overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="/images/hero-turkic-world.jpg"
            alt={dict.brand.fullName}
            className="w-full h-full object-cover opacity-35 scale-[1.01]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/88 to-navy-950/55" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-transparent to-navy-950/40" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-24 lg:pb-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-8 space-y-6 sm:space-y-7 animate-fade-up min-w-0">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-gold-500/15 border border-gold-500/40 text-gold-300 text-[11px] sm:text-xs font-semibold tracking-wider max-w-full">
                <Sparkles className="w-3.5 h-3.5 text-gold-400 shrink-0" />
                <span className="truncate">{dict.hero.eyebrow}</span>
              </div>

              <h1 className="font-serif text-[clamp(1.85rem,5.2vw,3.45rem)] font-bold leading-[1.2] pb-1 text-white">
                {dict.hero.title}
              </h1>

              <p className="text-sm sm:text-lg text-ivory-200/85 max-w-2xl leading-relaxed">
                {dict.hero.description}
              </p>

              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-2">
                <Link
                  href={`/${locale}/akademi`}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-navy-950 font-bold text-sm shadow-lg shadow-gold-500/20 transition-all text-center"
                >
                  <span>{dict.hero.primaryCta}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
                <Link
                  href={`/${locale}/iletisim`}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-sm border border-white/25 backdrop-blur-sm transition-all text-center"
                >
                  <span>{dict.hero.secondaryCta}</span>
                </Link>
                <Link
                  href={`/${locale}/sertifika-dogrulama`}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-navy-900/80 hover:bg-navy-800 text-gold-300 font-semibold text-sm border border-gold-500/35 transition-all text-center"
                >
                  <ShieldCheck className="w-4 h-4 text-gold-400 shrink-0" />
                  <span>{dict.hero.verifyCta}</span>
                </Link>
              </div>
            </div>

            {/* Right Institutional Crest Card */}
            <div className="lg:col-span-4 hidden lg:flex justify-end">
              <div className="w-full max-w-sm rounded-3xl bg-navy-900/75 backdrop-blur-md border border-gold-500/35 p-8 shadow-2xl text-center space-y-5">
                <div className="w-36 h-36 mx-auto rounded-full overflow-hidden border-4 border-gold-500/80 bg-white shadow-xl">
                  <img
                    src="/images/tdtim-logo.jpg"
                    alt={dict.brand.fullName}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="space-y-1.5">
                  <p className="font-serif text-xl font-bold text-white">
                    {dict.brand.fullName}
                  </p>
                  <p className="text-xs text-gold-400 uppercase tracking-widest font-semibold">
                    TR · AZ · EN · RU · KK · UZ
                  </p>
                </div>
                <div className="pt-4 border-t border-white/10 grid grid-cols-2 gap-3 text-left text-xs">
                  <Link
                    href={`/${locale}/kurumsal/hakkimizda`}
                    className="p-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
                  >
                    <p className="font-semibold text-gold-400">{dict.nav.corporate}</p>
                    <p className="text-ivory-200/70 text-[11px]">{dict.corporateLinks["misyon-vizyon"]}</p>
                  </Link>
                  <Link
                    href={`/${locale}/turk-dunyasi`}
                    className="p-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
                  >
                    <p className="font-semibold text-gold-400">{dict.nav.turkicWorld}</p>
                    <p className="text-ivory-200/70 text-[11px]">{dict.brand.countriesCountLabel}</p>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* 4 Institutional Pillar Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-14 pt-10 border-t border-white/10">
            {dict.hero.pillars.map((pillar, i) => (
              <div
                key={pillar.title}
                className="rounded-xl bg-white/[0.06] border border-gold-500/20 p-4 backdrop-blur-sm hover:border-gold-500/50 transition-colors"
              >
                <span className="text-[11px] font-bold text-gold-400 tracking-widest">
                  0{i + 1}
                </span>
                <h2 className="font-serif text-base font-bold text-white mt-1">
                  {pillar.title}
                </h2>
                <p className="text-xs text-ivory-200/75 mt-1 leading-relaxed">
                  {pillar.subtitle}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. KURUMUN MİSYONUNU ANLATAN TANITIM BÖLÜMÜ */}
      <section className="py-20 lg:py-24 bg-white border-b border-ivory-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2">
              <span className="h-px w-6 bg-gold-500" />
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
                {dict.home.missionEyebrow}
              </span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-navy-950 leading-tight">
              {dict.home.missionTitle}
            </h2>
            <p className="text-base text-navy-700 leading-relaxed">
              {dict.home.missionBody}
            </p>
            <ul className="space-y-3 pt-2">
              {dict.home.missionHighlights.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-navy-800">
                  <CheckCircle2 className="w-5 h-5 text-gold-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-3 pt-3">
              <Link
                href={`/${locale}/kurumsal/hakkimizda`}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold transition-colors"
              >
                <span>{dict.corporateLinks.hakkimizda}</span>
                <ArrowRight className="w-4 h-4 text-gold-400" />
              </Link>
              <Link
                href={`/${locale}/kurumsal/misyon-vizyon`}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-ivory-100 hover:bg-ivory-200 text-navy-900 text-sm font-semibold border border-ivory-200 transition-colors"
              >
                <span>{dict.corporateLinks["misyon-vizyon"]}</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-gold-500/30">
              <img
                src="/images/heritage-science.jpg"
                alt={dict.home.missionTitle}
                className="w-full h-[380px] sm:h-[440px] object-cover"
              />
              <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-navy-950/95 via-navy-950/60 to-transparent p-6 text-white">
                <p className="text-xs font-bold uppercase tracking-widest text-gold-400">
                  {dict.brand.acronym} · {dict.corporateLinks["temel-degerlerimiz"]}
                </p>
                <p className="font-serif text-base sm:text-lg font-semibold mt-1 leading-snug">
                  {dict.brand.valuesBannerLine}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. TÜRK DÜNYASI İNTERAKTİF HARİTASI */}
      <section className="py-20 lg:py-24 bg-ivory-100 bg-turkic-pattern-light border-b border-ivory-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow={dict.home.mapEyebrow}
            title={dict.home.mapTitle}
            subtitle={dict.home.mapSubtitle}
            action={
              <Link
                href={`/${locale}/turk-dunyasi`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold transition-colors"
              >
                <Compass className="w-4 h-4 text-gold-400" />
                <span>{dict.nav.turkicWorld}</span>
              </Link>
            }
          />
          <TurkicWorldMap countries={countries} locale={locale} dict={dict} />
        </div>
      </section>

      {/* 4. EĞİTİM VE GELİŞİM FAALİYETLERİ */}
      <section className="py-20 lg:py-24 bg-white border-b border-ivory-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow={dict.home.activitiesEyebrow}
            title={dict.home.activitiesTitle}
            subtitle={dict.home.activitiesSubtitle}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {dict.home.activitiesCards.map((card, idx) => {
              const Icon = ACTIVITY_ICONS[idx % ACTIVITY_ICONS.length];
              return (
                <Link
                  key={card.title}
                  href={`/${locale}${card.href}`}
                  className="group rounded-2xl bg-ivory-50 hover:bg-white border border-ivory-200 hover:border-gold-500/60 p-7 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="w-12 h-12 rounded-xl bg-navy-900 text-gold-400 flex items-center justify-center group-hover:bg-gold-500 group-hover:text-navy-950 transition-colors">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="font-serif text-xl font-bold text-navy-950 group-hover:text-navy-800">
                      {card.title}
                    </h3>
                    <p className="text-sm text-navy-700 leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                  <div className="pt-5 mt-5 border-t border-ivory-200 inline-flex items-center gap-1.5 text-xs font-bold text-gold-600 group-hover:text-navy-950">
                    <span>{dict.common.details}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. ÖNE ÇIKAN PROJELER */}
      <section className="py-20 lg:py-24 bg-ivory-50 border-b border-ivory-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow={dict.home.projectsEyebrow}
            title={dict.home.projectsTitle}
            action={
              <Link
                href={`/${locale}/projeler`}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-gold-600"
              >
                <span>{dict.home.projectsViewAll}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            }
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {projects.map((p) => {
              const statusLabel =
                dict.statusLabels[p.status as keyof typeof dict.statusLabels] ||
                p.status;
              return (
                <Link
                  key={p.id}
                  href={`/${locale}/projeler/${p.slug}`}
                  className="group rounded-2xl bg-white border border-ivory-200 hover:border-gold-500/60 overflow-hidden shadow-sm hover:shadow-xl transition-all flex flex-col"
                >
                  <div className="relative h-48 overflow-hidden bg-navy-900">
                    <img
                      src={p.imageUrl || "/images/hero-turkic-world.jpg"}
                      alt={parseLocalized(p.titleJson, locale)}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 flex gap-1.5">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold shadow ${
                          p.status === "ACTIVE"
                            ? "bg-emerald-600 text-white"
                            : p.status === "COMPLETED"
                            ? "bg-navy-900 text-gold-400"
                            : "bg-gold-500 text-navy-950"
                        }`}
                      >
                        {statusLabel}
                      </span>
                    </div>
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <h3 className="font-serif text-lg font-bold text-navy-950 group-hover:text-gold-600 transition-colors">
                        {parseLocalized(p.titleJson, locale)}
                      </h3>
                      <p className="text-sm text-navy-700 line-clamp-3 leading-relaxed">
                        {parseLocalized(p.summaryJson, locale)}
                      </p>
                    </div>
                    <div className="pt-4 border-t border-ivory-200 flex items-center justify-between text-xs text-navy-600">
                      <span>
                        {p.startDate || "2026"} — {p.endDate || "2027"}
                      </span>
                      <span className="font-bold text-navy-900 inline-flex items-center gap-1">
                        {dict.common.details}
                        <ArrowRight className="w-3.5 h-3.5 text-gold-600" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. ULUSLARARASI İŞ BİRLİKLERİ */}
      <section className="py-20 bg-navy-950 text-white bg-turkic-pattern border-b border-gold-500/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow={dict.home.partnersEyebrow}
            title={dict.home.partnersTitle}
            subtitle={dict.home.partnersSubtitle}
            dark
            action={
              <Link
                href={`/${locale}/is-birlikleri`}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold-400 hover:text-gold-200"
              >
                <span>{dict.home.partnersViewAll}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            }
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {partners.map((partner) => (
              <div
                key={partner.id}
                className="rounded-2xl bg-navy-900/90 border border-gold-500/25 p-6 space-y-3 hover:border-gold-500/60 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-gold-500/15 text-gold-400 flex items-center justify-center">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white/10 text-gold-300">
                    {dict.brand.verifiedTag}
                  </span>
                </div>
                <h3 className="font-serif text-base font-bold text-white leading-snug">
                  {parseLocalized(partner.nameJson, locale)}
                </h3>
                <p className="text-xs text-gold-400 font-medium">{partner.country}</p>
                <p className="text-xs text-ivory-200/75 leading-relaxed line-clamp-3">
                  {parseLocalized(partner.descriptionJson, locale)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. YAKLAŞAN ETKİNLİKLER */}
      <section className="py-20 lg:py-24 bg-white border-b border-ivory-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow={dict.home.eventsEyebrow}
            title={dict.home.eventsTitle}
            action={
              <Link
                href={`/${locale}/etkinlikler`}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-gold-600"
              >
                <span>{dict.home.eventsViewAll}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            }
          />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {events.map((ev) => (
              <div
                key={ev.id}
                className="rounded-2xl bg-ivory-50 border border-ivory-200 hover:border-gold-500/60 overflow-hidden shadow-sm hover:shadow-lg transition-all flex flex-col justify-between"
              >
                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="px-2.5 py-1 rounded-md bg-navy-900 text-gold-400 font-bold">
                      {ev.startDate}
                    </span>
                    <span className="text-gold-600 font-semibold uppercase tracking-wider text-[11px]">
                      {dict.categories.events[ev.type] || ev.type}
                    </span>
                  </div>
                  <h3 className="font-serif text-xl font-bold text-navy-950 leading-snug">
                    {parseLocalized(ev.titleJson, locale)}
                  </h3>
                  <p className="text-sm text-navy-700 line-clamp-3 leading-relaxed">
                    {parseLocalized(ev.summaryJson, locale)}
                  </p>
                  <div className="flex items-center gap-1.5 text-xs text-navy-600">
                    <MapPin className="w-3.5 h-3.5 text-gold-600 shrink-0" />
                    <span>{parseLocalized(ev.locationJson, locale)}</span>
                  </div>
                </div>
                <div className="px-6 py-4 bg-white border-t border-ivory-200 flex items-center justify-between">
                  <Link
                    href={`/${locale}/etkinlikler/${ev.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-navy-950 hover:text-gold-600"
                  >
                    <span>{dict.common.registerNow}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. SON HABERLER */}
      <section className="py-20 lg:py-24 bg-ivory-50 border-b border-ivory-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow={dict.home.newsEyebrow}
            title={dict.home.newsTitle}
            action={
              <Link
                href={`/${locale}/haberler`}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-gold-600"
              >
                <span>{dict.home.newsViewAll}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            }
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {news.map((item) => (
              <Link
                key={item.id}
                href={`/${locale}/haberler/${item.slug}`}
                className="group rounded-2xl bg-white border border-ivory-200 hover:border-gold-500/60 overflow-hidden shadow-sm hover:shadow-xl transition-all flex flex-col"
              >
                <div className="relative h-48 bg-navy-900 overflow-hidden">
                  <img
                    src={item.imageUrl || "/images/hero-turkic-world.jpg"}
                    alt={parseLocalized(item.titleJson, locale)}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-navy-950/85 text-gold-400 text-[10px] font-bold tracking-wider">
                    {dict.categories.news[item.category] || item.category}
                  </span>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-navy-600">
                      <Newspaper className="w-3.5 h-3.5 text-gold-600" />
                      <span>{formatDateByLocale(item.publishedAt, locale)}</span>
                    </div>
                    <h3 className="font-serif text-lg font-bold text-navy-950 group-hover:text-gold-600 transition-colors leading-snug">
                      {parseLocalized(item.titleJson, locale)}
                    </h3>
                    <p className="text-sm text-navy-700 line-clamp-3 leading-relaxed">
                      {parseLocalized(item.excerptJson, locale)}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-navy-900 inline-flex items-center gap-1 pt-2">
                    {dict.common.readMore}
                    <ArrowRight className="w-3.5 h-3.5 text-gold-600" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 9. AKADEMİK YAYINLAR */}
      <section className="py-20 lg:py-24 bg-white border-b border-ivory-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow={dict.home.publicationsEyebrow}
            title={dict.home.publicationsTitle}
            action={
              <Link
                href={`/${locale}/yayinlar`}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-gold-600"
              >
                <span>{dict.home.publicationsViewAll}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            }
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {publications.map((pub) => {
              const title = parseLocalized(pub.titleJson, locale);
              return (
                <div
                  key={pub.id}
                  className="rounded-2xl bg-ivory-50 border border-ivory-200 p-6 flex flex-col justify-between space-y-5 shadow-sm"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="px-2.5 py-0.5 rounded-full bg-gold-100 text-gold-600 font-bold border border-gold-200">
                        {dict.categories.publications[pub.type] || pub.type} · {pub.publishYear}
                      </span>
                    </div>
                    <h3 className="font-serif text-lg font-bold text-navy-950 leading-snug">
                      {title}
                    </h3>
                    <p className="text-xs font-medium text-gold-600">{pub.authors}</p>
                    <p className="text-sm text-navy-700 line-clamp-3 leading-relaxed">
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
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. GENÇLİK VE EĞİTİM FIRSATLARI */}
      <section className="py-20 lg:py-24 bg-ivory-100 border-b border-ivory-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <div className="rounded-3xl overflow-hidden shadow-2xl border border-gold-500/30">
              <img
                src="/images/youth-summit.jpg"
                alt={dict.home.youthTitle}
                className="w-full h-[360px] object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
                {dict.home.youthEyebrow}
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-navy-950">
                {dict.home.youthTitle}
              </h2>
              <p className="text-sm sm:text-base text-navy-700">
                {dict.home.youthSubtitle}
              </p>
            </div>
            <div className="space-y-3">
              {youthList.map((y) => (
                <div
                  key={y.id}
                  className="rounded-xl bg-white border border-ivory-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-navy-900 text-gold-400 text-[10px] font-bold">
                        {dict.categories.youth[y.category] || y.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {dict.brand.verifiedTag}
                      </span>
                    </div>
                    <h3 className="font-serif text-base font-bold text-navy-950">
                      {parseLocalized(y.titleJson, locale)}
                    </h3>
                    <p className="text-xs text-navy-700 line-clamp-2">
                      {parseLocalized(y.summaryJson, locale)}
                    </p>
                  </div>
                  <Link
                    href={`/${locale}/genclik`}
                    className="shrink-0 px-4 py-2 rounded-lg bg-gold-100 hover:bg-gold-200 text-navy-950 text-xs font-bold transition-colors text-center"
                  >
                    {dict.common.applyNow}
                  </Link>
                </div>
              ))}
            </div>
            <Link
              href={`/${locale}/genclik`}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold transition-colors"
            >
              <span>{dict.home.youthCta}</span>
              <ArrowRight className="w-4 h-4 text-gold-400" />
            </Link>
          </div>
        </div>
      </section>

      {/* 11. KURUMSAL İŞ BİRLİĞİ ÇAĞRISI */}
      <section className="py-20 bg-navy-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-turkic-pattern opacity-60" />
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <span className="inline-block text-xs font-bold uppercase tracking-[0.25em] text-gold-400">
            {dict.home.ctaEyebrow}
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl font-bold text-white leading-tight">
            {dict.home.ctaTitle}
          </h2>
          <p className="text-base sm:text-lg text-ivory-200/85 max-w-2xl mx-auto leading-relaxed">
            {dict.home.ctaBody}
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-3">
            <Link
              href={`/${locale}/iletisim`}
              className="inline-flex items-center gap-2 px-7 py-4 rounded-xl bg-gold-500 hover:bg-gold-400 text-navy-950 font-bold text-sm shadow-xl transition-all"
            >
              <span>{dict.home.ctaPrimary}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href={`/${locale}/uyelik`}
              className="inline-flex items-center gap-2 px-7 py-4 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-sm border border-gold-500/40 transition-all"
            >
              <span>{dict.home.ctaSecondary}</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
