import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { LOCALES } from "@/lib/i18n";
import { getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const entries: MetadataRoute.Sitemap = [];

  const staticPaths = [
    "",
    "/turk-dunyasi",
    "/akademi",
    "/sertifika-dogrulama",
    "/projeler",
    "/genclik",
    "/haberler",
    "/yayinlar",
    "/etkinlikler",
    "/is-birlikleri",
    "/iletisim",
    "/uyelik",
    "/hukuki/kvkk",
    "/hukuki/gizlilik-politikasi",
    "/hukuki/cerez-politikasi",
  ];

  const [corporate, countries, news, projects, events, programs] =
    await Promise.all([
      prisma.corporatePage.findMany({ select: { slug: true, updatedAt: true } }),
      prisma.country.findMany({ select: { slug: true, updatedAt: true } }),
      prisma.news.findMany({
        where: { isPublished: true },
        select: { slug: true, updatedAt: true },
      }),
      prisma.project.findMany({ select: { slug: true, updatedAt: true } }),
      prisma.event.findMany({ select: { slug: true, updatedAt: true } }),
      prisma.trainingProgram.findMany({
        where: { isPublished: true },
        select: { slug: true, updatedAt: true },
      }),
    ]);

  const dynamicPaths: { path: string; lastModified: Date }[] = [
    ...corporate.map((c) => ({ path: `/kurumsal/${c.slug}`, lastModified: c.updatedAt })),
    ...countries.map((c) => ({ path: `/turk-dunyasi/${c.slug}`, lastModified: c.updatedAt })),
    ...news.map((n) => ({ path: `/haberler/${n.slug}`, lastModified: n.updatedAt })),
    ...projects.map((p) => ({ path: `/projeler/${p.slug}`, lastModified: p.updatedAt })),
    ...events.map((e) => ({ path: `/etkinlikler/${e.slug}`, lastModified: e.updatedAt })),
    ...programs.map((t) => ({ path: `/akademi/${t.slug}`, lastModified: t.updatedAt })),
  ];

  const allRoutes = [
    ...staticPaths.map((p) => ({ path: p, lastModified: new Date() })),
    ...dynamicPaths,
  ];

  for (const route of allRoutes) {
    const languages: Record<string, string> = {};
    for (const loc of LOCALES) {
      languages[loc] = `${baseUrl}/${loc}${route.path}`;
    }

    for (const loc of LOCALES) {
      entries.push({
        url: `${baseUrl}/${loc}${route.path}`,
        lastModified: route.lastModified,
        changeFrequency: route.path === "" ? "daily" : "weekly",
        priority: route.path === "" ? 1.0 : 0.8,
        alternates: { languages },
      });
    }
  }

  return entries;
}
