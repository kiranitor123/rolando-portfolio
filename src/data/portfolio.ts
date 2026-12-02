import type { Locale } from "../hooks/useLanguage";

export interface ArchitectureLayer {
  id: "frontend" | "state" | "services" | "cloud";
  code: string;
  label: string;
  summary: string;
  technologies: string[];
  evidence: string;
  yOffset: number;
}

export interface CaseStudy {
  id: string;
  company: string;
  role: string;
  location: string;
  period: string;
  domain: string;
  flagship?: boolean;
  summary: string;
  architectureNotes: string[];
  outcomes: {
    metric: string;
    detail: string;
    source: string;
  }[];
  stack: string[];
  relatedLayer: ArchitectureLayer["id"];
}

export interface ResumeVariant {
  id: string;
  label: string;
  focus: string;
  description: string;
  filename: string;
  href: string;
}

export interface LocalizedPortfolio {
  pageTitle: string;
  ui: {
    skipToContent: string;
    brandTag: string;
    navPrimaryLabel: string;
    navMobileLabel: string;
    nav: {
      architecture: string;
      work: string;
      leadership: string;
      contact: string;
    };
    languageGroupLabel: string;
    themeSwitchToLight: string;
    themeSwitchToDark: string;
    themeLightLabel: string;
    themeDarkLabel: string;
    menuOpenLabel: string;
    menuCloseLabel: string;
    heroPrimaryCta: string;
    heroSecondaryCta: string;
    layerPrompt: string;
    stageCaption: string;
    pause3D: string;
    play3D: string;
    resetView: string;
    loading3D: string;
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
    mentorshipTitle: string;
    mentorshipBody: string;
    aiTitle: string;
    resumesHeading: string;
    resumesIntro: string;
    downloadDocx: string;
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
      architectureHeading: string;
      outcomesHeading: string;
      stackHeading: string;
    };
  };
  profile: {
    name: string;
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
  architectureLayers: ArchitectureLayer[];
  caseStudies: CaseStudy[];
  resumeVariants: ResumeVariant[];
}

const BASE = import.meta.env.BASE_URL;

