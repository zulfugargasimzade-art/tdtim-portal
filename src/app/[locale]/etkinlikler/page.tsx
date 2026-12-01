import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Calendar, MapPin, Users } from "lucide-react";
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
    path: "/etkinlikler",
    title: `${dict.nav.events} — ${dict.brand.acronym}`,
    description: "Uluslararası kongreler, sempozyumlar, konferanslar, çalıştaylar ve online kayıt sistemi.",
  });
}

export default async function EventsPage({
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

  const events = await prisma.event.findMany({
    where: type ? { type } : undefined,
    orderBy: { startDate: "asc" },
  });

  const types = [
    { key: "", label: dict.common.all },
    { key: "CONGRESS", label: "Kongre" },
    { key: "SYMPOSIUM", label: "Sempozyum" },
    { key: "CONFERENCE", label: "Konferans" },
    { key: "WORKSHOP", label: "Çalıştay" },
    { key: "YOUTH_MEETUP", label: "Gençlik Buluşması" },
  ];

  return (
    <div>
      <PageHero
        eyebrow={dict.home.eventsEyebrow}
        title="Etkinlik ve Kongre Sistemi"
        subtitle="Etkinlik takvimi, uluslararası kongre ve konferanslar, konuşmacı profilleri, online kayıt ve sonuç raporları."
        breadcrumbs={[
          { name: dict.nav.home, url: `/${locale}` },
          { name: dict.nav.events, url: `/${locale}/etkinlikler` },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
        <div className="flex flex-wrap gap-2">
          {types.map((t) => {
            const active = (type || "") === t.key;
            return (
              <Link
                key={t.key || "all"}
                href={t.key ? `/${locale}/etkinlikler?type=${t.key}` : `/${locale}/etkinlikler`}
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {events.map((ev) => {
            const speakers = parseJsonSafe<{ name: string }[]>(
              ev.speakersJson,
              []
            );
            return (
              <div
                key={ev.id}
                className="rounded-2xl bg-white border border-ivory-200 hover:border-gold-500/60 overflow-hidden shadow-sm hover:shadow-xl transition-all flex flex-col"
              >
                <div className="relative h-48 bg-navy-900">
                  <img
                    src={ev.imageUrl || "/images/academy-symposium.jpg"}
                    alt={parseLocalized(ev.titleJson, locale)}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 flex gap-1.5">
                    <span className="px-2.5 py-1 rounded bg-navy-950/90 text-gold-400 text-[11px] font-bold">
                      {ev.startDate}
                    </span>
                  </div>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <span className="text-[11px] font-bold text-gold-600 uppercase">
                      {ev.type}
                    </span>
                    <h2 className="font-serif text-xl font-bold text-navy-950 leading-snug">
                      {parseLocalized(ev.titleJson, locale)}
                    </h2>
                    <p className="text-sm text-navy-700 leading-relaxed line-clamp-3">
                      {parseLocalized(ev.summaryJson, locale)}
                    </p>
                    <div className="pt-2 space-y-1 text-xs text-navy-600">
                      <p className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-gold-600" />
                        <span>{parseLocalized(ev.locationJson, locale)}</span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-gold-600" />
                        <span>
                          {ev.startDate}
                          {ev.endDate ? ` — ${ev.endDate}` : ""}
                        </span>
                      </p>
                      {speakers.length > 0 && (
                        <p className="flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-gold-600" />
                          <span>{speakers.length} Davetli Konuşmacı</span>
                        </p>
                      )}
                    </div>
                  </div>
                  <Link
                    href={`/${locale}/etkinlikler/${ev.slug}`}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold transition-colors"
                  >
                    <span>{dict.common.details} & {dict.common.registerNow}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-gold-400" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
