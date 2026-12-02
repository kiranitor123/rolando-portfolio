import { lazy, Suspense, useMemo, useState } from "react";
import {
  PORTFOLIO_CONTENT,
  type ArchitectureLayer,
  type CaseStudy,
} from "./data/portfolio";
import { useColorScheme } from "./hooks/useColorScheme";
import { useLanguage, type Locale } from "./hooks/useLanguage";
import { CaseStudyDialog } from "./components/CaseStudyDialog";
import {
  DownloadIcon,
  MenuIcon,
  MoonIcon,
  PauseIcon,
  PlayIcon,
  SunIcon,
} from "./components/Icons";

const ArchitectureStack3D = lazy(() =>
  import("./components/ArchitectureStack3D").then((m) => ({
    default: m.ArchitectureStack3D,
  }))
);

type StackFilter = "All" | "Angular" | "React / Next.js" | "Node.js" | "Java / Spring" | "AWS / Azure";

const STACK_FILTERS: StackFilter[] = [
  "All",
  "Angular",
  "React / Next.js",
  "Node.js",
  "Java / Spring",
  "AWS / Azure",
];

const TITLES: Record<Locale, string> = {
  en: PORTFOLIO_CONTENT.en.pageTitle,
  es: PORTFOLIO_CONTENT.es.pageTitle,
};

function matchesFilter(study: CaseStudy, filter: StackFilter): boolean {
  if (filter === "All") return true;
  const joined = study.stack.join(" ").toLowerCase();
  if (filter === "Angular") return joined.includes("angular");
  if (filter === "React / Next.js") return joined.includes("react") || joined.includes("next.js");
  if (filter === "Node.js") return joined.includes("node.js");
  if (filter === "Java / Spring") return joined.includes("java") || joined.includes("spring");
  if (filter === "AWS / Azure") return joined.includes("aws") || joined.includes("azure");
  return true;
}

