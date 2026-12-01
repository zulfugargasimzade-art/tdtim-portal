import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { buildBreadcrumbSchema } from "@/lib/seo";

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  dark = false,
  action,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  dark?: boolean;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10">
      <div className="max-w-2xl space-y-2.5 min-w-0">
        <div className="inline-flex items-center gap-2">
          <span className="h-px w-6 bg-gold-500 shrink-0" />
          <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.18em] text-gold-600">
            {eyebrow}
          </span>
        </div>
        <h2
          className={`font-serif text-[clamp(1.5rem,4vw,2.35rem)] font-bold leading-[1.24] pb-0.5 ${
            dark ? "text-white" : "text-navy-950"
          }`}
        >
          {title}
        </h2>
        {subtitle && (
          <p
            className={`text-sm sm:text-base leading-relaxed ${
              dark ? "text-ivory-200/80" : "text-navy-700"
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function PageHero({
  eyebrow,
  title,
  subtitle,
  breadcrumbs,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  breadcrumbs: { name: string; url: string }[];
  isDemo?: boolean;
  demoTag?: string;
}) {
  const schema = buildBreadcrumbSchema(breadcrumbs);
  return (
    <section className="bg-navy-950 text-white bg-turkic-pattern border-b-2 border-gold-500/40">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-4">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-ivory-200/75">
          {breadcrumbs.map((b, i) => (
            <React.Fragment key={b.url}>
              {i > 0 && <ChevronRight className="w-3.5 h-3.5 text-gold-500/70 shrink-0" />}
              {i < breadcrumbs.length - 1 ? (
                <Link href={b.url} className="hover:text-gold-400 transition-colors">
                  {b.name}
                </Link>
              ) : (
                <span className="text-gold-400 font-medium">{b.name}</span>
              )}
            </React.Fragment>
          ))}
        </nav>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.18em] text-gold-400">
            {eyebrow}
          </span>
        </div>

        <h1 className="font-serif text-[clamp(1.75rem,5vw,3rem)] font-bold text-white max-w-4xl leading-[1.22] pb-1">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm sm:text-lg text-ivory-200/80 max-w-3xl leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
