import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { NextResponse } from "next/server";
import { requireAdmin, logAudit } from "@/lib/auth";
import { getClientIp, validateUploadedFile } from "@/lib/security";

export async function POST(request: Request) {
  const auth = await requireAdmin("dashboard");
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Lütfen yüklenecek bir dosya seçiniz." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const check = validateUploadedFile(file.name, buffer, 10 * 1024 * 1024);
    if (!check.valid || !check.safeExt) {
      return NextResponse.json({ error: check.error }, { status: 400 });
    }

    const safeName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${check.safeExt}`;
    let url: string;
    if (process.env.VERCEL) {
      const mimeMap: Record<string, string> = {
        ".pdf": "application/pdf",
        ".png": "image/png",
        ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg",
        ".webp": "image/webp",
      };
      const mime = mimeMap[check.safeExt] || "application/octet-stream";
      url = `data:${mime};base64,${buffer.toString("base64")}`;
    } else {
      const targetDir = path.join(process.cwd(), "public", "uploads", "files");
      await fs.mkdir(targetDir, { recursive: true });
      await fs.writeFile(path.join(targetDir, safeName), buffer);
      url = `/uploads/files/${safeName}`;
    }
    await logAudit({
      userId: auth.user.id,
      userEmail: auth.user.email,
      action: "FILE_UPLOAD",
      entityType: "Upload",
      details: `${file.name} -> ${url} (${buffer.length} bytes)`,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ url, filename: safeName, size: buffer.length }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Dosya yükleme sırasında bir hata oluştu." },
      { status: 500 }
    );
  }
}
