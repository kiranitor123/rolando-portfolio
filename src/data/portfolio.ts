import type { Locale } from "../hooks/useLanguage";

export type StackFilter =
  | "All"
  | "Angular"
  | "React / Next.js"
  | "Node.js"
  | "Java / Spring"
  | "AWS / Azure";

export const STACK_FILTERS: StackFilter[] = [
  "All",
  "Angular",
  "React / Next.js",
  "Node.js",
  "Java / Spring",
  "AWS / Azure",
];

export interface ArchitectureLayer {
  id: "frontend" | "state" | "services" | "cloud";
  code: string;
  shortLabel: string;
  label: string;
  summary: string;
  technologies: string[];
  evidence: string;
  yOffset: number;
}

export interface CaseStudyOutcome {
  metric: string;
  detail: string;
  source: string;
}

export interface CaseStudy {
  id: string;
  company: string;
  role: string;
  location: string;
  period: string;
  domain: string;
  flagship?: boolean;
  challenge: string;
  summary: string;
  architectureNotes: string[];
  outcomes: CaseStudyOutcome[];
  stack: string[];
  relatedLayer: ArchitectureLayer["id"];
}

export interface ResumeVariant {
  id: "fs-angular-node" | "fs-angular-java" | "fs-react-node" | "fe-angular-react";
  label: string;
  shortLabel: string;
  focus: string;
  description: string;
  recruiterPitch: string;
  coreSkills: string[];
  highlightMetrics: { value: string; label: string }[];
  recommendedFilter: StackFilter;
  relatedCaseStudyIds: string[];
  filename: string;
  href: string;
}

export interface ProofMetric {
  value: string;
  label: string;
  context: string;
}

export interface LocalizedPortfolio {
  pageTitle: string;
  ui: {
    skipToContent: string;
    navPrimaryLabel: string;
    navMobileLabel: string;
    nav: {
      architecture: string;
      matcher: string;
      work: string;
      leadership: string;
      contact: string;
    };
    commandButtonLabel: string;
    languageGroupLabel: string;
    themeSwitchToLight: string;
    themeSwitchToDark: string;
    themeLightLabel: string;
    themeDarkLabel: string;
    menuOpenLabel: string;
    menuCloseLabel: string;
    heroKicker: string;
    heroPrimaryCta: string;
    heroSecondaryCta: string;
    dock: {
      hideControls: string;
      showControls: string;
      explodeLabel: string;
      pause3D: string;
      play3D: string;
      resetView: string;
      dragHint: string;
      layerReadoutPrefix: string;
    };
    matcher: {
      heading: string;
      intro: string;
      selectPrompt: string;
      recommendedResumeLabel: string;
      keyHighlightsLabel: string;
      coreStackLabel: string;
      downloadCta: string;
      filterWorkCta: string;
      allResumesToggle: string;
    };
    flagshipHeading: string;
    flagshipIntro: string;
    measuredViaPrefix: string;
    openDeepDive: string;
    historyHeading: string;
    historyIntro: string;
    filterGroupLabel: string;
    filterAllLabel: string;
    emptyPrefix: string;
    emptySuffix: string;
    showAllRoles: string;
    inspectCaseStudy: string;
    leadershipHeading: string;
    leadershipIntro: string;
    mentorshipTitle: string;
    mentorshipBody: string;
    aiTitle: string;
    contactHeading: string;
    contactIntro: string;
    emailCtaPrefix: string;
    copyEmail: string;
    emailCopied: string;
    linkedinProfile: string;
    credentials: {
      locationLabel: string;
      englishLabel: string;
      educationLabel: string;
      phoneLabel: string;
    };
    footerBuiltWith: string;
    dialog: {
      close: string;
      previous: string;
      next: string;
      challengeHeading: string;
      architectureHeading: string;
      outcomesHeading: string;
      stackHeading: string;
    };
    commandPalette: {
      title: string;
      placeholder: string;
      empty: string;
      hint: string;
      groups: {
        navigation: string;
        layers: string;
        caseStudies: string;
        resumes: string;
        actions: string;
      };
      actions: {
        copyEmail: string;
        toggleTheme: string;
        switchLanguage: string;
        toggleExplode: string;
        openLinkedin: string;
      };
    };
  };
  profile: {
    name: string;
    shortName: string;
    headline: string;
    subheadline: string;
    location: string;
    email: string;
    phone: string;
    linkedin: string;
    englishCert: string;
    degree: string;
    aiSummary: string;
    aiTools: string[];
    mentorshipGroupSize: string;
  };
  heroMetrics: ProofMetric[];
  architectureLayers: ArchitectureLayer[];
  caseStudies: CaseStudy[];
  resumeVariants: ResumeVariant[];
}

const BASE = typeof import.meta !== "undefined" && import.meta.env?.BASE_URL ? import.meta.env.BASE_URL : "/";

