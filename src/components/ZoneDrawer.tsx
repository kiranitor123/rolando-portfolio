import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  GraduationCap,
  Globe,
  Layers,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import {
  STACK_FILTERS,
  type ArchitectureLayer,
  type LocalizedPortfolio,
  type ResumeVariant,
  type StackFilter,
} from "../data/portfolio";
import type { Locale } from "../hooks/useLanguage";
import {
  getZoneById,
  type DioramaZoneId,
} from "../utils/dioramaZones";
import {
  getRecruiterTrackBundle,
  matchesStackFilter,
} from "../utils/portfolioLogic";

export interface ZoneDrawerProps {
  activeZone: DioramaZoneId | null;
  locale: Locale;
  content: LocalizedPortfolio;
  activeFilter: StackFilter;
  onFilterChange: (filter: StackFilter) => void;
  selectedTrackId: ResumeVariant["id"];
  onSelectTrack: (trackId: ResumeVariant["id"]) => void;
  activeLayerId: ArchitectureLayer["id"];
  onSelectLayer: (layerId: ArchitectureLayer["id"]) => void;
  onSelectZone: (zone: DioramaZoneId) => void;
  onStepZone: (direction: "prev" | "next") => void;
  onClose: () => void;
  onOpenCaseStudy: (id: string) => void;
  onCopyEmail: () => void;
  copiedEmail: boolean;
}

