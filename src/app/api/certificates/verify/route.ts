import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";
import { getSiteUrl } from "@/lib/seo";
import { checkRateLimit, getClientIp } from "@/lib/security";

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`cert:${ip}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Çok fazla doğrulama isteği. Lütfen bekleyiniz." },
      { status: 429 }
    );
  }

  const { searchParams } = new URL(request.url);
  const code = (searchParams.get("code") || "").trim().toUpperCase();
  const locale = searchParams.get("locale") || "tr";

  if (!code || code.length < 4) {
    return NextResponse.json(
      { error: "Lütfen geçerli bir sertifika kodu giriniz." },
      { status: 400 }
    );
  }

  const cert = await prisma.certificate.findUnique({
    where: { code },
    include: {
      program: {
        select: { slug: true, mode: true, titleJson: true },
      },
    },
  });

  if (!cert) {
    return NextResponse.json(
      { found: false, error: "Bu koda ait doğrulanmış sertifika bulunamadı." },
      { status: 404 }
    );
  }

  const verifyUrl = `${getSiteUrl()}/${locale}/sertifika-dogrulama?code=${encodeURIComponent(cert.code)}`;
  const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
    width: 220,
    margin: 1,
    color: { dark: "#0A1628", light: "#FFFFFF" },
  });

  return NextResponse.json({
    found: true,
    certificate: {
      id: cert.id,
      code: cert.code,
      recipientName: cert.recipientName,
      programTitleJson: cert.programTitleJson,
      issueDate: cert.issueDate,
      expiryDate: cert.expiryDate,
      status: cert.status,
      issuedByName: cert.issuedByName,
      notes: cert.notes,
      isDemo: cert.isDemo,
      verifyUrl,
      qrDataUrl,
    },
  });
}
