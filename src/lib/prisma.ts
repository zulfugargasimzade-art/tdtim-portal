import fs from "fs";
import path from "path";
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function resolveDatabaseUrl(): string | undefined {
  const envUrl = process.env.DATABASE_URL;
  // If using PostgreSQL or another non-SQLite DB, use env URL directly
  if (envUrl && !envUrl.startsWith("file:")) {
    return envUrl;
  }

  // On Vercel serverless (read-only /var/task, writable /tmp), copy bundled seed.db to /tmp once
  if (process.env.VERCEL || envUrl === "file:/tmp/tdtim.db") {
    const tmpPath = "/tmp/tdtim.db";
    if (!fs.existsSync(tmpPath)) {
      const candidates = [
        path.join(process.cwd(), "prisma", "seed.db"),
        path.join(process.cwd(), "prisma", "dev.db"),
      ];
      const src = candidates.find((p) => fs.existsSync(p));
      if (src) {
        fs.copyFileSync(src, tmpPath);
      }
    }
    return `file:${tmpPath}`;
  }

  return envUrl;
}

function createPrismaClient() {
  const url = resolveDatabaseUrl();
  return new PrismaClient({
    ...(url ? { datasources: { db: { url } } } : {}),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
