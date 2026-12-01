"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Lock, ArrowLeft } from "lucide-react";

export function AdminLoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Giriş başarısız.");
      } else {
        window.location.reload();
      }
    } catch {
      setError("Bağlantı hatası.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-navy-950 bg-turkic-pattern flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-white shadow-2xl border border-gold-500/40 overflow-hidden">
        <div className="bg-navy-900 p-7 text-center space-y-3 border-b border-gold-500/30">
          <div className="w-16 h-16 mx-auto rounded-full overflow-hidden border-2 border-gold-500 bg-white">
            <img
              src="/images/tdtim-logo.jpg"
              alt="TDTİM"
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <h1 className="font-serif text-xl font-bold text-white">
              TDTİM Yönetim Paneli
            </h1>
            <p className="text-xs text-gold-400 mt-0.5">
              Rol Tabanlı Güvenli Yönetici Girişi
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-7 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs font-medium">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-navy-800 mb-1">
              Yönetici E-posta
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-ivory-200 bg-ivory-50 text-sm"
              placeholder="admin@tdtim.org"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-800 mb-1">
              Parola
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
            className="w-full py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-bold flex items-center justify-center gap-2 border border-gold-500/40"
          >
            <Lock className="w-4 h-4 text-gold-400" />
            <span>{loading ? "Doğrulanıyor..." : "Güvenli Giriş Yap"}</span>
          </button>

          <div className="pt-2 text-center">
            <Link
              href="/tr"
              className="inline-flex items-center gap-1 text-xs font-semibold text-navy-600 hover:text-navy-950"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Ana Siteye Dön</span>
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
