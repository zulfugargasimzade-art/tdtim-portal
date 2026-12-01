"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Globe,
  Menu,
  X,
  ShieldCheck,
  UserCircle2,
  Lock,
} from "lucide-react";
import {
  LOCALES,
  LOCALE_META,
  type Locale,
  type SiteDictionary,
} from "@/lib/i18n";

interface NavbarProps {
  locale: Locale;
  dict: SiteDictionary;
  userRole?: string | null;
  userName?: string | null;
}

const CORPORATE_SLUGS = [
  "hakkimizda",
  "tarihcemiz",
  "misyon-vizyon",
  "temel-degerlerimiz",
  "yonetim-kurulu",
  "danisma-kurulu",
  "organizasyon-semasi",
  "faaliyet-alanlarimiz",
  "kurumsal-belgeler",
] as const;

export function Navbar({ locale, dict, userRole, userName }: NavbarProps) {
  const pathname = usePathname() || `/${locale}`;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [corpOpen, setCorpOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);

  const switchLocalePath = (targetLocale: Locale) => {
    const segments = pathname.split("/");
    if (segments.length > 1 && LOCALES.includes(segments[1] as Locale)) {
      segments[1] = targetLocale;
      return segments.join("/") || `/${targetLocale}`;
    }
    return `/${targetLocale}`;
  };

  const navItems = [
    { label: dict.nav.turkicWorld, href: `/${locale}/turk-dunyasi` },
    { label: dict.nav.academy, href: `/${locale}/akademi` },
    { label: dict.nav.projects, href: `/${locale}/projeler` },
    { label: dict.nav.youth, href: `/${locale}/genclik` },
    { label: dict.nav.events, href: `/${locale}/etkinlikler` },
    { label: dict.nav.publications, href: `/${locale}/yayinlar` },
    { label: dict.nav.news, href: `/${locale}/haberler` },
    { label: dict.nav.partnerships, href: `/${locale}/is-birlikleri` },
  ];

  const isAdminRole =
    userRole === "SUPER_ADMIN" ||
    userRole === "EDITOR" ||
    userRole === "CONTENT_MANAGER";

  return (
    <header className="no-print sticky top-0 z-50 w-full shadow-sm">
      {/* Top Institutional Utility Bar */}
      <div className="bg-navy-950 text-ivory-100 border-b border-gold-500/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-10 flex items-center justify-between text-xs">
          <div className="hidden md:flex items-center gap-4 text-ivory-200/80">
            <span className="tracking-wider uppercase font-medium text-gold-400">
              {dict.brand.acronym}
            </span>
            <span className="h-3 w-px bg-gold-500/30" />
            <span className="truncate">{dict.brand.subtitle}</span>
          </div>

          <div className="flex items-center gap-3 sm:gap-5 ml-auto">
            <Link
              href={`/${locale}/sertifika-dogrulama`}
              className="flex items-center gap-1.5 text-gold-400 hover:text-gold-200 transition-colors font-medium"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{dict.nav.verifyCert}</span>
            </Link>

            <span className="hidden sm:inline h-3 w-px bg-white/15" />

            <Link
              href={`/${locale}/hesabim`}
              className="flex items-center gap-1.5 text-ivory-100/85 hover:text-white transition-colors"
            >
              <UserCircle2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {userName ? userName.split(" ")[0] : dict.nav.participantPortal}
              </span>
            </Link>

            <Link
              href="/admin"
              className="hidden sm:flex items-center gap-1.5 text-ivory-100/75 hover:text-gold-400 transition-colors"
            >
              <Lock className="w-3 h-3" />
              <span>{isAdminRole ? dict.nav.adminPanel : dict.nav.adminPanel}</span>
            </Link>

            {/* Language Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setLangOpen(!langOpen)}
                className="flex items-center gap-1.5 px-2 py-1 rounded bg-navy-800 hover:bg-navy-700 border border-gold-500/30 text-gold-200 font-semibold transition-colors"
                aria-expanded={langOpen}
              >
                <Globe className="w-3.5 h-3.5 text-gold-400" />
                <span>{LOCALE_META[locale].short}</span>
                <ChevronDown className="w-3 h-3" />
              </button>
              {langOpen && (
                <div
                  className="absolute right-0 mt-1.5 w-40 rounded-lg bg-white text-navy-900 shadow-xl border border-ivory-200 py-1 z-50"
                  onMouseLeave={() => setLangOpen(false)}
                >
                  {LOCALES.map((loc) => (
                    <Link
                      key={loc}
                      href={switchLocalePath(loc)}
                      onClick={() => setLangOpen(false)}
                      className={`flex items-center justify-between px-3 py-2 text-xs hover:bg-ivory-100 transition-colors ${
                        loc === locale
                          ? "font-bold text-navy-950 bg-gold-100/60"
                          : "text-navy-700"
                      }`}
                    >
                      <span>{LOCALE_META[loc].nativeName}</span>
                      <span className="text-[10px] font-semibold text-gold-600">
                        {LOCALE_META[loc].short}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="bg-white/95 backdrop-blur-md border-b border-ivory-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link
            href={`/${locale}`}
            className="flex items-center gap-3 shrink-0 group"
          >
            <div className="w-13 h-13 rounded-full overflow-hidden border-2 border-gold-500/60 bg-white shadow-sm group-hover:border-gold-500 transition-colors flex items-center justify-center">
              <img
                src="/images/tdtim-logo.jpg"
                alt={dict.brand.fullName}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-serif font-bold text-base sm:text-lg leading-tight text-navy-950 tracking-tight">
                {dict.brand.acronym}
              </span>
              <span className="text-[11px] sm:text-xs font-medium text-navy-700 leading-tight max-w-[190px] sm:max-w-[230px] line-clamp-1">
                {dict.brand.fullName}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-1" aria-label="Main">
            {/* Institutional Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setCorpOpen(true)}
              onMouseLeave={() => setCorpOpen(false)}
            >
              <button
                type="button"
                onClick={() => setCorpOpen(!corpOpen)}
                className={`flex items-center gap-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  pathname.includes("/kurumsal")
                    ? "text-navy-950 bg-gold-100/70"
                    : "text-navy-800 hover:text-navy-950 hover:bg-ivory-100"
                }`}
              >
                <span>{dict.nav.corporate}</span>
                <ChevronDown className="w-3.5 h-3.5 text-gold-600" />
              </button>
              {corpOpen && (
                <div className="absolute left-0 top-full pt-1 w-72 z-50">
                  <div className="bg-white rounded-xl shadow-2xl border border-ivory-200 p-2 grid grid-cols-1 gap-0.5">
                    {CORPORATE_SLUGS.map((slug) => (
                      <Link
                        key={slug}
                        href={`/${locale}/kurumsal/${slug}`}
                        onClick={() => setCorpOpen(false)}
                        className="px-3.5 py-2 rounded-lg text-sm text-navy-800 hover:bg-gold-100/60 hover:text-navy-950 font-medium transition-colors flex items-center justify-between"
                      >
                        <span>{dict.corporateLinks[slug]}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {navItems.map((item) => {
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-2.5 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? "text-navy-950 bg-gold-100/70 font-semibold"
                      : "text-navy-800 hover:text-navy-950 hover:bg-ivory-100"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right CTA & Mobile Toggle */}
          <div className="flex items-center gap-2.5">
            <Link
              href={`/${locale}/iletisim`}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs sm:text-sm font-semibold border border-gold-500/40 shadow-sm transition-all"
            >
              {dict.nav.contact}
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="xl:hidden p-2 rounded-lg text-navy-900 hover:bg-ivory-100 border border-ivory-200"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="xl:hidden bg-white border-b border-ivory-200 shadow-2xl max-h-[82vh] overflow-y-auto">
          <div className="px-4 py-5 space-y-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-gold-600 mb-2 px-2">
                {dict.nav.corporate}
              </p>
              <div className="grid grid-cols-2 gap-1">
                {CORPORATE_SLUGS.map((slug) => (
                  <Link
                    key={slug}
                    href={`/${locale}/kurumsal/${slug}`}
                    onClick={() => setMobileOpen(false)}
                    className="px-2.5 py-2 rounded-lg text-xs font-medium text-navy-800 hover:bg-ivory-100"
                  >
                    {dict.corporateLinks[slug]}
                  </Link>
                ))}
              </div>
            </div>

            <div className="border-t border-ivory-200 pt-3">
              <div className="grid grid-cols-2 gap-1.5">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="px-3 py-2.5 rounded-lg text-sm font-semibold text-navy-900 bg-ivory-50 hover:bg-gold-100/60 border border-ivory-200/70"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="border-t border-ivory-200 pt-3 flex flex-wrap gap-2">
              <Link
                href={`/${locale}/uyelik`}
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center px-3 py-2.5 rounded-lg bg-gold-500 text-navy-950 font-semibold text-sm"
              >
                {dict.nav.membership}
              </Link>
              <Link
                href={`/${locale}/iletisim`}
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center px-3 py-2.5 rounded-lg bg-navy-900 text-white font-semibold text-sm"
              >
                {dict.nav.contact}
              </Link>
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="w-full text-center px-3 py-2 rounded-lg border border-ivory-200 text-navy-700 font-medium text-xs"
              >
                {dict.nav.adminPanel}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