export const PORTFOLIO_CONTENT: Record<Locale, LocalizedPortfolio> = {
  en: {
    pageTitle: "Rolando Alvarez Faye | Senior Full Stack & Frontend Architect",
    ui: {
      skipToContent: "Skip to main content",
      brandTag: "12+ YRS",
      navPrimaryLabel: "Primary",
      navMobileLabel: "Mobile",
      nav: {
        architecture: "Architecture",
        work: "Case Studies",
        leadership: "Leadership & CVs",
        contact: "Contact",
      },
      languageGroupLabel: "Language selector",
      themeSwitchToLight: "Switch to light theme",
      themeSwitchToDark: "Switch to dark theme",
      themeLightLabel: "Light",
      themeDarkLabel: "Dark",
      menuOpenLabel: "Open navigation menu",
      menuCloseLabel: "Close navigation menu",
      heroPrimaryCta: "Inspect Case Studies",
      heroSecondaryCta: "Download Tailored CV",
      layerPrompt: "Inspect 3D system layer (click a tier here or directly in the 3D scene):",
      stageCaption: "Interactive 3D System Stack (Drag to rotate)",
      pause3D: "Pause 3D",
      play3D: "Play 3D",
      resetView: "Reset View",
      loading3D: "Loading 3D system architecture...",
      flagshipHeading: "Flagship Production System",
      flagshipIntro:
        "Current multi-client architecture spanning Angular, React/Next.js, Node.js, and Java/Spring Boot in production.",
      measuredViaPrefix: "Measured via:",
      openDeepDive: "Open Technical Deep Dive",
      historyHeading: "Production Track Record (2014 - 2023)",
      historyIntro:
        "Filter by core stack to inspect how frontend migrations, SaaS integrations, and backend services delivered measurable outcomes.",
      filterGroupLabel: "Filter experience by technology",
      filterAllLabel: "All",
      emptyPrefix: "No historical roles prior to May 2023 match",
      emptySuffix:
        "Java/Spring Boot and React/Next.js production work is concentrated in the Stealth Start-Up flagship role above.",
      showAllRoles: "Show All Historical Roles",
      inspectCaseStudy: "Inspect Case Study",
      leadershipHeading: "Engineering Leadership & AI Workflow",
      mentorshipTitle: "Team Mentorship (6 to 10 engineers)",
      mentorshipBody:
        "Daily code reviews, pair programming, and architectural guidance helping junior and mid-level engineers grow into independent senior contributors.",
      aiTitle: "AI-Assisted Engineering (Claude, Antigravity, MCPs)",
      resumesHeading: "Role-Tailored Resumes (.docx)",
      resumesIntro:
        "Select the resume aligned with your team's primary stack. All four match the exact timeline and metrics documented on this site and LinkedIn.",
      downloadDocx: "Download DOCX",
      contactHeading: "Start an Engineering Conversation",
      contactIntro:
        "Open to Senior Full Stack and Senior Frontend remote roles with US time-zone overlap. Direct contact works best.",
      emailCtaPrefix: "Email",
      copyEmail: "Copy Email Address",
      emailCopied: "Email copied to clipboard.",
      linkedinProfile: "LinkedIn Profile",
      credentials: {
        locationLabel: "Location & Overlap",
        englishLabel: "English Proficiency",
        educationLabel: "Education",
        phoneLabel: "Direct Phone",
      },
      footerBuiltWith: "Built with React, TypeScript & Three.js",
      dialog: {
        close: "Close",
        architectureHeading: "Architecture & Execution",
        outcomesHeading: "Verified Outcomes",
        stackHeading: "Technology Stack",
      },
    },
    profile: {
      name: "Rolando Alvarez Faye",
      headline: "12+ years turning complex product ideas into fast, maintainable web systems.",
      subheadline:
        "Frontend architecture in Angular (~60%) and React/Next.js (~40%) paired with Node.js, Java/Spring Boot, AWS, and Azure. Remote-first across US time zones.",
      location: "Cochabamba, Bolivia (US Time Zones Overlap)",
      email: "rolandoalvarezfaye@gmail.com",
      phone: "+591 76406563",
      linkedin: "https://www.linkedin.com/in/rolandodiegoalvarezfaye",
      englishCert: "EF SET English Certificate C1 Advanced",
      degree: "B.S. in Computer Software Engineering, Universidad Simón I. Patiño (2016 - 2020)",
      aiSummary:
        "Daily AI-assisted engineering for architecture exploration, automated test generation, refactoring, and pre-merge code reviews, verifying every output before release.",
      aiTools: ["Claude", "Antigravity", "MCPs"],
      mentorshipGroupSize: "6 to 10 engineers",
    },
    architectureLayers: [
      {
        id: "frontend",
        code: "L4 / UI",
        label: "Frontend Architecture & Design Systems",
        summary:
          "Production component libraries translated directly from Figma specs with strict WCAG accessibility and internationalization.",
        technologies: ["Angular", "React", "Next.js", "TypeScript", "Tailwind CSS", "MUI", "SCSS", "WCAG / i18n"],
        evidence: "~22% faster UI delivery via reusable Angular and React libraries",
        yOffset: 1.35,
      },
      {
        id: "state",
        code: "L3 / DATA",
        label: "Reactive State & Real-Time Streams",
        summary:
          "Deterministic client state and low-latency data pipelines connecting WebSockets and REST endpoints to analytics dashboards.",
        technologies: ["RxJS", "NGXS", "Redux", "TanStack Query", "React Hook Form", "WebSockets", "Lighthouse", "Datadog"],
        evidence: "~37% real-time data-handling efficiency (Lighthouse & Datadog)",
        yOffset: 0.45,
      },
      {
        id: "services",
        code: "L2 / API",
        label: "Backend Services & Security",
        summary:
          "Dual-stack REST APIs and microservice integrations built for enterprise banking, fintech, healthcare, and e-commerce.",
        technologies: ["Node.js", "Express", "Java", "Spring Boot", "Spring Security", "JPA / Hibernate", "OAuth 2.0 / JWT", "Swagger / OpenAPI"],
        evidence: "15% sales conversion lift via Shopify & WooCommerce microservices",
        yOffset: -0.45,
      },
      {
        id: "cloud",
        code: "L1 / INFRA",
        label: "Cloud, Persistence & CI/CD",
        summary:
          "Serverless compute, asynchronous queues, containerized releases, and automated verification pipelines across AWS and Azure.",
        technologies: ["AWS (EC2, S3, Lambda, SQS)", "Azure (Hosting, Functions)", "PostgreSQL / MySQL", "MongoDB / Firestore", "Docker", "GitHub Actions", "Jest / Cypress / JUnit"],
        evidence: "Automated Jest, React Testing Library, JUnit, and Cypress gates",
        yOffset: -1.35,
      },
    ],
    caseStudies: [
      {
        id: "stealth-startup",
        company: "Stealth Start-Up (NDA)",
        role: "Senior Software Developer | Full Stack",
        location: "Remote (Distributed 6 to 10 Person Team)",
        period: "May 2023 - Present",
        domain: "Healthcare, Fintech & Banking SaaS",
        flagship: true,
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
        stack: ["Angular", "React", "Next.js", "TypeScript", "Node.js", "Express", "Java", "Spring Boot", "AWS (EC2, S3, Lambda, SQS)", "Azure", "PostgreSQL", "MongoDB", "Docker", "Datadog"],
        relatedLayer: "state",
      },
      {
        id: "wondersign",
        company: "Wondersign",
        role: "Full Stack Developer | Angular, Node.js & SaaS Integrations",
        location: "Florida, United States (Remote)",
        period: "February 2022 - May 2023",
        domain: "Cloud Digital Signage SaaS",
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
        stack: ["Angular", "TypeScript", "Node.js", "Express", "RxJS", "Shopify API", "WooCommerce API", "AWS (Lambda, SQS, S3)", "Azure", "WCAG / i18n"],
        relatedLayer: "services",
      },
      {
        id: "paramo",
        company: "Paramo Technologies",
        role: "Frontend Developer | Angular Migration & Enterprise UI",
        location: "Buenos Aires Province, Argentina (Remote)",
        period: "January 2021 - February 2022",
        domain: "Enterprise Web Platform",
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
        stack: ["Angular", "AngularJS Migration", "TypeScript", "NGXS", "RxJS", "SCSS", "Jasmine", "Karma", "Docker"],
        relatedLayer: "frontend",
      },
      {
        id: "latgo",
        company: "LATGO APP",
        role: "Senior Software Engineer | Delivery Platform",
        location: "Cochabamba, Bolivia",
        period: "February 2018 - March 2021",
        domain: "Real-Time Delivery Platform",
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
        stack: ["Angular", "TypeScript", "Node.js", "Express", "Firebase", "Firestore", "AngularFire", "RxJS"],
        relatedLayer: "cloud",
      },
      {
        id: "uva-tech",
        company: "UVA Tech",
        role: "Full Stack Engineer | Angular & Internal CRM Systems",
        location: "Cochabamba, Bolivia",
        period: "March 2014 - January 2018",
        domain: "Proprietary Enterprise CRM",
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
        focus: "12 yrs Angular · 8 yrs Node.js · AWS & Azure",
        description:
          "Best fit for TypeScript-first Full Stack teams running Angular frontends with Node.js/Express APIs.",
        filename: "Rolando_Alvarez_Senior_FullStack_Angular_Node.docx",
        href: `${BASE}resumes/Rolando_Alvarez_CV_FullStack_Angular_Node.docx`,
      },
      {
        id: "fs-angular-java",
        label: "Full Stack: Angular + Java Spring",
        focus: "Angular · Java 17 / Spring Boot · JPA & Security",
        description:
          "Tailored for enterprise fintech, banking, and healthcare platforms pairing Angular with Java/Spring Boot.",
        filename: "Rolando_Alvarez_Senior_FullStack_Angular_Java.docx",
        href: `${BASE}resumes/Rolando_Alvarez_CV_FullStack_Angular_Java.docx`,
      },
      {
        id: "fs-react-node",
        label: "Full Stack: React + Node.js",
        focus: "React / Next.js · TanStack Query · Node.js",
        description:
          "Emphasizes modern React, Next.js, and Node.js delivery backed by 12+ years of frontend architecture.",
        filename: "Rolando_Alvarez_Senior_FullStack_React_Node.docx",
        href: `${BASE}resumes/Rolando_Alvarez_CV_FullStack_React_Node.docx`,
      },
      {
        id: "fe-angular-react",
        label: "Senior Frontend: Angular & React",
        focus: "Design Systems · Web Vitals · WCAG & Testing",
        description:
          "Focused on UI architecture, Figma-to-code component libraries, state streams, and Core Web Vitals.",
        filename: "Rolando_Alvarez_Senior_Frontend_Angular_React.docx",
        href: `${BASE}resumes/Rolando_Alvarez_CV_Frontend_Angular_React.docx`,
      },
    ],
  },
  es: {
    pageTitle: "Rolando Alvarez Faye | Arquitecto Full Stack y Frontend Senior",
    ui: {
      skipToContent: "Saltar al contenido principal",
      brandTag: "12+ AÑOS",
      navPrimaryLabel: "Principal",
      navMobileLabel: "Móvil",
      nav: {
        architecture: "Arquitectura",
        work: "Casos de Estudio",
        leadership: "Liderazgo y CVs",
        contact: "Contacto",
      },
      languageGroupLabel: "Selector de idioma",
      themeSwitchToLight: "Cambiar a tema claro",
      themeSwitchToDark: "Cambiar a tema oscuro",
      themeLightLabel: "Claro",
      themeDarkLabel: "Oscuro",
      menuOpenLabel: "Abrir menú de navegación",
      menuCloseLabel: "Cerrar menú de navegación",
      heroPrimaryCta: "Ver Casos de Estudio",
      heroSecondaryCta: "Descargar CV por Stack",
      layerPrompt: "Inspecciona una capa del sistema 3D (haz clic aquí o directamente en la escena 3D):",
      stageCaption: "Arquitectura 3D Interactiva (Arrastra para rotar)",
      pause3D: "Pausar 3D",
      play3D: "Reanudar 3D",
      resetView: "Restablecer",
      loading3D: "Cargando arquitectura 3D del sistema...",
      flagshipHeading: "Sistema Principal en Producción",
      flagshipIntro:
        "Arquitectura actual multi-cliente que combina Angular, React/Next.js, Node.js y Java/Spring Boot en producción.",
      measuredViaPrefix: "Medido con:",
      openDeepDive: "Ver Detalle Técnico",
      historyHeading: "Trayectoria en Producción (2014 - 2023)",
      historyIntro:
        "Filtra por stack principal para revisar cómo las migraciones frontend, integraciones SaaS y servicios backend generaron impacto medible.",
      filterGroupLabel: "Filtrar experiencia por tecnología",
      filterAllLabel: "Todos",
      emptyPrefix: "No hay roles anteriores a mayo de 2023 con",
      emptySuffix:
        "La experiencia en producción con Java/Spring Boot y React/Next.js se concentra en el rol principal de Stealth Start-Up arriba.",
      showAllRoles: "Mostrar todos los roles",
      inspectCaseStudy: "Ver Caso de Estudio",
      leadershipHeading: "Liderazgo Técnico y Flujo con IA",
      mentorshipTitle: "Mentoría de Equipos (6 a 10 ingenieros)",
      mentorshipBody:
        "Code reviews diarios, pair programming y guía arquitectónica para impulsar a desarrolladores junior y mid hacia roles senior independientes.",
      aiTitle: "Ingeniería Asistida por IA (Claude, Antigravity, MCPs)",
      resumesHeading: "CVs Adaptados por Rol (.docx)",
      resumesIntro:
        "Elige el CV alineado al stack principal de tu equipo. Los cuatro coinciden con la línea temporal y métricas reales publicadas aquí y en LinkedIn.",
      downloadDocx: "Descargar DOCX",
      contactHeading: "Conversemos sobre Ingeniería",
      contactIntro:
        "Disponible para roles remotos Senior Full Stack y Senior Frontend con traslape horario de EE. UU. El contacto directo funciona mejor.",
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
      footerBuiltWith: "Construido con React, TypeScript y Three.js",
      dialog: {
        close: "Cerrar",
        architectureHeading: "Arquitectura y Ejecución",
        outcomesHeading: "Resultados Verificados",
        stackHeading: "Stack Tecnológico",
      },
    },
    profile: {
      name: "Rolando Alvarez Faye",
      headline: "Más de 12 años transformando ideas complejas en sistemas web rápidos y mantenibles.",
      subheadline:
        "Arquitectura frontend en Angular (~60%) y React/Next.js (~40%) integrada con Node.js, Java/Spring Boot, AWS y Azure. Trabajo remoto con horario de EE. UU.",
      location: "Cochabamba, Bolivia (Traslape horario EE. UU.)",
      email: "rolandoalvarezfaye@gmail.com",
      phone: "+591 76406563",
      linkedin: "https://www.linkedin.com/in/rolandodiegoalvarezfaye",
      englishCert: "Certificado EF SET English C1 Advanced",
      degree: "Ing. de Software / Sistemas, Universidad Simón I. Patiño (2016 - 2020)",
      aiSummary:
        "Uso diario de herramientas de IA para diseño arquitectónico, generación de tests automatizados, refactorización y code reviews previos al merge, validando cada salida antes de producción.",
      aiTools: ["Claude", "Antigravity", "MCPs"],
      mentorshipGroupSize: "6 a 10 ingenieros",
    },
    architectureLayers: [
      {
        id: "frontend",
        code: "L4 / UI",
        label: "Arquitectura Frontend y Design Systems",
        summary:
          "Librerías de componentes en producción traducidas desde Figma con accesibilidad WCAG e internacionalización i18n.",
        technologies: ["Angular", "React", "Next.js", "TypeScript", "Tailwind CSS", "MUI", "SCSS", "WCAG / i18n"],
        evidence: "~22% menor tiempo de desarrollo UI con librerías Angular y React",
        yOffset: 1.35,
      },
      {
        id: "state",
        code: "L3 / DATA",
        label: "Estado Reactivo y Flujos en Tiempo Real",
        summary:
          "Gestión determinística de estado en cliente y pipelines de baja latencia conectando WebSockets y APIs REST con dashboards de métricas.",
        technologies: ["RxJS", "NGXS", "Redux", "TanStack Query", "React Hook Form", "WebSockets", "Lighthouse", "Datadog"],
        evidence: "~37% mayor eficiencia en datos en tiempo real (Lighthouse y Datadog)",
        yOffset: 0.45,
      },
      {
        id: "services",
        code: "L2 / API",
        label: "Servicios Backend y Seguridad",
        summary:
          "APIs REST y microservicios en doble stack diseñados para banca, fintech, salud y plataformas e-commerce.",
        technologies: ["Node.js", "Express", "Java", "Spring Boot", "Spring Security", "JPA / Hibernate", "OAuth 2.0 / JWT", "Swagger / OpenAPI"],
        evidence: "15% de aumento en conversión de ventas vía microservicios Shopify y WooCommerce",
        yOffset: -0.45,
      },
      {
        id: "cloud",
        code: "L1 / INFRA",
        label: "Cloud, Persistencia y CI/CD",
        summary:
          "Cómputo serverless, colas asíncronas, despliegues en contenedores y pipelines de validación automatizada en AWS y Azure.",
        technologies: ["AWS (EC2, S3, Lambda, SQS)", "Azure (Hosting, Functions)", "PostgreSQL / MySQL", "MongoDB / Firestore", "Docker", "GitHub Actions", "Jest / Cypress / JUnit"],
        evidence: "Validación automática con Jest, React Testing Library, JUnit y Cypress",
        yOffset: -1.35,
      },
    ],
    caseStudies: [
      {
        id: "stealth-startup",
        company: "Stealth Start-Up (NDA)",
        role: "Senior Software Developer | Full Stack",
        location: "Remoto (Equipo distribuido de 6 a 10 personas)",
        period: "Mayo 2023 - Presente",
        domain: "SaaS de Salud, Fintech y Banca",
        flagship: true,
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
        stack: ["Angular", "React", "Next.js", "TypeScript", "Node.js", "Express", "Java", "Spring Boot", "AWS (EC2, S3, Lambda, SQS)", "Azure", "PostgreSQL", "MongoDB", "Docker", "Datadog"],
        relatedLayer: "state",
      },
      {
        id: "wondersign",
        company: "Wondersign",
        role: "Full Stack Developer | Angular, Node.js e Integraciones SaaS",
        location: "Florida, Estados Unidos (Remoto)",
        period: "Febrero 2022 - Mayo 2023",
        domain: "SaaS de Señalización Digital en la Nube",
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
        stack: ["Angular", "TypeScript", "Node.js", "Express", "RxJS", "Shopify API", "WooCommerce API", "AWS (Lambda, SQS, S3)", "Azure", "WCAG / i18n"],
        relatedLayer: "services",
      },
      {
        id: "paramo",
        company: "Paramo Technologies",
        role: "Frontend Developer | Migración Angular y UI Enterprise",
        location: "Provincia de Buenos Aires, Argentina (Remoto)",
        period: "Enero 2021 - Febrero 2022",
        domain: "Plataforma Web Enterprise",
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
        stack: ["Angular", "AngularJS Migration", "TypeScript", "NGXS", "RxJS", "SCSS", "Jasmine", "Karma", "Docker"],
        relatedLayer: "frontend",
      },
      {
        id: "latgo",
        company: "LATGO APP",
        role: "Senior Software Engineer | Plataforma de Delivery",
        location: "Cochabamba, Bolivia",
        period: "Febrero 2018 - Marzo 2021",
        domain: "Plataforma de Delivery en Tiempo Real",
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
        stack: ["Angular", "TypeScript", "Node.js", "Express", "Firebase", "Firestore", "AngularFire", "RxJS"],
        relatedLayer: "cloud",
      },
      {
        id: "uva-tech",
        company: "UVA Tech",
        role: "Full Stack Engineer | Angular y Sistemas CRM Internos",
        location: "Cochabamba, Bolivia",
        period: "Marzo 2014 - Enero 2018",
        domain: "CRM Empresarial Propio",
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
        focus: "12 años Angular · 8 años Node.js · AWS y Azure",
        description:
          "Ideal para equipos Full Stack centrados en TypeScript con frontend en Angular y APIs en Node.js/Express.",
        filename: "Rolando_Alvarez_Senior_FullStack_Angular_Node.docx",
        href: `${BASE}resumes/Rolando_Alvarez_CV_FullStack_Angular_Node.docx`,
      },
      {
        id: "fs-angular-java",
        label: "Full Stack: Angular + Java Spring",
        focus: "Angular · Java / Spring Boot · JPA y Security",
        description:
          "Enfocado en plataformas empresariales de banca, fintech y salud que combinan Angular con Java/Spring Boot.",
        filename: "Rolando_Alvarez_Senior_FullStack_Angular_Java.docx",
        href: `${BASE}resumes/Rolando_Alvarez_CV_FullStack_Angular_Java.docx`,
      },
      {
        id: "fs-react-node",
        label: "Full Stack: React + Node.js",
        focus: "React / Next.js · TanStack Query · Node.js",
        description:
          "Destaca la experiencia en producción con React, Next.js y Node.js respaldada por más de 12 años en arquitectura web.",
        filename: "Rolando_Alvarez_Senior_FullStack_React_Node.docx",
        href: `${BASE}resumes/Rolando_Alvarez_CV_FullStack_React_Node.docx`,
      },
      {
        id: "fe-angular-react",
        label: "Frontend Senior: Angular y React",
        focus: "Design Systems · Web Vitals · WCAG y Testing",
        description:
          "Orientado a arquitectura UI, librerías de componentes desde Figma, manejo de estado y optimización Core Web Vitals.",
        filename: "Rolando_Alvarez_Senior_Frontend_Angular_React.docx",
        href: `${BASE}resumes/Rolando_Alvarez_CV_Frontend_Angular_React.docx`,
      },
    ],
  },
};
