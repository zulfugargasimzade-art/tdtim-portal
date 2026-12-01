"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Printer,
  QrCode,
  Search,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { parseLocalized, type Locale, type SiteDictionary } from "@/lib/i18n";

interface VerifiedCert {
  id: string;
  code: string;
  recipientName: string;
  programTitleJson: string;
  issueDate: string;
  expiryDate?: string | null;
  status: string;
  issuedByName: string;
  notes?: string | null;
  verifyUrl: string;
  qrDataUrl: string;
}

export function CertificateVerifier({
  locale,
  dict,
  initialCode = "",
}: {
  locale: Locale;
  dict: SiteDictionary;
  initialCode?: string;
}) {
  const [code, setCode] = useState(initialCode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [cert, setCert] = useState<VerifiedCert | null>(null);

  async function verify(targetCode: string) {
    const trimmed = targetCode.trim().toUpperCase();
    if (!trimmed) return;
    setLoading(true);
    setError("");
    setCert(null);
    try {
      const res = await fetch(
        `/api/certificates/verify?code=${encodeURIComponent(trimmed)}&locale=${locale}`
      );
      const data = await res.json();
      if (!res.ok) {
        setError(dict.certificate.notFoundFallback);
      } else {
        setCert(data.certificate);
      }
    } catch {
      setError(dict.certificate.serverError);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialCode) {
      verify(initialCode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCode]);

  return (
    <div className="space-y-8">
      <div className="no-print rounded-2xl bg-white border border-ivory-200 p-5 sm:p-8 shadow-sm space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            verify(code);
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-navy-600 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder={dict.certificate.inputPlaceholder}
              className="w-full pl-11 pr-4 py-3.5 rounded-xl border border-ivory-200 bg-ivory-50 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-gold-500/40 focus:border-gold-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-bold border border-gold-500/40 transition-colors shrink-0"
          >
            <QrCode className="w-4 h-4 text-gold-400" />
            <span>{loading ? dict.common.loading : dict.nav.verifyCert}</span>
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 text-xs text-navy-600">
          <span>{dict.certificate.sampleCodesLabel}</span>
          {["TDTIM-2026-0001", "TDTIM-2026-0002"].map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => {
                setCode(sample);
                verify(sample);
              }}
              className="px-2.5 py-1 rounded-md bg-gold-100 hover:bg-gold-200 text-navy-950 font-mono font-semibold transition-colors"
            >
              {sample}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-2xl bg-red-50 border border-red-200 p-6 flex items-center gap-3 text-red-900">
          <ShieldAlert className="w-6 h-6 text-red-600 shrink-0" />
          <div>
            <p className="font-bold text-sm">{dict.certificate.notFoundTitle}</p>
            <p className="text-xs mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {cert && (
        <div className="space-y-4">
          <div className="no-print flex items-center justify-between flex-wrap gap-3">
            <div
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold ${
                cert.status === "VALID"
                  ? "bg-emerald-100 text-emerald-900 border border-emerald-200"
                  : "bg-red-100 text-red-900 border border-red-200"
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {cert.status === "VALID"
                  ? dict.statusLabels.VALID
                  : dict.statusLabels.REVOKED}
              </span>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-900 text-white text-xs font-semibold hover:bg-navy-800"
            >
              <Printer className="w-4 h-4 text-gold-400" />
              <span>{dict.certificate.printButton}</span>
            </button>
          </div>

          <div className="relative rounded-3xl bg-white border-[6px] border-double border-gold-500 p-6 sm:p-12 shadow-2xl overflow-hidden">
            <div className="absolute inset-0 bg-turkic-pattern-light pointer-events-none" />
            <div className="relative z-10 flex flex-col items-center text-center space-y-6">
              <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-gold-500 bg-white shadow">
                <img
                  src="/images/tdtim-logo.jpg"
                  alt={dict.brand.acronym}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold-600">
                  {dict.brand.fullName}
                </p>
                <h2 className="font-serif text-[clamp(1.4rem,4vw,2.25rem)] font-bold text-navy-950">
                  {dict.certificate.diplomaHeading}
                </h2>
              </div>

              <div className="h-px w-40 bg-gradient-to-r from-transparent via-gold-500 to-transparent" />

              <div className="space-y-2 max-w-2xl">
                <p className="text-xs uppercase tracking-widest text-navy-600">
                  {dict.certificate.awardedTo}
                </p>
                <p className="font-serif text-2xl sm:text-3xl font-bold text-navy-950">
                  {cert.recipientName}
                </p>
                <p className="text-sm text-navy-700 pt-2">
                  {dict.certificate.completionStatement}
                </p>
                <p className="font-serif text-lg sm:text-xl font-bold text-navy-900 pt-1">
                  {parseLocalized(cert.programTitleJson, locale)}
                </p>
              </div>

              <div className="w-full max-w-2xl pt-6 border-t border-ivory-200 grid grid-cols-1 sm:grid-cols-3 gap-6 items-center text-center sm:text-left">
                <div className="space-y-1 text-xs">
                  <p className="text-navy-500 uppercase font-semibold">
                    {dict.certificate.codeLabel}
                  </p>
                  <p className="font-mono font-bold text-navy-950">{cert.code}</p>
                  <p className="text-navy-500 uppercase font-semibold pt-2">
                    {dict.certificate.issueDateLabel}
                  </p>
                  <p className="font-semibold text-navy-950">{cert.issueDate}</p>
                </div>

                <div className="flex flex-col items-center">
                  <img
                    src={cert.qrDataUrl}
                    alt={`QR ${cert.code}`}
                    className="w-28 h-28 rounded-lg border border-ivory-200 p-1 bg-white shadow-sm"
                  />
                  <span className="text-[10px] text-navy-600 mt-1 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-gold-600" />
                    {dict.certificate.qrVerifiable}
                  </span>
                </div>

                <div className="space-y-1 text-xs sm:text-right">
                  <p className="text-navy-500 uppercase font-semibold">
                    {dict.certificate.issuedByLabel}
                  </p>
                  <p className="font-bold text-navy-950">{cert.issuedByName}</p>
                  <p className="text-navy-500 uppercase font-semibold pt-2">
                    {dict.certificate.statusLabel}
                  </p>
                  <p
                    className={`font-bold ${
                      cert.status === "VALID" ? "text-emerald-700" : "text-red-700"
                    }`}
                  >
                    {cert.status === "VALID"
                      ? dict.statusLabels.VALID
                      : dict.statusLabels.REVOKED}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
