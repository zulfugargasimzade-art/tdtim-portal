"use client";

import React, { useEffect, useRef, useState } from "react";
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

export function Navbar({ locale, dict, userName }: NavbarProps) {
  const pathname = usePathname() || `/${locale}`;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [corpOpen, setCorpOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
    setCorpOpen(false);
    setLangOpen(false);
  }, [pathname]);

  const switchLocalePath = (targetLocale: Locale) => {
    const segments = pathname.split("/");
    if (segments.length > 1 && (LOCALES as readonly string[]).includes(segments[1])) {
      segments[1] = targetLocale;
      return segments.join("/") || `/${targetLocale}`;
    }
    return `/${targetLocale}`;
  };

  const persistLocaleCookie = (targetLocale: Locale) => {
    try {
      document.cookie = `tdtim_locale=${targetLocale}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // ignore
    }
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

  return (
    <header className="no-print sticky top-0 z-50 w-full shadow-sm">
      {/* Top Institutional Utility Bar — Zoom & Mobile Safe */}
      <div className="bg-navy-950 text-ivory-100 border-b border-gold-500/20">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 min-h-[2.5rem] py-1 flex items-center justify-between gap-2 text-xs">
          <div className="hidden lg:flex items-center gap-3 min-w-0 text-ivory-200/80">
            <span className="tracking-wider uppercase font-semibold text-gold-400 shrink-0">
              {dict.brand.acronym}
            </span>
            <span className="h-3 w-px bg-gold-500/30 shrink-0" />
            <span className="truncate">{dict.brand.subtitle}</span>
          </div>

          <div className="flex items-center justify-end gap-2 sm:gap-4 ml-auto min-w-0 shrink-0">
            <Link
              href={`/${locale}/sertifika-dogrulama`}
              className="inline-flex items-center gap-1.5 text-gold-400 hover:text-gold-200 transition-colors font-medium whitespace-nowrap"
            >
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span className="text-[11px] sm:text-xs">{dict.nav.verifyCert}</span>
            </Link>

            <span className="hidden sm:inline h-3 w-px bg-white/15 shrink-0" />

            <Link
              href={`/${locale}/hesabim`}
              className="inline-flex items-center gap-1.5 text-ivory-100/85 hover:text-white transition-colors whitespace-nowrap"
              title={dict.nav.participantPortal}
            >
              <UserCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden md:inline">
                {userName ? userName.split(" ")[0] : dict.nav.participantPortal}
              </span>
            </Link>

            <Link
              href="/admin"
              className="hidden md:inline-flex items-center gap-1 text-ivory-100/75 hover:text-gold-400 transition-colors whitespace-nowrap"
            >
              <Lock className="w-3 h-3 shrink-0" />
              <span>{dict.nav.adminPanel}</span>
            </Link>

            {/* 6-Language Switcher */}
            <div className="relative shrink-0" ref={langRef}>
              <button
                type="button"
                onClick={() => setLangOpen((o) => !o)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-navy-800 hover:bg-navy-700 border border-gold-500/35 text-gold-200 font-semibold transition-colors whitespace-nowrap"
                aria-expanded={langOpen}
                aria-label={dict.nav.languageLabel}
              >
                <Globe className="w-3.5 h-3.5 text-gold-400 shrink-0" />
                <span>{LOCALE_META[locale].short}</span>
                <ChevronDown className="w-3 h-3 shrink-0" />
              </button>
              {langOpen && (
                <div className="absolute right-0 mt-1.5 w-44 rounded-xl bg-white text-navy-900 shadow-2xl border border-ivory-200 py-1.5 z-50">
                  {LOCALES.map((loc) => (
                    <Link
                      key={loc}
                      href={switchLocalePath(loc)}
                      onClick={() => {
                        persistLocaleCookie(loc);
                        setLangOpen(false);
                      }}
                      className={`flex items-center justify-between px-3.5 py-2 text-xs hover:bg-ivory-100 transition-colors ${
                        loc === locale
                          ? "font-bold text-navy-950 bg-gold-100/70"
                          : "text-navy-700"
                      }`}
                    >
                      <span>{LOCALE_META[loc].nativeName}</span>
                      <span className="text-[10px] font-bold text-gold-600">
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

      {/* Main Navigation Bar — Fluid Flexbox, Zero Collision at 50%-200% Zoom */}
      <div className="bg-white/95 backdrop-blur-md border-b border-ivory-200">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 min-h-[4.25rem] sm:min-h-[4.75rem] py-2 flex items-center justify-between gap-2 sm:gap-3">
          {/* Brand Logo & Acronym */}
          <Link
            href={`/${locale}`}
            className="flex items-center gap-2.5 shrink-0 min-w-0 group"
          >
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full overflow-hidden border-2 border-gold-500/60 bg-white shadow-sm group-hover:border-gold-500 transition-colors shrink-0">
              <img
                src="/images/tdtim-logo.jpg"
                alt={dict.brand.fullName}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-serif font-bold text-sm sm:text-base leading-tight text-navy-950 tracking-tight whitespace-nowrap">
                {dict.brand.acronym}
              </span>
              <span className="text-[10px] sm:text-[11px] font-medium text-navy-700 leading-tight max-w-[155px] sm:max-w-[190px] xl:max-w-[145px] 2xl:max-w-[205px] truncate">
                {dict.brand.fullName}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation — Activates at xl (1280px) with compact zoom-safe sizing */}
          <nav
            className="hidden xl:flex items-center justify-center gap-0.5 2xl:gap-1 min-w-0 flex-1 px-1"
            aria-label="Main"
          >
            <div
              className="relative shrink-0"
              onMouseEnter={() => setCorpOpen(true)}
              onMouseLeave={() => setCorpOpen(false)}
            >
              <button
                type="button"
                onClick={() => setCorpOpen((o) => !o)}
                className={`inline-flex items-center gap-1 px-2 2xl:px-2.5 py-1.5 rounded-md text-[12.5px] 2xl:text-[13.5px] font-medium transition-colors whitespace-nowrap ${
                  pathname.includes("/kurumsal")
                    ? "text-navy-950 bg-gold-100/70 font-semibold"
                    : "text-navy-800 hover:text-navy-950 hover:bg-ivory-100"
                }`}
              >
                <span>{dict.nav.corporate}</span>
                <ChevronDown className="w-3 h-3 text-gold-600 shrink-0" />
              </button>
              {corpOpen && (
                <div className="absolute left-0 top-full pt-1 w-64 z-50">
                  <div className="bg-white rounded-xl shadow-2xl border border-ivory-200 p-2 grid grid-cols-1 gap-0.5">
                    {CORPORATE_SLUGS.map((slug) => (
                      <Link
                        key={slug}
                        href={`/${locale}/kurumsal/${slug}`}
                        onClick={() => setCorpOpen(false)}
                        className="px-3 py-2 rounded-lg text-xs font-medium text-navy-800 hover:bg-gold-100/60 hover:text-navy-950 transition-colors"
                      >
                        {dict.corporateLinks[slug]}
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
                  className={`px-2 2xl:px-2.5 py-1.5 rounded-md text-[12.5px] 2xl:text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0 ${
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

          {/* Right CTA & Hamburger Menu */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href={`/${locale}/iletisim`}
              className="hidden sm:inline-flex items-center justify-center px-3.5 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold border border-gold-500/40 shadow-sm transition-all whitespace-nowrap"
            >
              {dict.nav.contact}
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              className="xl:hidden p-2 rounded-lg text-navy-900 hover:bg-ivory-100 border border-ivory-200 shrink-0"
              aria-label={mobileOpen ? dict.nav.closeMenu : dict.nav.openMenu}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Responsive Drawer Menu (Mobile, Tablet & High Desktop Zoom >= 125%) */}
      {mobileOpen && (
        <div className="xl:hidden bg-white border-b border-ivory-200 shadow-2xl max-h-[82vh] overflow-y-auto">
          <div className="max-w-5xl mx-auto px-4 py-5 space-y-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-gold-600 mb-2 px-1">
                {dict.nav.corporate}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-1.5">
                {CORPORATE_SLUGS.map((slug) => (
                  <Link
                    key={slug}
                    href={`/${locale}/kurumsal/${slug}`}
                    onClick={() => setMobileOpen(false)}
                    className="px-3 py-2 rounded-lg text-xs font-medium text-navy-800 bg-ivory-50 hover:bg-gold-100/60 border border-ivory-200/70"
                  >
                    {dict.corporateLinks[slug]}
                  </Link>
                ))}
              </div>
            </div>

            <div className="border-t border-ivory-200 pt-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="px-3 py-2.5 rounded-lg text-xs sm:text-sm font-semibold text-navy-900 bg-ivory-50 hover:bg-gold-100/60 border border-ivory-200/70 text-center"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* 6-Language Selector Inside Mobile Drawer */}
            <div className="border-t border-ivory-200 pt-4 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-widest text-gold-600 px-1">
                {dict.nav.languageLabel}
              </p>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                {LOCALES.map((loc) => (
                  <Link
                    key={loc}
                    href={switchLocalePath(loc)}
                    onClick={() => {
                      persistLocaleCookie(loc);
                      setMobileOpen(false);
                    }}
                    className={`px-2 py-2 rounded-lg text-center text-xs font-semibold border transition-colors ${
                      loc === locale
                        ? "bg-navy-900 text-gold-400 border-navy-900"
                        : "bg-ivory-50 text-navy-800 border-ivory-200 hover:bg-ivory-100"
                    }`}
                  >
                    {LOCALE_META[loc].nativeName}
                  </Link>
                ))}
              </div>
            </div>

            <div className="border-t border-ivory-200 pt-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <Link
                href={`/${locale}/uyelik`}
                onClick={() => setMobileOpen(false)}
                className="text-center px-3 py-2.5 rounded-lg bg-gold-500 text-navy-950 font-semibold text-xs sm:text-sm"
              >
                {dict.nav.membership}
              </Link>
              <Link
                href={`/${locale}/iletisim`}
                onClick={() => setMobileOpen(false)}
                className="text-center px-3 py-2.5 rounded-lg bg-navy-900 text-white font-semibold text-xs sm:text-sm"
              >
                {dict.nav.contact}
              </Link>
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="text-center px-3 py-2.5 rounded-lg border border-ivory-200 text-navy-700 font-semibold text-xs sm:text-sm"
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
