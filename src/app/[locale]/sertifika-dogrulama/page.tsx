import React from "react";
import type { Metadata } from "next";
import { getDictionary, resolveLocale, type Locale } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/SectionHeader";
import { CertificateVerifier } from "@/components/CertificateVerifier";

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
    path: "/sertifika-dogrulama",
    title: `${dict.nav.verifyCert} — ${dict.brand.acronym}`,
    description:
      "TDTİM QR kodlu uluslararası sertifika doğrulama sistemi. Sertifikalar yalnızca yetkili yönetici onayıyla oluşturulur.",
  });
}

export default async function VerifyCertificatePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ code?: string }>;
}) {
  const { locale: raw } = await params;
  const { code } = await searchParams;
  const locale: Locale = resolveLocale(raw);
  const dict = getDictionary(locale);

  return (
    <div>
      <PageHero
        eyebrow={dict.nav.academy}
        title={dict.nav.verifyCert}
        subtitle="QR kod veya benzersiz sertifika kodu ile TDTİM tarafından yetkili yönetici onayıyla düzenlenmiş belgeleri anında doğrulayın."
        breadcrumbs={[
          { name: dict.nav.home, url: `/${locale}` },
          { name: dict.nav.academy, url: `/${locale}/akademi` },
          { name: dict.nav.verifyCert, url: `/${locale}/sertifika-dogrulama` },
        ]}
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <CertificateVerifier
          locale={locale}
          dict={dict}
          initialCode={code || ""}
        />
      </div>
    </div>
  );
}
