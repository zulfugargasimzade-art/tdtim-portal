"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Cookie, ShieldCheck } from "lucide-react";
import type { Locale, SiteDictionary } from "@/lib/i18n";

const STORAGE_KEY = "tdtim_cookie_consent_v1";

export function CookieConsent({
  locale,
  dict,
}: {
  locale: Locale;
  dict: SiteDictionary;
}) {
  const [visible, setVisible] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [analytics, setAnalytics] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) setVisible(true);
    } catch {
      // ignore storage errors
    }
  }, []);

  const save = (prefs: { necessary: boolean; analytics: boolean }) => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...prefs, updatedAt: new Date().toISOString() })
      );
    } catch {
      // ignore
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="no-print fixed bottom-3 left-3 right-3 sm:left-auto sm:right-6 sm:bottom-5 sm:max-w-md z-50 rounded-2xl bg-navy-950 text-ivory-100 border border-gold-500/40 shadow-2xl p-4 sm:p-5 animate-fade-up">
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-xl bg-gold-500/15 text-gold-400 shrink-0">
          <Cookie className="w-5 h-5" />
        </div>
        <div className="space-y-2 flex-1 min-w-0">
          <h4 className="font-serif text-sm font-bold text-white">
            {dict.cookieBanner.title}
          </h4>
          <p className="text-xs text-ivory-200/80 leading-relaxed">
            {dict.cookieBanner.description}{" "}
            <Link
              href={`/${locale}/hukuki/cerez-politikasi`}
              className="text-gold-400 underline hover:text-gold-200"
            >
              {dict.cookieBanner.policyLink}
            </Link>
          </p>

          {showDetails && (
            <div className="mt-2 p-3 rounded-lg bg-navy-900 border border-white/10 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 font-medium text-white">
                  <ShieldCheck className="w-3.5 h-3.5 text-gold-400 shrink-0" />
                  {dict.cookieBanner.essentialLabel}
                </span>
                <span className="text-[10px] uppercase font-bold text-gold-400">
                  {dict.cookieBanner.activeLabel}
                </span>
              </div>
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span className="text-ivory-200/80">{dict.cookieBanner.analyticsLabel}</span>
                <input
                  type="checkbox"
                  checked={analytics}
                  onChange={(e) => setAnalytics(e.target.checked)}
                  className="accent-gold-500"
                />
              </label>
            </div>
          )}

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={() => save({ necessary: true, analytics: true })}
              className="px-3.5 py-2 rounded-lg bg-gold-500 hover:bg-gold-400 text-navy-950 text-xs font-bold transition-colors"
            >
              {dict.cookieBanner.acceptAll}
            </button>
            <button
              type="button"
              onClick={() => save({ necessary: true, analytics })}
              className="px-3.5 py-2 rounded-lg bg-navy-800 hover:bg-navy-700 text-ivory-100 text-xs font-semibold border border-white/15 transition-colors"
            >
              {dict.cookieBanner.necessaryOnly}
            </button>
            <button
              type="button"
              onClick={() => setShowDetails(!showDetails)}
              className="px-2.5 py-2 text-xs text-gold-400 hover:text-gold-200 font-medium"
            >
              {dict.cookieBanner.settings}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
