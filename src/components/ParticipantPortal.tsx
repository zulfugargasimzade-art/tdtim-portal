"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  ClipboardList,
  LogIn,
  LogOut,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import {
  formatDateByLocale,
  parseLocalized,
  type Locale,
  type SiteDictionary,
} from "@/lib/i18n";

interface MeData {
  user: {
    id: string;
    email: string;
    fullName: string;
    role: string;
    institution?: string | null;
    country?: string | null;
  } | null;
  applications?: {
    id: string;
    type: string;
    targetTitle: string;
    status: string;
    createdAt: string;
  }[];
  certificates?: {
    id: string;
    code: string;
    programTitleJson: string;
    issueDate: string;
    status: string;
  }[];
}

export function ParticipantPortal({
  locale,
  dict,
}: {
  locale: Locale;
  dict: SiteDictionary;
}) {
  const [data, setData] = useState<MeData | null>(null);
  const [tab, setTab] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [institution, setInstitution] = useState("");
  const [country, setCountry] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadMe() {
    const res = await fetch("/api/auth/me");
    const json = await res.json();
    setData(json);
  }

  useEffect(() => {
    loadMe();
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const json = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(json.error || dict.portal.loginFailed);
    } else {
      await loadMe();
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName, email, password, institution, country }),
    });
    const json = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(json.error || dict.portal.registerFailed);
    } else {
      await loadMe();
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setData({ user: null });
  }

  if (!data) {
    return (
      <div className="text-center py-12 text-sm text-navy-600">
        {dict.common.loading}
      </div>
    );
  }

  if (data.user) {
    const isAdmin = ["SUPER_ADMIN", "EDITOR", "CONTENT_MANAGER"].includes(
      data.user.role
    );
    return (
      <div className="space-y-8">
        <div className="rounded-2xl bg-navy-950 text-white p-6 sm:p-7 border border-gold-500/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <span className="text-xs font-bold uppercase tracking-widest text-gold-400">
              {data.user.role}
            </span>
            <h2 className="font-serif text-2xl font-bold">{data.user.fullName}</h2>
            <p className="text-xs text-ivory-200/75 break-all">
              {data.user.email}
              {data.user.institution ? ` · ${data.user.institution}` : ""}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            {isAdmin && (
              <Link
                href="/admin"
                className="px-4 py-2.5 rounded-xl bg-gold-500 text-navy-950 text-xs font-bold hover:bg-gold-400"
              >
                {dict.nav.adminPanel}
              </Link>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-white text-xs font-semibold border border-white/15"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{dict.portal.logout}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-white border border-ivory-200 p-6 space-y-4 shadow-sm">
            <h3 className="font-serif text-xl font-bold text-navy-950 flex items-center gap-2">
              <Award className="w-5 h-5 text-gold-600 shrink-0" />
              <span>{dict.portal.myCertificates}</span>
            </h3>
            {data.certificates && data.certificates.length > 0 ? (
              <div className="space-y-3">
                {data.certificates.map((cert) => (
                  <div
                    key={cert.id}
                    className="p-4 rounded-xl bg-ivory-50 border border-ivory-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-bold text-gold-600">
                        {cert.code}
                      </p>
                      <p className="text-sm font-semibold text-navy-950 mt-0.5">
                        {parseLocalized(cert.programTitleJson, locale)}
                      </p>
                      <p className="text-xs text-navy-600">{cert.issueDate}</p>
                    </div>
                    <Link
                      href={`/${locale}/sertifika-dogrulama?code=${cert.code}`}
                      className="shrink-0 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-navy-900 text-white text-xs font-semibold hover:bg-navy-800"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-gold-400" />
                      <span>{dict.portal.viewQr}</span>
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-navy-600">{dict.portal.noCertificates}</p>
            )}
          </div>

          <div className="rounded-2xl bg-white border border-ivory-200 p-6 space-y-4 shadow-sm">
            <h3 className="font-serif text-xl font-bold text-navy-950 flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-gold-600 shrink-0" />
              <span>{dict.portal.myApplications}</span>
            </h3>
            {data.applications && data.applications.length > 0 ? (
              <div className="space-y-3">
                {data.applications.map((app) => (
                  <div
                    key={app.id}
                    className="p-4 rounded-xl bg-ivory-50 border border-ivory-200 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase text-gold-600">
                        {app.type}
                      </span>
                      <p className="text-sm font-semibold text-navy-950">
                        {app.targetTitle}
                      </p>
                      <p className="text-[11px] text-navy-600">
                        {formatDateByLocale(app.createdAt, locale)}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        app.status === "APPROVED"
                          ? "bg-emerald-100 text-emerald-800"
                          : app.status === "REJECTED"
                          ? "bg-red-100 text-red-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {dict.statusLabels[app.status as keyof typeof dict.statusLabels] ||
                        app.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-navy-600">{dict.portal.noApplications}</p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto rounded-2xl bg-white border border-ivory-200 shadow-lg overflow-hidden">
      <div className="grid grid-cols-2 border-b border-ivory-200">
        <button
          type="button"
          onClick={() => {
            setTab("login");
            setError("");
          }}
          className={`py-4 px-2 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
            tab === "login"
              ? "bg-navy-950 text-gold-400"
              : "bg-ivory-50 text-navy-700 hover:bg-ivory-100"
          }`}
        >
          <LogIn className="w-4 h-4 shrink-0" />
          <span>{dict.portal.loginTab}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setTab("register");
            setError("");
          }}
          className={`py-4 px-2 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
            tab === "register"
              ? "bg-navy-950 text-gold-400"
              : "bg-ivory-50 text-navy-700 hover:bg-ivory-100"
          }`}
        >
          <UserPlus className="w-4 h-4 shrink-0" />
          <span>{dict.portal.registerTab}</span>
        </button>
      </div>

      <div className="p-6 sm:p-7 space-y-5">
        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs font-medium">
            {error}
          </div>
        )}

        {tab === "login" ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-navy-800 mb-1">
                {dict.portal.emailLabel}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-ivory-200 bg-ivory-50 text-sm"
                placeholder={dict.forms.emailPlaceholder}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-800 mb-1">
                {dict.portal.passwordLabel}
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-ivory-200 bg-ivory-50 text-sm"
                placeholder="••••••••"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-bold"
            >
              {loading ? dict.portal.loggingIn : dict.portal.loginButton}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-navy-800 mb-1">
                {dict.portal.fullNameLabel} *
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
              <label className="block text-xs font-semibold text-navy-800 mb-1">
                {dict.portal.emailLabel} *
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
              <label className="block text-xs font-semibold text-navy-800 mb-1">
                {dict.portal.passwordMinLabel} *
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-ivory-200 bg-ivory-50 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-navy-800 mb-1">
                  {dict.portal.institutionLabel}
                </label>
                <input
                  type="text"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-800 mb-1">
                  {dict.portal.countryLabel}
                </label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-bold"
            >
              {loading ? dict.portal.registering : dict.portal.registerButton}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
