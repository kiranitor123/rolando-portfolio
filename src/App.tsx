import { useCallback, useEffect, useMemo, useState } from "react";
import { Command, Menu, Moon, RotateCcw, Sun, X } from "lucide-react";
import {
  PORTFOLIO_CONTENT,
  type ArchitectureLayer,
  type ResumeVariant,
  type StackFilter,
} from "./data/portfolio";
import { useColorScheme } from "./hooks/useColorScheme";
import { useLanguage, type Locale } from "./hooks/useLanguage";
import { IsometricDiorama3D } from "./components/IsometricDiorama3D";
import { ZoneDrawer } from "./components/ZoneDrawer";
import { CaseStudyDialog } from "./components/CaseStudyDialog";
import { CommandPalette } from "./components/CommandPalette";
import {
  DIORAMA_ZONES,
  getAdjacentZoneId,
  type DioramaZoneId,
} from "./utils/dioramaZones";
import {
  getAdjacentCaseStudyId,
  type CommandItem,
} from "./utils/portfolioLogic";

const TITLES: Record<Locale, string> = {
  en: PORTFOLIO_CONTENT.en.pageTitle,
  es: PORTFOLIO_CONTENT.es.pageTitle,
};

export function App() {
  const { locale, setLocale } = useLanguage(TITLES);
  const { resolved, toggleScheme } = useColorScheme();

  const [activeZone, setActiveZone] = useState<DioramaZoneId | null>(null);
  const [activeFilter, setActiveFilter] = useState<StackFilter>("All");
  const [selectedTrackId, setSelectedTrackId] =
    useState<ResumeVariant["id"]>("fs-angular-node");
  const [activeLayerId, setActiveLayerId] =
    useState<ArchitectureLayer["id"]>("frontend");
  const [selectedCaseStudyId, setSelectedCaseStudyId] = useState<string | null>(
    null
  );
  const [commandOpen, setCommandOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);

  const content = PORTFOLIO_CONTENT[locale];
  const { ui, profile, architectureLayers, caseStudies, resumeVariants } =
    content;

  const selectedCaseStudy = useMemo(
    () => caseStudies.find((c) => c.id === selectedCaseStudyId) ?? null,
    [caseStudies, selectedCaseStudyId]
  );

  const handleSelectZone = useCallback((zone: DioramaZoneId) => {
    setMobileNavOpen(false);
    setActiveZone(zone);
  }, []);

  const handleReturnOverview = useCallback(() => {
    setMobileNavOpen(false);
    setActiveZone(null);
    setResetSignal((s) => s + 1);
  }, []);

  const handleStepZone = useCallback((direction: "prev" | "next") => {
    setActiveZone((current) =>
      getAdjacentZoneId(current ?? "atelier", direction)
    );
  }, []);

  const handleStepCaseStudy = useCallback(
    (direction: "prev" | "next") => {
      setSelectedCaseStudyId((current) =>
        getAdjacentCaseStudyId(caseStudies, current, direction)
      );
    },
    [caseStudies]
  );

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 3000);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  }, [profile.email]);

  // Global keyboard shortcuts: Cmd/Ctrl+K for Command Palette, Escape to return to panorama
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((open) => !open);
        return;
      }

      if (e.key === "Escape") {
        if (mobileNavOpen) {
          setMobileNavOpen(false);
        } else if (!commandOpen && !selectedCaseStudyId && activeZone !== null) {
          setActiveZone(null);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeZone, commandOpen, mobileNavOpen, selectedCaseStudyId]);

  const commands = useMemo<CommandItem[]>(() => {
    const zoneItems: CommandItem[] = [
      ...DIORAMA_ZONES.map((zone) => ({
        id: `zone-${zone.id}`,
        group: "navigation" as const,
        title: `${zone.code} · ${zone.copy[locale].title}`,
        subtitle: zone.copy[locale].subtitle,
        keywords: [
          zone.id,
          zone.copy.en.navLabel,
          zone.copy.es.navLabel,
          zone.copy.en.title,
          zone.copy.es.title,
        ],
        run: () => handleSelectZone(zone.id),
      })),
      {
        id: "zone-overview",
        group: "navigation",
        title:
          locale === "es"
            ? "Vista Panorámica del Diorama"
            : "Diorama Panorama Overview",
        subtitle:
          locale === "es"
            ? "Cerrar panel y centrar toda la isla 3D"
            : "Close drawer and frame the full 3D island",
        keywords: ["overview", "panorama", "reset", "inicio", "isla", "3d"],
        run: handleReturnOverview,
      },
    ];

    const resumeItems: CommandItem[] = resumeVariants.map((variant) => ({
      id: `cv-${variant.id}`,
      group: "resumes",
      title: variant.label,
      subtitle: variant.focus,
      keywords: [variant.shortLabel, ...variant.coreSkills, "cv", "resume", "docx"],
      run: () => {
        setSelectedTrackId(variant.id);
        handleSelectZone("archive");
      },
    }));

    const caseItems: CommandItem[] = caseStudies.map((study) => ({
      id: `study-${study.id}`,
      group: "caseStudies",
      title: study.company,
      subtitle: `${study.period} · ${study.domain}`,
      keywords: [study.role, study.domain, ...study.stack],
      run: () => {
        handleSelectZone("gallery");
        setSelectedCaseStudyId(study.id);
      },
    }));

    const layerItems: CommandItem[] = architectureLayers.map((layer) => ({
      id: `layer-${layer.id}`,
      group: "layers",
      title: `${layer.code} · ${layer.label}`,
      subtitle: layer.evidence,
      keywords: [layer.shortLabel, ...layer.technologies],
      run: () => {
        setActiveLayerId(layer.id);
        handleSelectZone("foundry");
      },
    }));

    const actionItems: CommandItem[] = [
      {
        id: "action-copy-email",
        group: "actions",
        title: ui.commandPalette.actions.copyEmail,
        keywords: ["email", "contact", "correo", "copy"],
        run: () => {
          void handleCopyEmail();
        },
      },
      {
        id: "action-theme",
        group: "actions",
        title: ui.commandPalette.actions.toggleTheme,
        keywords: ["theme", "dark", "light", "sand", "midnight", "tema", "oscuro", "claro"],
        run: toggleScheme,
      },
      {
        id: "action-lang",
        group: "actions",
        title: ui.commandPalette.actions.switchLanguage,
        keywords: ["language", "english", "spanish", "idioma", "español", "en", "es"],
        run: () => setLocale(locale === "en" ? "es" : "en"),
      },
      {
        id: "action-linkedin",
        group: "actions",
        title: ui.commandPalette.actions.openLinkedin,
        keywords: ["linkedin", "social", "profile"],
        run: () => {
          window.open(profile.linkedin, "_blank", "noopener,noreferrer");
        },
      },
    ];

    return [
      ...zoneItems,
      ...resumeItems,
      ...caseItems,
      ...layerItems,
      ...actionItems,
    ];
  }, [
    architectureLayers,
    caseStudies,
    handleCopyEmail,
    handleReturnOverview,
    handleSelectZone,
    locale,
    profile.linkedin,
    resumeVariants,
    setLocale,
    toggleScheme,
    ui.commandPalette.actions,
  ]);

  return (
    <div className="relative h-dvh w-screen overflow-hidden bg-[#f3ece0] text-[#0e172a] dark:bg-[#090e1c] dark:text-[#f3ead8]">
      {/* ================================================================= */}
      {/* STRICT 3-ZONE TOP BAR (Brand · 5 Architectural Zones · Commands)  */}
      {/* ================================================================= */}
      <header className="fixed inset-x-0 top-0 z-40 h-14 border-b border-[#0e172a]/10 bg-[#f3ece0] dark:border-[#e8dcc8]/10 dark:bg-[#090e1c]">
        <div className="mx-auto flex h-full max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Brand Wordmark (resets to panorama) */}
          <button
            type="button"
            onClick={handleReturnOverview}
            data-testid="brand-overview-btn"
            className="flex items-center gap-2.5 text-left transition-opacity hover:opacity-80 shrink-0"
          >
            <span className="font-display text-base font-medium tracking-tight text-[#0e172a] dark:text-[#f3ead8]">
              {profile.shortName}
            </span>
          </button>

          {/* Zone 2: 5 Single-Line Architectural Zone Links */}
          <nav
            aria-label={ui.navPrimaryLabel}
            className="hidden items-center gap-1 md:flex"
          >
            {DIORAMA_ZONES.map((zone) => {
              const isSelected = activeZone === zone.id;
              return (
                <button
                  key={zone.id}
                  type="button"
                  data-testid={`nav-zone-${zone.id}`}
                  aria-pressed={isSelected}
                  onClick={() =>
                    isSelected
                      ? handleReturnOverview()
                      : handleSelectZone(zone.id)
                  }
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    isSelected
                      ? "bg-[#a67923]/14 text-[#8d6418] dark:bg-[#d4a853]/18 dark:text-[#e8c47a]"
                      : "text-[#3e4b61] hover:text-[#0e172a] dark:text-[#c2b9a7] dark:hover:text-[#f3ead8]"
                  }`}
                >
                  {zone.copy[locale].navLabel}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Command Palette Trigger + Mobile Menu */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              data-testid="open-command-palette"
              className="inline-flex h-8 items-center gap-2 rounded-lg border border-[#0e172a]/14 bg-[#faf6ee] px-2.5 text-xs font-medium text-[#0e172a] transition-colors hover:border-[#a67923]/60 dark:border-[#e8dcc8]/16 dark:bg-[#0f1629] dark:text-[#f3ead8] dark:hover:border-[#d4a853]/60"
            >
              <Command className="h-3.5 w-3.5 text-[#a67923] dark:text-[#d4a853]" aria-hidden="true" />
              <span className="hidden sm:inline">{ui.commandButtonLabel}</span>
              <span className="font-mono-tabular text-[10px] text-[#697488] dark:text-[#8b93a6]">
                ⌘K
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileNavOpen((o) => !o)}
              aria-label={mobileNavOpen ? ui.menuCloseLabel : ui.menuOpenLabel}
              aria-expanded={mobileNavOpen}
              data-testid="mobile-menu-toggle"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#0e172a]/14 text-[#0e172a] md:hidden dark:border-[#e8dcc8]/16 dark:text-[#f3ead8]"
            >
              {mobileNavOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Zone Selector Dropdown */}
      {mobileNavOpen && (
        <nav
          aria-label={ui.navMobileLabel}
          className="fixed inset-x-0 top-14 z-40 border-b border-[#0e172a]/12 bg-[#faf6ee] px-4 py-3 shadow-lg md:hidden dark:border-[#e8dcc8]/12 dark:bg-[#0f1629]"
        >
          <div className="grid grid-cols-2 gap-1.5">
            {DIORAMA_ZONES.map((zone) => {
              const isSelected = activeZone === zone.id;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => handleSelectZone(zone.id)}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                    isSelected
                      ? "border-[#a67923] bg-[#a67923]/12 text-[#8d6418] dark:border-[#d4a853] dark:bg-[#d4a853]/16 dark:text-[#e8c47a]"
                      : "border-[#0e172a]/10 text-[#3e4b61] dark:border-[#e8dcc8]/12 dark:text-[#c2b9a7]"
                  }`}
                >
                  <span className="font-mono-tabular text-[10px] text-[#a67923] dark:text-[#d4a853]">
                    {zone.code}
                  </span>
                  <span>{zone.copy[locale].navLabel}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* ================================================================= */}
      {/* FULL-VIEWPORT 3D ISOMETRIC ARCHITECTURAL DIORAMA                  */}
      {/* ================================================================= */}
      <main className="h-full w-full pt-14">
        <IsometricDiorama3D
          activeZone={activeZone}
          onSelectZone={handleSelectZone}
          theme={resolved}
          locale={locale}
          resetSignal={resetSignal}
          selectedTrackId={selectedTrackId}
        />
      </main>

      {/* ================================================================= */}
      {/* BORDERLESS TOP-LEFT EDITORIAL INTRO (Fades quietly when exploring) */}
      {/* ================================================================= */}
      <section
        aria-label={profile.name}
        data-testid="editorial-intro"
        className={`pointer-events-none fixed top-[66px] left-4 z-20 max-w-[328px] transition-opacity duration-300 sm:top-[74px] sm:left-8 sm:max-w-[380px] ${
          activeZone !== null ? "opacity-0" : "opacity-100"
        }`}
      >
        <p className="font-mono-tabular text-[11px] font-medium text-[#a67923] dark:text-[#d4a853]">
          {locale === "es"
            ? "Arquitecto Full Stack y Frontend · 12+ Años"
            : "Full Stack & Frontend Architect · 12+ Yrs"}
        </p>
        <h1 className="font-display mt-1.5 text-[1.45rem] leading-[1.12] font-normal tracking-tight text-[#0e172a] sm:text-[2.1rem] dark:text-[#f3ead8]">
          {locale === "es"
            ? "Sistemas web con rigor arquitectónico."
            : "Web systems built with architectural rigor."}
        </h1>
        <p className="mt-2 hidden text-xs leading-relaxed text-[#3e4b61] sm:block dark:text-[#b7afa0]">
          {locale === "es"
            ? "Arrastra para orbitar el núcleo 3D o haz clic en cualquier módulo para explorar proyectos, CVs y contacto."
            : "Drag to orbit the 3D hub or click any module to explore case studies, tailored resumes, and contact."}
        </p>
      </section>

      {/* ================================================================= */}
      {/* WHISPER-QUIET CORNER UTILITIES (NO bottom dock bar)               */}
      {/* ================================================================= */}
      <div
        className={`fixed bottom-4 left-4 z-20 flex items-center gap-3 rounded-lg border border-[#0e172a]/12 bg-[#faf6ee]/92 px-3 py-1.5 text-xs shadow-sm transition-opacity duration-200 sm:bottom-5 sm:left-8 dark:border-[#e8dcc8]/14 dark:bg-[#090e1c]/92 ${
          activeZone !== null
            ? "max-lg:pointer-events-none max-lg:opacity-0"
            : ""
        }`}
        data-testid="corner-utilities"
      >
        <div
          role="group"
          aria-label={ui.languageGroupLabel}
          className="inline-flex items-center gap-1 font-mono-tabular text-[11px]"
        >
          <button
            type="button"
            aria-pressed={locale === "en"}
            data-testid="lang-en"
            onClick={() => setLocale("en")}
            className={`px-1 py-0.5 transition-colors ${
              locale === "en"
                ? "font-semibold text-[#a67923] dark:text-[#e8c47a]"
                : "text-[#697488] hover:text-[#0e172a] dark:text-[#8b93a6] dark:hover:text-[#f3ead8]"
            }`}
          >
            EN
          </button>
          <span className="text-[#0e172a]/25 dark:text-[#e8dcc8]/25" aria-hidden="true">
            /
          </span>
          <button
            type="button"
            aria-pressed={locale === "es"}
            data-testid="lang-es"
            onClick={() => setLocale("es")}
            className={`px-1 py-0.5 transition-colors ${
              locale === "es"
                ? "font-semibold text-[#a67923] dark:text-[#e8c47a]"
                : "text-[#697488] hover:text-[#0e172a] dark:text-[#8b93a6] dark:hover:text-[#f3ead8]"
            }`}
          >
            ES
          </button>
        </div>

        <span className="h-3 w-px bg-[#0e172a]/16 dark:bg-[#e8dcc8]/16" aria-hidden="true" />

        <button
          type="button"
          onClick={toggleScheme}
          data-testid="theme-toggle"
          aria-label={
            resolved === "dark" ? ui.themeSwitchToLight : ui.themeSwitchToDark
          }
          className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#697488] transition-colors hover:text-[#0e172a] dark:text-[#8b93a6] dark:hover:text-[#f3ead8]"
        >
          {resolved === "dark" ? (
            <Sun className="h-3.5 w-3.5 text-[#d4a853]" aria-hidden="true" />
          ) : (
            <Moon className="h-3.5 w-3.5 text-[#a67923]" aria-hidden="true" />
          )}
          <span className="hidden sm:inline">
            {resolved === "dark"
              ? locale === "es"
                ? "Arena"
                : "Sand"
              : locale === "es"
                ? "Medianoche"
                : "Midnight"}
          </span>
        </button>

        <span className="h-3 w-px bg-[#0e172a]/16 dark:bg-[#e8dcc8]/16" aria-hidden="true" />

        <button
          type="button"
          onClick={handleReturnOverview}
          data-testid="reset-panorama"
          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#697488] transition-colors hover:text-[#0e172a] dark:text-[#8b93a6] dark:hover:text-[#f3ead8]"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          <span>{locale === "es" ? "Panorámica" : "Overview"}</span>
        </button>
      </div>

      {/* ================================================================= */}
      {/* FOCUSED RIGHT-SIDE EDITORIAL ZONE DRAWER                          */}
      {/* ================================================================= */}
      <ZoneDrawer
        activeZone={activeZone}
        locale={locale}
        content={content}
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        selectedTrackId={selectedTrackId}
        onSelectTrack={setSelectedTrackId}
        activeLayerId={activeLayerId}
        onSelectLayer={setActiveLayerId}
        onSelectZone={handleSelectZone}
        onStepZone={handleStepZone}
        onClose={() => setActiveZone(null)}
        onOpenCaseStudy={(id) => setSelectedCaseStudyId(id)}
        onCopyEmail={() => {
          void handleCopyEmail();
        }}
        copiedEmail={copiedEmail}
      />

      {/* ================================================================= */}
      {/* CASE STUDY DEEP DIVE MODAL & COMMAND PALETTE                      */}
      {/* ================================================================= */}
      <CaseStudyDialog
        caseStudy={selectedCaseStudy}
        labels={ui.dialog}
        onClose={() => setSelectedCaseStudyId(null)}
        onNavigate={handleStepCaseStudy}
      />

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        commands={commands}
        labels={ui.commandPalette}
      />
    </div>
  );
}
