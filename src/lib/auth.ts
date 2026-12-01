import crypto from "crypto";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

export const SESSION_COOKIE_NAME = "tdtim_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export type UserRole =
  | "SUPER_ADMIN"
  | "EDITOR"
  | "CONTENT_MANAGER"
  | "MEMBER";

export type AdminPermission =
  | "dashboard"
  | "corporate"
  | "news"
  | "projects"
  | "events"
  | "countries"
  | "academy"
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

const ROLE_PERMISSIONS: Record<UserRole, AdminPermission[]> = {
  SUPER_ADMIN: [
    "dashboard",
    "corporate",
    "news",
    "projects",
    "events",
    "countries",
    "academy",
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
    "academy",
    "youth",
    "partners",
    "gallery",
  ],
  MEMBER: [],
};

export function canAccessAdmin(role: string): boolean {
  return role === "SUPER_ADMIN" || role === "EDITOR" || role === "CONTENT_MANAGER";
}

export function hasPermission(role: string, permission: AdminPermission): boolean {
  const perms = ROLE_PERMISSIONS[role as UserRole];
  return Array.isArray(perms) && perms.includes(permission);
}

function getAuthSecret(): string {
  return (
    process.env.AUTH_SECRET ||
    "tdtim-fallback-dev-secret-please-set-AUTH_SECRET-in-env"
  );
}

interface SessionPayload {
  userId: string;
  email: string;
  role: UserRole;
  exp: number;
}

export function signSessionToken(payload: Omit<SessionPayload, "exp">): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expected = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as SessionPayload;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function setSessionCookie(user: {
  id: string;
  email: string;
  role: string;
}): Promise<void> {
  const token = signSessionToken({
    userId: user.id,
    email: user.email,
    role: user.role as UserRole,
  });
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  const payload = verifySessionToken(token);
  if (!payload) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      email: true,
      fullName: true,
      role: true,
      institution: true,
      country: true,
      phone: true,
      isActive: true,
      createdAt: true,
    },
  });

  if (!user || !user.isActive) return null;
  return user;
}

export async function requireAdmin(permission?: AdminPermission) {
  const user = await getCurrentUser();
  if (!user || !canAccessAdmin(user.role)) {
    return { error: "Yetkisiz erişim. Yönetici oturumu gereklidir.", status: 401 as const };
  }
  if (permission && !hasPermission(user.role, permission)) {
    return {
      error: `Bu işlem için '${permission}' yetkisi gereklidir.`,
      status: 403 as const,
    };
  }
  return { user };
}

export async function logAudit(params: {
  userId?: string | null;
  userEmail: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  details?: string | null;
  ipAddress?: string | null;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: params.userId ?? null,
        userEmail: params.userEmail,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId ?? null,
        details: params.details ?? null,
        ipAddress: params.ipAddress ?? null,
      },
    });
  } catch {
    // Non-blocking audit logging
  }
}