export const PORTFOLIO_CONTENT: Record<Locale, LocalizedPortfolio> = {
  en: {
    pageTitle: "Rolando Alvarez Faye | Senior Full Stack & Frontend Architect",
    ui: {
      skipToContent: "Skip to main content",
      navPrimaryLabel: "Primary navigation",
      navMobileLabel: "Mobile navigation",
      nav: {
        architecture: "Architecture",
        matcher: "Role Fit",
        work: "Case Studies",
        leadership: "Leadership",
        contact: "Contact",
      },
      commandButtonLabel: "Commands",
      languageGroupLabel: "Language selector",
      themeSwitchToLight: "Switch to light mode",
      themeSwitchToDark: "Switch to dark mode",
      themeLightLabel: "Light",
      themeDarkLabel: "Dark",
      menuOpenLabel: "Open navigation menu",
      menuCloseLabel: "Close navigation menu",
      heroKicker: "Senior Full Stack & Frontend Architect · 12+ Years · US Time-Zone Overlap",
      heroPrimaryCta: "Explore Case Studies",
      heroSecondaryCta: "Match Your Stack & CV",
      dock: {
        hideControls: "Hide Dock",
        showControls: "Show 3D Controls",
        explodeLabel: "Explode",
        pause3D: "Pause",
        play3D: "Orbit",
        resetView: "Reset",
        dragHint: "Drag 3D sculpture to inspect · Click any tier",
        layerReadoutPrefix: "Active Layer",
      },
      matcher: {
        heading: "Match Your Team's Stack",
        intro:
          "Select the hiring track closest to your role to surface matching architecture evidence, production metrics, and the exact tailored resume.",
        selectPrompt: "Select target role profile",
        recommendedResumeLabel: "Tailored Resume (.docx)",
        keyHighlightsLabel: "Verified Impact for This Track",
        coreStackLabel: "Primary Stack Alignment",
        downloadCta: "Download Tailored DOCX",
        filterWorkCta: "Filter Case Studies",
        allResumesToggle: "All 4 resumes share the exact verified career timeline documented here.",
      },
      flagshipHeading: "Flagship Production System",
      flagshipIntro:
        "Multi-client SaaS engineering across healthcare, fintech, and banking—combining Angular, React/Next.js, Node.js, and Java/Spring Boot in production.",
      measuredViaPrefix: "Verified via",
      openDeepDive: "Read Technical Deep Dive",
      historyHeading: "Production Track Record (2014 – 2023)",
      historyIntro:
        "Filter by core stack to inspect how incremental migrations, e-commerce integrations, and cloud services delivered measurable outcomes.",
      filterGroupLabel: "Filter case studies by stack",
      filterAllLabel: "All",
      emptyPrefix: "No historical roles prior to May 2023 match",
      emptySuffix:
        "Java/Spring Boot and React/Next.js production work is concentrated in the Stealth Start-Up flagship system above.",
      showAllRoles: "Show All Historical Roles",
      inspectCaseStudy: "Inspect Deep Dive",
      leadershipHeading: "Engineering Leadership & Modern Workflow",
      leadershipIntro:
        "Hands-on technical ownership paired with structured mentorship and disciplined AI-assisted engineering.",
      mentorshipTitle: "Team Mentorship (6 to 10 engineers)",
      mentorshipBody:
        "Daily code reviews, pair programming, and architectural guidance helping junior and mid-level engineers grow into independent senior contributors.",
      aiTitle: "AI-Assisted Engineering (Claude, Antigravity, MCPs)",
      contactHeading: "Start an Engineering Conversation",
      contactIntro:
        "Available for Senior Full Stack and Senior Frontend remote roles with US time-zone overlap. Direct email works fastest.",
      emailCtaPrefix: "Email",
      copyEmail: "Copy Email",
      emailCopied: "Email address copied to clipboard.",
      linkedinProfile: "LinkedIn Profile",
      credentials: {
        locationLabel: "Location & Overlap",
        englishLabel: "English Proficiency",
        educationLabel: "Education",
        phoneLabel: "Direct Phone",
      },
      footerBuiltWith: "Interactive 3D Architecture · Built with React, TypeScript & Three.js",
      dialog: {
        close: "Close",
        previous: "Previous",
        next: "Next",
        challengeHeading: "Context & Challenge",
        architectureHeading: "Architecture & Execution",
        outcomesHeading: "Verified Outcomes",
        stackHeading: "Technology Stack",
      },
      commandPalette: {
        title: "Command Palette",
        placeholder: "Search sections, 3D layers, case studies, resumes, or actions...",
        empty: "No matching commands found.",
        hint: "Use arrow keys to navigate, Enter to run, Esc to close",
        groups: {
          navigation: "Navigate",
          layers: "Inspect 3D Layer",
          caseStudies: "Case Studies",
          resumes: "Download Tailored CV",
          actions: "Quick Actions",
        },
        actions: {
          copyEmail: "Copy email address (rolandoalvarezfaye@gmail.com)",
          toggleTheme: "Toggle Dark / Light theme",
          switchLanguage: "Switch language to Español (ES)",
          toggleExplode: "Toggle 3D Exploded Architecture View",
          openLinkedin: "Open LinkedIn profile",
        },
      },
    },
    profile: {
      name: "Rolando Alvarez Faye",
      shortName: "Rolando Alvarez",
      headline: "Architecting resilient web systems from interface to cloud.",
      subheadline:
        "12+ years building production platforms in Angular (~60%) and React/Next.js (~40%) backed by Node.js, Java/Spring Boot, AWS, and Azure.",
      location: "Cochabamba, Bolivia (US Time-Zone Overlap)",
      email: "rolandoalvarezfaye@gmail.com",
      phone: "+591 76406563",
      linkedin: "https://www.linkedin.com/in/rolandodiegoalvarezfaye",
      englishCert: "EF SET English Certificate C1 Advanced",
      degree: "B.S. in Computer Software Engineering, Universidad Simón I. Patiño (2016 – 2020)",
      aiSummary:
        "Daily AI-assisted engineering for architecture exploration, automated test generation, refactoring, and pre-merge code reviews—verifying every output before release.",
      aiTools: ["Claude", "Antigravity", "MCPs"],
      mentorshipGroupSize: "6 to 10 engineers",
    },
    heroMetrics: [
      {
        value: "12+ yrs",
        label: "Production Engineering",
        context: "Enterprise SaaS, fintech, healthcare & e-commerce",
      },
      {
        value: "~37%",
        label: "Real-Time Data Efficiency",
        context: "REST & WebSocket pipelines (Lighthouse & Datadog)",
      },
      {
        value: "~22%",
        label: "Faster UI Delivery",
        context: "Reusable Angular & React Figma component systems",
      },
      {
        value: "60 / 40",
        label: "Angular & React / Next.js",
        context: "Dual-framework frontend + Node.js & Java Spring APIs",
      },
    ],
    architectureLayers: [
      {
        id: "frontend",
        code: "L4",
        shortLabel: "Frontend UI",
        label: "Frontend Architecture & Design Systems",
        summary:
          "Production component libraries translated directly from Figma specs with strict WCAG accessibility and internationalization.",
        technologies: ["Angular", "React", "Next.js", "TypeScript", "Tailwind CSS", "MUI", "SCSS", "WCAG / i18n"],
        evidence: "~22% faster UI delivery via reusable Angular and React libraries",
        yOffset: 1.5,
      },
      {
        id: "state",
        code: "L3",
        shortLabel: "Reactive State",
        label: "Reactive State & Real-Time Streams",
        summary:
          "Deterministic client state and low-latency data pipelines connecting WebSockets and REST endpoints to analytics dashboards.",
        technologies: ["RxJS", "NGXS", "Redux", "TanStack Query", "React Hook Form", "WebSockets", "Lighthouse", "Datadog"],
        evidence: "~37% real-time data-handling efficiency (Lighthouse & Datadog)",
        yOffset: 0.5,
      },
      {
        id: "services",
        code: "L2",
        shortLabel: "Backend APIs",
        label: "Backend Services & Security",
        summary:
          "Dual-stack REST APIs and microservice integrations built for enterprise banking, fintech, healthcare, and e-commerce.",
        technologies: ["Node.js", "Express", "Java", "Spring Boot", "Spring Security", "JPA / Hibernate", "OAuth 2.0 / JWT", "Swagger / OpenAPI"],
        evidence: "15% sales conversion lift via Shopify & WooCommerce microservices",
        yOffset: -0.5,
      },
      {
        id: "cloud",
        code: "L1",
        shortLabel: "Cloud & CI/CD",
        label: "Cloud, Persistence & CI/CD",
        summary:
          "Serverless compute, asynchronous queues, containerized releases, and automated verification pipelines across AWS and Azure.",
        technologies: ["AWS (EC2, S3, Lambda, SQS)", "Azure (Hosting, Functions)", "PostgreSQL / MySQL", "MongoDB / Firestore", "Docker", "GitHub Actions", "Jest / Cypress / JUnit"],
        evidence: "Automated Jest, React Testing Library, JUnit, and Cypress gates",
        yOffset: -1.5,
      },
    ],
    caseStudies: [
      {
        id: "stealth-startup",
        company: "Stealth Start-Up (NDA)",
        role: "Senior Software Developer · Full Stack",
        location: "Remote (6–10 Engineer Team)",
        period: "May 2023 – Present",
        domain: "Healthcare, Fintech & Banking SaaS",
        flagship: true,
        challenge:
          "Deliver multi-client SaaS platforms and real-time internal metrics systems simultaneously across distinct enterprise stacks (Angular + Java/Spring Boot and React/Next.js + Node.js) without duplicating UI work or sacrificing runtime telemetry.",
        summary:
          "Confidential multi-client engineering across SaaS platforms and internal metrics systems, split between Angular (~60%) and React/Next.js (~40%) on the frontend and Node.js/Express plus Java/Spring Boot on the backend.",
        architectureNotes: [
          "Built reusable Figma-driven component libraries in Angular and React (Hooks, Context API, Redux, TanStack Query, React Router, React Hook Form, MUI, Tailwind CSS).",
          "Designed and maintained Java/Spring Boot REST APIs (Spring Security, Spring Data JPA/Hibernate, DTOs, Swagger/OpenAPI) alongside Node.js/Express services with OAuth 2.0/JWT.",
          "Operated workloads on AWS (EC2, S3, Lambda, SQS) and Azure (App Hosting, Azure Functions) backed by PostgreSQL, MySQL, MongoDB, and Firebase.",
          "Enforced automated quality gates with Jest, React Testing Library, JUnit, Mockito, Cypress, ESLint, and GitHub Actions CI/CD, paired with Claude, Antigravity, and MCP workflows.",
        ],
        outcomes: [
          {
            metric: "~22%",
            detail: "Reduction in UI feature development time via shared component libraries",
            source: "Internal sprint delivery tracking",
          },
          {
            metric: "~37%",
            detail: "Improvement in real-time REST and WebSocket data-handling efficiency",
            source: "Google Lighthouse & Datadog telemetry",
          },
          {
            metric: "60 / 40",
            detail: "Production workload split across Angular (60%) and React/Next.js (40%)",
            source: "3.5+ years continuous multi-client delivery",
          },
        ],
        stack: [
          "Angular",
          "React",
          "Next.js",
          "TypeScript",
          "Node.js",
          "Express",
          "Java",
          "Spring Boot",
          "AWS (EC2, S3, Lambda, SQS)",
          "Azure",
          "PostgreSQL",
          "MongoDB",
          "Docker",
          "Datadog",
        ],
        relatedLayer: "state",
      },
      {
        id: "wondersign",
        company: "Wondersign",
        role: "Full Stack Developer · Angular, Node.js & SaaS Integrations",
        location: "Florida, USA (Remote)",
        period: "Feb 2022 – May 2023",
        domain: "Cloud Digital Signage SaaS",
        challenge:
          "Connect a high-volume US cloud catalog signage platform with external e-commerce ecosystems (Shopify and WooCommerce) while standardizing accessible, multilingual UI modules.",
        summary:
          "Led complex Angular UI features, sales integration modules, and third-party e-commerce microservice connectivity for a US cloud SaaS platform.",
        architectureNotes: [
          "Owned the Shopify and WooCommerce API integration modules connected to internal microservices.",
          "Built a modular Angular component architecture with WCAG accessibility and i18n support.",
          "Hosted web applications and serverless backend logic on AWS (Lambda, SQS, S3) and Azure with SQL and NoSQL databases.",
        ],
        outcomes: [
          {
            metric: "15%",
            detail: "Increase in sales conversion following Shopify and WooCommerce integrations",
            source: "Verified production sales records",
          },
          {
            metric: "18%",
            detail: "Reduction in UI development time from modular component reuse",
            source: "Engineering delivery velocity",
          },
        ],
        stack: [
          "Angular",
          "TypeScript",
          "Node.js",
          "Express",
          "RxJS",
          "Shopify API",
          "WooCommerce API",
          "AWS (Lambda, SQS, S3)",
          "Azure",
          "WCAG / i18n",
        ],
        relatedLayer: "services",
      },
      {
        id: "paramo",
        company: "Paramo Technologies",
        role: "Frontend Developer · Angular Migration & Enterprise UI",
        location: "Buenos Aires, Argentina (Remote)",
        period: "Jan 2021 – Feb 2022",
        domain: "Enterprise Web Platform",
        challenge:
          "Modernize an active enterprise product trapped on legacy AngularJS with rising defect volume, executing a zero-disruption incremental upgrade to Angular 8+.",
        summary:
          "Core engineer in a 5-person team modernizing a live enterprise application from legacy AngularJS to Angular 8+ while cutting technical debt.",
        architectureNotes: [
          "Executed an incremental migration strategy from AngularJS to Angular 8+ on an active production product.",
          "Implemented reactive state management with NGXS and RxJS alongside Figma-based UI components.",
          "Standardized code structure, SCSS styling, and Jasmine/Karma test coverage inside Dockerized workflows.",
        ],
        outcomes: [
          {
            metric: "25%",
            detail: "Overall application performance improvement post-migration",
            source: "Deployment & user metrics",
          },
          {
            metric: "30%",
            detail: "Reduction in bug and maintenance tickets across releases",
            source: "Issue tracker ticket volume",
          },
          {
            metric: "20% / 15%",
            detail: "Faster page loads (20%) and lower state data-flow latency (15%)",
            source: "Production runtime profiling",
          },
        ],
        stack: [
          "Angular",
          "AngularJS Migration",
          "TypeScript",
          "NGXS",
          "RxJS",
          "SCSS",
          "Jasmine",
          "Karma",
          "Docker",
        ],
        relatedLayer: "frontend",
      },
      {
        id: "latgo",
        company: "LATGO APP",
        role: "Senior Software Engineer · Delivery Platform",
        location: "Cochabamba, Bolivia",
        period: "Feb 2018 – Mar 2021",
        domain: "Real-Time Delivery Platform",
        challenge:
          "Scale a growing regional delivery platform where heavy monolithic bundles and real-time order updates impacted mobile-web load times and conversion.",
        summary:
          "Built and scaled web and mobile-supporting delivery platform features using Angular, Node.js/Express, and Firebase.",
        architectureNotes: [
          "Introduced route-level lazy loading, bundle modularization, and smooth state transitions in Angular.",
          "Built Node.js/Express backend REST services integrated with Firebase Auth, Firestore, and AngularFire.",
        ],
        outcomes: [
          {
            metric: "25%",
            detail: "Reduction in application load times via lazy loading and modularization",
            source: "Google Lighthouse audit",
          },
          {
            metric: "20%",
            detail: "Improvement in user engagement across core delivery flows",
            source: "Product usage tracking",
          },
        ],
        stack: [
          "Angular",
          "TypeScript",
          "Node.js",
          "Express",
          "Firebase",
          "Firestore",
          "AngularFire",
          "RxJS",
        ],
        relatedLayer: "cloud",
      },
      {
        id: "uva-tech",
        company: "UVA Tech",
        role: "Full Stack Engineer · Angular & Internal CRM Systems",
        location: "Cochabamba, Bolivia",
        period: "Mar 2014 – Jan 2018",
        domain: "Proprietary Enterprise CRM",
        challenge:
          "Modernize a proprietary PHP/Laravel CRM inside a ~50-developer organization while raising frontend engineering maturity across incoming junior developers.",
        summary:
          "Modernized an internal proprietary CRM within a ~50-developer organization, migrating legacy PHP/Laravel interfaces to Angular and mentoring junior engineers.",
        architectureNotes: [
          "Transitioned legacy PHP/Laravel views to structured Angular modules while maintaining MySQL-backed services.",
          "Trained junior developers on Angular architecture and clean frontend conventions.",
        ],
        outcomes: [
          {
            metric: "20%",
            detail: "Increase in client conversion supported by modernized CRM workflows",
            source: "Internal CRM records",
          },
          {
            metric: "15%",
            detail: "Team delivery efficiency gain through structured junior mentorship",
            source: "Engineering team throughput",
          },
        ],
        stack: ["Angular", "TypeScript", "PHP", "Laravel", "MySQL", "REST APIs", "JWT", "Apache"],
        relatedLayer: "frontend",
      },
    ],
    resumeVariants: [
      {
        id: "fs-angular-node",
        label: "Full Stack: Angular + Node.js",
        shortLabel: "Angular + Node.js",
        focus: "12 yrs Angular · 8 yrs Node.js · AWS & Azure",
        description:
          "Best fit for TypeScript-first Full Stack teams running Angular frontends with Node.js/Express APIs.",
        recruiterPitch:
          "End-to-end TypeScript ownership from modular Angular design systems and RxJS/NGXS streams to Node.js/Express REST APIs, Shopify/WooCommerce microservices, and serverless AWS/Azure workloads.",
        coreSkills: ["Angular", "TypeScript", "RxJS / NGXS", "Node.js / Express", "AWS Lambda & SQS", "PostgreSQL / MongoDB"],
        highlightMetrics: [
          { value: "15%", label: "Sales conversion lift via Node.js & e-commerce APIs" },
          { value: "~37%", label: "Real-time REST & WebSocket data efficiency" },
          { value: "25%", label: "Faster load times via lazy loading & modularization" },
        ],
        recommendedFilter: "Node.js",
        relatedCaseStudyIds: ["stealth-startup", "wondersign", "latgo"],
        filename: "Rolando_Alvarez_Senior_FullStack_Angular_Node.docx",
        href: `${BASE}resumes/Rolando_Alvarez_CV_FullStack_Angular_Node.docx`,
      },
      {
        id: "fs-angular-java",
        label: "Full Stack: Angular + Java Spring",
        shortLabel: "Angular + Java Spring",
        focus: "Angular · Java / Spring Boot · JPA & Security",
        description:
          "Tailored for enterprise fintech, banking, and healthcare platforms pairing Angular with Java/Spring Boot.",
        recruiterPitch:
          "Built for regulated enterprise teams: pairs 12 years of Angular architecture with Java/Spring Boot REST APIs, Spring Security, JPA/Hibernate, DTO validation, OpenAPI specs, and JUnit/Mockito CI gates.",
        coreSkills: ["Angular", "Java / Spring Boot", "Spring Security", "JPA / Hibernate", "OAuth 2.0 / JWT", "PostgreSQL / Docker"],
        highlightMetrics: [
          { value: "~22%", label: "Faster UI delivery via reusable enterprise libraries" },
          { value: "~37%", label: "Real-time metrics pipeline efficiency (Datadog)" },
          { value: "30%", label: "Fewer maintenance tickets after AngularJS migration" },
        ],
        recommendedFilter: "Angular",
        relatedCaseStudyIds: ["stealth-startup", "paramo", "uva-tech"],
        filename: "Rolando_Alvarez_Senior_FullStack_Angular_Java.docx",
        href: `${BASE}resumes/Rolando_Alvarez_CV_FullStack_Angular_Java.docx`,
      },
      {
        id: "fs-react-node",
        label: "Full Stack: React + Node.js",
        shortLabel: "React + Node.js",
        focus: "React / Next.js · TanStack Query · Node.js",
        description:
          "Emphasizes modern React, Next.js, and Node.js delivery backed by 12+ years of frontend architecture.",
        recruiterPitch:
          "Production React & Next.js architecture (40% of current multi-client workload) using TanStack Query, Redux, React Hook Form, Tailwind CSS/MUI, and Node.js/Express backends with automated Jest/Cypress gates.",
        coreSkills: ["React / Next.js", "TypeScript", "TanStack Query & Redux", "Node.js / Express", "Tailwind CSS / MUI", "AWS & Azure"],
        highlightMetrics: [
          { value: "40%", label: "Current multi-client workload in React & Next.js" },
          { value: "~22%", label: "Faster UI feature delivery via Figma component systems" },
          { value: "~37%", label: "Real-time dashboard data-handling improvement" },
        ],
        recommendedFilter: "Node.js",
        relatedCaseStudyIds: ["stealth-startup", "wondersign", "latgo"],
        filename: "Rolando_Alvarez_Senior_FullStack_React_Node.docx",
        href: `${BASE}resumes/Rolando_Alvarez_CV_FullStack_React_Node.docx`,
      },
      {
        id: "fe-angular-react",
        label: "Senior Frontend: Angular & React",
        shortLabel: "Frontend Architect",
        focus: "Design Systems · Web Vitals · WCAG & Testing",
        description:
          "Focused on UI architecture, Figma-to-code component libraries, state streams, and Core Web Vitals.",
        recruiterPitch:
          "Dual-framework Frontend Architect translating Figma specs into accessible (WCAG/i18n), tested component libraries while optimizing Core Web Vitals, bundle sizes, and reactive state flows.",
        coreSkills: ["Angular & React", "Next.js", "Design Systems", "RxJS / TanStack Query", "WCAG & i18n", "Lighthouse / Cypress"],
        highlightMetrics: [
          { value: "25%", label: "Performance gain post-migration & bundle splitting" },
          { value: "~22%", label: "Reduction in UI development time via shared libraries" },
          { value: "30%", label: "Reduction in frontend bug & maintenance tickets" },
        ],
        recommendedFilter: "Angular",
        relatedCaseStudyIds: ["stealth-startup", "paramo", "wondersign"],
        filename: "Rolando_Alvarez_Senior_Frontend_Angular_React.docx",
        href: `${BASE}resumes/Rolando_Alvarez_CV_Frontend_Angular_React.docx`,
      },
    ],
  },
  es: {
    pageTitle: "Rolando Alvarez Faye | Arquitecto Full Stack y Frontend Senior",
    ui: {
      skipToContent: "Saltar al contenido principal",
      navPrimaryLabel: "Navegación principal",
      navMobileLabel: "Navegación móvil",
      nav: {
        architecture: "Arquitectura",
        matcher: "Perfil y CV",
        work: "Casos de Estudio",
        leadership: "Liderazgo",
        contact: "Contacto",
      },
      commandButtonLabel: "Comandos",
      languageGroupLabel: "Selector de idioma",
      themeSwitchToLight: "Cambiar a modo claro",
      themeSwitchToDark: "Cambiar a modo oscuro",
      themeLightLabel: "Claro",
      themeDarkLabel: "Oscuro",
      menuOpenLabel: "Abrir menú de navegación",
      menuCloseLabel: "Cerrar menú de navegación",
      heroKicker: "Arquitecto Full Stack y Frontend Senior · 12+ Años · Traslape Horario EE. UU.",
      heroPrimaryCta: "Explorar Casos de Estudio",
      heroSecondaryCta: "Elegir Stack y CV",
      dock: {
        hideControls: "Ocultar Dock",
        showControls: "Mostrar Controles 3D",
        explodeLabel: "Expandir",
        pause3D: "Pausar",
        play3D: "Orbitar",
        resetView: "Restablecer",
        dragHint: "Arrastra la escultura 3D para rotar · Haz clic en cualquier capa",
        layerReadoutPrefix: "Capa Activa",
      },
      matcher: {
        heading: "Encuentra el Encaje con tu Stack",
        intro:
          "Selecciona el perfil más cercano a tu vacante para ver la narrativa arquitectónica, métricas verificadas y descargar el CV exacto en un clic.",
        selectPrompt: "Selecciona el perfil buscado",
        recommendedResumeLabel: "CV Adaptado (.docx)",
        keyHighlightsLabel: "Impacto Verificado para este Perfil",
        coreStackLabel: "Alineación Tecnológica Principal",
        downloadCta: "Descargar DOCX Ideal",
        filterWorkCta: "Filtrar Casos de Estudio",
        allResumesToggle: "Los 4 CVs comparten exactamente la misma línea temporal y métricas verificadas aquí.",
      },
      flagshipHeading: "Sistema Principal en Producción",
      flagshipIntro:
        "Ingeniería SaaS multi-cliente en salud, fintech y banca—combinando Angular, React/Next.js, Node.js y Java/Spring Boot en producción.",
      measuredViaPrefix: "Verificado con",
      openDeepDive: "Ver Inmersión Técnica",
      historyHeading: "Trayectoria en Producción (2014 – 2023)",
      historyIntro:
        "Filtra por stack principal para revisar cómo las migraciones incrementales, integraciones e-commerce y servicios en la nube entregaron resultados medibles.",
      filterGroupLabel: "Filtrar casos de estudio por stack",
      filterAllLabel: "Todos",
      emptyPrefix: "No hay roles anteriores a mayo de 2023 con",
      emptySuffix:
        "La experiencia en producción con Java/Spring Boot y React/Next.js se concentra en el sistema principal de Stealth Start-Up arriba.",
      showAllRoles: "Mostrar Todos los Roles",
      inspectCaseStudy: "Ver Detalle",
      leadershipHeading: "Liderazgo Técnico y Flujo Moderno",
      leadershipIntro:
        "Ownership técnico directo combinado con mentoría estructurada e ingeniería asistida por IA con criterio riguroso.",
      mentorshipTitle: "Mentoría de Equipos (6 a 10 ingenieros)",
      mentorshipBody:
        "Code reviews diarios, pair programming y guía arquitectónica para impulsar a desarrolladores junior y mid hacia roles senior independientes.",
      aiTitle: "Ingeniería Asistida por IA (Claude, Antigravity, MCPs)",
      contactHeading: "Conversemos sobre Ingeniería",
      contactIntro:
        "Disponible para roles remotos Senior Full Stack y Senior Frontend con traslape horario de EE. UU. El correo directo es el canal más rápido.",
      emailCtaPrefix: "Escribir a",
      copyEmail: "Copiar Correo",
      emailCopied: "Correo copiado al portapapeles.",
      linkedinProfile: "Perfil de LinkedIn",
      credentials: {
        locationLabel: "Ubicación y Horario",
        englishLabel: "Nivel de Inglés",
        educationLabel: "Educación",
        phoneLabel: "Teléfono Directo",
      },
      footerBuiltWith: "Arquitectura 3D Interactiva · Construido con React, TypeScript y Three.js",
      dialog: {
        close: "Cerrar",
        previous: "Anterior",
        next: "Siguiente",
        challengeHeading: "Contexto y Reto",
        architectureHeading: "Arquitectura y Ejecución",
        outcomesHeading: "Resultados Verificados",
        stackHeading: "Stack Tecnológico",
      },
      commandPalette: {
        title: "Paleta de Comandos",
        placeholder: "Buscar secciones, capas 3D, casos de estudio, CVs o acciones...",
        empty: "No se encontraron comandos coincidentes.",
        hint: "Usa las flechas para navegar, Enter para ejecutar, Esc para cerrar",
        groups: {
          navigation: "Navegar",
          layers: "Inspeccionar Capa 3D",
          caseStudies: "Casos de Estudio",
          resumes: "Descargar CV Adaptado",
          actions: "Acciones Rápidas",
        },
        actions: {
          copyEmail: "Copiar correo electrónico (rolandoalvarezfaye@gmail.com)",
          toggleTheme: "Alternar modo Oscuro / Claro",
          switchLanguage: "Cambiar idioma a English (EN)",
          toggleExplode: "Alternar Vista Expandida 3D",
          openLinkedin: "Abrir perfil de LinkedIn",
        },
      },
    },
    profile: {
      name: "Rolando Alvarez Faye",
      shortName: "Rolando Alvarez",
      headline: "Diseñando sistemas web resilientes desde la interfaz hasta la nube.",
      subheadline:
        "Más de 12 años construyendo plataformas en producción con Angular (~60%) y React/Next.js (~40%) junto a Node.js, Java/Spring Boot, AWS y Azure.",
      location: "Cochabamba, Bolivia (Traslape horario EE. UU.)",
      email: "rolandoalvarezfaye@gmail.com",
      phone: "+591 76406563",
      linkedin: "https://www.linkedin.com/in/rolandodiegoalvarezfaye",
      englishCert: "Certificado EF SET English C1 Advanced",
      degree: "Ing. de Software / Sistemas, Universidad Simón I. Patiño (2016 – 2020)",
      aiSummary:
        "Uso diario de IA para exploración arquitectónica, generación de pruebas automatizadas, refactorización y code reviews previos al merge, validando cada salida antes de producción.",
      aiTools: ["Claude", "Antigravity", "MCPs"],
      mentorshipGroupSize: "6 a 10 ingenieros",
    },
    heroMetrics: [
      {
        value: "12+ años",
        label: "Ingeniería en Producción",
        context: "SaaS empresarial, fintech, salud y e-commerce",
      },
      {
        value: "~37%",
        label: "Eficiencia en Tiempo Real",
        context: "Pipelines REST y WebSocket (Lighthouse y Datadog)",
      },
      {
        value: "~22%",
        label: "Entrega UI más Rápida",
        context: "Librerías reutilizables Angular y React desde Figma",
      },
      {
        value: "60 / 40",
        label: "Angular y React / Next.js",
        context: "Frontend dual-framework + APIs Node.js y Java Spring",
      },
    ],
    architectureLayers: [
      {
        id: "frontend",
        code: "L4",
        shortLabel: "Frontend UI",
        label: "Arquitectura Frontend y Design Systems",
        summary:
          "Librerías de componentes en producción traducidas desde Figma con accesibilidad WCAG e internacionalización i18n.",
        technologies: ["Angular", "React", "Next.js", "TypeScript", "Tailwind CSS", "MUI", "SCSS", "WCAG / i18n"],
        evidence: "~22% menor tiempo de desarrollo UI con librerías Angular y React",
        yOffset: 1.5,
      },
      {
        id: "state",
        code: "L3",
        shortLabel: "Estado",
        label: "Estado Reactivo y Flujos en Tiempo Real",
        summary:
          "Gestión determinística de estado en cliente y pipelines de baja latencia conectando WebSockets y APIs REST con dashboards de métricas.",
        technologies: ["RxJS", "NGXS", "Redux", "TanStack Query", "React Hook Form", "WebSockets", "Lighthouse", "Datadog"],
        evidence: "~37% mayor eficiencia en datos en tiempo real (Lighthouse y Datadog)",
        yOffset: 0.5,
      },
      {
        id: "services",
        code: "L2",
        shortLabel: "APIs",
        label: "Servicios Backend y Seguridad",
        summary:
          "APIs REST y microservicios en doble stack diseñados para banca, fintech, salud y plataformas e-commerce.",
        technologies: ["Node.js", "Express", "Java", "Spring Boot", "Spring Security", "JPA / Hibernate", "OAuth 2.0 / JWT", "Swagger / OpenAPI"],
        evidence: "15% de aumento en conversión de ventas vía microservicios Shopify y WooCommerce",
        yOffset: -0.5,
      },
      {
        id: "cloud",
        code: "L1",
        shortLabel: "Cloud",
        label: "Cloud, Persistencia y CI/CD",
        summary:
          "Cómputo serverless, colas asíncronas, despliegues en contenedores y pipelines de validación automatizada en AWS y Azure.",
        technologies: ["AWS (EC2, S3, Lambda, SQS)", "Azure (Hosting, Functions)", "PostgreSQL / MySQL", "MongoDB / Firestore", "Docker", "GitHub Actions", "Jest / Cypress / JUnit"],
        evidence: "Validación automática con Jest, React Testing Library, JUnit y Cypress",
        yOffset: -1.5,
      },
    ],
    caseStudies: [
      {
        id: "stealth-startup",
        company: "Stealth Start-Up (NDA)",
        role: "Senior Software Developer · Full Stack",
        location: "Remoto (Equipo de 6 a 10 personas)",
        period: "Mayo 2023 – Presente",
        domain: "SaaS de Salud, Fintech y Banca",
        flagship: true,
        challenge:
          "Entregar plataformas SaaS multi-cliente y sistemas internos de métricas en tiempo real sobre stacks empresariales distintos (Angular + Java/Spring Boot y React/Next.js + Node.js) sin duplicar esfuerzo UI ni sacrificar telemetría.",
        summary:
          "Ingeniería confidencial multi-cliente en plataformas SaaS y sistemas internos de métricas, repartida entre Angular (~60%) y React/Next.js (~40%) en frontend y Node.js/Express junto con Java/Spring Boot en backend.",
        architectureNotes: [
          "Construcción de librerías de componentes reutilizables desde Figma en Angular y React (Hooks, Context API, Redux, TanStack Query, React Router, React Hook Form, MUI y Tailwind CSS).",
          "Diseño y mantenimiento de APIs REST en Java/Spring Boot (Spring Security, Spring Data JPA/Hibernate, DTOs, Swagger/OpenAPI) junto a servicios Node.js/Express con OAuth 2.0/JWT.",
          "Operación en la nube sobre AWS (EC2, S3, Lambda, SQS) y Azure (App Hosting, Azure Functions) con bases de datos PostgreSQL, MySQL, MongoDB y Firebase.",
          "Aseguramiento de calidad con Jest, React Testing Library, JUnit, Mockito, Cypress, ESLint y GitHub Actions CI/CD, potenciados con flujos en Claude, Antigravity y MCPs.",
        ],
        outcomes: [
          {
            metric: "~22%",
            detail: "Reducción en tiempos de desarrollo UI mediante librerías compartidas",
            source: "Seguimiento interno de sprints",
          },
          {
            metric: "~37%",
            detail: "Mejora en eficiencia de manejo de datos en tiempo real (REST y WebSockets)",
            source: "Telemetría en Google Lighthouse y Datadog",
          },
          {
            metric: "60 / 40",
            detail: "Distribución real en producción entre Angular (60%) y React/Next.js (40%)",
            source: "Más de 3.5 años continuos en producción",
          },
        ],
        stack: [
          "Angular",
          "React",
          "Next.js",
          "TypeScript",
          "Node.js",
          "Express",
          "Java",
          "Spring Boot",
          "AWS (EC2, S3, Lambda, SQS)",
          "Azure",
          "PostgreSQL",
          "MongoDB",
          "Docker",
          "Datadog",
        ],
        relatedLayer: "state",
      },
      {
        id: "wondersign",
        company: "Wondersign",
        role: "Full Stack Developer · Angular, Node.js e Integraciones SaaS",
        location: "Florida, EE. UU. (Remoto)",
        period: "Feb 2022 – Mayo 2023",
        domain: "SaaS de Señalización Digital en la Nube",
        challenge:
          "Conectar una plataforma SaaS estadounidense de catálogos digitales con ecosistemas externos de e-commerce (Shopify y WooCommerce) mientras se estandarizaban módulos UI accesibles y multilingües.",
        summary:
          "Liderazgo técnico de funcionalidades complejas en Angular, módulos de integración de ventas y conectividad con microservicios e-commerce en una plataforma SaaS estadounidense.",
        architectureNotes: [
          "Responsable de los módulos de integración con Shopify API y WooCommerce API conectados a microservicios internos.",
          "Arquitectura modular de componentes Angular con estándares de accesibilidad WCAG e internacionalización i18n.",
          "Despliegue web y lógica serverless en AWS (Lambda, SQS, S3) y Azure sobre bases SQL y NoSQL.",
        ],
        outcomes: [
          {
            metric: "15%",
            detail: "Incremento en conversión de ventas tras integrar Shopify y WooCommerce",
            source: "Registros reales de ventas en producción",
          },
          {
            metric: "18%",
            detail: "Reducción en tiempos de desarrollo UI por reutilización modular",
            source: "Velocidad de entrega del equipo",
          },
        ],
        stack: [
          "Angular",
          "TypeScript",
          "Node.js",
          "Express",
          "RxJS",
          "Shopify API",
          "WooCommerce API",
          "AWS (Lambda, SQS, S3)",
          "Azure",
          "WCAG / i18n",
        ],
        relatedLayer: "services",
      },
      {
        id: "paramo",
        company: "Paramo Technologies",
        role: "Frontend Developer · Migración Angular y UI Enterprise",
        location: "Buenos Aires, Argentina (Remoto)",
        period: "Ene 2021 – Feb 2022",
        domain: "Plataforma Web Enterprise",
        challenge:
          "Modernizar un producto empresarial activo anclado en AngularJS con alto volumen de bugs, ejecutando una migración incremental hacia Angular 8+ sin interrumpir a los usuarios.",
        summary:
          "Ingeniero clave en un equipo de 5 personas modernizando una aplicación empresarial en producción desde AngularJS hacia Angular 8+ mientras se reducía la deuda técnica.",
        architectureNotes: [
          "Ejecución de migración incremental de AngularJS a Angular 8+ sobre un producto activo con usuarios reales.",
          "Implementación de estado reactivo con NGXS y RxJS junto con componentes complejos basados en Figma.",
          "Estandarización de arquitectura, estilos SCSS y pruebas unitarias con Jasmine/Karma en entornos Docker.",
        ],
        outcomes: [
          {
            metric: "25%",
            detail: "Mejora general de rendimiento tras completar la migración",
            source: "Métricas de despliegue y usuarios",
          },
          {
            metric: "30%",
            detail: "Reducción en tickets de bugs y mantenimiento entre lanzamientos",
            source: "Historial de tickets de soporte",
          },
          {
            metric: "20% / 15%",
            detail: "Carga inicial más rápida (20%) y menor latencia de flujo de datos (15%)",
            source: "Perfilado en producción",
          },
        ],
        stack: [
          "Angular",
          "AngularJS Migration",
          "TypeScript",
          "NGXS",
          "RxJS",
          "SCSS",
          "Jasmine",
          "Karma",
          "Docker",
        ],
        relatedLayer: "frontend",
      },
      {
        id: "latgo",
        company: "LATGO APP",
        role: "Senior Software Engineer · Plataforma de Delivery",
        location: "Cochabamba, Bolivia",
        period: "Feb 2018 – Mar 2021",
        domain: "Plataforma de Delivery en Tiempo Real",
        challenge:
          "Escalar una plataforma regional de entregas donde los bundles monolíticos y las actualizaciones de pedidos en vivo afectaban los tiempos de carga y la interacción móvil.",
        summary:
          "Desarrollo y escalamiento de funcionalidades web y de soporte móvil para una plataforma de entregas usando Angular, Node.js/Express y Firebase.",
        architectureNotes: [
          "Implementación de lazy loading por rutas, modularización de bundles y transiciones de estado en Angular.",
          "Construcción e integración de servicios REST en Node.js y Express con Firebase Auth, Firestore y AngularFire.",
        ],
        outcomes: [
          {
            metric: "25%",
            detail: "Reducción en tiempos de carga mediante lazy loading y modularización",
            source: "Auditoría con Google Lighthouse",
          },
          {
            metric: "20%",
            detail: "Mejora en interacción de usuarios en los flujos principales de pedido",
            source: "Analítica de uso del producto",
          },
        ],
        stack: [
          "Angular",
          "TypeScript",
          "Node.js",
          "Express",
          "Firebase",
          "Firestore",
          "AngularFire",
          "RxJS",
        ],
        relatedLayer: "cloud",
      },
      {
        id: "uva-tech",
        company: "UVA Tech",
        role: "Full Stack Engineer · Angular y Sistemas CRM Internos",
        location: "Cochabamba, Bolivia",
        period: "Mar 2014 – Ene 2018",
        domain: "CRM Empresarial Propio",
        challenge:
          "Modernizar un CRM interno en PHP/Laravel dentro de una organización de ~50 desarrolladores mientras se elevaban los estándares frontend capacitando a nuevos ingenieros junior.",
        summary:
          "Modernización de un CRM interno propio dentro de una organización mediana (~50 desarrolladores), migrando capas legacy en PHP/Laravel hacia Angular y capacitando a juniors.",
        architectureNotes: [
          "Migración progresiva de vistas legacy en PHP/Laravel a módulos estructurados en Angular con servicios MySQL.",
          "Entrenamiento a desarrolladores junior en buenas prácticas de Angular y código limpio.",
        ],
        outcomes: [
          {
            metric: "20%",
            detail: "Aumento en conversión de clientes gracias a los flujos modernizados del CRM",
            source: "Registros internos del CRM",
          },
          {
            metric: "15%",
            detail: "Mejora en eficiencia de entrega del equipo tras mentoría técnica",
            source: "Rendimiento del equipo de ingeniería",
          },
        ],
        stack: ["Angular", "TypeScript", "PHP", "Laravel", "MySQL", "REST APIs", "JWT", "Apache"],
        relatedLayer: "frontend",
      },
    ],
    resumeVariants: [
      {
        id: "fs-angular-node",
        label: "Full Stack: Angular + Node.js",
        shortLabel: "Angular + Node.js",
        focus: "12 años Angular · 8 años Node.js · AWS y Azure",
        description:
          "Ideal para equipos Full Stack centrados en TypeScript con frontend en Angular y APIs en Node.js/Express.",
        recruiterPitch:
          "Ownership completo en TypeScript: desde design systems modulares en Angular y flujos RxJS/NGXS hasta APIs REST en Node.js/Express, microservicios Shopify/WooCommerce y cargas serverless en AWS/Azure.",
        coreSkills: ["Angular", "TypeScript", "RxJS / NGXS", "Node.js / Express", "AWS Lambda y SQS", "PostgreSQL / MongoDB"],
        highlightMetrics: [
          { value: "15%", label: "Más conversión vía APIs Node.js y e-commerce" },
          { value: "~37%", label: "Eficiencia en datos REST y WebSocket en vivo" },
          { value: "25%", label: "Menor tiempo de carga con lazy loading modular" },
        ],
        recommendedFilter: "Node.js",
        relatedCaseStudyIds: ["stealth-startup", "wondersign", "latgo"],
        filename: "Rolando_Alvarez_Senior_FullStack_Angular_Node.docx",
        href: `${BASE}resumes/Rolando_Alvarez_CV_FullStack_Angular_Node.docx`,
      },
      {
        id: "fs-angular-java",
        label: "Full Stack: Angular + Java Spring",
        shortLabel: "Angular + Java Spring",
        focus: "Angular · Java / Spring Boot · JPA y Security",
        description:
          "Enfocado en plataformas empresariales de banca, fintech y salud que combinan Angular con Java/Spring Boot.",
        recruiterPitch:
          "Diseñado para equipos enterprise regulados: combina 12 años de arquitectura Angular con APIs REST en Java/Spring Boot, Spring Security, JPA/Hibernate, DTOs, OpenAPI y pipelines CI con JUnit/Mockito.",
        coreSkills: ["Angular", "Java / Spring Boot", "Spring Security", "JPA / Hibernate", "OAuth 2.0 / JWT", "PostgreSQL / Docker"],
        highlightMetrics: [
          { value: "~22%", label: "Entrega UI más rápida con librerías compartidas" },
          { value: "~37%", label: "Eficiencia en métricas en tiempo real (Datadog)" },
          { value: "30%", label: "Menos tickets de bugs tras migración AngularJS" },
        ],
        recommendedFilter: "Angular",
        relatedCaseStudyIds: ["stealth-startup", "paramo", "uva-tech"],
        filename: "Rolando_Alvarez_Senior_FullStack_Angular_Java.docx",
        href: `${BASE}resumes/Rolando_Alvarez_CV_FullStack_Angular_Java.docx`,
      },
      {
        id: "fs-react-node",
        label: "Full Stack: React + Node.js",
        shortLabel: "React + Node.js",
        focus: "React / Next.js · TanStack Query · Node.js",
        description:
          "Destaca la experiencia en producción con React, Next.js y Node.js respaldada por más de 12 años en arquitectura web.",
        recruiterPitch:
          "Arquitectura en producción con React y Next.js (40% de la carga multi-cliente actual) usando TanStack Query, Redux, React Hook Form, Tailwind CSS/MUI y servicios Node.js/Express con CI/CD en Jest y Cypress.",
        coreSkills: ["React / Next.js", "TypeScript", "TanStack Query y Redux", "Node.js / Express", "Tailwind CSS / MUI", "AWS y Azure"],
        highlightMetrics: [
          { value: "40%", label: "Carga multi-cliente actual en React y Next.js" },
          { value: "~22%", label: "Menor tiempo de desarrollo UI desde Figma" },
          { value: "~37%", label: "Mejora en dashboards con datos en tiempo real" },
        ],
        recommendedFilter: "Node.js",
        relatedCaseStudyIds: ["stealth-startup", "wondersign", "latgo"],
        filename: "Rolando_Alvarez_Senior_FullStack_React_Node.docx",
        href: `${BASE}resumes/Rolando_Alvarez_CV_FullStack_React_Node.docx`,
      },
      {
        id: "fe-angular-react",
        label: "Frontend Senior: Angular y React",
        shortLabel: "Arquitecto Frontend",
        focus: "Design Systems · Web Vitals · WCAG y Testing",
        description:
          "Orientado a arquitectura UI, librerías de componentes desde Figma, manejo de estado y optimización Core Web Vitals.",
        recruiterPitch:
          "Arquitecto Frontend bilingüe en Angular y React traduciendo especificaciones Figma en librerías accesibles (WCAG/i18n) y probadas, optimizando Core Web Vitals, bundles y flujos de estado reactivo.",
        coreSkills: ["Angular y React", "Next.js", "Design Systems", "RxJS / TanStack Query", "WCAG e i18n", "Lighthouse / Cypress"],
        highlightMetrics: [
          { value: "25%", label: "Ganancia de rendimiento y carga inicial optimizada" },
          { value: "~22%", label: "Reducción en tiempos UI mediante librerías compartidas" },
          { value: "30%", label: "Reducción en tickets de mantenimiento frontend" },
        ],
        recommendedFilter: "Angular",
        relatedCaseStudyIds: ["stealth-startup", "paramo", "wondersign"],
        filename: "Rolando_Alvarez_Senior_Frontend_Angular_React.docx",
        href: `${BASE}resumes/Rolando_Alvarez_CV_Frontend_Angular_React.docx`,
      },
    ],
  },
};
