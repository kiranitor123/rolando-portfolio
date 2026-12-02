# Rolando Alvarez Faye — Interactive 3D Engineering Portfolio

[English](#english) | [Español](#español)

---

<a id="english"></a>

## English

Interactive, bilingual (**EN / ES**) engineering portfolio built with **React**, **TypeScript**, **Vite**, and **Three.js (`@react-three/fiber` / `@react-three/drei`)**. Designed to showcase 12+ years of frontend architecture and full-stack delivery across **Angular**, **React / Next.js**, **Node.js**, **Java / Spring Boot**, **AWS**, and **Azure**.

### Key Features

- **Interactive 3D System Architecture Stack:** Four-tier WebGL diorama (`L4 / UI`, `L3 / DATA`, `L2 / API`, `L1 / INFRA`) with pointer orbit controls, click-to-isolate layer inspection, synchronized technical readouts, `Pause 3D / Play 3D` and `Reset View` controls, `prefers-reduced-motion` support, and a static interactive fallback if WebGL is unavailable.
- **Bilingual (`EN / ES`) with Persistence:** Instant English and Spanish switching updating `<html lang>`, `document.title`, and `localStorage`.
- **Light & Dark Themes:** System-aware color scheme via `<meta name="color-scheme">` and CSS `light-dark()`, persistent override toggle, and `@media (forced-colors: active)` support.
- **Production Case Studies & Stack Filtering:** Flagship overview (Stealth Start-Up NDA) plus filterable track record (`2014 - 2023`) with native accessible `<dialog>` deep-dive modals (`Esc` and backdrop light-dismiss).
- **Role-Tailored Resumes (`.docx`):** Direct downloads for four role-specific resumes (`Angular + Node.js`, `Angular + Java Spring`, `React + Node.js`, and `Senior Frontend Angular & React`).

### Tech Stack

- **UI & Build:** React 18, TypeScript 5, Vite 6
- **3D WebGL:** Three.js, `@react-three/fiber`, `@react-three/drei`
- **Styling & Accessibility:** Custom CSS tokens (`light-dark()`), semantic landmarks, keyboard navigation, native `<dialog>`
- **Deployment:** GitHub Actions workflow targeting GitHub Pages (`.github/workflows/deploy.yml`)

### Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

### Project Structure

```text
├── .github/workflows/deploy.yml   # Automated GitHub Pages build & deploy
├── public/
│   ├── images/                    # Portrait asset
│   └── resumes/                   # 4 role-tailored .docx resumes
├── src/
│   ├── components/
│   │   ├── ArchitectureStack3D.tsx
│   │   ├── CaseStudyDialog.tsx
│   │   └── Icons.tsx
│   ├── data/portfolio.ts          # Bilingual EN/ES profile, layers, case studies & CVs
│   ├── hooks/
│   │   ├── useColorScheme.ts
│   │   └── useLanguage.ts
│   ├── styles/
│   │   ├── tokens.css
│   │   └── global.css
│   ├── App.tsx
│   └── main.tsx
├── index.html
├── package.json
└── vite.config.ts
```

---

<a id="español"></a>

## Español

Portafolio de ingeniería interactivo y bilingüe (**EN / ES**) construido con **React**, **TypeScript**, **Vite** y **Three.js (`@react-three/fiber` / `@react-three/drei`)**. Diseñado para presentar más de 12 años de experiencia en arquitectura frontend y desarrollo full stack con **Angular**, **React / Next.js**, **Node.js**, **Java / Spring Boot**, **AWS** y **Azure**.

### Características Principales

- **Arquitectura 3D Interactiva del Sistema:** Diorama WebGL de cuatro capas (`L4 / UI`, `L3 / DATA`, `L2 / API`, `L1 / INFRA`) con rotación por arrastre, selección de capas en 3D o desde el panel, ficha técnica sincronizada, controles **Pausar 3D / Reanudar 3D** y **Restablecer**, soporte para `prefers-reduced-motion` y fallback interactivo si WebGL no está disponible.
- **Soporte Bilingüe (`EN / ES`) Persistente:** Cambio inmediato entre inglés y español actualizando `<html lang>`, `document.title` y `localStorage`.
- **Tema Claro y Oscuro:** Esquema de color adaptado al sistema mediante `<meta name="color-scheme">` y CSS `light-dark()`, selector manual persistente y soporte para `@media (forced-colors: active)`.
- **Casos de Estudio y Filtros por Stack:** Proyecto principal (Stealth Start-Up NDA) y trayectoria en producción (`2014 - 2023`) filtrable por tecnología con modales nativos accesibles `<dialog>` (cierre con `Esc` o clic fuera).
- **CVs Adaptados por Rol (`.docx`):** Descarga directa de cuatro currículums optimizados (`Angular + Node.js`, `Angular + Java Spring`, `React + Node.js` y `Frontend Senior Angular y React`).

### Stack Técnico

- **Interfaz y Build:** React 18, TypeScript 5, Vite 6
- **3D WebGL:** Three.js, `@react-three/fiber`, `@react-three/drei`
- **Estilos y Accesibilidad:** Tokens CSS (`light-dark()`), landmarks semánticos, navegación por teclado y `<dialog>` nativo
- **Despliegue:** Workflow de GitHub Actions para GitHub Pages (`.github/workflows/deploy.yml`)

### Desarrollo Local

```bash
npm install
npm run dev
```

Compilar para producción:

```bash
npm run build
npm run preview
```

### Contacto

- **LinkedIn:** [linkedin.com/in/rolandodiegoalvarezfaye](https://www.linkedin.com/in/rolandodiegoalvarezfaye)
- **Email:** rolandoalvarezfaye@gmail.com
