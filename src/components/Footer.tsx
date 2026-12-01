import React from "react";
import Link from "next/link";
import { Mail, MapPin, ShieldCheck, Globe, ArrowUpRight } from "lucide-react";
import { LOCALES, LOCALE_META, type Locale, type SiteDictionary } from "@/lib/i18n";

interface FooterProps {
  locale: Locale;
  dict: SiteDictionary;
}

export function Footer({ locale, dict }: FooterProps) {
  return (
    <footer className="no-print bg-navy-950 text-ivory-100 border-t-2 border-gold-500/60 bg-turkic-pattern mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <div className="flex items-center gap-3.5">
              <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-gold-500 bg-white p-0.5 shrink-0 shadow-lg">
                <img
                  src="/images/tdtim-logo.jpg"
                  alt={dict.brand.fullName}
                  className="w-full h-full object-cover rounded-full"
                />
              </div>
              <div>
                <p className="font-serif font-bold text-xl text-white tracking-tight">
                  {dict.brand.acronym}
                </p>
                <p className="text-xs text-gold-400 font-medium leading-snug">
                  {dict.brand.fullName}
                </p>
              </div>
            </div>
            <p className="text-sm text-ivory-200/75 leading-relaxed">
              {dict.footer.description}
            </p>
            <div className="space-y-2 text-xs text-ivory-200/80 pt-1">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-gold-400 shrink-0" />
                <span>Ankara / Bakü · Türk Dünyası Koordinasyon Ağı</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-gold-400 shrink-0" />
                <span>info@tdtim.org</span>
              </div>
            </div>
          </div>

          {/* Institutional Links */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-serif text-sm font-bold text-gold-400 uppercase tracking-wider">
              {dict.footer.colInstitutional}
            </h3>
            <ul className="space-y-2 text-sm text-ivory-200/80">
              <li>
                <Link href={`/${locale}/kurumsal/hakkimizda`} className="hover:text-gold-400 transition-colors">
                  {dict.corporateLinks.hakkimizda}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/kurumsal/misyon-vizyon`} className="hover:text-gold-400 transition-colors">
                  {dict.corporateLinks["misyon-vizyon"]}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/kurumsal/yonetim-kurulu`} className="hover:text-gold-400 transition-colors">
                  {dict.corporateLinks["yonetim-kurulu"]}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/kurumsal/danisma-kurulu`} className="hover:text-gold-400 transition-colors">
                  {dict.corporateLinks["danisma-kurulu"]}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/kurumsal/organizasyon-semasi`} className="hover:text-gold-400 transition-colors">
                  {dict.corporateLinks["organizasyon-semasi"]}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/kurumsal/kurumsal-belgeler`} className="hover:text-gold-400 transition-colors">
                  {dict.corporateLinks["kurumsal-belgeler"]}
                </Link>
              </li>
            </ul>
          </div>

          {/* Platform Modules */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-serif text-sm font-bold text-gold-400 uppercase tracking-wider">
              {dict.footer.colPrograms}
            </h3>
            <ul className="space-y-2 text-sm text-ivory-200/80">
              <li>
                <Link href={`/${locale}/turk-dunyasi`} className="hover:text-gold-400 transition-colors">
                  {dict.nav.turkicWorld}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/akademi`} className="hover:text-gold-400 transition-colors">
                  {dict.nav.academy}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/projeler`} className="hover:text-gold-400 transition-colors">
                  {dict.nav.projects}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/genclik`} className="hover:text-gold-400 transition-colors">
                  {dict.nav.youth}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/etkinlikler`} className="hover:text-gold-400 transition-colors">
                  {dict.nav.events}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/yayinlar`} className="hover:text-gold-400 transition-colors">
                  {dict.nav.publications}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/is-birlikleri`} className="hover:text-gold-400 transition-colors">
                  {dict.nav.partnerships}
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources & Legal */}
          <div className="lg:col-span-3 space-y-5">
            <div className="space-y-3">
              <h3 className="font-serif text-sm font-bold text-gold-400 uppercase tracking-wider">
                {dict.footer.colResources}
              </h3>
              <ul className="space-y-2 text-sm text-ivory-200/80">
                <li>
                  <Link
                    href={`/${locale}/sertifika-dogrulama`}
                    className="inline-flex items-center gap-1.5 text-gold-400 hover:text-gold-200 font-medium"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>{dict.nav.verifyCert}</span>
                  </Link>
                </li>
                <li>
                  <Link href={`/${locale}/uyelik`} className="hover:text-gold-400 transition-colors">
                    {dict.nav.membership}
                  </Link>
                </li>
                <li>
                  <Link href={`/${locale}/iletisim`} className="hover:text-gold-400 transition-colors">
                    {dict.nav.contact}
                  </Link>
                </li>
                <li>
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-1 hover:text-gold-400 transition-colors"
                  >
                    <span>{dict.nav.adminPanel}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2 pt-2 border-t border-white/10">
              <p className="text-xs font-semibold uppercase tracking-wider text-gold-400/90 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5" />
                <span>Dil / Language</span>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {LOCALES.map((loc) => (
                  <Link
                    key={loc}
                    href={`/${loc}`}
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
            </div>
          </div>
        </div>

        {/* Legal & Copyright Bottom Row */}
        <div className="pt-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-ivory-200/65">
          <div className="space-y-1">
            <p>© {new Date().getFullYear()} {dict.footer.rights}</p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link href={`/${locale}/hukuki/kvkk`} className="hover:text-gold-400 transition-colors">
              {dict.footer.kvkk}
            </Link>
            <Link href={`/${locale}/hukuki/gizlilik-politikasi`} className="hover:text-gold-400 transition-colors">
              {dict.footer.privacy}
            </Link>
            <Link href={`/${locale}/hukuki/cerez-politikasi`} className="hover:text-gold-400 transition-colors">
              {dict.footer.cookies}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
