import React from "react";
import type { Metadata } from "next";
import { canAccessAdmin, getCurrentUser } from "@/lib/auth";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Yönetim Paneli | TDTİM",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user || !canAccessAdmin(user.role)) {
    return <AdminLoginForm />;
  }

  return (
    <AdminDashboard
      user={{
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      }}
    />
  );
}
