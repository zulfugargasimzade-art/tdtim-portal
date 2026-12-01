import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  hashPassword,
  logAudit,
  requireAdmin,
  type AdminPermission,
} from "@/lib/auth";
import { getClientIp, sanitizeSlug } from "@/lib/security";

const RESOURCE_PERMISSION: Record<string, AdminPermission> = {
  corporate: "corporate",
  news: "news",
  projects: "projects",
  events: "events",
  countries: "countries",
  programs: "academy",
  instructors: "academy",
  certificates: "certificates",
  publications: "publications",
  youth: "youth",
  partners: "partners",
  gallery: "gallery",
  applications: "applications",
  messages: "messages",
  settings: "settings",
  users: "users",
  audit: "audit",
};

function toLocalizedJson(input: unknown): string {
  if (typeof input === "string") {
    try {
      const parsed = JSON.parse(input);
      if (typeof parsed === "object" && parsed !== null) return JSON.stringify(parsed);
    } catch {
      return JSON.stringify({ tr: input, az: "", en: "", ru: "", kk: "", uz: "" });
    }
  }
  if (typeof input === "object" && input !== null) {
    return JSON.stringify(input);
  }
  return JSON.stringify({ tr: "", az: "", en: "", ru: "", kk: "", uz: "" });
}

function toJsonString(input: unknown, fallback = "[]"): string {
  if (typeof input === "string") return input;
  if (input === undefined || input === null) return fallback;
  return JSON.stringify(input);
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ resource: string }> }
) {
  const { resource } = await context.params;
  const perm = RESOURCE_PERMISSION[resource];
  if (!perm) {
    return NextResponse.json({ error: "Bilinmeyen kaynak." }, { status: 404 });
  }
  const auth = await requireAdmin(perm);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  switch (resource) {
    case "corporate":
      return NextResponse.json({
        items: await prisma.corporatePage.findMany({ orderBy: { orderIndex: "asc" } }),
      });
    case "news":
      return NextResponse.json({
        items: await prisma.news.findMany({ orderBy: { publishedAt: "desc" } }),
      });
    case "projects":
      return NextResponse.json({
        items: await prisma.project.findMany({ orderBy: { createdAt: "desc" } }),
      });
    case "events":
      return NextResponse.json({
        items: await prisma.event.findMany({ orderBy: { startDate: "asc" } }),
      });
    case "countries":
      return NextResponse.json({
        items: await prisma.country.findMany({ orderBy: { orderIndex: "asc" } }),
      });
    case "programs":
      return NextResponse.json({
        items: await prisma.trainingProgram.findMany({
          include: { instructor: { select: { id: true, fullName: true } } },
          orderBy: { createdAt: "desc" },
        }),
      });
    case "instructors":
      return NextResponse.json({
        items: await prisma.instructor.findMany({ orderBy: { createdAt: "desc" } }),
      });
    case "certificates":
      return NextResponse.json({
        items: await prisma.certificate.findMany({ orderBy: { createdAt: "desc" } }),
      });
    case "publications":
      return NextResponse.json({
        items: await prisma.publication.findMany({ orderBy: { createdAt: "desc" } }),
      });
    case "youth":
      return NextResponse.json({
        items: await prisma.youthOpportunity.findMany({ orderBy: { createdAt: "desc" } }),
      });
    case "partners":
      return NextResponse.json({
        items: await prisma.partner.findMany({ orderBy: { orderIndex: "asc" } }),
      });
    case "gallery":
      return NextResponse.json({
        items: await prisma.galleryItem.findMany({ orderBy: { createdAt: "desc" } }),
      });
    case "applications":
      return NextResponse.json({
        items: await prisma.application.findMany({ orderBy: { createdAt: "desc" } }),
      });
    case "messages":
      return NextResponse.json({
        items: await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } }),
      });
    case "settings":
      return NextResponse.json({
        items: await prisma.siteSetting.findMany({ orderBy: { key: "asc" } }),
      });
    case "users":
      return NextResponse.json({
        items: await prisma.user.findMany({
          select: {
            id: true,
            email: true,
            fullName: true,
            role: true,
            institution: true,
            country: true,
            phone: true,
            isActive: true,
            createdAt: true,
          },
          orderBy: { createdAt: "desc" },
        }),
      });
    case "audit":
      return NextResponse.json({
        items: await prisma.auditLog.findMany({
          orderBy: { createdAt: "desc" },
          take: 100,
        }),
      });
    default:
      return NextResponse.json({ error: "Desteklenmeyen kaynak." }, { status: 400 });
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ resource: string }> }
) {
  const { resource } = await context.params;
  const perm = RESOURCE_PERMISSION[resource];
  if (!perm || resource === "audit") {
    return NextResponse.json({ error: "Geçersiz kaynak." }, { status: 404 });
  }
  const auth = await requireAdmin(perm);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const ip = getClientIp(request);
    let created: { id: string } | null = null;

    switch (resource) {
      case "news": {
        const slug =
          sanitizeSlug(body.slug || body.title?.tr || `haber-${Date.now()}`) ||
          `haber-${Date.now()}`;
        created = await prisma.news.create({
          data: {
            slug,
            category: body.category || "KURUMSAL",
            titleJson: toLocalizedJson(body.title ?? body.titleJson),
            excerptJson: toLocalizedJson(body.excerpt ?? body.excerptJson),
            contentJson: toLocalizedJson(body.content ?? body.contentJson),
            imageUrl: body.imageUrl || "/images/hero-turkic-world.jpg",
            ogImageUrl: body.ogImageUrl || body.imageUrl || "/images/hero-turkic-world.jpg",
            authorName: body.authorName || auth.user.fullName,
            isPublished: body.isPublished ?? true,
            isFeatured: body.isFeatured ?? false,
            isDemo: body.isDemo ?? false,
            countrySlug: body.countrySlug || null,
            projectSlug: body.projectSlug || null,
            seoTitleJson: toLocalizedJson(body.seoTitle ?? body.title ?? body.titleJson),
            seoDescJson: toLocalizedJson(body.seoDesc ?? body.excerpt ?? body.excerptJson),
            translationStatusJson: toJsonString(body.translationStatus ?? body.translationStatusJson, "{}"),
          },
        });
        break;
      }
      case "projects": {
        const slug =
          sanitizeSlug(body.slug || body.title?.tr || `proje-${Date.now()}`) ||
          `proje-${Date.now()}`;
        created = await prisma.project.create({
          data: {
            slug,
            status: body.status || "ACTIVE",
            titleJson: toLocalizedJson(body.title ?? body.titleJson),
            summaryJson: toLocalizedJson(body.summary ?? body.summaryJson),
            descriptionJson: toLocalizedJson(body.description ?? body.descriptionJson),
            objectivesJson: toJsonString(body.objectives ?? body.objectivesJson, "[]"),
            partnersJson: toJsonString(body.partners ?? body.partnersJson, "[]"),
            countriesJson: toJsonString(body.countries ?? body.countriesJson, "[]"),
            startDate: body.startDate || null,
            endDate: body.endDate || null,
            imageUrl: body.imageUrl || "/images/hero-turkic-world.jpg",
            reportPdfUrl: body.reportPdfUrl || null,
            translationStatusJson: toJsonString(body.translationStatus ?? body.translationStatusJson, "{}"),
            isFeatured: body.isFeatured ?? false,
            isDemo: body.isDemo ?? false,
          },
        });
        break;
      }
      case "events": {
        const slug =
          sanitizeSlug(body.slug || body.title?.tr || `etkinlik-${Date.now()}`) ||
          `etkinlik-${Date.now()}`;
        created = await prisma.event.create({
          data: {
            slug,
            type: body.type || "CONFERENCE",
            titleJson: toLocalizedJson(body.title ?? body.titleJson),
            summaryJson: toLocalizedJson(body.summary ?? body.summaryJson),
            descriptionJson: toLocalizedJson(body.description ?? body.descriptionJson),
            locationJson: toLocalizedJson(body.location ?? body.locationJson),
            startDate: body.startDate || "2027-06-01",
            endDate: body.endDate || null,
            registrationOpen: body.registrationOpen ?? true,
            imageUrl: body.imageUrl || "/images/academy-symposium.jpg",
            speakersJson: toJsonString(body.speakers ?? body.speakersJson, "[]"),
            galleryJson: toJsonString(body.gallery ?? body.galleryJson, "[]"),
            reportPdfUrl: body.reportPdfUrl || null,
            countrySlug: body.countrySlug || null,
            translationStatusJson: toJsonString(body.translationStatus ?? body.translationStatusJson, "{}"),
            isFeatured: body.isFeatured ?? false,
            isDemo: body.isDemo ?? false,
          },
        });
        break;
      }
      case "countries": {
        const slug = sanitizeSlug(body.slug || body.name?.tr || `ulke-${Date.now()}`);
        created = await prisma.country.create({
          data: {
            slug,
            code: (body.code || "TR").toUpperCase(),
            status: body.status || "MEMBER",
            mapX: Number(body.mapX) || 50,
            mapY: Number(body.mapY) || 50,
            nameJson: toLocalizedJson(body.name ?? body.nameJson),
            capitalJson: toLocalizedJson(body.capital ?? body.capitalJson),
            introJson: toLocalizedJson(body.intro ?? body.introJson),
            educationSystemJson: toLocalizedJson(
              body.educationSystem ?? body.educationSystemJson
            ),
            universitiesJson: toJsonString(body.universities ?? body.universitiesJson, "[]"),
            cooperationsJson: toJsonString(body.cooperations ?? body.cooperationsJson, "[]"),
            isVerified: body.isVerified ?? true,
            isDemo: body.isDemo ?? false,
            orderIndex: Number(body.orderIndex) || 10,
          },
        });
        break;
      }
      case "programs": {
        const slug =
          sanitizeSlug(body.slug || body.title?.tr || `program-${Date.now()}`) ||
          `program-${Date.now()}`;
        created = await prisma.trainingProgram.create({
          data: {
            slug,
            mode: body.mode || "ONLINE",
            category: body.category || "AKADEMİK",
            titleJson: toLocalizedJson(body.title ?? body.titleJson),
            summaryJson: toLocalizedJson(body.summary ?? body.summaryJson),
            curriculumJson: toJsonString(body.curriculum ?? body.curriculumJson, "[]"),
            scheduleTextJson: toLocalizedJson(body.scheduleText ?? body.scheduleTextJson),
            locationJson: toLocalizedJson(body.location ?? body.locationJson),
            startDate: body.startDate || null,
            endDate: body.endDate || null,
            capacity: Number(body.capacity) || 50,
            imageUrl: body.imageUrl || "/images/academy-symposium.jpg",
            instructorId: body.instructorId || null,
            isPublished: body.isPublished ?? true,
            isDemo: body.isDemo ?? false,
          },
        });
        break;
      }
      case "instructors": {
        created = await prisma.instructor.create({
          data: {
            fullName: body.fullName,
            titleJson: toLocalizedJson(body.title ?? body.titleJson),
            bioJson: toLocalizedJson(body.bio ?? body.bioJson),
            institutionJson: toLocalizedJson(body.institution ?? body.institutionJson),
            country: body.country || null,
            photoUrl: body.photoUrl || "/images/academy-symposium.jpg",
            expertiseJson: toJsonString(body.expertise ?? body.expertiseJson, "[]"),
            isDemo: body.isDemo ?? false,
          },
        });
        break;
      }
      case "certificates": {
        // Strictly SUPER_ADMIN only (enforced by RESOURCE_PERMISSION)
        const randomCode = `TDTIM-${new Date().getFullYear()}-${crypto
          .randomBytes(3)
          .toString("hex")
          .toUpperCase()}`;
        const code = (body.code || randomCode).trim().toUpperCase();
        created = await prisma.certificate.create({
          data: {
            code,
            recipientName: body.recipientName,
            recipientEmail: body.recipientEmail?.trim().toLowerCase() || null,
            programTitleJson: toLocalizedJson(
              body.programTitle ?? body.programTitleJson
            ),
            programId: body.programId || null,
            issueDate: body.issueDate || new Date().toISOString().slice(0, 10),
            expiryDate: body.expiryDate || null,
            status: "VALID",
            issuedByName: auth.user.fullName,
            issuedByUserId: auth.user.id,
            notes: body.notes || null,
            isDemo: body.isDemo ?? false,
          },
        });
        break;
      }
      case "publications": {
        const slug =
          sanitizeSlug(body.slug || body.title?.tr || `yayin-${Date.now()}`) ||
          `yayin-${Date.now()}`;
        created = await prisma.publication.create({
          data: {
            slug,
            type: body.type || "REPORT",
            titleJson: toLocalizedJson(body.title ?? body.titleJson),
            abstractJson: toLocalizedJson(body.abstract ?? body.abstractJson),
            authors: body.authors || auth.user.fullName,
            publishYear: Number(body.publishYear) || new Date().getFullYear(),
            isbnOrIssn: body.isbnOrIssn || null,
            coverImageUrl: body.coverImageUrl || "/images/heritage-science.jpg",
            pdfUrl: body.pdfUrl || "/uploads/docs/tdtim-egitim-is-birligi-raporu-2026.pdf",
            countrySlug: body.countrySlug || null,
            isFeatured: body.isFeatured ?? false,
            isDemo: body.isDemo ?? false,
          },
        });
        break;
      }
      case "youth": {
        const slug =
          sanitizeSlug(body.slug || body.title?.tr || `genclik-${Date.now()}`) ||
          `genclik-${Date.now()}`;
        created = await prisma.youthOpportunity.create({
          data: {
            slug,
            category: body.category || "LEADERSHIP",
            titleJson: toLocalizedJson(body.title ?? body.titleJson),
            summaryJson: toLocalizedJson(body.summary ?? body.summaryJson),
            detailsJson: toLocalizedJson(body.details ?? body.detailsJson),
            eligibilityJson: toLocalizedJson(body.eligibility ?? body.eligibilityJson),
            deadline: body.deadline || null,
            verifiedByAuthority: body.verifiedByAuthority ?? true,
            verifierName: body.verifierName || auth.user.fullName,
            isPublished: body.isPublished ?? true,
            isDemo: body.isDemo ?? false,
          },
        });
        break;
      }
      case "partners": {
        const slug =
          sanitizeSlug(body.slug || body.name?.tr || `ortak-${Date.now()}`) ||
          `ortak-${Date.now()}`;
        created = await prisma.partner.create({
          data: {
            slug,
            type: body.type || "UNIVERSITY",
            nameJson: toLocalizedJson(body.name ?? body.nameJson),
            country: body.country || "Türkiye",
            descriptionJson: toLocalizedJson(body.description ?? body.descriptionJson),
            logoUrl: body.logoUrl || null,
            websiteUrl: body.websiteUrl || null,
            protocolTitleJson: toLocalizedJson(
              body.protocolTitle ?? body.protocolTitleJson
            ),
            protocolDate: body.protocolDate || null,
            isVerified: body.isVerified ?? true,
            isDemo: body.isDemo ?? false,
            orderIndex: Number(body.orderIndex) || 10,
          },
        });
        break;
      }
      case "gallery": {
        created = await prisma.galleryItem.create({
          data: {
            titleJson: toLocalizedJson(body.title ?? body.titleJson),
            captionJson: toLocalizedJson(body.caption ?? body.captionJson),
            category: body.category || "GENEL",
            imageUrl: body.imageUrl || "/images/hero-turkic-world.jpg",
            eventSlug: body.eventSlug || null,
            isDemo: body.isDemo ?? false,
          },
        });
        break;
      }
      case "users": {
        if (!body.email || !body.password || !body.fullName) {
          return NextResponse.json(
            { error: "Ad soyad, e-posta ve parola zorunludur." },
            { status: 400 }
          );
        }
        const passwordHash = await hashPassword(body.password);
        created = await prisma.user.create({
          data: {
            email: String(body.email).trim().toLowerCase(),
            passwordHash,
            fullName: String(body.fullName).trim(),
            role: body.role || "EDITOR",
            institution: body.institution || null,
            country: body.country || null,
            isActive: true,
          },
          select: { id: true },
        });
        break;
      }
      case "settings": {
        if (!body.key) {
          return NextResponse.json({ error: "Ayar anahtarı gerekli." }, { status: 400 });
        }
        created = await prisma.siteSetting.upsert({
          where: { key: body.key },
          update: { value: toJsonString(body.value, "{}") },
          create: { key: body.key, value: toJsonString(body.value, "{}") },
        });
        break;
      }
      default:
        return NextResponse.json({ error: "Oluşturma desteklenmiyor." }, { status: 400 });
    }

    await logAudit({
      userId: auth.user.id,
      userEmail: auth.user.email,
      action: `CREATE_${resource.toUpperCase()}`,
      entityType: resource,
      entityId: created?.id ?? null,
      ipAddress: ip,
    });

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Kayıt oluşturulamadı.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ resource: string }> }
) {
  const { resource } = await context.params;
  const perm = RESOURCE_PERMISSION[resource];
  if (!perm || resource === "audit") {
    return NextResponse.json({ error: "Geçersiz kaynak." }, { status: 404 });
  }
  const auth = await requireAdmin(perm);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const id = body.id as string;
    const ip = getClientIp(request);
    if (!id && resource !== "settings") {
      return NextResponse.json({ error: "Kayıt ID gereklidir." }, { status: 400 });
    }

    let updated: unknown = null;

    switch (resource) {
      case "corporate":
        updated = await prisma.corporatePage.update({
          where: { id },
          data: {
            titleJson: toLocalizedJson(body.title ?? body.titleJson),
            subtitleJson: toLocalizedJson(body.subtitle ?? body.subtitleJson),
            contentJson: toLocalizedJson(body.content ?? body.contentJson),
            structuredDataJson:
              body.structuredDataJson !== undefined
                ? toJsonString(body.structuredDataJson, "{}")
                : undefined,
            seoTitleJson:
              body.seoTitle !== undefined || body.seoTitleJson !== undefined
                ? toLocalizedJson(body.seoTitle ?? body.seoTitleJson)
                : undefined,
            seoDescJson:
              body.seoDesc !== undefined || body.seoDescJson !== undefined
                ? toLocalizedJson(body.seoDesc ?? body.seoDescJson)
                : undefined,
            translationStatusJson:
              body.translationStatus !== undefined || body.translationStatusJson !== undefined
                ? toJsonString(body.translationStatus ?? body.translationStatusJson, "{}")
                : undefined,
            isDemo: body.isDemo ?? undefined,
          },
        });
        break;
      case "news":
        updated = await prisma.news.update({
          where: { id },
          data: {
            category: body.category ?? undefined,
            titleJson: body.title || body.titleJson ? toLocalizedJson(body.title ?? body.titleJson) : undefined,
            excerptJson: body.excerpt || body.excerptJson ? toLocalizedJson(body.excerpt ?? body.excerptJson) : undefined,
            contentJson: body.content || body.contentJson ? toLocalizedJson(body.content ?? body.contentJson) : undefined,
            imageUrl: body.imageUrl ?? undefined,
            authorName: body.authorName ?? undefined,
            isPublished: body.isPublished ?? undefined,
            isFeatured: body.isFeatured ?? undefined,
            isDemo: body.isDemo ?? undefined,
            seoTitleJson: body.seoTitle ? toLocalizedJson(body.seoTitle) : undefined,
            seoDescJson: body.seoDesc ? toLocalizedJson(body.seoDesc) : undefined,
            translationStatusJson:
              body.translationStatus !== undefined
                ? toJsonString(body.translationStatus, "{}")
                : undefined,
          },
        });
        break;
      case "projects":
        updated = await prisma.project.update({
          where: { id },
          data: {
            status: body.status ?? undefined,
            titleJson: body.title || body.titleJson ? toLocalizedJson(body.title ?? body.titleJson) : undefined,
            summaryJson: body.summary || body.summaryJson ? toLocalizedJson(body.summary ?? body.summaryJson) : undefined,
            descriptionJson: body.description || body.descriptionJson ? toLocalizedJson(body.description ?? body.descriptionJson) : undefined,
            startDate: body.startDate ?? undefined,
            endDate: body.endDate ?? undefined,
            imageUrl: body.imageUrl ?? undefined,
            reportPdfUrl: body.reportPdfUrl ?? undefined,
            translationStatusJson:
              body.translationStatus !== undefined
                ? toJsonString(body.translationStatus, "{}")
                : undefined,
            isFeatured: body.isFeatured ?? undefined,
            isDemo: body.isDemo ?? undefined,
          },
        });
        break;
      case "events":
        updated = await prisma.event.update({
          where: { id },
          data: {
            type: body.type ?? undefined,
            titleJson: body.title || body.titleJson ? toLocalizedJson(body.title ?? body.titleJson) : undefined,
            summaryJson: body.summary || body.summaryJson ? toLocalizedJson(body.summary ?? body.summaryJson) : undefined,
            descriptionJson: body.description || body.descriptionJson ? toLocalizedJson(body.description ?? body.descriptionJson) : undefined,
            locationJson: body.location || body.locationJson ? toLocalizedJson(body.location ?? body.locationJson) : undefined,
            startDate: body.startDate ?? undefined,
            endDate: body.endDate ?? undefined,
            registrationOpen: body.registrationOpen ?? undefined,
            imageUrl: body.imageUrl ?? undefined,
            reportPdfUrl: body.reportPdfUrl ?? undefined,
            translationStatusJson:
              body.translationStatus !== undefined
                ? toJsonString(body.translationStatus, "{}")
                : undefined,
            isFeatured: body.isFeatured ?? undefined,
            isDemo: body.isDemo ?? undefined,
          },
        });
        break;
      case "countries":
        updated = await prisma.country.update({
          where: { id },
          data: {
            nameJson: body.name || body.nameJson ? toLocalizedJson(body.name ?? body.nameJson) : undefined,
            capitalJson: body.capital || body.capitalJson ? toLocalizedJson(body.capital ?? body.capitalJson) : undefined,
            introJson: body.intro || body.introJson ? toLocalizedJson(body.intro ?? body.introJson) : undefined,
            educationSystemJson:
              body.educationSystem || body.educationSystemJson
                ? toLocalizedJson(body.educationSystem ?? body.educationSystemJson)
                : undefined,
            universitiesJson:
              body.universitiesJson !== undefined
                ? toJsonString(body.universitiesJson, "[]")
                : undefined,
            translationStatusJson:
              body.translationStatus !== undefined
                ? toJsonString(body.translationStatus, "{}")
                : undefined,
            isVerified: body.isVerified ?? undefined,
            isDemo: body.isDemo ?? undefined,
          },
        });
        break;
      case "programs":
        updated = await prisma.trainingProgram.update({
          where: { id },
          data: {
            mode: body.mode ?? undefined,
            titleJson: body.title || body.titleJson ? toLocalizedJson(body.title ?? body.titleJson) : undefined,
            summaryJson: body.summary || body.summaryJson ? toLocalizedJson(body.summary ?? body.summaryJson) : undefined,
            startDate: body.startDate ?? undefined,
            endDate: body.endDate ?? undefined,
            capacity: body.capacity ? Number(body.capacity) : undefined,
            translationStatusJson:
              body.translationStatus !== undefined
                ? toJsonString(body.translationStatus, "{}")
                : undefined,
            isPublished: body.isPublished ?? undefined,
            isDemo: body.isDemo ?? undefined,
          },
        });
        break;
      case "certificates":
        updated = await prisma.certificate.update({
          where: { id },
          data: {
            status: body.status ?? undefined,
            notes: body.notes ?? undefined,
            isDemo: body.isDemo ?? undefined,
          },
        });
        break;
      case "publications":
        updated = await prisma.publication.update({
          where: { id },
          data: {
            type: body.type ?? undefined,
            titleJson: body.title || body.titleJson ? toLocalizedJson(body.title ?? body.titleJson) : undefined,
            abstractJson: body.abstract || body.abstractJson ? toLocalizedJson(body.abstract ?? body.abstractJson) : undefined,
            authors: body.authors ?? undefined,
            publishYear: body.publishYear ? Number(body.publishYear) : undefined,
            pdfUrl: body.pdfUrl ?? undefined,
            translationStatusJson:
              body.translationStatus !== undefined
                ? toJsonString(body.translationStatus, "{}")
                : undefined,
            isFeatured: body.isFeatured ?? undefined,
            isDemo: body.isDemo ?? undefined,
          },
        });
        break;
      case "youth":
        updated = await prisma.youthOpportunity.update({
          where: { id },
          data: {
            category: body.category ?? undefined,
            titleJson: body.title || body.titleJson ? toLocalizedJson(body.title ?? body.titleJson) : undefined,
            summaryJson: body.summary || body.summaryJson ? toLocalizedJson(body.summary ?? body.summaryJson) : undefined,
            detailsJson: body.details || body.detailsJson ? toLocalizedJson(body.details ?? body.detailsJson) : undefined,
            deadline: body.deadline ?? undefined,
            verifiedByAuthority: body.verifiedByAuthority ?? undefined,
            translationStatusJson:
              body.translationStatus !== undefined
                ? toJsonString(body.translationStatus, "{}")
                : undefined,
            isPublished: body.isPublished ?? undefined,
            isDemo: body.isDemo ?? undefined,
          },
        });
        break;
      case "partners":
        updated = await prisma.partner.update({
          where: { id },
          data: {
            type: body.type ?? undefined,
            nameJson: body.name || body.nameJson ? toLocalizedJson(body.name ?? body.nameJson) : undefined,
            country: body.country ?? undefined,
            descriptionJson: body.description || body.descriptionJson ? toLocalizedJson(body.description ?? body.descriptionJson) : undefined,
            protocolTitleJson: body.protocolTitle || body.protocolTitleJson ? toLocalizedJson(body.protocolTitle ?? body.protocolTitleJson) : undefined,
            translationStatusJson:
              body.translationStatus !== undefined
                ? toJsonString(body.translationStatus, "{}")
                : undefined,
            isVerified: body.isVerified ?? undefined,
            isDemo: body.isDemo ?? undefined,
          },
        });
        break;
      case "applications":
        updated = await prisma.application.update({
          where: { id },
          data: {
            status: body.status || "PENDING",
            reviewedBy: auth.user.email,
          },
        });
        break;
      case "messages":
        updated = await prisma.contactMessage.update({
          where: { id },
          data: { status: body.status || "READ" },
        });
        break;
      case "settings":
        updated = await prisma.siteSetting.upsert({
          where: { key: body.key },
          update: { value: toJsonString(body.value, "{}") },
          create: { key: body.key, value: toJsonString(body.value, "{}") },
        });
        break;
      case "users":
        updated = await prisma.user.update({
          where: { id },
          data: {
            role: body.role ?? undefined,
            isActive: body.isActive ?? undefined,
            fullName: body.fullName ?? undefined,
          },
          select: {
            id: true,
            email: true,
            fullName: true,
            role: true,
            isActive: true,
          },
        });
        break;
      default:
        return NextResponse.json({ error: "Güncelleme desteklenmiyor." }, { status: 400 });
    }

    await logAudit({
      userId: auth.user.id,
      userEmail: auth.user.email,
      action: `UPDATE_${resource.toUpperCase()}`,
      entityType: resource,
      entityId: id || body.key || null,
      ipAddress: ip,
    });

    return NextResponse.json({ item: updated });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Güncelleme başarısız.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ resource: string }> }
) {
  const { resource } = await context.params;
  const perm = RESOURCE_PERMISSION[resource];
  if (!perm || resource === "audit" || resource === "settings" || resource === "corporate") {
    return NextResponse.json({ error: "Bu kayıt silinemez." }, { status: 400 });
  }
  const auth = await requireAdmin(perm);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Silinecek ID belirtilmedi." }, { status: 400 });
  }

  try {
    switch (resource) {
      case "news":
        await prisma.news.delete({ where: { id } });
        break;
      case "projects":
        await prisma.project.delete({ where: { id } });
        break;
      case "events":
        await prisma.event.delete({ where: { id } });
        break;
      case "countries":
        await prisma.country.delete({ where: { id } });
        break;
      case "programs":
        await prisma.trainingProgram.delete({ where: { id } });
        break;
      case "instructors":
        await prisma.instructor.delete({ where: { id } });
        break;
      case "certificates":
        await prisma.certificate.delete({ where: { id } });
        break;
      case "publications":
        await prisma.publication.delete({ where: { id } });
        break;
      case "youth":
        await prisma.youthOpportunity.delete({ where: { id } });
        break;
      case "partners":
        await prisma.partner.delete({ where: { id } });
        break;
      case "gallery":
        await prisma.galleryItem.delete({ where: { id } });
        break;
      case "applications":
        await prisma.application.delete({ where: { id } });
        break;
      case "messages":
        await prisma.contactMessage.delete({ where: { id } });
        break;
      case "users":
        if (id === auth.user.id) {
          return NextResponse.json(
            { error: "Kendi aktif yönetici hesabınızı silemezsiniz." },
            { status: 400 }
          );
        }
        await prisma.user.delete({ where: { id } });
        break;
      default:
        return NextResponse.json({ error: "Silme desteklenmiyor." }, { status: 400 });
    }

    await logAudit({
      userId: auth.user.id,
      userEmail: auth.user.email,
      action: `DELETE_${resource.toUpperCase()}`,
      entityType: resource,
      entityId: id,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ deleted: id });
  } catch {
    return NextResponse.json({ error: "Kayıt silinemedi." }, { status: 400 });
  }
}
