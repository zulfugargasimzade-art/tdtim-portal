import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/security";

const contactSchema = z.object({
  fullName: z.string().min(3, "Ad soyad en az 3 karakter olmalıdır.").max(120),
  email: z.string().email("Geçerli bir e-posta adresi giriniz.").max(160),
  phone: z.string().max(40).optional().nullable(),
  organization: z.string().max(180).optional().nullable(),
  subject: z.string().min(3, "Konu başlığı giriniz.").max(200),
  message: z.string().min(10, "Mesajınız en az 10 karakter olmalıdır.").max(4000),
  website_url: z.string().optional(), // honeypot
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`contact:${ip}`, 6, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Çok fazla mesaj gönderildi. Lütfen bir dakika sonra tekrar deneyin." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    if (body?.website_url) {
      return NextResponse.json({ error: "Spam tespit edildi." }, { status: 400 });
    }
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Form alanlarını kontrol ediniz." },
        { status: 400 }
      );
    }

    const msg = await prisma.contactMessage.create({
      data: {
        fullName: parsed.data.fullName.trim(),
        email: parsed.data.email.trim().toLowerCase(),
        phone: parsed.data.phone?.trim() || null,
        organization: parsed.data.organization?.trim() || null,
        subject: parsed.data.subject.trim(),
        message: parsed.data.message.trim(),
        status: "UNREAD",
        ipAddress: ip,
      },
    });

    return NextResponse.json({ id: msg.id }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Mesaj gönderilirken bir hata oluştu." },
      { status: 500 }
    );
  }
}
