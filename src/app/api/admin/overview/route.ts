import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const auth = await requireAdmin("dashboard");
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const [
    newsCount,
    projectsCount,
    eventsCount,
    countriesCount,
    programsCount,
    certificatesCount,
    publicationsCount,
    youthCount,
    partnersCount,
    applicationsCount,
    pendingAppsCount,
    unreadMessagesCount,
    usersCount,
    recentApplications,
    recentMessages,
    recentLogs,
  ] = await Promise.all([
    prisma.news.count(),
    prisma.project.count(),
    prisma.event.count(),
    prisma.country.count(),
    prisma.trainingProgram.count(),
    prisma.certificate.count(),
    prisma.publication.count(),
    prisma.youthOpportunity.count(),
    prisma.partner.count(),
    prisma.application.count(),
    prisma.application.count({ where: { status: "PENDING" } }),
    prisma.contactMessage.count({ where: { status: "UNREAD" } }),
    prisma.user.count(),
    prisma.application.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
    prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 10 }),
  ]);

  return NextResponse.json({
    user: auth.user,
    counts: {
      news: newsCount,
      projects: projectsCount,
      events: eventsCount,
      countries: countriesCount,
      programs: programsCount,
      certificates: certificatesCount,
      publications: publicationsCount,
      youth: youthCount,
      partners: partnersCount,
      applications: applicationsCount,
      pendingApplications: pendingAppsCount,
      unreadMessages: unreadMessagesCount,
      users: usersCount,
    },
    recentApplications,
    recentMessages,
    recentLogs,
  });
}
