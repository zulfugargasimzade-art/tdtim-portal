"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Globe2,
  MapPin,
  ZoomIn,
  ZoomOut,
  RotateCcw,
} from "lucide-react";
import { parseLocalized, type Locale, type SiteDictionary } from "@/lib/i18n";
import eurasiaMapData from "@/data/eurasia-map.json";

export interface MapCountryItem {
  id: string;
  slug: string;
  code: string;
  status: string;
  mapX: number;
  mapY: number;
  nameJson: string;
  capitalJson: string;
  introJson: string;
  educationSystemJson: string;
  isVerified: boolean;
  isDemo: boolean;
}

interface EurasiaFeature {
  name: string;
  slug: string | null;
  d: string;
}

interface CapitalPoint {
  x: number;
  y: number;
  dx: number;
  dy: number;
}

const mapData = eurasiaMapData as {
  width: number;
  height: number;
  features: EurasiaFeature[];
  capitals: Record<string, CapitalPoint>;
};

const COOPERATION_ARCS: [string, string][] = [
  ["turkiye", "azerbaycan"],
  ["azerbaycan", "kazakistan"],
  ["azerbaycan", "turkmenistan"],
  ["turkmenistan", "ozbekistan"],
  ["ozbekistan", "kirgizistan"],
  ["kazakistan", "kirgizistan"],
  ["turkiye", "kktc"],
  ["turkiye", "macaristan"],
];

interface TurkicWorldMapProps {
  countries: MapCountryItem[];
  locale: Locale;
  dict: SiteDictionary;
}

