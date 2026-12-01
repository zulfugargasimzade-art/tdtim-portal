"use client";

import React, { useState } from "react";
import { AlertCircle, CheckCircle2, Send } from "lucide-react";
import type { SiteDictionary } from "@/lib/i18n";

export function ContactForm({ dict }: { dict: SiteDictionary }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [organization, setOrganization] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          organization,
          subject,
          message,
          website_url: websiteUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || dict.forms.errorSubmit);
      } else {
        setSent(true);
        setFullName("");
        setEmail("");
        setPhone("");
        setOrganization("");
        setSubject("");
        setMessage("");
      }
    } catch {
      setError(dict.forms.errorNetwork);
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-8 text-emerald-950 space-y-2">
        <div className="flex items-center gap-2 font-serif text-xl font-bold">
          <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
          <span>{dict.forms.contactSentTitle}</span>
        </div>
        <p className="text-sm text-emerald-800">{dict.forms.contactSentBody}</p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="text-xs font-bold underline text-emerald-700 pt-2"
        >
          {dict.forms.sendAnother}
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl bg-white border border-ivory-200 shadow-sm p-6 sm:p-9 space-y-4"
    >
      <h2 className="font-serif text-2xl font-bold text-navy-950 pb-2 border-b border-ivory-200">
        {dict.forms.contactHeading}
      </h2>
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
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-navy-800 mb-1.5">
            {dict.forms.fullName} *
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder={dict.forms.fullNamePlaceholder}
            className="w-full px-3.5 py-2.5 rounded-lg border border-ivory-200 bg-ivory-50 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-navy-800 mb-1.5">
            {dict.forms.email} *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={dict.forms.emailPlaceholder}
            className="w-full px-3.5 py-2.5 rounded-lg border border-ivory-200 bg-ivory-50 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-navy-800 mb-1.5">
            {dict.forms.phone}
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={dict.forms.phonePlaceholder}
            className="w-full px-3.5 py-2.5 rounded-lg border border-ivory-200 bg-ivory-50 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-navy-800 mb-1.5">
            {dict.forms.institutionLabel}
          </label>
          <input
            type="text"
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            placeholder={dict.forms.institutionPlaceholder}
            className="w-full px-3.5 py-2.5 rounded-lg border border-ivory-200 bg-ivory-50 text-sm"
          />
        </div>
      </div>
      <div>
        <label className="block text-xs font-semibold text-navy-800 mb-1.5">
          {dict.forms.subject} *
        </label>
        <input
          type="text"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-lg border border-ivory-200 bg-ivory-50 text-sm"
          placeholder={dict.forms.subjectPlaceholder}
        />
      </div>
      <div>
        <label className="block text-xs font-semibold text-navy-800 mb-1.5">
          {dict.forms.message} *
        </label>
        <textarea
          rows={5}
          required
          minLength={10}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-lg border border-ivory-200 bg-ivory-50 text-sm"
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-bold border border-gold-500/40"
      >
        <Send className="w-4 h-4 text-gold-400" />
        <span>{loading ? dict.common.submitting : dict.forms.contactSubmit}</span>
      </button>
    </form>
  );
}
