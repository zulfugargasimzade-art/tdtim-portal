import type { Metadata } from "next";
import { LOCALES, type Locale } from "./i18n";

export function getSiteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
}

export function buildPageMetadata(params: {
  locale: Locale;
  path: string; // e.g. "" or "/kurumsal/hakkimizda"
  title: string;
  description: string;
  ogImage?: string | null;
  type?: "website" | "article";
  publishedTime?: string;
}): Metadata {
  const baseUrl = getSiteUrl();
  const normalizedPath = params.path.startsWith("/") || params.path === ""
    ? params.path
    : `/${params.path}`;
  const canonical = `${baseUrl}/${params.locale}${normalizedPath}`;

  const languages: Record<string, string> = {};
  for (const loc of LOCALES) {
    languages[loc] = `${baseUrl}/${loc}${normalizedPath}`;
  }
  languages["x-default"] = `${baseUrl}/tr${normalizedPath}`;

  const ogImg = params.ogImage
    ? params.ogImage.startsWith("http")
      ? params.ogImage
      : `${baseUrl}${params.ogImage}`
    : `${baseUrl}/images/hero-turkic-world.jpg`;

  return {
    title: params.title,
    description: params.description,
    alternates: {
      canonical,
      languages,
    },
    openGraph: {
      title: params.title,
      description: params.description,
      url: canonical,
      siteName: "TDTİM — Türk Dünyası Eğitim ve Gelişim Merkezi",
      locale: params.locale,
      type: params.type || "website",
      publishedTime: params.publishedTime,
      images: [
        {
          url: ogImg,
          width: 1200,
          height: 630,
          alt: params.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: params.title,
      description: params.description,
      images: [ogImg],
    },
  };
}

export function buildOrganizationSchema() {
  const baseUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: "Türk Dünyası Eğitim ve Gelişim Merkezi (TDTİM)",
    alternateName: "Türk Dünyası Təhsil İnkişaf Mərkəzi",
    url: baseUrl,
    logo: `${baseUrl}/images/tdtim-logo.jpg`,
    description:
      "Türk dünyasında eğitim, bilim, akademik gelişim, kültürel iş birliği, gençlik projeleri ve uluslararası eğitim faaliyetlerini bir araya getiren kurumsal dijital platform.",
  };
}

export function buildBreadcrumbSchema(
  items: { name: string; url: string }[]
) {
  const baseUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : `${baseUrl}${item.url}`,
    })),
  };
}

export function buildArticleSchema(params: {
  title: string;
  description: string;
  url: string;
  image?: string | null;
  author: string;
  publishedAt: string;
}) {
  const baseUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: params.title,
    description: params.description,
    url: params.url.startsWith("http") ? params.url : `${baseUrl}${params.url}`,
    image: params.image
      ? params.image.startsWith("http")
        ? params.image
        : `${baseUrl}${params.image}`
      : `${baseUrl}/images/hero-turkic-world.jpg`,
    author: {
      "@type": "Organization",
      name: params.author,
    },
    publisher: {
      "@type": "Organization",
      name: "TDTİM — Türk Dünyası Eğitim ve Gelişim Merkezi",
      logo: {
        "@type": "ImageObject",
        url: `${baseUrl}/images/tdtim-logo.jpg`,
      },
    },
    datePublished: params.publishedAt,
  };
}
