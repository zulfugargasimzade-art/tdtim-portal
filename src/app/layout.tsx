import type { Metadata } from "next";
import { Inter, Noto_Serif } from "next/font/google";
import "./globals.css";
import { buildOrganizationSchema, getSiteUrl } from "@/lib/seo";

const inter = Inter({
  subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"],
  variable: "--font-inter",
  display: "swap",
});

const notoSerif = Noto_Serif({
  subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-lora",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "TDTİM — Türk Dünyası Eğitim ve Gelişim Merkezi",
    template: "%s | TDTİM",
  },
  description:
    "Türk dünyasında eğitim, bilim, akademik gelişim, gençlik projeleri ve uluslararası eğitim iş birliklerini bir araya getiren kurumsal dijital platform.",
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const orgSchema = buildOrganizationSchema();
  return (
    <html lang="tr" className={`${inter.variable} ${notoSerif.variable}`}>
      <body className="min-h-screen flex flex-col bg-ivory-50 text-navy-900 antialiased selection:bg-gold-200 selection:text-navy-950 overflow-x-clip">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
        {children}
      </body>
    </html>
  );
}
