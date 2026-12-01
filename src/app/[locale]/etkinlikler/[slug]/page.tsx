import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Calendar, FileText, MapPin, Mic2 } from "lucide-react";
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
import { ApplicationForm } from "@/components/ApplicationForm";
import { PdfActionButtons } from "@/components/PdfPreviewModal";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  const locale = resolveLocale(raw);
  const ev = await prisma.event.findUnique({ where: { slug } });
  if (!ev) return {};
  return buildPageMetadata({
    locale,
    path: `/etkinlikler/${slug}`,
    title: parseLocalized(ev.titleJson, locale),
    description: parseLocalized(ev.summaryJson, locale),
    ogImage: ev.imageUrl,
  });
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  const locale: Locale = resolveLocale(raw);
  const dict = getDictionary(locale);

  const ev = await prisma.event.findUnique({ where: { slug } });
  if (!ev) notFound();

  const title = parseLocalized(ev.titleJson, locale);
  const speakers = parseJsonSafe<
    { name: string; role?: string; country?: string }[]
  >(ev.speakersJson, []);
  const gallery = parseJsonSafe<string[]>(ev.galleryJson, []);

  return (
    <div>
      <PageHero
        eyebrow={`${dict.nav.events} · ${ev.type}`}
        title={title}
        subtitle={parseLocalized(ev.summaryJson, locale)}
        isDemo={ev.isDemo}
        demoTag={dict.brand.demoTag}
        breadcrumbs={[
          { name: dict.nav.home, url: `/${locale}` },
          { name: dict.nav.events, url: `/${locale}/etkinlikler` },
          { name: title, url: `/${locale}/etkinlikler/${slug}` },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-8">
          <div className="rounded-2xl overflow-hidden border border-ivory-200 h-72 bg-navy-900">
            <img
              src={ev.imageUrl || "/images/academy-symposium.jpg"}
              alt={title}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl bg-white border border-ivory-200 p-4 flex items-center gap-3">
              <Calendar className="w-5 h-5 text-gold-600 shrink-0" />
              <div>
                <p className="text-[11px] font-bold uppercase text-navy-600">
                  {dict.common.date}
                </p>
                <p className="text-sm font-semibold text-navy-950">
                  {ev.startDate}
                  {ev.endDate ? ` — ${ev.endDate}` : ""}
                </p>
              </div>
            </div>
            <div className="rounded-xl bg-white border border-ivory-200 p-4 flex items-center gap-3">
              <MapPin className="w-5 h-5 text-gold-600 shrink-0" />
              <div>
                <p className="text-[11px] font-bold uppercase text-navy-600">
                  {dict.common.location}
                </p>
                <p className="text-sm font-semibold text-navy-950">
                  {parseLocalized(ev.locationJson, locale)}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-ivory-200 p-7 space-y-4 shadow-sm">
            <h2 className="font-serif text-2xl font-bold text-navy-950">
              Etkinlik Hakkında
            </h2>
            {parseLocalized(ev.descriptionJson, locale)
              .split("\n\n")
              .map((para, idx) => (
                <p key={idx} className="text-base text-navy-800 leading-relaxed">
                  {para}
                </p>
              ))}
          </div>

          {/* Speakers */}
          {speakers.length > 0 && (
            <div className="rounded-2xl bg-white border border-ivory-200 p-7 space-y-4 shadow-sm">
              <h2 className="font-serif text-xl font-bold text-navy-950 flex items-center gap-2">
                <Mic2 className="w-5 h-5 text-gold-600" />
                <span>Konuşmacı Profilleri</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {speakers.map((s, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-ivory-50 border border-ivory-200"
                  >
                    <p className="font-serif font-bold text-navy-950">{s.name}</p>
                    {s.role && (
                      <p className="text-xs text-gold-600 font-semibold mt-0.5">
                        {s.role}
                      </p>
                    )}
                    {s.country && (
                      <p className="text-xs text-navy-600 mt-1">{s.country}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Event Gallery */}
          {gallery.length > 0 && (
            <div className="rounded-2xl bg-white border border-ivory-200 p-7 space-y-4 shadow-sm">
              <h2 className="font-serif text-xl font-bold text-navy-950">
                Etkinlik Galerisi
              </h2>
              <div className="grid grid-cols-2 gap-4">
                {gallery.map((imgUrl, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl overflow-hidden border border-ivory-200 h-40 bg-navy-900"
                  >
                    <img
                      src={imgUrl}
                      alt={`${title} ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Event Report PDF */}
          {ev.reportPdfUrl && (
            <div className="rounded-2xl bg-white border border-ivory-200 p-6 space-y-3 shadow-sm">
              <div className="flex items-center gap-2 font-serif text-lg font-bold text-navy-950">
                <FileText className="w-5 h-5 text-gold-600" />
                <span>Etkinlik Sonuç Raporu / Bildiri Kitabı</span>
              </div>
              <PdfActionButtons
                pdfUrl={ev.reportPdfUrl}
                title={title}
                previewLabel={dict.common.previewPdf}
                downloadLabel={dict.common.downloadPdf}
              />
            </div>
          )}
        </div>

        {/* Online Registration Form */}
        <div className="lg:col-span-5">
          <div className="sticky top-32">
            {ev.registrationOpen ? (
              <ApplicationForm
                type="EVENT"
                targetId={ev.id}
                targetTitle={title}
                dict={dict}
                heading="Online Etkinlik & Kongre Kaydı"
                submitLabel={dict.common.registerNow}
                extraFieldLabel="Katılım Türü (Dinleyici / Bildiri Sunucusu) & Notunuz"
              />
            ) : (
              <div className="rounded-2xl bg-ivory-100 border border-ivory-200 p-6 text-sm text-navy-700">
                Bu etkinlik için online kayıt süreci tamamlanmıştır.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
