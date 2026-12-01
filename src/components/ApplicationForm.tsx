"use client";

import React, { useState } from "react";
import { CheckCircle2, Send, AlertCircle } from "lucide-react";
import type { SiteDictionary } from "@/lib/i18n";

interface ApplicationFormProps {
  type: "TRAINING" | "EVENT" | "YOUTH" | "MEMBERSHIP";
  targetId?: string;
  targetTitle: string;
  dict: SiteDictionary;
  heading?: string;
  submitLabel?: string;
  extraFieldLabel?: string;
}

export function ApplicationForm({
  type,
  targetId,
  targetTitle,
  dict,
  heading,
  submitLabel,
  extraFieldLabel,
}: ApplicationFormProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [institution, setInstitution] = useState("");
  const [message, setMessage] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState(""); // honeypot
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successId, setSuccessId] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          targetId: targetId || null,
          targetTitle,
          fullName,
          email,
          phone,
          country,
          institution,
          message,
          website_url: websiteUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Başvuru gönderilemedi.");
      } else {
        setSuccessId(data.id);
        setFullName("");
        setEmail("");
        setPhone("");
        setCountry("");
        setInstitution("");
        setMessage("");
      }
    } catch {
      setError("Bağlantı hatası oluştu. Lütfen tekrar deneyin.");
    } finally {
      setLoading(false);
    }
  }

  if (successId) {
    return (
      <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 text-emerald-950 space-y-2">
        <div className="flex items-center gap-2 font-serif text-lg font-bold">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          <span>{dict.common.successTitle}</span>
        </div>
        <p className="text-sm text-emerald-800">
          Başvuru referans kodunuz: <strong className="font-mono">{successId}</strong>.
          Yetkili değerlendirme süreci sonrasında e-posta adresiniz üzerinden bilgilendirme yapılacaktır.
        </p>
        <button
          type="button"
          onClick={() => setSuccessId("")}
          className="mt-2 text-xs font-semibold underline text-emerald-700 hover:text-emerald-900"
        >
          Yeni başvuru gönder
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl bg-white border border-ivory-200 shadow-sm p-6 sm:p-8 space-y-4"
    >
      {heading && (
        <h3 className="font-serif text-xl font-bold text-navy-950 pb-2 border-b border-ivory-200">
          {heading}
        </h3>
      )}

      {/* Honeypot anti-spam field */}
      <input
        type="text"
        name="website_url"
        value={websiteUrl}
        onChange={(e) => setWebsiteUrl(e.target.value)}
        className="hidden"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />

      {error && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-navy-800 mb-1.5">
            Ad Soyad / Full Name *
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-ivory-200 bg-ivory-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500/40 focus:border-gold-500"
            placeholder="Dr. / Öğr. / Ad Soyad"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-navy-800 mb-1.5">
            E-posta / Email *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-ivory-200 bg-ivory-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500/40 focus:border-gold-500"
            placeholder="ad.soyad@kurum.edu"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-navy-800 mb-1.5">
            Telefon / Phone
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-ivory-200 bg-ivory-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500/40 focus:border-gold-500"
            placeholder="+90 / +994 / +7 ..."
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-navy-800 mb-1.5">
            {dict.common.country}
          </label>
          <input
            type="text"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-ivory-200 bg-ivory-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500/40 focus:border-gold-500"
            placeholder="Türkiye, Azerbaycan, Kazakistan..."
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-navy-800 mb-1.5">
          {dict.common.institution} / Üniversite
        </label>
        <input
          type="text"
          value={institution}
          onChange={(e) => setInstitution(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-lg border border-ivory-200 bg-ivory-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500/40 focus:border-gold-500"
          placeholder="Üniversite, kurum veya kuruluş adı"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-navy-800 mb-1.5">
          {extraFieldLabel || "Başvuru Notu / Motivasyon"}
        </label>
        <textarea
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-lg border border-ivory-200 bg-ivory-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500/40 focus:border-gold-500"
          placeholder="Kısa akademik profiliniz veya başvuru notunuz..."
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 disabled:opacity-60 text-white text-sm font-semibold border border-gold-500/40 transition-all shadow-sm"
      >
        <Send className="w-4 h-4 text-gold-400" />
        <span>{loading ? dict.common.submitting : submitLabel || dict.common.applyNow}</span>
      </button>
    </form>
  );
}
