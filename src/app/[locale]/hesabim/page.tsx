import React from "react";
import { getDictionary, resolveLocale, type Locale } from "@/lib/i18n";
import { PageHero } from "@/components/SectionHeader";
import { ParticipantPortal } from "@/components/ParticipantPortal";

export const dynamic = "force-dynamic";

export default async function AccountPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = resolveLocale(raw);
  const dict = getDictionary(locale);

  return (
    <div>
      <PageHero
        eyebrow={dict.nav.academy}
        title={dict.nav.participantPortal}
        subtitle="Eğitim başvurularınızı takip edin ve yetkili yönetici onaylı QR kodlu sertifikalarınıza tek yerden erişin."
        breadcrumbs={[
          { name: dict.nav.home, url: `/${locale}` },
          { name: dict.nav.participantPortal, url: `/${locale}/hesabim` },
        ]}
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <ParticipantPortal locale={locale} />
      </div>
    </div>
  );
}
