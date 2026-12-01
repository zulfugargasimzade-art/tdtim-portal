import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Calendar, User } from "lucide-react";
import { prisma } from "@/lib/prisma";
import {
  getDictionary,
  parseLocalized,
  resolveLocale,
  type Locale,
} from "@/lib/i18n";
import { buildArticleSchema, buildPageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/SectionHeader";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  const locale = resolveLocale(raw);
  const article = await prisma.news.findUnique({ where: { slug } });
  if (!article) return {};
  return buildPageMetadata({
    locale,
    path: `/haberler/${slug}`,
    title: parseLocalized(article.seoTitleJson || article.titleJson, locale),
    description: parseLocalized(article.seoDescJson || article.excerptJson, locale),
    ogImage: article.ogImageUrl || article.imageUrl,
    type: "article",
    publishedTime: article.publishedAt.toISOString(),
  });
}

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  const locale: Locale = resolveLocale(raw);
  const dict = getDictionary(locale);

  const article = await prisma.news.findUnique({ where: { slug } });
  if (!article) notFound();

  const title = parseLocalized(article.titleJson, locale);
  const excerpt = parseLocalized(article.excerptJson, locale);
  const content = parseLocalized(article.contentJson, locale);

  const schema = buildArticleSchema({
    title,
    description: excerpt,
    url: `/${locale}/haberler/${slug}`,
    image: article.ogImageUrl || article.imageUrl,
    author: article.authorName,
    publishedAt: article.publishedAt.toISOString(),
  });

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <PageHero
        eyebrow={`${dict.nav.news} · ${article.category}`}
        title={title}
        subtitle={excerpt}
        isDemo={article.isDemo}
        demoTag={dict.brand.demoTag}
        breadcrumbs={[
          { name: dict.nav.home, url: `/${locale}` },
          { name: dict.nav.news, url: `/${locale}/haberler` },
          { name: title, url: `/${locale}/haberler/${slug}` },
        ]}
      />

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
        <div className="flex flex-wrap items-center gap-6 text-xs text-navy-600 pb-4 border-b border-ivory-200">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Calendar className="w-4 h-4 text-gold-600" />
            {dict.common.publishedAt}:{" "}
            {new Date(article.publishedAt).toLocaleDateString("tr-TR")}
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <User className="w-4 h-4 text-gold-600" />
            {dict.common.author}: {article.authorName}
          </span>
        </div>

        {article.imageUrl && (
          <div className="rounded-2xl overflow-hidden border border-ivory-200 shadow-md h-80 sm:h-[420px] bg-navy-900">
            <img
              src={article.imageUrl}
              alt={title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="rounded-2xl bg-white border border-ivory-200 p-7 sm:p-10 shadow-sm space-y-5">
          {content.split("\n\n").map((para, idx) => (
            <p key={idx} className="text-base text-navy-800 leading-relaxed">
              {para}
            </p>
          ))}
        </div>

        <Link
          href={`/${locale}/haberler`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-navy-900 hover:text-gold-600"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{dict.common.backToList}</span>
        </Link>
      </article>
    </div>
  );
}
