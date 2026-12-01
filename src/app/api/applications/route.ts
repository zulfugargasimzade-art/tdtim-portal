import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/security";

const applicationSchema = z.object({
  type: z.enum(["TRAINING", "EVENT", "YOUTH", "MEMBERSHIP"]),
  targetId: z.string().max(120).optional().nullable(),
  targetTitle: z.string().min(2).max(240),
  fullName: z.string().min(3, "Ad soyad en az 3 karakter olmalıdır.").max(120),
  email: z.string().email("Geçerli bir e-posta adresi giriniz.").max(160),
  phone: z.string().max(40).optional().nullable(),
  country: z.string().max(80).optional().nullable(),
  institution: z.string().max(180).optional().nullable(),
  message: z.string().max(2500).optional().nullable(),
  metadata: z.record(z.string(), z.unknown()).optional(),
  website_url: z.string().optional(), // honeypot
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`apply:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Çok fazla başvuru gönderildi. Lütfen kısa bir süre sonra tekrar deneyin." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    if (body?.website_url) {
      return NextResponse.json({ error: "Spam tespit edildi." }, { status: 400 });
    }
    const parsed = applicationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Lütfen tüm zorunlu alanları doldurun." },
        { status: 400 }
      );
    }

    const user = await getCurrentUser();
    const record = await prisma.application.create({
      data: {
        type: parsed.data.type,
        targetId: parsed.data.targetId || null,
        targetTitle: parsed.data.targetTitle,
        userId: user?.id || null,
        fullName: parsed.data.fullName.trim(),
        email: parsed.data.email.trim().toLowerCase(),
        phone: parsed.data.phone?.trim() || null,
        country: parsed.data.country?.trim() || null,
        institution: parsed.data.institution?.trim() || null,
        message: parsed.data.message?.trim() || null,
        metadataJson: JSON.stringify(parsed.data.metadata || {}),
        status: "PENDING",
      },
    });

    return NextResponse.json({ id: record.id, status: record.status }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Başvuru kaydedilirken bir hata oluştu." },
      { status: 500 }
    );
  }
}
