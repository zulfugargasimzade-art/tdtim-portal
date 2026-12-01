"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LOCALES, LOCALE_META, type Locale } from "@/lib/i18n";

export function FooterLanguageLinks({ locale }: { locale: Locale }) {
  const pathname = usePathname() || `/${locale}`;

  const switchLocalePath = (targetLocale: Locale) => {
    const segments = pathname.split("/");
    if (segments.length > 1 && (LOCALES as readonly string[]).includes(segments[1])) {
      segments[1] = targetLocale;
      return segments.join("/") || `/${targetLocale}`;
    }
    return `/${targetLocale}`;
  };

  return (
    <div className="flex flex-wrap gap-1.5">
      {LOCALES.map((loc) => (
        <Link
          key={loc}
          href={switchLocalePath(loc)}
          onClick={() => {
            try {
              document.cookie = `tdtim_locale=${loc}; path=/; max-age=31536000; SameSite=Lax`;
            } catch {
              // ignore
            }
          }}
          className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors ${
            loc === locale
              ? "bg-gold-500 text-navy-950"
              : "bg-navy-800 text-ivory-200 hover:bg-navy-700"
          }`}
        >
          {LOCALE_META[loc].nativeName}
        </Link>
      ))}
    </div>
  );
}
