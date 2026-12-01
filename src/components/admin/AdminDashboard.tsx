"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardList,
  FileText,
  Globe2,
  GraduationCap,
  Handshake,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  Newspaper,
  Plus,
  Settings,
  Shield,
  Sparkles,
  Trash2,
  Upload,
  Users,
  ExternalLink,
  XCircle,
} from "lucide-react";
import {
  LOCALES,
  LOCALE_META,
  TRANSLATION_STATUSES,
  parseJsonSafe,
  parseLocalized,
  parseLocalizedMap,
  type Locale,
  type TranslationStatus,
} from "@/lib/i18n";

interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: string;
}

type AdminTab =
  | "dashboard"
  | "corporate"
  | "news"
  | "projects"
  | "events"
  | "countries"
  | "programs"
  | "instructors"
  | "certificates"
  | "publications"
  | "youth"
  | "partners"
  | "gallery"
  | "applications"
  | "messages"
  | "settings"
  | "users"
  | "audit";

const ROLE_TABS: Record<string, AdminTab[]> = {
  SUPER_ADMIN: [
    "dashboard",
    "corporate",
    "news",
    "projects",
    "events",
    "countries",
    "programs",
    "instructors",
    "certificates",
    "publications",
    "youth",
    "partners",
    "gallery",
    "applications",
    "messages",
    "settings",
    "users",
    "audit",
  ],
  EDITOR: [
    "dashboard",
    "news",
    "events",
    "publications",
    "gallery",
    "applications",
    "messages",
  ],
  CONTENT_MANAGER: [
    "dashboard",
    "corporate",
    "countries",
    "projects",
    "programs",
    "instructors",
    "youth",
    "partners",
    "gallery",
  ],
};

const NAV_META: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "dashboard", label: "Genel Bakış", icon: LayoutDashboard },
  { id: "corporate", label: "Kurumsal Sayfalar", icon: Building2 },
  { id: "news", label: "Haberler", icon: Newspaper },
  { id: "projects", label: "Projeler", icon: Layers },
  { id: "events", label: "Etkinlik & Kongre", icon: Calendar },
  { id: "countries", label: "Türk Dünyası Ülkeleri", icon: Globe2 },
  { id: "programs", label: "Eğitim Programları", icon: GraduationCap },
  { id: "instructors", label: "Eğitmen Profilleri", icon: Users },
  { id: "certificates", label: "Sertifika & QR", icon: Award },
  { id: "publications", label: "Yayınlar & PDF", icon: BookOpen },
  { id: "youth", label: "Gençlik & Fırsatlar", icon: Sparkles },
  { id: "partners", label: "İş Birlikleri", icon: Handshake },
  { id: "gallery", label: "Galeri Yönetimi", icon: ImageIcon },
  { id: "applications", label: "Başvuru & Üyelik", icon: ClipboardList },
  { id: "messages", label: "İletişim Mesajları", icon: Mail },
  { id: "settings", label: "Menü, SEO ve Dil Standartları", icon: Settings },
  { id: "users", label: "Kullanıcı & Yetki", icon: Shield },
  { id: "audit", label: "İşlem Kayıtları", icon: FileText },
];

type LocalizedInput = Record<Locale, string>;
const EMPTY_LOC: LocalizedInput = { tr: "", az: "", en: "", ru: "", kk: "", uz: "" };

const STATUS_LABELS_TR: Record<TranslationStatus, string> = {
  DRAFT: "Taslak",
  PENDING_TRANSLATION: "Çeviri Bekliyor",
  TRANSLATED: "Çeviri Tamamlandı",
  IN_REVIEW: "İncelemede",
  PUBLISHED: "Yayında",
};

const EMPTY_TRANS_STATUS: Record<Locale, TranslationStatus> = {
  tr: "PUBLISHED",
  az: "PENDING_TRANSLATION",
  en: "PENDING_TRANSLATION",
  ru: "PENDING_TRANSLATION",
  kk: "PENDING_TRANSLATION",
  uz: "PENDING_TRANSLATION",
};

