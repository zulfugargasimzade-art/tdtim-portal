import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  Calendar,
  CheckCircle2,
  GraduationCap,
  MapPin,
  ShieldCheck,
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
import { ApplicationForm } from "@/components/ApplicationForm";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  const locale = resolveLocale(raw);
  const prog = await prisma.trainingProgram.findUnique({ where: { slug } });
  if (!prog) return {};
  return buildPageMetadata({
    locale,
    path: `/akademi/${slug}`,
    title: parseLocalized(prog.titleJson, locale),
    description: parseLocalized(prog.summaryJson, locale),
    ogImage: prog.imageUrl,
  });
}

export default async function AcademyDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  const locale: Locale = resolveLocale(raw);
  const dict = getDictionary(locale);

  const program = await prisma.trainingProgram.findUnique({
    where: { slug },
    include: { instructor: true },
  });
  if (!program) notFound();

  const title = parseLocalized(program.titleJson, locale);
  const summary = parseLocalized(program.summaryJson, locale);
  const curriculum = parseJsonSafe<string[]>(program.curriculumJson, []);
  const modeLabel =
    dict.statusLabels[program.mode as keyof typeof dict.statusLabels] ||
    program.mode;

  return (
    <div>
      <PageHero
        eyebrow={`${dict.nav.academy} · ${modeLabel}`}
        title={title}
        subtitle={summary}
        isDemo={program.isDemo}
        demoTag={dict.brand.demoTag}
        breadcrumbs={[
          { name: dict.nav.home, url: `/${locale}` },
          { name: dict.nav.academy, url: `/${locale}/akademi` },
          { name: title, url: `/${locale}/akademi/${slug}` },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-8">
          <div className="rounded-2xl overflow-hidden border border-ivory-200 shadow-sm h-72 bg-navy-900">
            <img
              src={program.imageUrl || "/images/academy-symposium.jpg"}
              alt={title}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl bg-white border border-ivory-200 p-4 space-y-1">
              <Calendar className="w-4 h-4 text-gold-600" />
              <p className="text-[11px] font-bold text-navy-600 uppercase">Takvim</p>
              <p className="text-xs font-semibold text-navy-950">
                {program.startDate} — {program.endDate}
              </p>
            </div>
            <div className="rounded-xl bg-white border border-ivory-200 p-4 space-y-1">
              <MapPin className="w-4 h-4 text-gold-600" />
              <p className="text-[11px] font-bold text-navy-600 uppercase">Konum / Format</p>
              <p className="text-xs font-semibold text-navy-950">
                {parseLocalized(program.locationJson, locale)}
              </p>
            </div>
            <div className="rounded-xl bg-white border border-ivory-200 p-4 space-y-1">
              <Users className="w-4 h-4 text-gold-600" />
              <p className="text-[11px] font-bold text-navy-600 uppercase">Kontenjan</p>
              <p className="text-xs font-semibold text-navy-950">
                {program.capacity} Katılımcı · {parseLocalized(program.scheduleTextJson, locale)}
              </p>
            </div>
          </div>

          {/* Curriculum */}
          <div className="rounded-2xl bg-white border border-ivory-200 p-7 space-y-4 shadow-sm">
            <h2 className="font-serif text-2xl font-bold text-navy-950">
              Eğitim İçeriği ve Müfredat
            </h2>
            <ul className="space-y-3">
              {curriculum.map((mod, idx) => (
                <li
                  key={idx}
                  className="p-4 rounded-xl bg-ivory-50 border border-ivory-200 flex items-start gap-3 text-sm text-navy-800"
                >
                  <CheckCircle2 className="w-4 h-4 text-gold-600 shrink-0 mt-0.5" />
                  <span>{parseLocalized(mod, locale)}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Instructor */}
          {program.instructor && (
            <div className="rounded-2xl bg-navy-950 text-white p-7 border border-gold-500/35 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-gold-400 uppercase tracking-wider">
                <GraduationCap className="w-4 h-4" />
                <span>Program Eğitmeni</span>
              </div>
              <h3 className="font-serif text-xl font-bold">{program.instructor.fullName}</h3>
              <p className="text-xs text-gold-300">
                {parseLocalized(program.instructor.titleJson, locale)} ·{" "}
                {parseLocalized(program.instructor.institutionJson, locale)}
              </p>
              <p className="text-sm text-ivory-200/85 leading-relaxed">
                {parseLocalized(program.instructor.bioJson, locale)}
              </p>
            </div>
          )}

          {/* Certificate policy notice */}
          <div className="rounded-2xl bg-gold-100/70 border border-gold-200 p-5 flex items-start gap-3 text-xs text-navy-900">
            <ShieldCheck className="w-5 h-5 text-gold-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">QR Kodlu Resmi Katılım Belgesi</p>
              <p className="mt-1 leading-relaxed">
                Eğitimi başarıyla tamamlayan katılımcılar için QR kodlu sertifikalar yalnızca yetkili TDTİM yöneticisinin onayıyla oluşturulur ve Sertifika Doğrulama Sistemi üzerinden kamuya açık şekilde doğrulanabilir.
              </p>
            </div>
          </div>
        </div>

        {/* Online Application Form */}
        <div className="lg:col-span-5">
          <div className="sticky top-32">
            <ApplicationForm
              type="TRAINING"
              targetId={program.id}
              targetTitle={title}
              dict={dict}
              heading="Eğitim Başvuru Formu"
              submitLabel={dict.common.applyNow}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
