import type { Locale } from "../hooks/useLanguage";

export type DioramaZoneId =
  | "atelier"
  | "gallery"
  | "archive"
  | "foundry"
  | "courtyard";

export type CameraFocusId = DioramaZoneId | "overview";

export type ViewportTier = "desktop" | "tablet" | "mobile";

export interface CameraPose {
  position: [number, number, number];
  target: [number, number, number];
}

export interface ZoneCopy {
  navLabel: string;
  pinLabel: string;
  title: string;
  subtitle: string;
}

export interface DioramaZoneSpec {
  id: DioramaZoneId;
  code: string;
  /** World center of the architectural pavilion on the island (y = plaza level 0) */
  center: [number, number, number];
  /** World anchor for the floating 3D-projected pin label */
  anchor: [number, number, number];
  /** Bounding hit box dimensions [w, h, d] for raycasting */
  hitBoxSize: [number, number, number];
  /** Close-up camera pose framed for desktop right-side drawer (pavilion sits in left 58%) */
  desktopCamera: CameraPose;
  /** Close-up camera pose framed for tablet/mobile bottom sheet (pavilion sits cleanly in upper 44%) */
  sheetCamera: CameraPose;
  copy: Record<Locale, ZoneCopy>;
}

export function getViewportTier(width: number): ViewportTier {
  if (width >= 1024) return "desktop";
  if (width >= 640) return "tablet";
  return "mobile";
}

/**
 * Shift target & camera along camera-right so the focused 3D pavilion settles cleanly
 * in the unobstructed left portion of the viewport beside the desktop right-side drawer.
 */
function buildDesktopDrawerPose(
  position: [number, number, number],
  target: [number, number, number],
  rightShift = 1.45
): CameraPose {
  const vx = target[0] - position[0];
  const vz = target[2] - position[2];
  const len = Math.hypot(vx, vz) || 1;
  const rx = -vz / len;
  const rz = vx / len;

  return {
    position: [
      Number((position[0] + rx * rightShift).toFixed(2)),
      position[1],
      Number((position[2] + rz * rightShift).toFixed(2)),
    ],
    target: [
      Number((target[0] + rx * rightShift).toFixed(2)),
      target[1],
      Number((target[2] + rz * rightShift).toFixed(2)),
    ],
  };
}

/**
 * Pull camera slightly back and shift target downward so the focused 3D pavilion floats
 * cleanly in the unobstructed upper half of the viewport above the bottom sheet on tablets & phones.
 */
function buildBottomSheetPose(
  position: [number, number, number],
  target: [number, number, number],
  pullBack = 1.28,
  downShift = 0.95
): CameraPose {
  const dx = position[0] - target[0];
  const dy = position[1] - target[1];
  const dz = position[2] - target[2];

  return {
    position: [
      Number((target[0] + dx * pullBack).toFixed(2)),
      Number((target[1] + dy * pullBack).toFixed(2)),
      Number((target[2] + dz * pullBack).toFixed(2)),
    ],
    target: [
      target[0],
      Number((target[1] - downShift).toFixed(2)),
      target[2],
    ],
  };
}

export const OVERVIEW_CAMERA_DESKTOP: CameraPose = {
  position: [11.9, 9.6, 12.6],
  target: [-0.85, 0.1, 0.08],
};

export const OVERVIEW_CAMERA_TABLET: CameraPose = {
  position: [13.9, 11.3, 14.7],
  target: [0.0, 0.35, 0.0],
};

export const OVERVIEW_CAMERA_MOBILE: CameraPose = {
  position: [20.2, 16.0, 21.2],
  target: [0.0, 0.65, 0.0],
};

