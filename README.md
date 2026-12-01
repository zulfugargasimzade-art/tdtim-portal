# Türk Dünyası Eğitim ve Gelişim Merkezi (TDTİM) — Kurumsal Dijital Platformu

Next.js (App Router), TypeScript, Tailwind CSS ve Prisma ORM üzerine kurulu çok dilli (`TR`, `AZ`, `EN`, `RU`), rol tabanlı yönetim panelli, QR kodlu sertifika doğrulama destekli uluslararası eğitim ve bilim platformu.

## Hızlı Başlangıç (Yerel Geliştirme)

```bash
npm install
npm run db:push
npm run db:seed
npm run dev
```

Uygulama `http://localhost:3000` adresinde çalışır (otomatik olarak `/tr` diline yönlendirir).

## Demo Hesapları

- **SUPER_ADMIN (Tam Yetki + Sertifika Onayı + Kullanıcı & SEO):** `admin@tdtim.org` / `Admin1234!`
- **EDITOR (Haber, Etkinlik, Yayın, Galeri, Başvuru, Mesaj):** `editor@tdtim.org` / `Editor1234!`
- **CONTENT_MANAGER (Kurumsal, Ülkeler, Projeler, Akademi, Gençlik, İş Birlikleri):** `content@tdtim.org` / `Content1234!`
- **MEMBER (Katılımcı Portalı — `/tr/hesabim`):** `katilimci@tdtim.org` / `Member1234!`

## Demo Sertifika Doğrulama Kodları

- `TDTIM-2026-DEMO-001`
- `TDTIM-2026-DEMO-002`

## Vercel + PostgreSQL Yayınlama

1. `prisma/schema.postgresql.prisma` dosyasını `prisma/schema.prisma` olarak değiştirin (yalnızca `provider = "postgresql"` farkı vardır; tüm şema %100 PostgreSQL uyumludur).
2. Vercel Environment Variables içine aşağıdakileri ekleyin:
   - `DATABASE_URL` (Neon / Supabase / Vercel Postgres bağlantı URL'si)
   - `AUTH_SECRET` (en az 32 karakter rastgele güvenli anahtar)
   - `NEXT_PUBLIC_SITE_URL` (ör. `https://tdtim.org`)
   - `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` (Google Search Console doğrulama kodu)
3. Deploy sırasında `prisma db push` (veya `prisma migrate deploy`) çalıştırın.
4. Yönetim panelinden (`/admin`) tüm `[DEMO]` kayıtlarını gerçek kurum verileriyle güncelleyin.
