import { NextResponse } from "next/server";
import { clearSessionCookie, getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST() {
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null });
  }
  const [applications, certificates] = await Promise.all([
    prisma.application.findMany({
      where: { OR: [{ userId: user.id }, { email: user.email }] },
      orderBy: { createdAt: "desc" },
    }),
    prisma.certificate.findMany({
      where: { OR: [{ userId: user.id }, { recipientEmail: user.email }] },
      orderBy: { createdAt: "desc" },
    }),
  ]);
  return NextResponse.json({ user, applications, certificates });
}