export function App() {
  const { locale, setLocale } = useLanguage(TITLES);
  const { resolved, toggleScheme } = useColorScheme();
  const [activeLayerId, setActiveLayerId] = useState<ArchitectureLayer["id"]>("frontend");
  const [is3DPaused, setIs3DPaused] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<StackFilter>("All");
  const [selectedCaseStudyId, setSelectedCaseStudyId] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const content = PORTFOLIO_CONTENT[locale];
  const { ui, profile, architectureLayers, caseStudies, resumeVariants } = content;

  const activeLayer = useMemo(
    () => architectureLayers.find((l) => l.id === activeLayerId) ?? architectureLayers[0],
    [architectureLayers, activeLayerId]
  );

  const flagshipStudy = useMemo(
    () => caseStudies.find((c) => c.flagship) ?? caseStudies[0],
    [caseStudies]
  );

  const historyStudies = useMemo(
    () => caseStudies.filter((c) => !c.flagship && matchesFilter(c, activeFilter)),
    [caseStudies, activeFilter]
  );

  const selectedCaseStudy = useMemo(
    () => caseStudies.find((c) => c.id === selectedCaseStudyId) ?? null,
    [caseStudies, selectedCaseStudyId]
  );

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 3000);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  return (
    <>
      <a href="#main-content" className="skip-link visually-hidden">
        {ui.skipToContent}
      </a>

      <header className="site-header">
        <div className="container header-inner">
          <a href="#top" className="brand-mark">
            <span>{profile.name}</span>
            <span className="brand-tag">{ui.brandTag}</span>
          </a>

          <div className="header-actions">
            <nav className="primary-nav" aria-label={ui.navPrimaryLabel}>
              <ul className="nav-list">
                <li>
                  <a className="nav-link" href="#architecture">
                    {ui.nav.architecture}
                  </a>
                </li>
                <li>
                  <a className="nav-link" href="#work">
                    {ui.nav.work}
                  </a>
                </li>
                <li>
                  <a className="nav-link" href="#leadership">
                    {ui.nav.leadership}
                  </a>
                </li>
                <li>
                  <a className="nav-link" href="#contact">
                    {ui.nav.contact}
                  </a>
                </li>
              </ul>
            </nav>

            <div className="lang-switch" role="group" aria-label={ui.languageGroupLabel}>
              <button
                type="button"
                className="lang-btn"
                lang="en"
                aria-label="English"
                aria-pressed={locale === "en"}
                onClick={() => setLocale("en")}
              >
                EN
              </button>
              <button
                type="button"
                className="lang-btn"
                lang="es"
                aria-label="Español"
                aria-pressed={locale === "es"}
                onClick={() => setLocale("es")}
              >
                ES
              </button>
            </div>

            <button
              type="button"
              className="theme-toggle"
              onClick={toggleScheme}
              aria-label={resolved === "dark" ? ui.themeSwitchToLight : ui.themeSwitchToDark}
            >
              {resolved === "dark" ? <SunIcon /> : <MoonIcon />}
              <span className="theme-toggle-text">
                <span className="theme-label-dark">{ui.themeLightLabel}</span>
                <span className="theme-label-light">{ui.themeDarkLabel}</span>
              </span>
            </button>

            <button
              type="button"
              className="menu-toggle"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              aria-label={mobileMenuOpen ? ui.menuCloseLabel : ui.menuOpenLabel}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              <MenuIcon />
            </button>
          </div>
        </div>

        <nav
          id="mobile-navigation"
          className="mobile-nav"
          data-open={mobileMenuOpen}
          aria-label={ui.navMobileLabel}
        >
          <ul className="mobile-nav-list">
            <li>
              <a className="nav-link" href="#architecture" onClick={() => setMobileMenuOpen(false)}>
                {ui.nav.architecture}
              </a>
            </li>
            <li>
              <a className="nav-link" href="#work" onClick={() => setMobileMenuOpen(false)}>
                {ui.nav.work}
              </a>
            </li>
            <li>
              <a className="nav-link" href="#leadership" onClick={() => setMobileMenuOpen(false)}>
                {ui.nav.leadership}
              </a>
            </li>
            <li>
              <a className="nav-link" href="#contact" onClick={() => setMobileMenuOpen(false)}>
                {ui.nav.contact}
              </a>
            </li>
          </ul>
        </nav>
      </header>

      <main id="main-content" tabIndex={-1}>
        <section id="architecture" className="hero-section">
          <div id="top" className="container hero-grid">
            <div className="hero-copy">
              <h1 className="hero-title">{profile.headline}</h1>
              <p className="hero-subtitle">{profile.subheadline}</p>

              <div className="hero-cta-row">
                <a href="#work" className="btn-primary">
                  {ui.heroPrimaryCta}
                </a>
                <a href="#resumes" className="btn-secondary">
                  <DownloadIcon />
                  <span>{ui.heroSecondaryCta}</span>
                </a>
              </div>

              <div className="layer-selector">
                <p className="layer-selector-label">{ui.layerPrompt}</p>
                <div className="layer-tabs">
                  {architectureLayers.map((layer) => (
                    <button
                      key={layer.id}
                      type="button"
                      className="layer-tab"
                      aria-pressed={activeLayerId === layer.id}
                      onClick={() => setActiveLayerId(layer.id)}
                    >
                      <span className="layer-tab-code">{layer.code}</span>
                      <span className="layer-tab-name">{layer.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="stage-frame">
              <div className="stage-toolbar">
                <span className="stage-caption">{ui.stageCaption}</span>
                <div className="stage-controls">
                  <button
                    type="button"
                    className="stage-btn"
                    onClick={() => setIs3DPaused((p) => !p)}
                  >
                    {is3DPaused ? <PlayIcon /> : <PauseIcon />}
                    <span>{is3DPaused ? ui.play3D : ui.pause3D}</span>
                  </button>
                  <button
                    type="button"
                    className="stage-btn"
                    onClick={() => setResetSignal((n) => n + 1)}
                  >
                    {ui.resetView}
                  </button>
                </div>
              </div>

              <div className="stage-canvas-wrap">
                <Suspense
                  fallback={
                    <div
                      role="status"
                      style={{
                        height: "100%",
                        display: "grid",
                        placeItems: "center",
                        fontFamily: "var(--font-mono)",
                        fontSize: "0.85rem",
                        color: "var(--ink-muted)",
                      }}
                    >
                      {ui.loading3D}
                    </div>
                  }
                >
                  <ArchitectureStack3D
                    layers={architectureLayers}
                    activeLayerId={activeLayerId}
                    onSelectLayer={setActiveLayerId}
                    scheme={resolved}
                    isPaused={is3DPaused}
                    resetSignal={resetSignal}
                  />
                </Suspense>
              </div>

              <div className="stage-readout" aria-live="polite">
                <div className="stage-readout-head">
                  <h2 className="stage-readout-title">
                    {activeLayer.code}: {activeLayer.label}
                  </h2>
                  <span className="stage-readout-evidence">{activeLayer.evidence}</span>
                </div>
                <p className="stage-readout-summary">{activeLayer.summary}</p>
                <ul className="tag-row">
                  {activeLayer.technologies.map((tech) => (
                    <li key={tech} className="tech-tag">
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section id="work" className="section-band">
          <div className="container">
            <div className="section-header">
              <h2 className="section-title">{ui.flagshipHeading}</h2>
              <p className="section-intro">{ui.flagshipIntro}</p>
            </div>

            <article className="flagship-panel">
              <div>
                <div className="flagship-meta">
                  <span>{flagshipStudy.period}</span>
                  <span>{flagshipStudy.location}</span>
                  <span>{flagshipStudy.domain}</span>
                </div>
                <h3 className="flagship-title">{flagshipStudy.company}</h3>
                <p className="flagship-role">{flagshipStudy.role}</p>
                <p className="flagship-summary">{flagshipStudy.summary}</p>

                <ul className="bullet-list">
                  {flagshipStudy.architectureNotes.map((note, idx) => (
                    <li key={idx} className="bullet-item">
                      {note}
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setSelectedCaseStudyId(flagshipStudy.id)}
                >
                  {ui.openDeepDive}
                </button>
              </div>

              <aside className="metrics-ledger" aria-label={ui.dialog.outcomesHeading}>
                {flagshipStudy.outcomes.map((item, idx) => (
                  <div key={idx} className="metric-row">
                    <div className="metric-value">{item.metric}</div>
                    <div className="metric-detail">{item.detail}</div>
                    <div className="metric-source">
                      {ui.measuredViaPrefix} {item.source}
                    </div>
                  </div>
                ))}
                <ul className="tag-row">
                  {flagshipStudy.stack.slice(0, 8).map((tech) => (
                    <li key={tech} className="tech-tag">
                      {tech}
                    </li>
                  ))}
                </ul>
              </aside>
            </article>

            <div style={{ marginTop: "clamp(3rem, 5vw, 4.5rem)" }}>
              <div className="section-header" style={{ marginBottom: "1.25rem" }}>
                <h2 className="section-title">{ui.historyHeading}</h2>
                <p className="section-intro">{ui.historyIntro}</p>
              </div>

              <div className="filter-bar" role="group" aria-label={ui.filterGroupLabel}>
                {STACK_FILTERS.map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    className="filter-btn"
                    aria-pressed={activeFilter === filter}
                    onClick={() => setActiveFilter(filter)}
                  >
                    {filter === "All" ? ui.filterAllLabel : filter}
                  </button>
                ))}
              </div>

              {historyStudies.length === 0 ? (
                <div className="empty-state">
                  <p>
                    {ui.emptyPrefix} "{activeFilter}". {ui.emptySuffix}
                  </p>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setActiveFilter("All")}
                  >
                    {ui.showAllRoles}
                  </button>
                </div>
              ) : (
                <ul className="ledger-list">
                  {historyStudies.map((study) => (
                    <li key={study.id} className="ledger-row">
                      <div>
                        <div className="ledger-period">{study.period}</div>
                        <h3 className="ledger-company">{study.company}</h3>
                        <div className="ledger-domain">{study.domain}</div>
                      </div>

                      <div>
                        <div className="ledger-role">{study.role}</div>
                        <p className="ledger-summary">{study.summary}</p>
                        <ul className="tag-row">
                          {study.stack.map((tech) => (
                            <li key={tech} className="tech-tag">
                              {tech}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="ledger-action">
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={() => setSelectedCaseStudyId(study.id)}
                        >
                          {ui.inspectCaseStudy}
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>

        <section id="leadership" className="section-band">
          <div className="container about-grid">
            <figure className="portrait-figure">
              <img
                src={`${import.meta.env.BASE_URL}images/rolando-portrait.png`}
                alt={profile.name}
                className="portrait-img"
                width="420"
                height="462"
              />
              <figcaption className="portrait-caption">
                <strong>{profile.name}</strong>
                <span>{profile.location}</span>
                <span>{profile.englishCert}</span>
              </figcaption>
            </figure>

            <div className="engineering-columns">
              <div>
                <h2 className="section-title" style={{ marginBottom: "1rem" }}>
                  {ui.leadershipHeading}
                </h2>
                <div className="practice-grid">
                  <div className="practice-panel">
                    <h3 className="sub-block-title" style={{ fontSize: "1.05rem" }}>
                      {ui.mentorshipTitle}
                    </h3>
                    <p>{ui.mentorshipBody}</p>
                  </div>
                  <div className="practice-panel">
                    <h3 className="sub-block-title" style={{ fontSize: "1.05rem" }}>
                      {ui.aiTitle}
                    </h3>
                    <p>{profile.aiSummary}</p>
                  </div>
                </div>
              </div>

              <div id="resumes" className="resume-box">
                <h2 className="sub-block-title">{ui.resumesHeading}</h2>
                <p style={{ fontSize: "0.92rem", color: "var(--ink-secondary)" }}>
                  {ui.resumesIntro}
                </p>

                <div className="resume-grid">
                  {resumeVariants.map((cv) => (
                    <div key={cv.id} className="resume-card">
                      <div>
                        <div className="resume-card-title">{cv.label}</div>
                        <div className="resume-card-focus">{cv.focus}</div>
                        <p className="resume-card-desc" style={{ marginTop: "0.45rem" }}>
                          {cv.description}
                        </p>
                      </div>
                      <a
                        href={cv.href}
                        download={cv.filename}
                        className="btn-secondary"
                        style={{ width: "100%" }}
                      >
                        <DownloadIcon />
                        <span>{ui.downloadDocx}</span>
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer id="contact" className="site-footer">
        <div className="container">
          <div className="contact-grid">
            <div>
              <h2 className="section-title">{ui.contactHeading}</h2>
              <p className="section-intro" style={{ marginTop: "0.75rem" }}>
                {ui.contactIntro}
              </p>

              <div className="contact-actions">
                <a href={`mailto:${profile.email}`} className="btn-primary">
                  {ui.emailCtaPrefix} {profile.email}
                </a>
                <button type="button" className="btn-secondary" onClick={handleCopyEmail}>
                  {ui.copyEmail}
                </button>
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary"
                >
                  {ui.linkedinProfile}
                </a>
              </div>

              <p className="copy-feedback" aria-live="polite" style={{ minHeight: "1.4rem", marginTop: "0.6rem" }}>
                {copiedEmail ? ui.emailCopied : ""}
              </p>
            </div>

            <dl className="credentials-list">
              <div className="credential-item">
                <dt>{ui.credentials.locationLabel}</dt>
                <dd>{profile.location}</dd>
              </div>
              <div className="credential-item">
                <dt>{ui.credentials.englishLabel}</dt>
                <dd>{profile.englishCert}</dd>
              </div>
              <div className="credential-item">
                <dt>{ui.credentials.educationLabel}</dt>
                <dd>{profile.degree}</dd>
              </div>
              <div className="credential-item">
                <dt>{ui.credentials.phoneLabel}</dt>
                <dd>{profile.phone}</dd>
              </div>
            </dl>
          </div>

          <div className="footer-bottom">
            <span>{profile.name}</span>
            <span>{ui.footerBuiltWith}</span>
          </div>
        </div>
      </footer>

      <CaseStudyDialog
        caseStudy={selectedCaseStudy}
        labels={ui.dialog}
        onClose={() => setSelectedCaseStudyId(null)}
      />
    </>
  );
}

export default App;