function MultiLangField({
  label,
  value,
  onChange,
  multiline = false,
}: {
  label: string;
  value: LocalizedInput;
  onChange: (v: LocalizedInput) => void;
  multiline?: boolean;
}) {
  const [lang, setLang] = useState<Locale>("tr");
  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <label className="text-xs font-bold text-navy-800">{label}</label>
        <div className="flex flex-wrap gap-1">
          {LOCALES.map((l) => {
            const filled = Boolean(value[l]?.trim());
            return (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                title={LOCALE_META[l].nativeName}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                  lang === l
                    ? "bg-navy-900 text-gold-400"
                    : "bg-ivory-100 text-navy-600 hover:bg-ivory-200"
                }`}
              >
                <span>{l}</span>
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    filled ? "bg-emerald-500" : "bg-amber-400"
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>
      {multiline ? (
        <textarea
          rows={3}
          value={value[lang]}
          onChange={(e) => onChange({ ...value, [lang]: e.target.value })}
          className="w-full px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs"
          placeholder={`${label} (${LOCALE_META[lang].nativeName})`}
        />
      ) : (
        <input
          type="text"
          value={value[lang]}
          onChange={(e) => onChange({ ...value, [lang]: e.target.value })}
          className="w-full px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs"
          placeholder={`${label} (${LOCALE_META[lang].nativeName})`}
        />
      )}
    </div>
  );
}

export function AdminDashboard({ user }: { user: AdminUser }) {
  const allowedTabs = ROLE_TABS[user.role] || ["dashboard"];
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [overview, setOverview] = useState<Record<string, unknown> | null>(null);
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Form states for quick creation/editing
  const [editingId, setEditingId] = useState<string | null>(null);
  const [titleLoc, setTitleLoc] = useState<LocalizedInput>({ ...EMPTY_LOC });
  const [subLoc, setSubLoc] = useState<LocalizedInput>({ ...EMPTY_LOC });
  const [bodyLoc, setBodyLoc] = useState<LocalizedInput>({ ...EMPTY_LOC });
  const [transStatus, setTransStatus] = useState<Record<Locale, TranslationStatus>>({
    ...EMPTY_TRANS_STATUS,
  });
  const [kkScript, setKkScript] = useState<"cyrillic" | "latin">("cyrillic");
  const [uzScript, setUzScript] = useState<"latin" | "cyrillic">("latin");
  const [requireEditorReview, setRequireEditorReview] = useState(true);
  const [extra1, setExtra1] = useState("");
  const [extra2, setExtra2] = useState("");
  const [extra3, setExtra3] = useState("");
  const [extra4, setExtra4] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [uploading, setUploading] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setTitleLoc({ ...EMPTY_LOC });
    setSubLoc({ ...EMPTY_LOC });
    setBodyLoc({ ...EMPTY_LOC });
    setTransStatus({ ...EMPTY_TRANS_STATUS });
    setExtra1("");
    setExtra2("");
    setExtra3("");
    setExtra4("");
    setFileUrl("");
  };

  const fetchTabData = useCallback(async (tab: AdminTab) => {
    setLoading(true);
    setErrorMsg("");
    try {
      if (tab === "dashboard") {
        const res = await fetch("/api/admin/overview");
        const data = await res.json();
        if (res.ok) setOverview(data);
      } else {
        const res = await fetch(`/api/admin/entity/${tab}`);
        const data = await res.json();
        if (res.ok) setItems(data.items || []);
        else setErrorMsg(data.error || "Veri yüklenemedi.");
      }
    } catch {
      setErrorMsg("Sunucu iletişim hatası.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    resetForm();
    fetchTabData(activeTab);
  }, [activeTab, fetchTabData]);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErrorMsg("");
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) setErrorMsg(data.error || "Dosya yüklenemedi.");
      else {
        setFileUrl(data.url);
        setStatusMsg(`Dosya güvenle yüklendi: ${data.url}`);
      }
    } catch {
      setErrorMsg("Dosya yükleme hatası.");
    } finally {
      setUploading(false);
    }
  }

  async function apiMutate(
    resource: string,
    method: "POST" | "PUT" | "DELETE",
    payload?: Record<string, unknown>,
    deleteId?: string
  ) {
    setErrorMsg("");
    setStatusMsg("");
    const url =
      method === "DELETE" && deleteId
        ? `/api/admin/entity/${resource}?id=${encodeURIComponent(deleteId)}`
        : `/api/admin/entity/${resource}`;
    const res = await fetch(url, {
      method,
      headers: method === "DELETE" ? undefined : { "Content-Type": "application/json" },
      body: method === "DELETE" ? undefined : JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setErrorMsg(data.error || "İşlem başarısız.");
      return false;
    }
    setStatusMsg("Değişiklikler başarıyla kaydedildi.");
    await fetchTabData(activeTab);
    return true;
  }

  async function handleCreateOrUpdate(e: React.FormEvent) {
    e.preventDefault();
    let payload: Record<string, unknown> = {};
    const method: "POST" | "PUT" = editingId ? "PUT" : "POST";

    switch (activeTab) {
      case "corporate":
        payload = {
          id: editingId,
          title: titleLoc,
          subtitle: subLoc,
          content: bodyLoc,
          translationStatus: transStatus,
          isDemo: false,
        };
        break;
      case "news":
        payload = {
          id: editingId,
          category: extra1 || "KURUMSAL",
          title: titleLoc,
          excerpt: subLoc,
          content: bodyLoc,
          authorName: extra2 || user.fullName,
          imageUrl: fileUrl || "/images/hero-turkic-world.jpg",
          translationStatus: transStatus,
          isDemo: false,
        };
        break;
      case "projects":
        payload = {
          id: editingId,
          status: extra1 || "ACTIVE",
          title: titleLoc,
          summary: subLoc,
          description: bodyLoc,
          startDate: extra2 || "2026-01-01",
          endDate: extra3 || "2027-12-31",
          reportPdfUrl: fileUrl || null,
          translationStatus: transStatus,
          isDemo: false,
        };
        break;
      case "events":
        payload = {
          id: editingId,
          type: extra1 || "CONGRESS",
          title: titleLoc,
          summary: subLoc,
          description: bodyLoc,
          location: { tr: extra2 || "Bakü / Hibrit", az: extra2, en: extra2, ru: extra2, kk: extra2, uz: extra2 },
          startDate: extra3 || "2027-06-15",
          reportPdfUrl: fileUrl || null,
          translationStatus: transStatus,
          isDemo: false,
        };
        break;
      case "countries":
        payload = {
          id: editingId,
          code: extra1 || "TR",
          name: titleLoc,
          capital: subLoc,
          intro: bodyLoc,
          educationSystem: { tr: extra2, az: extra2, en: extra2, ru: extra2, kk: extra2, uz: extra2 },
          translationStatus: transStatus,
          isVerified: true,
          isDemo: false,
        };
        break;
      case "programs":
        payload = {
          id: editingId,
          mode: extra1 || "HYBRID",
          title: titleLoc,
          summary: subLoc,
          startDate: extra2 || "2027-03-01",
          endDate: extra3 || "2027-05-01",
          capacity: Number(extra4) || 60,
          imageUrl: fileUrl || "/images/academy-symposium.jpg",
          translationStatus: transStatus,
          isDemo: false,
        };
        break;
      case "instructors":
        payload = {
          fullName: extra1,
          country: extra2 || "Türkiye",
          title: titleLoc,
          bio: bodyLoc,
          institution: subLoc,
          photoUrl: fileUrl || "/images/academy-symposium.jpg",
          isDemo: false,
        };
        break;
      case "certificates":
        payload = {
          recipientName: extra1,
          recipientEmail: extra2,
          code: extra3 || undefined,
          issueDate: extra4 || new Date().toISOString().slice(0, 10),
          programTitle: titleLoc,
          isDemo: false,
        };
        break;
      case "publications":
        payload = {
          id: editingId,
          type: extra1 || "REPORT",
          title: titleLoc,
          abstract: bodyLoc,
          authors: extra2 || user.fullName,
          publishYear: Number(extra3) || 2026,
          isbnOrIssn: extra4 || null,
          pdfUrl: fileUrl || "/uploads/docs/tdtim-egitim-is-birligi-raporu-2026.pdf",
          isDemo: false,
        };
        break;
      case "youth":
        payload = {
          id: editingId,
          category: extra1 || "LEADERSHIP",
          title: titleLoc,
          summary: subLoc,
          details: bodyLoc,
          deadline: extra2 || "2027-06-01",
          verifiedByAuthority: true,
          isDemo: false,
        };
        break;
      case "partners":
        payload = {
          id: editingId,
          type: extra1 || "UNIVERSITY",
          name: titleLoc,
          country: extra2 || "Türkiye",
          description: bodyLoc,
          protocolTitle: subLoc,
          protocolDate: extra3 || "2026",
          isVerified: true,
          isDemo: false,
        };
        break;
      case "gallery":
        payload = {
          title: titleLoc,
          caption: subLoc,
          category: extra1 || "KURUMSAL",
          imageUrl: fileUrl || "/images/hero-turkic-world.jpg",
          isDemo: false,
        };
        break;
      case "users":
        payload = {
          fullName: extra1,
          email: extra2,
          password: extra3,
          role: extra4 || "EDITOR",
        };
        break;
      case "settings":
        payload =
          extra1 === "language_standards"
            ? {
                key: "language_standards",
                value: {
                  kazakhScript: kkScript,
                  uzbekScript: uzScript,
                  requireEditorReviewForAutoTranslation: requireEditorReview,
                  supportedLocales: LOCALES,
                },
              }
            : {
                key: extra1 || "seo",
                value: JSON.parse(extra2 || "{}"),
              };
        break;
      default:
        return;
    }

    const ok = await apiMutate(activeTab, method, payload);
    if (ok) resetForm();
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.reload();
  }

  const counts = (overview?.counts as Record<string, number>) || {};

  return (
    <div className="min-h-screen bg-ivory-100 flex flex-col lg:flex-row">
      {/* Left Admin Sidebar */}
      <aside className="lg:w-72 bg-navy-950 text-ivory-100 border-r border-gold-500/25 flex flex-col shrink-0">
        <div className="p-5 border-b border-white/10 flex items-center gap-3">
          <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-gold-500 bg-white shrink-0">
            <img
              src="/images/tdtim-logo.jpg"
              alt="TDTİM"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <p className="font-serif font-bold text-white text-sm truncate">
              TDTİM Admin Panel
            </p>
            <p className="text-[11px] font-bold text-gold-400">{user.role}</p>
          </div>
        </div>

        <nav className="p-3 flex-1 overflow-y-auto space-y-0.5">
          {NAV_META.filter((n) => allowedTabs.includes(n.id)).map((nav) => {
            const Icon = nav.icon;
            const active = activeTab === nav.id;
            return (
              <button
                key={nav.id}
                type="button"
                onClick={() => setActiveTab(nav.id)}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                  active
                    ? "bg-gold-500 text-navy-950 font-bold"
                    : "text-ivory-200/80 hover:bg-navy-900 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{nav.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2 text-xs">
          <div className="px-2 py-1 text-ivory-200/70 truncate">
            {user.fullName}
          </div>
          <div className="flex gap-2">
            <Link
              href="/tr"
              className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-lg bg-navy-800 hover:bg-navy-700 text-ivory-100 font-medium"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Site</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-lg bg-red-900/50 hover:bg-red-800 text-red-100 font-medium"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Çıkış</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Admin Workspace */}
      <main className="flex-1 p-5 sm:p-8 overflow-x-hidden space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-ivory-200">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-navy-950">
              {NAV_META.find((n) => n.id === activeTab)?.label}
            </h1>
            <p className="text-xs text-navy-600 mt-0.5">
              Aktif Rol: <strong>{user.role}</strong> · Tüm değişiklikler denetim kaydına (Audit Log) işlenir.
            </p>
          </div>
          {statusMsg && (
            <span className="px-3.5 py-1.5 rounded-lg bg-emerald-100 text-emerald-900 text-xs font-bold">
              {statusMsg}
            </span>
          )}
          {errorMsg && (
            <span className="px-3.5 py-1.5 rounded-lg bg-red-100 text-red-900 text-xs font-bold">
              {errorMsg}
            </span>
          )}
        </div>

        {/* 1. DASHBOARD VIEW */}
        {activeTab === "dashboard" && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {[
                { label: "Haberler", val: counts.news },
                { label: "Projeler", val: counts.projects },
                { label: "Etkinlikler", val: counts.events },
                { label: "Eğitimler", val: counts.programs },
                { label: "Sertifikalar", val: counts.certificates },
                { label: "Yayınlar", val: counts.publications },
                { label: "Ülkeler", val: counts.countries },
                { label: "Bekleyen Başvuru", val: counts.pendingApplications },
                { label: "Okunmamış Mesaj", val: counts.unreadMessages },
                { label: "Kullanıcılar", val: counts.users },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl bg-white border border-ivory-200 p-5 shadow-sm"
                >
                  <p className="text-xs font-semibold text-navy-600">{stat.label}</p>
                  <p className="font-serif text-3xl font-bold text-navy-950 mt-1">
                    {stat.val ?? 0}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-2xl bg-white border border-ivory-200 p-6 shadow-sm space-y-3">
                <h2 className="font-serif text-lg font-bold text-navy-950">
                  Son Başvurular
                </h2>
                {((overview?.recentApplications as Record<string, string>[]) || []).map(
                  (a) => (
                    <div
                      key={a.id}
                      className="p-3 rounded-xl bg-ivory-50 border border-ivory-200 flex items-center justify-between text-xs"
                    >
                      <div>
                        <p className="font-bold text-navy-950">{a.fullName}</p>
                        <p className="text-navy-600">
                          {a.type} · {a.targetTitle}
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-gold-100 text-gold-600 font-bold">
                        {a.status}
                      </span>
                    </div>
                  )
                )}
              </div>

              <div className="rounded-2xl bg-white border border-ivory-200 p-6 shadow-sm space-y-3">
                <h2 className="font-serif text-lg font-bold text-navy-950">
                  Son İşlem Kayıtları (Audit Log)
                </h2>
                {((overview?.recentLogs as Record<string, string>[]) || []).map(
                  (log) => (
                    <div
                      key={log.id}
                      className="p-3 rounded-xl bg-ivory-50 border border-ivory-200 flex items-center justify-between text-xs"
                    >
                      <div>
                        <p className="font-bold text-navy-950">{log.action}</p>
                        <p className="text-navy-600">{log.userEmail}</p>
                      </div>
                      <span className="text-[10px] text-navy-500">
                        {new Date(log.createdAt).toLocaleString("tr-TR")}
                      </span>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        )}

        {/* 2. FORMS FOR CREATE / EDIT MODULES */}
        {activeTab !== "dashboard" &&
          activeTab !== "applications" &&
          activeTab !== "messages" &&
          activeTab !== "audit" && (
            <form
              onSubmit={handleCreateOrUpdate}
              className="rounded-2xl bg-white border border-ivory-200 p-6 shadow-sm space-y-4"
            >
              <div className="flex items-center justify-between pb-2 border-b border-ivory-200">
                <h2 className="font-serif text-lg font-bold text-navy-950 flex items-center gap-2">
                  <Plus className="w-4 h-4 text-gold-600" />
                  <span>
                    {editingId
                      ? "Seçili Kaydı Düzenle"
                      : activeTab === "corporate"
                      ? "Düzenlemek için aşağıdan bir kurumsal sayfa seçin"
                      : "Yeni Kayıt Ekle"}
                  </span>
                </h2>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="text-xs font-semibold text-red-600 underline"
                  >
                    Düzenlemeyi İptal Et
                  </button>
                )}
              </div>

              {/* Dynamic Fields Per Resource */}
              {activeTab === "certificates" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    required
                    placeholder="Katılımcı Ad Soyad *"
                    value={extra1}
                    onChange={(e) => setExtra1(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs"
                  />
                  <input
                    placeholder="Katılımcı E-posta"
                    value={extra2}
                    onChange={(e) => setExtra2(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs"
                  />
                  <input
                    placeholder="Özel Sertifika Kodu (Boş bırakılırsa otomatik üretilir)"
                    value={extra3}
                    onChange={(e) => setExtra3(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs font-mono uppercase"
                  />
                  <input
                    type="date"
                    value={extra4}
                    onChange={(e) => setExtra4(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs"
                  />
                  <div className="md:col-span-2">
                    <MultiLangField
                      label="Program / Sertifika Başlığı"
                      value={titleLoc}
                      onChange={setTitleLoc}
                    />
                  </div>
                </div>
              )}

              {activeTab === "users" && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <input
                    required
                    placeholder="Ad Soyad *"
                    value={extra1}
                    onChange={(e) => setExtra1(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs"
                  />
                  <input
                    required
                    type="email"
                    placeholder="E-posta *"
                    value={extra2}
                    onChange={(e) => setExtra2(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs"
                  />
                  <input
                    required
                    type="password"
                    placeholder="Parola (min 8) *"
                    value={extra3}
                    onChange={(e) => setExtra3(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs"
                  />
                  <select
                    value={extra4 || "EDITOR"}
                    onChange={(e) => setExtra4(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs"
                  >
                    <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                    <option value="EDITOR">EDITOR</option>
                    <option value="CONTENT_MANAGER">CONTENT_MANAGER</option>
                    <option value="MEMBER">MEMBER</option>
                  </select>
                </div>
              )}

              {activeTab === "settings" && (
                <div className="space-y-4">
                  <select
                    value={extra1 || "language_standards"}
                    onChange={(e) => {
                      setExtra1(e.target.value);
                      const found = items.find((i) => i.key === e.target.value);
                      if (found) setExtra2(String(found.value || "{}"));
                    }}
                    className="px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs font-bold"
                  >
                    <option value="language_standards">
                      Kazakça ve Özbekçe Alfabe & Çeviri İş Akışı Standartları
                    </option>
                    <option value="general">Genel & İletişim Ayarları</option>
                    <option value="seo">SEO & Search Console Ayarları</option>
                    <option value="navigation">Menü Yapılandırması</option>
                  </select>

                  {(extra1 || "language_standards") === "language_standards" ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl bg-ivory-50 border border-ivory-200">
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-navy-900">
                          Kazakça (KK) Yazım / Alfabe Standardı
                        </label>
                        <select
                          value={kkScript}
                          onChange={(e) => setKkScript(e.target.value as "cyrillic" | "latin")}
                          className="w-full px-3 py-2 rounded-lg border border-ivory-200 bg-white text-xs"
                        >
                          <option value="cyrillic">Kiril — Қазақша (Resmi Unicode Standart)</option>
                          <option value="latin">Latin — Qazaqşa</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-navy-900">
                          Özbekçe (UZ) Yazım / Alfabe Standardı
                        </label>
                        <select
                          value={uzScript}
                          onChange={(e) => setUzScript(e.target.value as "latin" | "cyrillic")}
                          className="w-full px-3 py-2 rounded-lg border border-ivory-200 bg-white text-xs"
                        >
                          <option value="latin">Latin — Oʻzbekcha (Resmi Unicode Standart)</option>
                          <option value="cyrillic">Kiril — Ўзбекча</option>
                        </select>
                      </div>
                      <label className="flex items-center gap-2 text-xs font-semibold text-navy-800 pt-4 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={requireEditorReview}
                          onChange={(e) => setRequireEditorReview(e.target.checked)}
                          className="accent-gold-500"
                        />
                        <span>Otomatik çeviriler yayın öncesi editör onayına sunulsun</span>
                      </label>
                    </div>
                  ) : (
                    <textarea
                      rows={6}
                      value={extra2}
                      onChange={(e) => setExtra2(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs font-mono"
                      placeholder='{"defaultTitleTr": "TDTİM"}'
                    />
                  )}
                </div>
              )}

              {![
                "certificates",
                "users",
                "settings",
              ].includes(activeTab) && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {activeTab === "news" && (
                      <>
                        <select
                          value={extra1 || "KURUMSAL"}
                          onChange={(e) => setExtra1(e.target.value)}
                          className="px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs"
                        >
                          <option value="KURUMSAL">KURUMSAL</option>
                          <option value="EGITIM">EGITIM</option>
                          <option value="TURK_DUNYASI">TURK_DUNYASI</option>
                          <option value="GENCLIK">GENCLIK</option>
                          <option value="ETKINLIK">ETKINLIK</option>
                          <option value="YAYIN">YAYIN</option>
                        </select>
                        <input
                          placeholder="Yazar Adı"
                          value={extra2}
                          onChange={(e) => setExtra2(e.target.value)}
                          className="px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs"
                        />
                      </>
                    )}
                    {activeTab === "projects" && (
                      <>
                        <select
                          value={extra1 || "ACTIVE"}
                          onChange={(e) => setExtra1(e.target.value)}
                          className="px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs"
                        >
                          <option value="ACTIVE">ACTIVE (Aktif)</option>
                          <option value="COMPLETED">COMPLETED (Tamamlandı)</option>
                          <option value="PLANNED">PLANNED (Planlanan)</option>
                        </select>
                        <input
                          placeholder="Başlangıç Tarihi (YYYY-AA-GG)"
                          value={extra2}
                          onChange={(e) => setExtra2(e.target.value)}
                          className="px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs"
                        />
                        <input
                          placeholder="Bitiş Tarihi (YYYY-AA-GG)"
                          value={extra3}
                          onChange={(e) => setExtra3(e.target.value)}
                          className="px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs"
                        />
                      </>
                    )}
                    {activeTab === "events" && (
                      <>
                        <select
                          value={extra1 || "CONGRESS"}
                          onChange={(e) => setExtra1(e.target.value)}
                          className="px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs"
                        >
                          <option value="CONGRESS">CONGRESS</option>
                          <option value="CONFERENCE">CONFERENCE</option>
                          <option value="SYMPOSIUM">SYMPOSIUM</option>
                          <option value="WORKSHOP">WORKSHOP</option>
                          <option value="YOUTH_MEETUP">YOUTH_MEETUP</option>
                        </select>
                        <input
                          placeholder="Konum (Örn: Bakü / Hibrit)"
                          value={extra2}
                          onChange={(e) => setExtra2(e.target.value)}
                          className="px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs"
                        />
                        <input
                          type="date"
                          value={extra3}
                          onChange={(e) => setExtra3(e.target.value)}
                          className="px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs"
                        />
                      </>
                    )}
                    {activeTab === "programs" && (
                      <>
                        <select
                          value={extra1 || "HYBRID"}
                          onChange={(e) => setExtra1(e.target.value)}
                          className="px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs"
                        >
                          <option value="ONLINE">ONLINE</option>
                          <option value="IN_PERSON">IN_PERSON</option>
                          <option value="HYBRID">HYBRID</option>
                        </select>
                        <input
                          placeholder="Başlangıç Tarihi"
                          value={extra2}
                          onChange={(e) => setExtra2(e.target.value)}
                          className="px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs"
                        />
                        <input
                          placeholder="Kontenjan (Örn: 60)"
                          value={extra4}
                          onChange={(e) => setExtra4(e.target.value)}
                          className="px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs"
                        />
                      </>
                    )}
                    {activeTab === "instructors" && (
                      <>
                        <input
                          required
                          placeholder="Eğitmen Ad Soyad *"
                          value={extra1}
                          onChange={(e) => setExtra1(e.target.value)}
                          className="px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs"
                        />
                        <input
                          placeholder="Ülke"
                          value={extra2}
                          onChange={(e) => setExtra2(e.target.value)}
                          className="px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs"
                        />
                      </>
                    )}
                    {activeTab === "publications" && (
                      <>
                        <select
                          value={extra1 || "REPORT"}
                          onChange={(e) => setExtra1(e.target.value)}
                          className="px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs"
                        >
                          <option value="BOOK">BOOK (Kitap)</option>
                          <option value="ARTICLE">ARTICLE (Makale)</option>
                          <option value="REPORT">REPORT (Rapor)</option>
                          <option value="JOURNAL">JOURNAL (Dergi)</option>
                          <option value="PROCEEDINGS">PROCEEDINGS (Kongre Bildirisi)</option>
                        </select>
                        <input
                          placeholder="Yazarlar"
                          value={extra2}
                          onChange={(e) => setExtra2(e.target.value)}
                          className="px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs"
                        />
                        <input
                          placeholder="Yıl (2026)"
                          value={extra3}
                          onChange={(e) => setExtra3(e.target.value)}
                          className="px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs"
                        />
                      </>
                    )}
                    {activeTab === "youth" && (
                      <>
                        <select
                          value={extra1 || "LEADERSHIP"}
                          onChange={(e) => setExtra1(e.target.value)}
                          className="px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs"
                        >
                          <option value="LEADERSHIP">LEADERSHIP</option>
                          <option value="VOLUNTEERING">VOLUNTEERING</option>
                          <option value="SCHOLARSHIP">SCHOLARSHIP</option>
                          <option value="ACADEMIC">ACADEMIC</option>
                          <option value="STUDENT_MEETUP">STUDENT_MEETUP</option>
                          <option value="PROJECT">PROJECT</option>
                        </select>
                        <input
                          type="date"
                          value={extra2}
                          onChange={(e) => setExtra2(e.target.value)}
                          className="px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs"
                        />
                      </>
                    )}
                    {activeTab === "partners" && (
                      <>
                        <select
                          value={extra1 || "UNIVERSITY"}
                          onChange={(e) => setExtra1(e.target.value)}
                          className="px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs"
                        >
                          <option value="UNIVERSITY">UNIVERSITY</option>
                          <option value="EDUCATION">EDUCATION</option>
                          <option value="PUBLIC">PUBLIC</option>
                          <option value="NGO">NGO</option>
                        </select>
                        <input
                          placeholder="Ülke"
                          value={extra2}
                          onChange={(e) => setExtra2(e.target.value)}
                          className="px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs"
                        />
                        <input
                          placeholder="Protokol Tarihi"
                          value={extra3}
                          onChange={(e) => setExtra3(e.target.value)}
                          className="px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs"
                        />
                      </>
                    )}
                    {activeTab === "countries" && (
                      <>
                        <input
                          placeholder="Ülke Kodu (TR, AZ...)"
                          value={extra1}
                          onChange={(e) => setExtra1(e.target.value)}
                          className="px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs uppercase"
                        />
                        <input
                          placeholder="Doğrulanmış Eğitim Sistemi Özeti"
                          value={extra2}
                          onChange={(e) => setExtra2(e.target.value)}
                          className="md:col-span-2 px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs"
                        />
                      </>
                    )}
                    {activeTab === "gallery" && (
                      <input
                        placeholder="Kategori (KURUMSAL, ETKINLIK, GENCLIK...)"
                        value={extra1}
                        onChange={(e) => setExtra1(e.target.value)}
                        className="px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs"
                      />
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <MultiLangField
                      label="Başlık / Ad (6 Dil: TR, AZ, EN, RU, KK, UZ)"
                      value={titleLoc}
                      onChange={setTitleLoc}
                    />
                    <MultiLangField
                      label="Özet / Alt Başlık / Protokol (6 Dil)"
                      value={subLoc}
                      onChange={setSubLoc}
                    />
                  </div>
                  <MultiLangField
                    label="Detaylı İçerik / Açıklama (6 Dil)"
                    value={bodyLoc}
                    onChange={setBodyLoc}
                    multiline
                  />

                  {/* 6-Language Translation Workflow Status Bar */}
                  <div className="p-3.5 rounded-xl bg-ivory-50 border border-ivory-200 space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gold-600">
                      Dil Bazlı Çeviri İş Akışı Durumu
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                      {LOCALES.map((loc) => (
                        <div key={loc} className="space-y-1">
                          <span className="block text-[10px] font-bold text-navy-800 uppercase">
                            {LOCALE_META[loc].nativeName} ({loc.toUpperCase()})
                          </span>
                          <select
                            value={transStatus[loc]}
                            onChange={(e) =>
                              setTransStatus({
                                ...transStatus,
                                [loc]: e.target.value as TranslationStatus,
                              })
                            }
                            className="w-full px-2 py-1.5 rounded-lg border border-ivory-200 bg-white text-[11px]"
                          >
                            {TRANSLATION_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {STATUS_LABELS_TR[st]}
                              </option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Secure File Upload (PDF / Image) */}
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-ivory-100 hover:bg-ivory-200 border border-ivory-200 text-xs font-semibold text-navy-900 cursor-pointer">
                      <Upload className="w-3.5 h-3.5 text-gold-600" />
                      <span>{uploading ? "Yükleniyor..." : "Güvenli PDF / Görsel Yükle"}</span>
                      <input
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg,.webp"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                    <input
                      placeholder="veya dosya/görsel URL"
                      value={fileUrl}
                      onChange={(e) => setFileUrl(e.target.value)}
                      className="flex-1 min-w-[200px] px-3 py-2 rounded-lg border border-ivory-200 bg-ivory-50 text-xs"
                    />
                  </div>
                </div>
              )}

              {(activeTab !== "corporate" || editingId) && (
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold border border-gold-500/40"
                >
                  <CheckCircle2 className="w-4 h-4 text-gold-400" />
                  <span>{editingId ? "Güncelle" : "Kaydet & Yayınla"}</span>
                </button>
              )}
            </form>
          )}

        {/* 3. EXISTING ITEMS TABLE / LIST */}
        {activeTab !== "dashboard" && (
          <div className="rounded-2xl bg-white border border-ivory-200 shadow-sm overflow-hidden">
            <div className="px-5 py-3.5 bg-ivory-50 border-b border-ivory-200 flex items-center justify-between text-xs font-bold text-navy-800">
              <span>Kayıtlı Öğeler ({items.length})</span>
              {loading && <span className="text-gold-600">Yükleniyor...</span>}
            </div>

            <div className="divide-y divide-ivory-100">
              {items.map((item) => {
                const id = String(item.id || item.key || "");
                const mainTitle: string =
                  (typeof item.titleJson === "string" &&
                    parseLocalized(item.titleJson, "tr")) ||
                  (typeof item.nameJson === "string" &&
                    parseLocalized(item.nameJson, "tr")) ||
                  (typeof item.programTitleJson === "string" &&
                    `${String(item.code || "")} · ${String(
                      item.recipientName || ""
                    )} — ${parseLocalized(item.programTitleJson, "tr")}`) ||
                  String(
                    item.fullName ||
                      item.targetTitle ||
                      item.subject ||
                      item.action ||
                      item.key ||
                      id
                  );

                return (
                  <div
                    key={id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-ivory-50/60"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-sm text-navy-950 truncate">
                          {mainTitle}
                        </p>
                        {Boolean(item.status) && (
                          <span className="px-2 py-0.5 rounded bg-navy-900 text-gold-400 text-[10px] font-bold">
                            {String(item.status)}
                          </span>
                        )}
                        {Boolean(item.role) && (
                          <span className="px-2 py-0.5 rounded bg-navy-900 text-gold-400 text-[10px] font-bold">
                            {String(item.role)}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-navy-600 truncate">
                        {String(
                          item.email ||
                            item.slug ||
                            item.authors ||
                            item.country ||
                            item.userEmail ||
                            ""
                        )}
                        {item.message ? ` — ${String(item.message).slice(0, 120)}` : ""}
                        {item.details ? ` — ${String(item.details)}` : ""}
                      </p>
                      {/* 6-language completion chips */}
                      {(typeof item.titleJson === "string" || typeof item.nameJson === "string") && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {LOCALES.map((loc) => {
                            const map = parseLocalizedMap(
                              String(item.titleJson || item.nameJson || "")
                            );
                            const statuses = parseJsonSafe<Partial<Record<Locale, TranslationStatus>>>(
                              typeof item.translationStatusJson === "string"
                                ? item.translationStatusJson
                                : "{}",
                              {}
                            );
                            const hasText = Boolean(map[loc]?.trim());
                            const st = statuses[loc];
                            return (
                              <span
                                key={loc}
                                title={st ? STATUS_LABELS_TR[st] : hasText ? "Yayında" : "Çeviri Bekliyor"}
                                className={`px-1.5 py-0.5 rounded text-[9.5px] font-bold uppercase ${
                                  hasText
                                    ? "bg-emerald-100 text-emerald-800"
                                    : "bg-amber-100 text-amber-800"
                                }`}
                              >
                                {loc} {hasText ? "✓" : "…"}
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {/* Edit button for all multilingual content modules */}
                      {[
                        "corporate",
                        "countries",
                        "news",
                        "projects",
                        "events",
                        "programs",
                        "publications",
                        "youth",
                        "partners",
                      ].includes(activeTab) && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(id);
                            setTitleLoc(
                              parseLocalizedMap(
                                String(item.titleJson || item.nameJson || "")
                              )
                            );
                            setSubLoc(
                              parseLocalizedMap(
                                String(
                                  item.subtitleJson ||
                                    item.capitalJson ||
                                    item.excerptJson ||
                                    item.summaryJson ||
                                    item.protocolTitleJson ||
                                    ""
                                )
                              )
                            );
                            setBodyLoc(
                              parseLocalizedMap(
                                String(
                                  item.contentJson ||
                                    item.introJson ||
                                    item.descriptionJson ||
                                    item.abstractJson ||
                                    item.detailsJson ||
                                    ""
                                )
                              )
                            );
                            const existingStatuses = parseJsonSafe<
                              Partial<Record<Locale, TranslationStatus>>
                            >(
                              typeof item.translationStatusJson === "string"
                                ? item.translationStatusJson
                                : "{}",
                              {}
                            );
                            setTransStatus({
                              tr: existingStatuses.tr || "PUBLISHED",
                              az: existingStatuses.az || "PUBLISHED",
                              en: existingStatuses.en || "PUBLISHED",
                              ru: existingStatuses.ru || "PUBLISHED",
                              kk: existingStatuses.kk || "PUBLISHED",
                              uz: existingStatuses.uz || "PUBLISHED",
                            });
                            if (activeTab === "countries") {
                              setExtra1(String(item.code || ""));
                              setExtra2(
                                parseLocalized(String(item.educationSystemJson || ""), "tr")
                              );
                            }
                          }}
                          className="px-3 py-1.5 rounded-lg bg-gold-100 hover:bg-gold-200 text-navy-950 text-xs font-bold"
                        >
                          Düzenle
                        </button>
                      )}

                      {/* Certificate quick QR & revoke */}
                      {activeTab === "certificates" && (
                        <>
                          <Link
                            href={`/tr/sertifika-dogrulama?code=${item.code}`}
                            target="_blank"
                            className="px-3 py-1.5 rounded-lg bg-gold-100 text-navy-950 text-xs font-bold"
                          >
                            QR Doğrula
                          </Link>
                          <button
                            type="button"
                            onClick={() =>
                              apiMutate("certificates", "PUT", {
                                id,
                                status: item.status === "VALID" ? "REVOKED" : "VALID",
                              })
                            }
                            className="px-3 py-1.5 rounded-lg bg-navy-900 text-white text-xs font-semibold"
                          >
                            {item.status === "VALID" ? "İptal Et" : "Geçerli Yap"}
                          </button>
                        </>
                      )}

                      {/* Application Approve / Reject */}
                      {activeTab === "applications" && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              apiMutate("applications", "PUT", { id, status: "APPROVED" })
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Onayla</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              apiMutate("applications", "PUT", { id, status: "REJECTED" })
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-bold"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Reddet</span>
                          </button>
                        </>
                      )}

                      {/* Message Mark Read / Archive */}
                      {activeTab === "messages" && (
                        <button
                          type="button"
                          onClick={() =>
                            apiMutate("messages", "PUT", {
                              id,
                              status: item.status === "READ" ? "ARCHIVED" : "READ",
                            })
                          }
                          className="px-3 py-1.5 rounded-lg bg-navy-900 text-white text-xs font-semibold"
                        >
                          {item.status === "READ" ? "Arşivle" : "Okundu İşaretle"}
                        </button>
                      )}

                      {/* Delete button (where allowed) */}
                      {!["corporate", "settings", "audit"].includes(activeTab) && (
                        <button
                          type="button"
                          onClick={() => apiMutate(activeTab, "DELETE", undefined, id)}
                          className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                          title="Sil"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {items.length === 0 && !loading && (
                <div className="p-8 text-center text-xs text-navy-600">
                  Bu modülde henüz kayıt bulunmamaktadır.
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
