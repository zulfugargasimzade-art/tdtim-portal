import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Newspaper } from "lucide-react";
import { prisma } from "@/lib/prisma";
import {
  formatDateByLocale,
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
    path: "/haberler",
    title: `${dict.nav.news} — ${dict.brand.acronym}`,
    description: dict.pages.newsSubtitle,
  });
}

const NEWS_CATEGORIES = [
  "",
  "KURUMSAL",
  "EGITIM",
  "TURK_DUNYASI",
  "GENCLIK",
  "ETKINLIK",
  "YAYIN",
];

export default async function NewsListPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string }>;
}) {
  const { locale: raw } = await params;
  const { category } = await searchParams;
  const locale: Locale = resolveLocale(raw);
  const dict = getDictionary(locale);

  const items = await prisma.news.findMany({
    where: {
      isPublished: true,
      ...(category ? { category } : {}),
    },
    orderBy: { publishedAt: "desc" },
  });

  return (
    <div>
      <PageHero
        eyebrow={dict.home.newsEyebrow}
        title={dict.nav.news}
        subtitle={dict.pages.newsSubtitle}
        breadcrumbs={[
          { name: dict.nav.home, url: `/${locale}` },
          { name: dict.nav.news, url: `/${locale}/haberler` },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14 space-y-10">
        <div className="flex flex-wrap gap-2">
          {NEWS_CATEGORIES.map((cat) => {
            const active = (category || "") === cat;
            const label = cat ? dict.categories.news[cat] || cat : dict.common.all;
            return (
              <Link
                key={cat || "all"}
                href={cat ? `/${locale}/haberler?category=${cat}` : `/${locale}/haberler`}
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <Link
              key={item.id}
              href={`/${locale}/haberler/${item.slug}`}
              className="group rounded-2xl bg-white border border-ivory-200 hover:border-gold-500/60 overflow-hidden shadow-sm hover:shadow-xl transition-all flex flex-col"
            >
              <div className="relative h-52 bg-navy-900 overflow-hidden">
                <img
                  src={item.imageUrl || "/images/hero-turkic-world.jpg"}
                  alt={parseLocalized(item.titleJson, locale)}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded bg-navy-950/85 text-gold-400 text-[10px] font-bold">
                  {dict.categories.news[item.category] || item.category}
                </span>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-navy-600">
                    <span className="inline-flex items-center gap-1.5">
                      <Newspaper className="w-3.5 h-3.5 text-gold-600" />
                      {formatDateByLocale(item.publishedAt, locale)}
                    </span>
                  </div>
                  <h2 className="font-serif text-xl font-bold text-navy-950 group-hover:text-gold-600 transition-colors">
                    {parseLocalized(item.titleJson, locale)}
                  </h2>
                  <p className="text-sm text-navy-700 line-clamp-3 leading-relaxed">
                    {parseLocalized(item.excerptJson, locale)}
                  </p>
                </div>
                <span className="text-xs font-bold text-navy-900 inline-flex items-center gap-1">
                  {dict.common.readMore}
                  <ArrowRight className="w-3.5 h-3.5 text-gold-600" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
