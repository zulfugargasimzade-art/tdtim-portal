import React from "react";
import { notFound } from "next/navigation";
import { isValidLocale, getDictionary, type Locale } from "@/lib/i18n";
import { getCurrentUser } from "@/lib/auth";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CookieConsent } from "@/components/CookieConsent";

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale as Locale);
  const user = await getCurrentUser();

  return (
    <>
      <Navbar
        locale={locale as Locale}
        dict={dict}
        userRole={user?.role ?? null}
        userName={user?.fullName ?? null}
      />
      <main className="flex-1">{children}</main>
      <Footer locale={locale as Locale} dict={dict} />
      <CookieConsent locale={locale as Locale} dict={dict} />
    </>
  );
}