export const DIORAMA_ZONES: DioramaZoneSpec[] = [
  {
    id: "atelier",
    code: "01",
    center: [0.0, 0.0, 0.0],
    anchor: [0.0, 2.55, 0.0],
    hitBoxSize: [2.7, 2.4, 2.6],
    desktopCamera: buildDesktopDrawerPose([3.2, 4.2, 5.8], [0.0, 0.85, 0.0], 1.35),
    sheetCamera: buildBottomSheetPose([3.2, 4.2, 5.8], [0.0, 0.85, 0.0], 1.28, 1.05),
    copy: {
      en: {
        navLabel: "Overview",
        pinLabel: "Core",
        title: "Command Core",
        subtitle: "Executive Profile & Verified Impact",
      },
      es: {
        navLabel: "Inicio",
        pinLabel: "Núcleo",
        title: "Núcleo Central",
        subtitle: "Perfil Ejecutivo e Impacto Verificado",
      },
    },
  },
  {
    id: "gallery",
    code: "02",
    center: [-3.0, 0.0, -1.8],
    anchor: [-3.0, 2.38, -1.8],
    hitBoxSize: [2.9, 2.3, 2.6],
    desktopCamera: buildDesktopDrawerPose([-6.8, 4.0, 1.5], [-3.0, 0.85, -1.8], 1.45),
    sheetCamera: buildBottomSheetPose([-6.8, 4.0, 1.5], [-3.0, 0.85, -1.8], 1.3, 1.0),
    copy: {
      en: {
        navLabel: "Projects",
        pinLabel: "Projects",
        title: "Holo-Showcase",
        subtitle: "Production Systems & Case Studies",
      },
      es: {
        navLabel: "Proyectos",
        pinLabel: "Proyectos",
        title: "Galería Holo",
        subtitle: "Sistemas en Producción y Casos de Estudio",
      },
    },
  },
  {
    id: "archive",
    code: "03",
    center: [2.3, 0.0, -2.3],
    anchor: [2.3, 2.95, -2.3],
    hitBoxSize: [2.7, 2.9, 2.6],
    desktopCamera: buildDesktopDrawerPose([6.8, 4.4, 2.7], [2.3, 1.0, -2.3], 1.45),
    sheetCamera: buildBottomSheetPose([6.8, 4.4, 2.7], [2.3, 1.0, -2.3], 1.32, 1.1),
    copy: {
      en: {
        navLabel: "Resumes",
        pinLabel: "Resumes",
        title: "Data Vault",
        subtitle: "Recruiter Role Matcher & 4 Tailored CVs",
      },
      es: {
        navLabel: "CVs",
        pinLabel: "CVs y Perfil",
        title: "Bóveda de CVs",
        subtitle: "Selector de Perfil y 4 CVs Adaptados",
      },
    },
  },
  {
    id: "foundry",
    code: "04",
    center: [2.7, 0.0, 1.7],
    anchor: [3.05, 2.02, 2.05],
    hitBoxSize: [2.7, 2.5, 2.6],
    desktopCamera: buildDesktopDrawerPose([7.2, 4.1, 6.5], [2.7, 0.9, 1.7], 1.45),
    sheetCamera: buildBottomSheetPose([7.2, 4.1, 6.5], [2.7, 0.9, 1.7], 1.3, 1.0),
    copy: {
      en: {
        navLabel: "Craft",
        pinLabel: "Cloud Core",
        title: "Cloud Reactor",
        subtitle: "Architecture Stack, Leadership & Credentials",
      },
      es: {
        navLabel: "Arquitectura",
        pinLabel: "Arquitectura",
        title: "Reactor Cloud",
        subtitle: "Stack, Liderazgo Técnico y Credenciales",
      },
    },
  },
  {
    id: "courtyard",
    code: "05",
    center: [-2.5, 0.0, 2.3],
    anchor: [-2.5, 2.2, 2.3],
    hitBoxSize: [2.8, 2.2, 2.6],
    desktopCamera: buildDesktopDrawerPose([2.0, 3.8, 7.0], [-2.5, 0.7, 2.3], 1.4),
    sheetCamera: buildBottomSheetPose([2.0, 3.8, 7.0], [-2.5, 0.7, 2.3], 1.28, 0.95),
    copy: {
      en: {
        navLabel: "Contact",
        pinLabel: "Comms",
        title: "Comms Relay",
        subtitle: "Direct Conversation & Availability",
      },
      es: {
        navLabel: "Contacto",
        pinLabel: "Contacto",
        title: "Enlace Directo",
        subtitle: "Conversación Directa y Disponibilidad",
      },
    },
  },
];

export function getZoneById(id: DioramaZoneId): DioramaZoneSpec {
  return DIORAMA_ZONES.find((z) => z.id === id) ?? DIORAMA_ZONES[0];
}

export function getZoneCameraPose(
  focusId: CameraFocusId,
  tier: ViewportTier
): CameraPose {
  if (focusId === "overview") {
    if (tier === "mobile") return OVERVIEW_CAMERA_MOBILE;
    if (tier === "tablet") return OVERVIEW_CAMERA_TABLET;
    return OVERVIEW_CAMERA_DESKTOP;
  }
  const zone = getZoneById(focusId);
  return tier === "desktop" ? zone.desktopCamera : zone.sheetCamera;
}

export function getAdjacentZoneId(
  currentId: DioramaZoneId,
  direction: "prev" | "next"
): DioramaZoneId {
  const index = DIORAMA_ZONES.findIndex((z) => z.id === currentId);
  const safeIndex = index === -1 ? 0 : index;
  const delta = direction === "next" ? 1 : -1;
  const nextIndex = (safeIndex + delta + DIORAMA_ZONES.length) % DIORAMA_ZONES.length;
  return DIORAMA_ZONES[nextIndex].id;
}