export function ZoneDrawer({
  activeZone,
  locale,
  content,
  activeFilter,
  onFilterChange,
  selectedTrackId,
  onSelectTrack,
  activeLayerId,
  onSelectLayer,
  onSelectZone,
  onStepZone,
  onClose,
  onOpenCaseStudy,
  onCopyEmail,
  copiedEmail,
}: ZoneDrawerProps) {
  const scrollBodyRef = useRef<HTMLDivElement>(null);
  const [renderedZone, setRenderedZone] = useState<DioramaZoneId>("atelier");
  const [portraitFailed, setPortraitFailed] = useState(false);

  useEffect(() => {
    if (activeZone) {
      setRenderedZone(activeZone);
      if (scrollBodyRef.current) {
        scrollBodyRef.current.scrollTop = 0;
      }
    }
  }, [activeZone]);

  const isOpen = activeZone !== null;
  const zoneSpec = getZoneById(renderedZone);
  const zoneCopy = zoneSpec.copy[locale];
  const { ui, profile, heroMetrics, architectureLayers, caseStudies, resumeVariants } =
    content;

  const flagshipStudy = caseStudies.find((c) => c.flagship) ?? caseStudies[0];
  const historyStudies = caseStudies.filter(
    (c) => !c.flagship && matchesStackFilter(c, activeFilter)
  );
  const { track, relatedStudies } = getRecruiterTrackBundle(selectedTrackId, content);
  const activeLayer =
    architectureLayers.find((l) => l.id === activeLayerId) ?? architectureLayers[0];

  const portraitSrc = `${import.meta.env.BASE_URL}images/rolando-portrait.png`;

  return (
    <aside
      aria-label={zoneCopy.title}
      aria-hidden={!isOpen}
      data-testid="zone-drawer"
      data-open={isOpen ? "true" : "false"}
      data-zone={renderedZone}
      className="zone-drawer fixed inset-x-0 bottom-0 z-30 flex h-[56dvh] w-full flex-col rounded-t-2xl border-t border-[#0e172a]/14 bg-[#faf6ee] shadow-2xl sm:h-[52dvh] lg:top-14 lg:right-0 lg:bottom-0 lg:left-auto lg:h-auto lg:w-[440px] lg:rounded-none lg:border-t-0 lg:border-l xl:w-[500px] dark:border-[#d4a853]/25 dark:bg-[#0f1629]"
    >
      {/* Drawer Header */}
      <div className="flex items-center justify-between gap-3 border-b border-[#0e172a]/12 px-5 py-4 sm:px-6 dark:border-[#e8dcc8]/12">
        <div className="min-w-0">
          <div className="flex items-center gap-2 font-mono-tabular text-[11px] font-medium text-[#a67923] dark:text-[#d4a853]">
            <span>{zoneSpec.code}</span>
            <span aria-hidden="true">/</span>
            <span>05</span>
          </div>
          <h2 className="font-display mt-0.5 truncate text-xl font-medium tracking-tight text-[#0e172a] dark:text-[#f3ead8]">
            {zoneCopy.title}
          </h2>
          <p className="truncate text-xs text-[#697488] dark:text-[#8b93a6]">
            {zoneCopy.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onStepZone("prev")}
            aria-label={locale === "es" ? "Zona anterior" : "Previous zone"}
            data-testid="drawer-prev-zone"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#0e172a]/12 text-[#3e4b61] transition-colors hover:border-[#a67923]/50 hover:text-[#0e172a] dark:border-[#e8dcc8]/14 dark:text-[#c2b9a7] dark:hover:border-[#d4a853]/50 dark:hover:text-[#f3ead8]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onStepZone("next")}
            aria-label={locale === "es" ? "Siguiente zona" : "Next zone"}
            data-testid="drawer-next-zone"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#0e172a]/12 text-[#3e4b61] transition-colors hover:border-[#a67923]/50 hover:text-[#0e172a] dark:border-[#e8dcc8]/14 dark:text-[#c2b9a7] dark:hover:border-[#d4a853]/50 dark:hover:text-[#f3ead8]"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label={ui.dialog.close}
            data-testid="drawer-close"
            className="ml-1 inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#697488] transition-colors hover:bg-[#0e172a]/6 hover:text-[#0e172a] dark:text-[#9ea6b8] dark:hover:bg-[#e8dcc8]/10 dark:hover:text-[#f3ead8]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Focused Scrollable Zone Body */}
      <div
        ref={scrollBodyRef}
        className="flex-1 overflow-y-auto px-5 py-6 sm:px-6"
      >
        {/* ================================================================= */}
        {/* ZONE 01: ATELIER (Executive Profile & Proof Metrics)              */}
        {/* ================================================================= */}
        {renderedZone === "atelier" && (
          <div className="space-y-7">
            <div>
              <p className="font-mono-tabular text-[11px] text-[#a67923] dark:text-[#d4a853]">
                {ui.heroKicker}
              </p>
              <h3 className="font-display mt-2.5 text-2xl leading-[1.15] font-normal tracking-tight text-[#0e172a] sm:text-[1.75rem] dark:text-[#f3ead8]">
                {profile.headline}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#3e4b61] dark:text-[#c2b9a7]">
                {profile.subheadline}
              </p>
            </div>

            {/* Verified Proof Metrics Grid (hairline-separated, zero pills) */}
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[#0e172a]/12 bg-[#0e172a]/12 dark:border-[#e8dcc8]/14 dark:bg-[#e8dcc8]/14">
              {heroMetrics.map((metric) => (
                <div
                  key={metric.label}
                  className="bg-[#f3ece0] p-4 dark:bg-[#131c33]"
                >
                  <div className="font-mono-tabular text-2xl font-semibold text-[#a67923] dark:text-[#e8c47a]">
                    {metric.value}
                  </div>
                  <div className="mt-1 text-xs font-semibold text-[#0e172a] dark:text-[#f3ead8]">
                    {metric.label}
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-[#697488] dark:text-[#8b93a6]">
                    {metric.context}
                  </p>
                </div>
              ))}
            </div>

            {/* Guided Exploration Links */}
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => onSelectZone("archive")}
                className="flex w-full items-center justify-between rounded-xl bg-[#a67923] px-4 py-3 text-sm font-semibold text-[#faf6ee] transition-colors hover:bg-[#8d6418] dark:bg-[#d4a853] dark:text-[#090e1c] dark:hover:bg-[#e8c47a]"
              >
                <span>{ui.heroSecondaryCta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onSelectZone("gallery")}
                className="flex w-full items-center justify-between rounded-xl border border-[#0e172a]/16 bg-[#f3ece0] px-4 py-3 text-sm font-medium text-[#0e172a] transition-colors hover:border-[#a67923]/60 dark:border-[#e8dcc8]/16 dark:bg-[#131c33] dark:text-[#f3ead8] dark:hover:border-[#d4a853]/60"
              >
                <span>{ui.heroPrimaryCta}</span>
                <ArrowRight className="h-4 w-4 text-[#a67923] dark:text-[#d4a853]" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* ZONE 02: GALLERY (Flagship System + Stack Filter + Case Studies)  */}
        {/* ================================================================= */}
        {renderedZone === "gallery" && (
          <div className="space-y-6">
            {/* Flagship Feature */}
            <article className="rounded-xl border border-[#a67923]/30 bg-[#f3ece0] p-4 dark:border-[#d4a853]/30 dark:bg-[#131c33]">
              <div className="flex items-center justify-between gap-2 font-mono-tabular text-[11px] text-[#a67923] dark:text-[#d4a853]">
                <span>{flagshipStudy.period}</span>
                <span>{flagshipStudy.domain}</span>
              </div>
              <h3 className="font-display mt-1.5 text-xl font-medium text-[#0e172a] dark:text-[#f3ead8]">
                {flagshipStudy.company}
              </h3>
              <p className="mt-1 text-xs font-medium text-[#3e4b61] dark:text-[#c2b9a7]">
                {flagshipStudy.role}
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-[#3e4b61] dark:text-[#c2b9a7]">
                {flagshipStudy.summary}
              </p>

              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#0e172a]/10 pt-3 dark:border-[#e8dcc8]/10">
                {flagshipStudy.outcomes.map((outcome) => (
                  <div key={outcome.metric}>
                    <div className="font-mono-tabular text-base font-semibold text-[#a67923] dark:text-[#e8c47a]">
                      {outcome.metric}
                    </div>
                    <p className="mt-0.5 text-[11px] leading-snug text-[#697488] dark:text-[#8b93a6]">
                      {outcome.detail}
                    </p>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => onOpenCaseStudy(flagshipStudy.id)}
                data-testid="open-flagship-study"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#a67923] transition-colors hover:text-[#8d6418] dark:text-[#e8c47a] dark:hover:text-[#f3ead8]"
              >
                <span>{ui.openDeepDive}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </article>

            {/* Interactive Stack Filter */}
            <div>
              <h4 className="font-mono-tabular text-[11px] font-medium text-[#697488] dark:text-[#8b93a6]">
                {ui.historyHeading}
              </h4>
              <div
                role="group"
                aria-label={ui.filterGroupLabel}
                className="mt-2.5 flex flex-wrap gap-1.5"
              >
                {STACK_FILTERS.map((filter) => {
                  const selected = activeFilter === filter;
                  return (
                    <button
                      key={filter}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => onFilterChange(filter)}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        selected
                          ? "border-[#a67923] bg-[#a67923] text-[#faf6ee] dark:border-[#d4a853] dark:bg-[#d4a853] dark:text-[#090e1c]"
                          : "border-[#0e172a]/12 bg-transparent text-[#3e4b61] hover:border-[#a67923]/50 dark:border-[#e8dcc8]/14 dark:text-[#c2b9a7] dark:hover:border-[#d4a853]/50"
                      }`}
                    >
                      {filter === "All" ? ui.filterAllLabel : filter}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Scannable Production Timeline */}
            {historyStudies.length === 0 ? (
              <div className="rounded-xl border border-[#0e172a]/12 bg-[#f3ece0] p-4 text-sm text-[#3e4b61] dark:border-[#e8dcc8]/12 dark:bg-[#131c33] dark:text-[#c2b9a7]">
                <p>
                  {ui.emptyPrefix} <strong>{activeFilter}</strong>. {ui.emptySuffix}
                </p>
                <button
                  type="button"
                  onClick={() => onFilterChange("All")}
                  className="mt-3 text-xs font-semibold text-[#a67923] hover:underline dark:text-[#e8c47a]"
                >
                  {ui.showAllRoles}
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#0e172a]/10 border-t border-[#0e172a]/10 dark:divide-[#e8dcc8]/10 dark:border-[#e8dcc8]/10">
                {historyStudies.map((study) => (
                  <button
                    key={study.id}
                    type="button"
                    onClick={() => onOpenCaseStudy(study.id)}
                    className="group flex w-full items-start justify-between gap-4 py-4 text-left transition-colors hover:bg-[#0e172a]/[0.025] dark:hover:bg-[#e8dcc8]/[0.03]"
                  >
                    <div className="min-w-0">
                      <div className="font-mono-tabular text-[11px] text-[#697488] dark:text-[#8b93a6]">
                        {study.period} · {study.location}
                      </div>
                      <div className="font-display mt-0.5 text-base font-medium text-[#0e172a] group-hover:text-[#a67923] dark:text-[#f3ead8] dark:group-hover:text-[#e8c47a]">
                        {study.company}
                      </div>
                      <p className="mt-0.5 text-xs text-[#3e4b61] dark:text-[#c2b9a7]">
                        {study.role}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 font-mono-tabular text-[11px] text-[#a67923] dark:text-[#d4a853]">
                        {study.outcomes.map((o) => (
                          <span key={o.metric}>{o.metric}</span>
                        ))}
                      </div>
                    </div>
                    <ArrowUpRight
                      className="mt-1 h-4 w-4 shrink-0 text-[#697488] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#a67923] dark:text-[#8b93a6] dark:group-hover:text-[#e8c47a]"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================================================================= */}
        {/* ZONE 03: ARCHIVE (Recruiter Stack & 4 Tailored .docx Resumes)     */}
        {/* ================================================================= */}
        {renderedZone === "archive" && (
          <div className="space-y-6">
            <p className="text-sm leading-relaxed text-[#3e4b61] dark:text-[#c2b9a7]">
              {ui.matcher.intro}
            </p>

            {/* 4 Role Track Selector Buttons */}
            <div>
              <p className="font-mono-tabular text-[11px] text-[#697488] dark:text-[#8b93a6]">
                {ui.matcher.selectPrompt}
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {resumeVariants.map((variant) => {
                  const selected = variant.id === track.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      aria-pressed={selected}
                      data-testid={`track-btn-${variant.id}`}
                      onClick={() => onSelectTrack(variant.id)}
                      className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${
                        selected
                          ? "border-[#a67923] bg-[#a67923]/12 text-[#0e172a] dark:border-[#d4a853] dark:bg-[#d4a853]/16 dark:text-[#f3ead8]"
                          : "border-[#0e172a]/12 bg-[#f3ece0]/70 text-[#3e4b61] hover:border-[#a67923]/45 dark:border-[#e8dcc8]/12 dark:bg-[#131c33]/70 dark:text-[#c2b9a7] dark:hover:border-[#d4a853]/45"
                      }`}
                    >
                      <div className="text-xs font-semibold">{variant.shortLabel}</div>
                      <div className="mt-0.5 truncate font-mono-tabular text-[10px] text-[#697488] dark:text-[#8b93a6]">
                        {variant.focus.split("·")[0].trim()}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Tailored Dossier Panel */}
            <div className="rounded-xl border border-[#0e172a]/12 bg-[#f3ece0] p-4 dark:border-[#d4a853]/25 dark:bg-[#131c33]">
              <div className="font-mono-tabular text-[11px] text-[#a67923] dark:text-[#d4a853]">
                {ui.matcher.recommendedResumeLabel}
              </div>
              <h3 className="font-display mt-1 text-lg font-medium text-[#0e172a] dark:text-[#f3ead8]">
                {track.label}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#3e4b61] dark:text-[#c2b9a7]">
                {track.recruiterPitch}
              </p>

              {/* Verified Track Metrics */}
              <div className="mt-4 space-y-2 border-t border-[#0e172a]/10 pt-3.5 dark:border-[#e8dcc8]/10">
                <p className="font-mono-tabular text-[10px] text-[#697488] dark:text-[#8b93a6]">
                  {ui.matcher.keyHighlightsLabel}
                </p>
                {track.highlightMetrics.map((m) => (
                  <div key={m.label} className="flex items-baseline gap-3">
                    <span className="w-12 shrink-0 font-mono-tabular text-sm font-semibold text-[#a67923] dark:text-[#e8c47a]">
                      {m.value}
                    </span>
                    <span className="text-xs text-[#3e4b61] dark:text-[#c2b9a7]">
                      {m.label}
                    </span>
                  </div>
                ))}
              </div>

              {/* Clean typographic stack line (zero pill cloud) */}
              <div className="mt-4 border-t border-[#0e172a]/10 pt-3 dark:border-[#e8dcc8]/10">
                <p className="font-mono-tabular text-[10px] text-[#697488] dark:text-[#8b93a6]">
                  {ui.matcher.coreStackLabel}
                </p>
                <p className="mt-1 font-mono-tabular text-xs leading-relaxed text-[#0e172a] dark:text-[#e8dcc8]">
                  {track.coreSkills.join(" · ")}
                </p>
              </div>

              {/* Direct Real DOCX Download */}
              <a
                href={track.href}
                download={track.filename}
                data-testid="download-tailored-cv"
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#a67923] px-4 py-3 text-sm font-semibold text-[#faf6ee] transition-colors hover:bg-[#8d6418] dark:bg-[#d4a853] dark:text-[#090e1c] dark:hover:bg-[#e8c47a]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>{ui.matcher.downloadCta}</span>
              </a>
            </div>

            {/* Related Production Evidence */}
            <div>
              <p className="font-mono-tabular text-[11px] text-[#697488] dark:text-[#8b93a6]">
                {locale === "es" ? "Evidencia en Producción" : "Matching Case Studies"}
              </p>
              <div className="mt-2 divide-y divide-[#0e172a]/10 border-t border-[#0e172a]/10 dark:divide-[#e8dcc8]/10 dark:border-[#e8dcc8]/10">
                {relatedStudies.map((study) => (
                  <button
                    key={study.id}
                    type="button"
                    onClick={() => onOpenCaseStudy(study.id)}
                    className="flex w-full items-center justify-between py-2.5 text-left text-xs text-[#0e172a] transition-colors hover:text-[#a67923] dark:text-[#f3ead8] dark:hover:text-[#e8c47a]"
                  >
                    <span className="font-medium">{study.company}</span>
                    <span className="flex items-center gap-1 font-mono-tabular text-[11px] text-[#697488] dark:text-[#8b93a6]">
                      <span>{study.period}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </button>
                ))}
              </div>
              <p className="mt-3 text-[11px] text-[#697488] dark:text-[#8b93a6]">
                {ui.matcher.allResumesToggle}
              </p>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* ZONE 04: FOUNDRY (Architecture Stack, Portrait, Leadership & AI)  */}
        {/* ================================================================= */}
        {renderedZone === "foundry" && (
          <div className="space-y-6">
            {/* Interactive 4-Layer Architecture Inspector */}
            <div>
              <div className="flex items-center gap-2 font-mono-tabular text-[11px] text-[#a67923] dark:text-[#d4a853]">
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {locale === "es"
                    ? "Arquitectura en 4 Capas"
                    : "4-Tier System Architecture"}
                </span>
              </div>

              <div className="mt-2.5 grid grid-cols-4 gap-1.5">
                {architectureLayers.map((layer) => {
                  const selected = layer.id === activeLayer.id;
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => onSelectLayer(layer.id)}
                      className={`rounded-lg border px-2 py-2 text-center transition-colors ${
                        selected
                          ? "border-[#a67923] bg-[#a67923] text-[#faf6ee] dark:border-[#d4a853] dark:bg-[#d4a853] dark:text-[#090e1c]"
                          : "border-[#0e172a]/12 bg-[#f3ece0] text-[#3e4b61] hover:border-[#a67923]/50 dark:border-[#e8dcc8]/14 dark:bg-[#131c33] dark:text-[#c2b9a7] dark:hover:border-[#d4a853]/50"
                      }`}
                    >
                      <div className="font-mono-tabular text-[10px] opacity-80">
                        {layer.code}
                      </div>
                      <div className="mt-0.5 truncate text-[11px] font-semibold">
                        {layer.shortLabel}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 rounded-xl border border-[#0e172a]/12 bg-[#f3ece0] p-4 dark:border-[#e8dcc8]/12 dark:bg-[#131c33]">
                <h3 className="font-display text-base font-medium text-[#0e172a] dark:text-[#f3ead8]">
                  {activeLayer.label}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#3e4b61] dark:text-[#c2b9a7]">
                  {activeLayer.summary}
                </p>
                <p className="mt-3 font-mono-tabular text-xs leading-relaxed text-[#0e172a] dark:text-[#e8dcc8]">
                  {activeLayer.technologies.join(" · ")}
                </p>
                <p className="mt-3 border-t border-[#0e172a]/10 pt-2.5 text-xs font-medium text-[#a67923] dark:border-[#e8dcc8]/10 dark:text-[#e8c47a]">
                  {activeLayer.evidence}
                </p>
              </div>
            </div>

            {/* Portrait + Leadership & Modern AI Workflow */}
            <div className="space-y-4 border-t border-[#0e172a]/10 pt-5 dark:border-[#e8dcc8]/10">
              <div className="flex items-center gap-4">
                {portraitFailed ? (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[#a67923]/30 bg-[#f3ece0] font-display text-xl font-medium text-[#a67923] dark:border-[#d4a853]/30 dark:bg-[#131c33] dark:text-[#e8c47a]">
                    RA
                  </div>
                ) : (
                  <img
                    src={portraitSrc}
                    alt={profile.name}
                    referrerPolicy="no-referrer"
                    onError={() => setPortraitFailed(true)}
                    className="h-16 w-16 shrink-0 rounded-xl border border-[#a67923]/35 object-cover dark:border-[#d4a853]/35"
                  />
                )}
                <div className="min-w-0">
                  <h4 className="font-display text-base font-medium text-[#0e172a] dark:text-[#f3ead8]">
                    {profile.name}
                  </h4>
                  <p className="mt-0.5 text-xs text-[#697488] dark:text-[#8b93a6]">
                    {ui.leadershipHeading}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <Users
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#a67923] dark:text-[#d4a853]"
                    aria-hidden="true"
                  />
                  <div>
                    <h5 className="text-xs font-semibold text-[#0e172a] dark:text-[#f3ead8]">
                      {ui.mentorshipTitle}
                    </h5>
                    <p className="mt-1 text-xs leading-relaxed text-[#3e4b61] dark:text-[#c2b9a7]">
                      {ui.mentorshipBody}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Sparkles
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#a67923] dark:text-[#d4a853]"
                    aria-hidden="true"
                  />
                  <div>
                    <h5 className="text-xs font-semibold text-[#0e172a] dark:text-[#f3ead8]">
                      {ui.aiTitle}
                    </h5>
                    <p className="mt-1 text-xs leading-relaxed text-[#3e4b61] dark:text-[#c2b9a7]">
                      {profile.aiSummary}
                    </p>
                  </div>
                </div>
              </div>

              {/* Verified Credentials */}
              <dl className="space-y-2.5 border-t border-[#0e172a]/10 pt-4 text-xs dark:border-[#e8dcc8]/10">
                <div className="flex items-start gap-2.5">
                  <Globe
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#a67923] dark:text-[#d4a853]"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="font-mono-tabular text-[10px] text-[#697488] dark:text-[#8b93a6]">
                      {ui.credentials.englishLabel}
                    </dt>
                    <dd className="text-[#0e172a] dark:text-[#f3ead8]">
                      {profile.englishCert}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <GraduationCap
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#a67923] dark:text-[#d4a853]"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="font-mono-tabular text-[10px] text-[#697488] dark:text-[#8b93a6]">
                      {ui.credentials.educationLabel}
                    </dt>
                    <dd className="text-[#0e172a] dark:text-[#f3ead8]">
                      {profile.degree}
                    </dd>
                  </div>
                </div>
              </dl>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* ZONE 05: COURTYARD (Direct Contact & Availability)                */}
        {/* ================================================================= */}
        {renderedZone === "courtyard" && (
          <div className="space-y-6">
            <div>
              <h3 className="font-display text-2xl font-normal leading-tight text-[#0e172a] dark:text-[#f3ead8]">
                {ui.contactHeading}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#3e4b61] dark:text-[#c2b9a7]">
                {ui.contactIntro}
              </p>
            </div>

            <div className="space-y-2.5">
              <a
                href={`mailto:${profile.email}`}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#a67923] px-4 py-3 text-sm font-semibold text-[#faf6ee] transition-colors hover:bg-[#8d6418] dark:bg-[#d4a853] dark:text-[#090e1c] dark:hover:bg-[#e8c47a]"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>
                  {ui.emailCtaPrefix} {profile.email}
                </span>
              </a>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onCopyEmail}
                  data-testid="copy-email-btn"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#0e172a]/14 bg-[#f3ece0] px-3 py-2.5 text-xs font-medium text-[#0e172a] transition-colors hover:border-[#a67923]/60 dark:border-[#e8dcc8]/14 dark:bg-[#131c33] dark:text-[#f3ead8] dark:hover:border-[#d4a853]/60"
                >
                  {copiedEmail ? (
                    <Check
                      className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-[#a67923] dark:text-[#d4a853]" aria-hidden="true" />
                  )}
                  <span>{copiedEmail ? ui.emailCopied : ui.copyEmail}</span>
                </button>

                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#0e172a]/14 bg-[#f3ece0] px-3 py-2.5 text-xs font-medium text-[#0e172a] transition-colors hover:border-[#a67923]/60 dark:border-[#e8dcc8]/14 dark:bg-[#131c33] dark:text-[#f3ead8] dark:hover:border-[#d4a853]/60"
                >
                  <span>{ui.linkedinProfile}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#a67923] dark:text-[#d4a853]" aria-hidden="true" />
                </a>
              </div>
            </div>

            <dl className="divide-y divide-[#0e172a]/10 border-t border-[#0e172a]/10 text-sm dark:divide-[#e8dcc8]/10 dark:border-[#e8dcc8]/10">
              <div className="flex items-start gap-3 py-3.5">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#a67923] dark:text-[#d4a853]"
                  aria-hidden="true"
                />
                <div>
                  <dt className="font-mono-tabular text-[11px] text-[#697488] dark:text-[#8b93a6]">
                    {ui.credentials.locationLabel}
                  </dt>
                  <dd className="mt-0.5 text-[#0e172a] dark:text-[#f3ead8]">
                    {profile.location}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3 py-3.5">
                <Phone
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#a67923] dark:text-[#d4a853]"
                  aria-hidden="true"
                />
                <div>
                  <dt className="font-mono-tabular text-[11px] text-[#697488] dark:text-[#8b93a6]">
                    {ui.credentials.phoneLabel}
                  </dt>
                  <dd className="mt-0.5 font-mono-tabular text-[#0e172a] dark:text-[#f3ead8]">
                    {profile.phone}
                  </dd>
                </div>
              </div>
            </dl>
          </div>
        )}
      </div>
    </aside>
  );
}