export function TurkicWorldMap({ countries, locale, dict }: TurkicWorldMapProps) {
  const [selectedSlug, setSelectedSlug] = useState<string>(
    countries[0]?.slug || "turkiye"
  );
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(1);

  const bySlug = new Map(countries.map((c) => [c.slug, c]));
  const selected = bySlug.get(selectedSlug) || countries[0];

  const handleZoomIn = () => setZoom((z) => Math.min(1.6, +(z + 0.2).toFixed(2)));
  const handleZoomOut = () => setZoom((z) => Math.max(1, +(z - 0.2).toFixed(2)));
  const handleReset = () => setZoom(1);

  // Compute zoom viewBox centered on selected country when zoomed
  const activeCap = mapData.capitals[selectedSlug] || { x: 480, y: 260 };
  const vbW = mapData.width / zoom;
  const vbH = mapData.height / zoom;
  const rawVbX = zoom === 1 ? 0 : activeCap.x - vbW / 2;
  const rawVbY = zoom === 1 ? 0 : activeCap.y - vbH / 2;
  const vbX = Math.max(0, Math.min(mapData.width - vbW, rawVbX));
  const vbY = Math.max(0, Math.min(mapData.height - vbH, rawVbY));

  const backgroundFeatures = mapData.features.filter((f) => !f.slug);
  const turkicFeatures = mapData.features.filter((f) => Boolean(f.slug));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Real Natural Earth 1:50m Interactive Eurasian Map */}
      <div className="lg:col-span-8 relative rounded-2xl bg-[#051020] border border-gold-500/35 overflow-hidden shadow-2xl p-3 sm:p-5 flex flex-col justify-between min-h-[340px] sm:min-h-[480px]">
        {/* Map Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs z-10 mb-2">
          <div className="inline-flex items-center gap-2 font-semibold tracking-wider uppercase text-gold-400 min-w-0">
            <Globe2 className="w-4 h-4 shrink-0" />
            <span className="truncate text-[11px] sm:text-xs">{dict.home.mapNetworkBanner}</span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:flex items-center gap-3 text-[11px] text-ivory-200/80">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#C5A059] inline-block" />
                {dict.statusLabels.MEMBER}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#3B82C4] inline-block" />
                {dict.statusLabels.OBSERVER}
              </span>
            </div>
            {/* Zoom Controls */}
            <div className="flex items-center gap-1 bg-navy-900/90 border border-white/15 rounded-lg p-0.5">
              <button
                type="button"
                onClick={handleZoomIn}
                className="p-1.5 rounded text-ivory-200 hover:bg-navy-800 hover:text-gold-400 transition-colors"
                title={dict.home.mapZoomIn}
                aria-label={dict.home.mapZoomIn}
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleZoomOut}
                className="p-1.5 rounded text-ivory-200 hover:bg-navy-800 hover:text-gold-400 transition-colors"
                title={dict.home.mapZoomOut}
                aria-label={dict.home.mapZoomOut}
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              {zoom > 1 && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="p-1.5 rounded text-gold-400 hover:bg-navy-800 transition-colors"
                  title={dict.home.mapReset}
                  aria-label={dict.home.mapReset}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Real Geographic SVG Canvas */}
        <div className="relative flex-1 w-full rounded-xl overflow-hidden bg-[#061529] border border-white/10">
          <svg
            viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
            className="w-full h-full min-h-[220px] sm:min-h-[360px] select-none transition-all duration-300"
            role="img"
            aria-label={dict.home.mapTitle}
          >
            <defs>
              <radialGradient id="seaGradient" cx="50%" cy="48%" r="65%">
                <stop offset="0%" stopColor="#0C2240" />
                <stop offset="100%" stopColor="#051121" />
              </radialGradient>
              <linearGradient id="memberFill" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#214678" />
                <stop offset="100%" stopColor="#163259" />
              </linearGradient>
              <linearGradient id="observerFill" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#205282" />
                <stop offset="100%" stopColor="#173C61" />
              </linearGradient>
              <linearGradient id="activeGoldFill" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#DFBE7B" />
                <stop offset="100%" stopColor="#B89043" />
              </linearGradient>
              <filter id="pinGlow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Sea Ocean Backdrop */}
            <rect
              x="0"
              y="0"
              width={mapData.width}
              height={mapData.height}
              fill="url(#seaGradient)"
            />

            {/* Subtle Geographic Graticule Lines */}
            {[100, 200, 300, 400].map((y) => (
              <line
                key={`lat-${y}`}
                x1="0"
                y1={y}
                x2={mapData.width}
                y2={y}
                stroke="#C5A059"
                strokeOpacity="0.06"
                strokeWidth="0.7"
              />
            ))}
            {[160, 320, 480, 640, 800].map((x) => (
              <line
                key={`lon-${x}`}
                x1={x}
                y1="0"
                x2={x}
                y2={mapData.height}
                stroke="#C5A059"
                strokeOpacity="0.06"
                strokeWidth="0.7"
              />
            ))}

            {/* Surrounding Real Eurasian Countries */}
            <g>
              {backgroundFeatures.map((feat, idx) => (
                <path
                  key={`bg-${idx}`}
                  d={feat.d}
                  fill="#0E1E36"
                  stroke="#1B3357"
                  strokeWidth="0.8"
                  strokeLinejoin="round"
                />
              ))}
            </g>

            {/* Interactive Turkic World Countries (Real Natural Earth 50m Borders) */}
            <g>
              {turkicFeatures.map((feat) => {
                const slug = feat.slug!;
                const dbCountry = bySlug.get(slug);
                const isSelected = selectedSlug === slug;
                const isHovered = hoveredSlug === slug;
                const isObserver = dbCountry?.status === "OBSERVER";

                let fill = isObserver ? "url(#observerFill)" : "url(#memberFill)";
                if (isSelected) fill = "url(#activeGoldFill)";
                else if (isHovered) fill = isObserver ? "#2C6BA3" : "#2D5B96";

                return (
                  <path
                    key={slug}
                    d={feat.d}
                    fill={fill}
                    stroke={
                      isSelected
                        ? "#FFF8E7"
                        : isObserver
                        ? "#7AB8F5"
                        : "#C5A059"
                    }
                    strokeWidth={isSelected ? "1.8" : "1.1"}
                    strokeLinejoin="round"
                    className="cursor-pointer transition-colors duration-200"
                    onClick={() => setSelectedSlug(slug)}
                    onMouseEnter={() => setHoveredSlug(slug)}
                    onMouseLeave={() => setHoveredSlug(null)}
                  >
                    <title>
                      {dbCountry
                        ? parseLocalized(dbCountry.nameJson, locale)
                        : feat.name}
                    </title>
                  </path>
                );
              })}
            </g>

            {/* Geodesic Academic Cooperation Arcs */}
            <g className="pointer-events-none">
              {COOPERATION_ARCS.map(([a, b]) => {
                const pa = mapData.capitals[a];
                const pb = mapData.capitals[b];
                if (!pa || !pb) return null;
                const mx = (pa.x + pb.x) / 2;
                const my = Math.min(pa.y, pb.y) - 34;
                const isActive = selectedSlug === a || selectedSlug === b;
                return (
                  <path
                    key={`${a}-${b}`}
                    d={`M ${pa.x} ${pa.y} Q ${mx} ${my} ${pb.x} ${pb.y}`}
                    fill="none"
                    stroke={isActive ? "#F3D99B" : "#C5A059"}
                    strokeWidth={isActive ? "1.7" : "0.95"}
                    strokeDasharray={isActive ? "none" : "4 4"}
                    opacity={isActive ? 0.9 : 0.42}
                  />
                );
              })}
            </g>

            {/* Capital Pins & Non-Overlapping Labels */}
            <g>
              {countries.map((country) => {
                const cap = mapData.capitals[country.slug];
                if (!cap) return null;
                const isSelected = selectedSlug === country.slug;
                const isObserver = country.status === "OBSERVER";
                const label = parseLocalized(country.nameJson, locale).replace(
                  /\s*\(.*?\)\s*/g,
                  ""
                );

                return (
                  <g
                    key={country.id}
                    onClick={() => setSelectedSlug(country.slug)}
                    onMouseEnter={() => setHoveredSlug(country.slug)}
                    onMouseLeave={() => setHoveredSlug(null)}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        setSelectedSlug(country.slug);
                      }
                    }}
                  >
                    {isSelected && (
                      <circle
                        cx={cap.x}
                        cy={cap.y}
                        r="13"
                        fill="#DFBE7B"
                        opacity="0.28"
                      />
                    )}
                    <circle
                      cx={cap.x}
                      cy={cap.y}
                      r={isSelected ? "6.2" : "4.4"}
                      fill={
                        isSelected
                          ? "#FFFFFF"
                          : isObserver
                          ? "#7AB8F5"
                          : "#DFBE7B"
                      }
                      stroke="#06101F"
                      strokeWidth="1.8"
                      filter={isSelected ? "url(#pinGlow)" : undefined}
                    />
                    <text
                      x={cap.x + cap.dx}
                      y={cap.y + cap.dy}
                      textAnchor="middle"
                      fill={isSelected ? "#FFFDF7" : "#EDE7D9"}
                      stroke="#051020"
                      strokeWidth="3.2"
                      paintOrder="stroke"
                      fontSize={isSelected ? "13.5" : "11.5"}
                      fontWeight={isSelected ? "700" : "600"}
                      style={{ fontFamily: "var(--font-sans)" }}
                    >
                      {label}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
        </div>

        {/* Bottom Country Selector Bar */}
        <div className="flex flex-wrap gap-1.5 pt-3 mt-3 border-t border-white/10 z-10">
          {countries.map((c) => {
            const active = selectedSlug === c.slug;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedSlug(c.slug)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  active
                    ? "bg-gold-500 text-navy-950 font-bold shadow"
                    : "bg-navy-900/90 text-ivory-200 hover:bg-navy-800 border border-white/10"
                }`}
              >
                {parseLocalized(c.nameJson, locale)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Country Inspector Panel */}
      <div className="lg:col-span-4 rounded-2xl bg-white border border-ivory-200 shadow-lg p-6 flex flex-col justify-between">
        {selected ? (
          <>
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-gold-100 text-gold-600 border border-gold-200">
                  <MapPin className="w-3 h-3" />
                  {selected.status === "OBSERVER"
                    ? dict.statusLabels.OBSERVER
                    : dict.statusLabels.MEMBER}
                </span>
                <span className="text-xs font-mono font-bold text-navy-600">
                  {selected.code}
                </span>
              </div>

              <div>
                <h3 className="font-serif text-2xl font-bold text-navy-950">
                  {parseLocalized(selected.nameJson, locale)}
                </h3>
                {selected.capitalJson && (
                  <p className="text-xs font-semibold text-gold-600 mt-0.5">
                    {parseLocalized(selected.capitalJson, locale)}
                  </p>
                )}
              </div>

              <p className="text-sm text-navy-700 leading-relaxed">
                {parseLocalized(selected.introJson, locale)}
              </p>

              <div className="rounded-xl bg-ivory-50 border border-ivory-200 p-4 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-navy-900">
                  <CheckCircle2 className="w-4 h-4 text-gold-600" />
                  <span>{dict.brand.verifiedTag}</span>
                </div>
                <p className="text-xs text-navy-700 leading-relaxed line-clamp-5">
                  {parseLocalized(selected.educationSystemJson, locale)}
                </p>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-ivory-200 space-y-2.5">
              <Link
                href={`/${locale}/turk-dunyasi/${selected.slug}`}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold transition-all shadow-sm"
              >
                <span>{dict.home.mapViewCountry}</span>
                <ArrowRight className="w-4 h-4 text-gold-400" />
              </Link>
              <p className="text-[11px] text-navy-600/80 text-center">
                {dict.common.verifiedInfoNote}
              </p>
            </div>
          </>
        ) : (
          <p className="text-sm text-navy-700">{dict.common.noResults}</p>
        )}
      </div>
    </div>
  );
}
