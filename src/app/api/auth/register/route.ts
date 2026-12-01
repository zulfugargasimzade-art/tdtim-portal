import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword, logAudit, setSessionCookie } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/security";

const registerSchema = z.object({
  fullName: z.string().min(3, "Ad soyad en az 3 karakter olmalıdır.").max(120),
  email: z.string().email("Geçerli bir e-posta adresi giriniz.").max(160),
  password: z.string().min(8, "Parola en az 8 karakter olmalıdır.").max(100),
  institution: z.string().max(160).optional(),
  country: z.string().max(80).optional(),
  phone: z.string().max(40).optional(),
  website_url: z.string().optional(), // honeypot
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`register:${ip}`, 6, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Çok fazla kayıt denemesi. Lütfen biraz bekleyiniz." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    if (body?.website_url) {
      return NextResponse.json({ error: "Spam tespit edildi." }, { status: 400 });
    }
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Geçersiz kayıt bilgileri." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      return NextResponse.json(
        { error: "Bu e-posta adresi ile kayıtlı bir hesap zaten mevcut." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        fullName: parsed.data.fullName.trim(),
        role: "MEMBER", // strictly participant role
        institution: parsed.data.institution?.trim() || null,
        country: parsed.data.country?.trim() || null,
        phone: parsed.data.phone?.trim() || null,
      },
    });

    await setSessionCookie({ id: user.id, email: user.email, role: user.role });
    await logAudit({
      userId: user.id,
      userEmail: user.email,
      action: "REGISTER_PARTICIPANT",
      entityType: "User",
      entityId: user.id,
      ipAddress: ip,
    });

    return NextResponse.json(
      {
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          role: user.role,
          institution: user.institution,
          country: user.country,
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Kayıt işlemi sırasında bir hata oluştu." },
      { status: 500 }
    );
  }
}
