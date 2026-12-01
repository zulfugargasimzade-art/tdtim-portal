import path from "path";

const rateMap = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(
  key: string,
  maxRequests = 10,
  windowMs = 60_000
): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const entry = rateMap.get(key);
  if (!entry || now > entry.resetAt) {
    rateMap.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: maxRequests - 1 };
  }
  if (entry.count >= maxRequests) {
    return { allowed: false, remaining: 0 };
  }
  entry.count += 1;
  return { allowed: true, remaining: maxRequests - entry.count };
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "127.0.0.1";
}

export function sanitizeSlug(input: string): string {
  return input
    .toLowerCase()
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/ə/g, "e")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}

const ALLOWED_EXTENSIONS = new Set([".pdf", ".png", ".jpg", ".jpeg", ".webp"]);

export function validateUploadedFile(
  filename: string,
  buffer: Buffer,
  maxBytes = 10 * 1024 * 1024
): { valid: boolean; error?: string; safeExt?: string } {
  if (buffer.length === 0) {
    return { valid: false, error: "Boş dosya yüklenemez." };
  }
  if (buffer.length > maxBytes) {
    return {
      valid: false,
      error: `Dosya boyutu en fazla ${Math.round(maxBytes / (1024 * 1024))} MB olabilir.`,
    };
  }
  const ext = path.extname(filename).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return {
      valid: false,
      error: "Yalnızca PDF, PNG, JPG, JPEG ve WEBP dosyalarına izin verilir.",
    };
  }

  // Magic-byte verification
  const hex = buffer.subarray(0, 12).toString("hex").toLowerCase();
  if (ext === ".pdf") {
    if (!buffer.subarray(0, 5).toString("ascii").startsWith("%PDF-")) {
      return { valid: false, error: "Geçersiz PDF dosya başlığı." };
    }
  } else if (ext === ".png") {
    if (!hex.startsWith("89504e470d0a1a0a")) {
      return { valid: false, error: "Geçersiz PNG dosya başlığı." };
    }
  } else if (ext === ".jpg" || ext === ".jpeg") {
    if (!hex.startsWith("ffd8ff")) {
      return { valid: false, error: "Geçersiz JPEG dosya başlığı." };
    }
  } else if (ext === ".webp") {
    const riff = buffer.subarray(0, 4).toString("ascii");
    const webp = buffer.subarray(8, 12).toString("ascii");
    if (riff !== "RIFF" || webp !== "WEBP") {
      return { valid: false, error: "Geçersiz WEBP dosya başlığı." };
    }
  }

  return { valid: true, safeExt: ext };
}
