"use client";

import React, { useState } from "react";
import { AlertCircle, CheckCircle2, Send } from "lucide-react";

export function ContactForm() {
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
        setError(data.error || "Mesaj gönderilemedi.");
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
      setError("Sunucuya bağlanılamadı.");
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-8 text-emerald-950 space-y-2">
        <div className="flex items-center gap-2 font-serif text-xl font-bold">
          <CheckCircle2 className="w-6 h-6 text-emerald-600" />
          <span>Mesajınız Başarıyla İletildi</span>
        </div>
        <p className="text-sm text-emerald-800">
          Kurumsal iletişim kaydınız alınmıştır. Yetkili birimimiz en kısa sürede dönüş yapacaktır.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="text-xs font-bold underline text-emerald-700 pt-2"
        >
          Yeni mesaj gönder
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl bg-white border border-ivory-200 shadow-sm p-7 sm:p-9 space-y-4"
    >
      <h2 className="font-serif text-2xl font-bold text-navy-950 pb-2 border-b border-ivory-200">
        Kurumsal İletişim ve İş Birliği Formu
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
            Ad Soyad *
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-ivory-200 bg-ivory-50 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-navy-800 mb-1.5">
            E-posta *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-ivory-200 bg-ivory-50 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-navy-800 mb-1.5">
            Telefon
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-ivory-200 bg-ivory-50 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-navy-800 mb-1.5">
            Kurum / Üniversite
          </label>
          <input
            type="text"
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-ivory-200 bg-ivory-50 text-sm"
          />
        </div>
      </div>
      <div>
        <label className="block text-xs font-semibold text-navy-800 mb-1.5">
          Konu *
        </label>
        <input
          type="text"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-lg border border-ivory-200 bg-ivory-50 text-sm"
          placeholder="İş birliği protokolü, kongre, akademik yayın..."
        />
      </div>
      <div>
        <label className="block text-xs font-semibold text-navy-800 mb-1.5">
          Mesajınız *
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
        className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-bold border border-gold-500/40"
      >
        <Send className="w-4 h-4 text-gold-400" />
        <span>{loading ? "Gönderiliyor..." : "Mesajı Gönder"}</span>
      </button>
    </form>
  );
}
