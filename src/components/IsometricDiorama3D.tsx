import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { Locale } from "../hooks/useLanguage";
import {
  DIORAMA_ZONES,
  getViewportTier,
  getZoneCameraPose,
  type DioramaZoneId,
} from "../utils/dioramaZones";
import {
  computeOverviewBreathOffset,
  createDioramaAnimMachine,
  getOverallAnimationPhase,
  getResumeTrackIndex,
  setActiveAnimZone,
  stepDioramaAnimMachine,
  type ModuleAnimPhase,
} from "../utils/dioramaAnimation";
import {
  createDachshundState,
  stepDachshund,
} from "../utils/astronautDachshundLogic";
import { buildAstronautDachshund } from "../utils/astronautDachshundMesh";

export interface IsometricDiorama3DProps {
  activeZone: DioramaZoneId | null;
  onSelectZone: (zone: DioramaZoneId) => void;
  theme: "light" | "dark";
  locale: Locale;
  resetSignal: number;
  selectedTrackId?: string;
}

function createTechDeckTexture(mode: "light" | "dark"): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = mode === "dark" ? "#141d32" : "#eae1d2";
    ctx.fillRect(0, 0, size, size);

    // Subtle precision aerospace panel seams
    const step = 64;
    ctx.strokeStyle =
      mode === "dark"
        ? "rgba(212, 168, 83, 0.14)"
        : "rgba(18, 29, 54, 0.12)";
    ctx.lineWidth = 1;
    for (let p = 0; p <= size; p += step) {
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, size);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(size, p);
      ctx.stroke();
    }

    // Diagonal futuristic circuit trace accents
    ctx.strokeStyle =
      mode === "dark"
        ? "rgba(232, 196, 122, 0.24)"
        : "rgba(166, 121, 35, 0.22)";
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 10; i++) {
      const x = ((i * 96) % (size - 96)) + 32;
      const y = ((i * 128) % (size - 96)) + 32;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 32, y);
      ctx.lineTo(x + 48, y + 16);
      ctx.lineTo(x + 48, y + 48);
      ctx.stroke();

      ctx.fillStyle =
        mode === "dark"
          ? "rgba(240, 204, 127, 0.45)"
          : "rgba(166, 121, 35, 0.45)";
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Micro registration crosshairs at grid intersections
    ctx.strokeStyle =
      mode === "dark"
        ? "rgba(243, 234, 216, 0.2)"
        : "rgba(14, 23, 42, 0.2)";
    ctx.lineWidth = 1;
    for (let x = step; x < size; x += step * 2) {
      for (let y = step; y < size; y += step * 2) {
        ctx.beginPath();
        ctx.moveTo(x - 5, y);
        ctx.lineTo(x + 5, y);
        ctx.moveTo(x, y - 5);
        ctx.lineTo(x, y + 5);
        ctx.stroke();
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.2, 3.2);
  return tex;
}

function createHoloScreenTexture(variant: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 384;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Deep holographic glass backing
    const bg = ctx.createLinearGradient(0, 0, 0, 384);
    bg.addColorStop(0, "#12203b");
    bg.addColorStop(1, "#091020");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 384);

    // Subtle horizontal HUD scanlines
    ctx.fillStyle = "rgba(232, 196, 122, 0.06)";
    for (let y = 0; y < 384; y += 6) {
      ctx.fillRect(0, y, 256, 2);
    }

    // Futuristic corner HUD brackets
    ctx.strokeStyle = "#f0cc7f";
    ctx.lineWidth = 4;
    const m = 16;
    const b = 26;
    const corners: [number, number, number, number][] = [
      [m, m, 1, 1],
      [256 - m, m, -1, 1],
      [m, 384 - m, 1, -1],
      [256 - m, 384 - m, -1, -1],
    ];
    for (const [cx, cy, dx, dy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx + dx * b, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + dy * b);
      ctx.stroke();
    }

    if (variant === 0) {
      // Live telemetry curve + node beacons
      ctx.strokeStyle = "rgba(232, 220, 200, 0.16)";
      ctx.lineWidth = 1.5;
      for (let y = 70; y <= 310; y += 48) {
        ctx.beginPath();
        ctx.moveTo(32, y);
        ctx.lineTo(224, y);
        ctx.stroke();
      }
      ctx.strokeStyle = "#f4cf7e";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(34, 290);
      ctx.lineTo(82, 240);
      ctx.lineTo(124, 255);
      ctx.lineTo(172, 150);
      ctx.lineTo(220, 102);
      ctx.stroke();

      for (const [px, py] of [
        [82, 240],
        [172, 150],
        [220, 102],
      ]) {
        ctx.fillStyle = "#fff1cc";
        ctx.beginPath();
        ctx.arc(px, py, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      // Header telemetry lines
      ctx.fillStyle = "rgba(240, 204, 127, 0.7)";
      ctx.fillRect(34, 42, 110, 8);
      ctx.fillStyle = "rgba(243, 234, 216, 0.35)";
      ctx.fillRect(34, 58, 72, 5);
    } else if (variant === 1) {
      // Futuristic orbital radar topology
      ctx.strokeStyle = "rgba(240, 204, 127, 0.45)";
      ctx.lineWidth = 2;
      for (const r of [28, 56, 84]) {
        ctx.beginPath();
        ctx.arc(128, 192, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.strokeStyle = "#f4cf7e";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(128, 192);
      ctx.lineTo(192, 134);
      ctx.stroke();

      ctx.fillStyle = "#fff1cc";
      ctx.beginPath();
      ctx.arc(128, 192, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(192, 134, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(82, 232, 5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Multi-service throughput matrix bars
      const bars = [165, 192, 138, 198, 152, 184];
      bars.forEach((w, idx) => {
        const y = 68 + idx * 44;
        ctx.fillStyle = "rgba(243, 234, 216, 0.14)";
        ctx.fillRect(34, y, 190, 18);
        ctx.fillStyle =
          idx % 2 === 0 ? "#f0cc7f" : "rgba(243, 234, 216, 0.72)";
        ctx.fillRect(34, y, w, 18);
      });
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGroundGlowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.06,
      size / 2,
      size / 2,
      size * 0.5
    );
    grad.addColorStop(0, "rgba(212, 168, 83, 0.34)");
    grad.addColorStop(0.42, "rgba(212, 168, 83, 0.12)");
    grad.addColorStop(0.75, "rgba(6, 10, 22, 0.25)");
    grad.addColorStop(1, "rgba(6, 10, 22, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  return new THREE.CanvasTexture(canvas);
}

function createStarSpriteTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, cx);
    grad.addColorStop(0, "rgba(255, 252, 240, 1)");
    grad.addColorStop(0.22, "rgba(255, 244, 212, 0.92)");
    grad.addColorStop(0.5, "rgba(232, 196, 122, 0.28)");
    grad.addColorStop(1, "rgba(232, 196, 122, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Subtle 4-point telescopic diffraction glint
    ctx.strokeStyle = "rgba(255, 250, 232, 0.42)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - 18, cy);
    ctx.lineTo(cx + 18, cy);
    ctx.moveTo(cx, cy - 18);
    ctx.lineTo(cx, cy + 18);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createShootingTrailTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 32;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // With flipY=true: canvas y=0 maps to v=1 (cone apex = tail tip), y=128 maps to v=0 (cone base = star head)
    const grad = ctx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, "rgba(212, 168, 83, 0)");
    grad.addColorStop(0.35, "rgba(212, 168, 83, 0.24)");
    grad.addColorStop(0.72, "rgba(244, 207, 126, 0.72)");
    grad.addColorStop(1, "rgba(255, 250, 234, 0.98)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 128);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createChamferedOctagonShape(
  halfW: number,
  halfD: number,
  chamfer: number
): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-halfW + chamfer, -halfD);
  s.lineTo(halfW - chamfer, -halfD);
  s.lineTo(halfW, -halfD + chamfer);
  s.lineTo(halfW, halfD - chamfer);
  s.lineTo(halfW - chamfer, halfD);
  s.lineTo(-halfW + chamfer, halfD);
  s.lineTo(-halfW, halfD - chamfer);
  s.lineTo(-halfW, -halfD + chamfer);
  s.closePath();
  return s;
}

function buildEnergyPylon(
  chassisMat: THREE.Material,
  alloyMat: THREE.Material,
  glowMat: THREE.Material
): { group: THREE.Group; crystal: THREE.Mesh } {
  const group = new THREE.Group();

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.22, 0.16, 6),
    chassisMat
  );
  base.position.y = 0.08;
  group.add(base);

  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.04, 6),
    alloyMat
  );
  collar.position.y = 0.18;
  group.add(collar);

  // 3 sleek vertical stabilizer fins
  for (let i = 0; i < 3; i++) {
    const angle = (i / 3) * Math.PI * 2;
    const fin = new THREE.Mesh(
      new THREE.BoxGeometry(0.035, 0.52, 0.12),
      chassisMat
    );
    fin.position.set(Math.cos(angle) * 0.09, 0.42, Math.sin(angle) * 0.09);
    fin.rotation.y = -angle;
    group.add(fin);
  }

  // Hovering glowing amber telemetry crystal at top of pylon
  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.11, 0),
    glowMat
  );
  crystal.position.y = 0.84;
  group.add(crystal);

  return { group, crystal };
}

interface DataPacket {
  mesh: THREE.Mesh;
  zoneId: DioramaZoneId;
  start: THREE.Vector3;
  end: THREE.Vector3;
  speed: number;
  phase: number;
  reverse: boolean;
  progress: number;
}

interface AmbientMote {
  mesh: THREE.Mesh;
  baseX: number;
  baseZ: number;
  speed: number;
  phase: number;
  heightSpan: number;
}

interface ShootingStarItem {
  group: THREE.Group;
  headMat: THREE.MeshBasicMaterial;
  haloMat: THREE.SpriteMaterial;
  trailMat: THREE.MeshBasicMaterial;
  start: THREE.Vector3;
  control: THREE.Vector3;
  end: THREE.Vector3;
  cycleDuration: number;
  activeDuration: number;
  timer: number;
  trailScale: number;
}

interface PulseRingItem {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  mesh2: THREE.Mesh;
  mat2: THREE.MeshBasicMaterial;
}

interface VaultBladeTier {
  blade: THREE.Mesh;
  optGap: THREE.Mesh;
  baseY: number;
  tier: number;
}

interface CvCartridgeItem {
  group: THREE.Group;
  cardBody: THREE.Mesh;
  baseX: number;
  baseY: number;
}

interface CryoFinItem {
  mesh: THREE.Mesh;
  baseY: number;
  finIndex: number;
}

export function IsometricDiorama3D({
  activeZone,
  onSelectZone,
  theme,
  locale,
  resetSignal,
  selectedTrackId = "fs-angular-node",
}: IsometricDiorama3DProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const pinRefs = useRef<Record<DioramaZoneId, HTMLButtonElement | null>>({
    atelier: null,
    gallery: null,
    archive: null,
    foundry: null,
    courtyard: null,
  });

  const [hoveredZone, setHoveredZone] = useState<DioramaZoneId | null>(null);
  const [webglReady, setWebglReady] = useState(false);

  const activeZoneRef = useRef<DioramaZoneId | null>(activeZone);
  const hoveredZoneRef = useRef<DioramaZoneId | null>(null);
  const themeRef = useRef<"light" | "dark">(theme);
  const selectedTrackIdRef = useRef<string>(selectedTrackId);
  const onSelectZoneRef = useRef(onSelectZone);

  activeZoneRef.current = activeZone;
  themeRef.current = theme;
  selectedTrackIdRef.current = selectedTrackId;
  onSelectZoneRef.current = onSelectZone;

  const triggerCameraGlideRef = useRef<
    ((focus: DioramaZoneId | "overview") => void) | null
  >(null);
  const syncActiveZoneAnimRef = useRef<
    ((zone: DioramaZoneId | null) => void) | null
  >(null);
  const applyThemeRef = useRef<((mode: "light" | "dark") => void) | null>(null);

  useEffect(() => {
    syncActiveZoneAnimRef.current?.(activeZone);
    triggerCameraGlideRef.current?.(activeZone ?? "overview");
  }, [activeZone]);

  useEffect(() => {
    if (resetSignal > 0) {
      triggerCameraGlideRef.current?.(activeZoneRef.current ?? "overview");
    }
  }, [resetSignal]);

  useEffect(() => {
    applyThemeRef.current?.(theme);
  }, [theme]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Always play the requested 3D showcase animations (never freeze the scene on OS reduced-motion flags)
    const disable3DMotion = false;

    let isSoftwareGl = false;
    let renderer: THREE.WebGLRenderer;
    try {
      const probeCanvas = document.createElement("canvas");
      const probeGl =
        probeCanvas.getContext("webgl2") || probeCanvas.getContext("webgl");
      if (probeGl) {
        const ext = probeGl.getExtension("WEBGL_debug_renderer_info");
        const gpuName = ext
          ? String(probeGl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
          : String(probeGl.getParameter(probeGl.RENDERER));
        isSoftwareGl = /swiftshader|llvmpipe|software|mesa offscreen/i.test(
          gpuName
        );
      }

      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const initialW = container.clientWidth || window.innerWidth || 1280;
    const initialH = container.clientHeight || window.innerHeight || 800;

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 2)
    );
    renderer.setSize(initialW, initialH, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.88;
    roomEnv.dispose();
    pmrem.dispose();

    const currentTier = () =>
      getViewportTier(container.clientWidth || window.innerWidth);

    const camera = new THREE.PerspectiveCamera(34, initialW / initialH, 0.1, 145);
    const initialPose = getZoneCameraPose(
      activeZoneRef.current ?? "overview",
      currentTier()
    );
    camera.position.set(...initialPose.position);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...initialPose.target);
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.065;
    controls.rotateSpeed = 0.62;
    controls.zoomSpeed = 0.78;
    controls.minPolarAngle = Math.PI / 5.2;
    controls.maxPolarAngle = Math.PI / 2.24;
    controls.minDistance = 5.6;
    controls.maxDistance = 36;
    controls.update();

    // High-Tech Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0x4a639e, 0x20180e, 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe7bf, 2.2);
    keyLight.position.set(11, 16, 10);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(2048, 2048);
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 38;
      keyLight.shadow.camera.left = -9;
      keyLight.shadow.camera.right = 9;
      keyLight.shadow.camera.top = 9;
      keyLight.shadow.camera.bottom = -9;
      keyLight.shadow.bias = -0.0004;
      keyLight.shadow.normalBias = 0.025;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf0cc7f, 1.15);
    rimLight.position.set(-10, 7, -9);
    scene.add(rimLight);

    const coreLight = new THREE.PointLight(0xffcf73, 3.0, 9.5, 1.5);
    coreLight.position.set(0.0, 1.8, 0.0);
    scene.add(coreLight);

    const commsLight = new THREE.PointLight(0xf4c86c, 2.0, 7.5, 1.7);
    commsLight.position.set(-2.5, 1.5, 2.3);
    scene.add(commsLight);

    // Procedural High-Tech Textures
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const darkDeckTex = createTechDeckTexture("dark");
    darkDeckTex.anisotropy = maxAniso;
    const lightDeckTex = createTechDeckTexture("light");
    lightDeckTex.anisotropy = maxAniso;
    const holoTex0 = createHoloScreenTexture(0);
    const holoTex1 = createHoloScreenTexture(1);
    const holoTex2 = createHoloScreenTexture(2);
    const groundGlowTex = createGroundGlowTexture();
    const starSpriteTex = createStarSpriteTexture();
    const shootingTrailTex = createShootingTrailTexture();

    // =========================================================================
    // DEEP COSMIC STARFIELD + SHOOTING STARS AROUND THE COMMS RELAY ANTENNA
    // =========================================================================
    const starDome = new THREE.Group();
    scene.add(starDome);

    // Deterministic pseudo-random helper so star placement is crisp and repeatable
    const seededRand = (seed: number) => {
      const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
      return s - Math.floor(s);
    };

    // Layer 1: Deep multi-tone background starfield (~480 stars, single draw call)
    const deepStarCount = 480;
    const deepPositions = new Float32Array(deepStarCount * 3);
    const deepColors = new Float32Array(deepStarCount * 3);
    const starPalette = [
      new THREE.Color(0xfff7e4), // Warm ivory
      new THREE.Color(0xf4cf84), // Soft champagne gold
      new THREE.Color(0xd2e1ff), // Cool stellar white-blue
      new THREE.Color(0xebe2d0), // Warm sand star
    ];

    for (let i = 0; i < deepStarCount; i++) {
      const u = seededRand(i * 3 + 1);
      const v = seededRand(i * 3 + 2);
      const w = seededRand(i * 3 + 3);
      const theta = u * Math.PI * 2;
      // Wrap smoothly past the horizon so both overview and angled close-up cameras frame lush stars
      const phi = Math.acos(1 - v * 1.54);
      const radius = 23 + w * 24;

      deepPositions[i * 3] = Math.sin(phi) * Math.cos(theta) * radius;
      deepPositions[i * 3 + 1] = Math.cos(phi) * radius + 1.2;
      deepPositions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * radius;

      const c = starPalette[i % starPalette.length];
      const lum = 0.7 + seededRand(i * 7 + 5) * 0.3;
      deepColors[i * 3] = c.r * lum;
      deepColors[i * 3 + 1] = c.g * lum;
      deepColors[i * 3 + 2] = c.b * lum;
    }

    const deepStarGeo = new THREE.BufferGeometry();
    deepStarGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(deepPositions, 3)
    );
    deepStarGeo.setAttribute("color", new THREE.BufferAttribute(deepColors, 3));

    const deepStarMat = new THREE.PointsMaterial({
      size: 0.64,
      map: starSpriteTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
      sizeAttenuation: true,
    });
    const deepStars = new THREE.Points(deepStarGeo, deepStarMat);
    starDome.add(deepStars);

    // Layer 2: Brighter twinkling hero stars framing the skyline & antenna quadrant (~96 stars)
    const heroStarCount = 96;
    const heroPositions = new Float32Array(heroStarCount * 3);
    const heroColors = new Float32Array(heroStarCount * 3);

    for (let i = 0; i < heroStarCount; i++) {
      const u = seededRand(i * 11 + 19);
      const v = seededRand(i * 11 + 23);
      const w = seededRand(i * 11 + 29);
      // Richer starfield cluster in the rear-left sky framing the Comms Relay parabolic antenna
      const nearAntenna = i < 36;
      const theta = nearAntenna
        ? Math.PI * 0.72 + u * Math.PI * 0.82
        : u * Math.PI * 2;
      const phi = nearAntenna ? 0.62 + v * 0.98 : Math.acos(1 - v * 1.32);
      const radius = nearAntenna ? 16 + w * 14 : 21 + w * 20;

      heroPositions[i * 3] = Math.sin(phi) * Math.cos(theta) * radius;
      heroPositions[i * 3 + 1] = Math.cos(phi) * radius + 1.4;
      heroPositions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * radius;

      const c = i % 3 === 0 ? starPalette[1] : starPalette[0];
      heroColors[i * 3] = c.r;
      heroColors[i * 3 + 1] = c.g;
      heroColors[i * 3 + 2] = c.b;
    }

    const heroStarGeo = new THREE.BufferGeometry();
    heroStarGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(heroPositions, 3)
    );
    heroStarGeo.setAttribute("color", new THREE.BufferAttribute(heroColors, 3));

    const heroStarMat = new THREE.PointsMaterial({
      size: 1.05,
      map: starSpriteTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.96,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
      sizeAttenuation: true,
    });
    const heroStars = new THREE.Points(heroStarGeo, heroStarMat);
    starDome.add(heroStars);

    // Layer 3: Reusable Pool of 4 Shooting Stars with luminous trails passing near the Comms Relay antenna
    const shootingStars: ShootingStarItem[] = [];
    const shootingHeadGeo = new THREE.SphereGeometry(0.082, 8, 8);
    // Open-ended slender cone rotated -90° around X so wide base sits at z=0 (star head) and sharp apex trails to z=-3.2
    const shootingTrailGeo = new THREE.ConeGeometry(0.082, 3.2, 8, 1, true);
    shootingTrailGeo.rotateX(-Math.PI / 2);
    shootingTrailGeo.translate(0, 0, -1.6);

    const shootingSpecs: {
      start: [number, number, number];
      control: [number, number, number];
      end: [number, number, number];
      cycleDuration: number;
      activeDuration: number;
      initialTimer: number;
      trailScale: number;
    }[] = [
      // Hero pass #1: arcs right behind & past the Comms Relay dish (visible in BOTH close-up & overview!)
      {
        start: [-4.4, 2.2, -5.6],
        control: [-7.8, 1.4, -1.1],
        end: [-11.0, 0.05, 3.6],
        cycleDuration: 2.9,
        activeDuration: 1.45,
        initialTimer: 0.25,
        trailScale: 1.15,
      },
      // Hero pass #2: sweeping upper-left sky meteor arcing over the antenna & island skyline
      {
        start: [-13.4, 7.2, -3.2],
        control: [-6.4, 5.4, -0.8],
        end: [-0.6, 2.8, 3.8],
        cycleDuration: 3.4,
        activeDuration: 1.5,
        initialTimer: 1.1,
        trailScale: 1.25,
      },
      // Hero pass #3: reverse grazing comet passing through the Comms Relay sky quadrant
      {
        start: [-11.6, 2.6, 2.4],
        control: [-8.2, 1.9, -2.4],
        end: [-3.8, 0.55, -6.8],
        cycleDuration: 4.1,
        activeDuration: 1.55,
        initialTimer: 2.0,
        trailScale: 1.12,
      },
      // Ambient skyline pass #4: high distant comet behind Command Core & Data Vault
      {
        start: [4.8, 9.0, -12.0],
        control: [-1.8, 6.8, -10.2],
        end: [-9.8, 3.6, -7.8],
        cycleDuration: 4.7,
        activeDuration: 1.65,
        initialTimer: 2.9,
        trailScale: 1.15,
      },
    ];

    for (const spec of shootingSpecs) {
      const group = new THREE.Group();
      group.visible = false;

      const headMat = new THREE.MeshBasicMaterial({
        color: 0xfffaf0,
        transparent: true,
        opacity: 1,
        fog: false,
      });
      const head = new THREE.Mesh(shootingHeadGeo, headMat);
      group.add(head);

      const haloMat = new THREE.SpriteMaterial({
        map: starSpriteTex,
        color: 0xf6d586,
        transparent: true,
        opacity: 0.98,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      });
      const halo = new THREE.Sprite(haloMat);
      halo.scale.set(0.82, 0.82, 1);
      group.add(halo);

      const trailMat = new THREE.MeshBasicMaterial({
        map: shootingTrailTex,
        color: 0xf4cf7e,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      });
      const trail = new THREE.Mesh(shootingTrailGeo, trailMat);
      trail.scale.set(1, 1, spec.trailScale);
      group.add(trail);

      scene.add(group);
      shootingStars.push({
        group,
        headMat,
        haloMat,
        trailMat,
        start: new THREE.Vector3(...spec.start),
        control: new THREE.Vector3(...spec.control),
        end: new THREE.Vector3(...spec.end),
        cycleDuration: spec.cycleDuration,
        activeDuration: spec.activeDuration,
        timer: spec.initialTimer,
        trailScale: spec.trailScale,
      });
    }

    // Futuristic Aerospace PBR Materials (Midnight Titanium · Champagne Alloy · Luminous Gold)
    const deckMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: darkDeckTex,
      roughness: 0.42,
      metalness: 0.48,
    });

    const titaniumDarkMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.34,
      metalness: 0.72,
    });

    const titaniumMidMat = new THREE.MeshStandardMaterial({
      color: 0x1a2642,
      roughness: 0.32,
      metalness: 0.68,
    });

    const champagneAlloyMat = new THREE.MeshStandardMaterial({
      color: 0xe6dac4,
      roughness: 0.28,
      metalness: 0.56,
    });

    const goldMetalMat = new THREE.MeshStandardMaterial({
      color: 0xdfb35d,
      roughness: 0.2,
      metalness: 0.92,
    });

    const goldGlowMat = new THREE.MeshStandardMaterial({
      color: 0xfff0c8,
      emissive: 0xe8b54c,
      emissiveIntensity: 1.55,
      roughness: 0.18,
      metalness: 0.2,
    });

    const holoBeamMat = new THREE.MeshBasicMaterial({
      color: 0xe8c47a,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const holoGlassMat = new THREE.MeshStandardMaterial({
      color: 0x162442,
      emissive: 0xd4a853,
      emissiveIntensity: 0.22,
      roughness: 0.12,
      metalness: 0.45,
      transparent: true,
      opacity: 0.84,
    });

    const holoWireMat = new THREE.MeshBasicMaterial({
      color: 0xf4d284,
      wireframe: true,
      transparent: true,
      opacity: 0.72,
    });

    const holoScreenMats = [holoTex0, holoTex1, holoTex2].map(
      (tex) =>
        new THREE.MeshStandardMaterial({
          map: tex,
          emissiveMap: tex,
          emissive: 0xffd584,
          emissiveIntensity: 0.65,
          roughness: 0.16,
          metalness: 0.25,
          transparent: true,
          opacity: 0.94,
        })
    );

    const packetMat = new THREE.MeshBasicMaterial({
      color: 0xfff0c2,
    });

    const moteMat = new THREE.MeshBasicMaterial({
      color: 0xf4cf7e,
      transparent: true,
      opacity: 0.7,
    });

    // Master Floating Mag-Lev Island Root
    const islandRoot = new THREE.Group();
    scene.add(islandRoot);

    // =========================================================================
    // 1. FLOATING MAG-LEV AEROSPACE COMMAND DECK
    // =========================================================================
    const lowerShape = createChamferedOctagonShape(5.2, 4.6, 1.35);
    const lowerGeo = new THREE.ExtrudeGeometry(lowerShape, {
      depth: 0.36,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.12,
      bevelSegments: 2,
    });
    lowerGeo.rotateX(Math.PI / 2);
    const lowerChassis = new THREE.Mesh(lowerGeo, titaniumDarkMat);
    lowerChassis.position.y = -0.4;
    islandRoot.add(lowerChassis);

    // Luminous golden mag-lev energy core channel around perimeter
    const energyChannelShape = createChamferedOctagonShape(5.32, 4.72, 1.28);
    const energyChannelGeo = new THREE.ExtrudeGeometry(energyChannelShape, {
      depth: 0.075,
      bevelEnabled: false,
    });
    energyChannelGeo.rotateX(Math.PI / 2);
    const energyChannel = new THREE.Mesh(energyChannelGeo, goldGlowMat);
    energyChannel.position.y = -0.32;
    islandRoot.add(energyChannel);

    // Upper machined titanium/champagne tech deck (top flush at y = 0.0)
    const upperShape = createChamferedOctagonShape(5.28, 4.68, 1.25);
    const upperGeo = new THREE.ExtrudeGeometry(upperShape, {
      depth: 0.26,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.05,
      bevelSegments: 2,
    });
    upperGeo.rotateX(Math.PI / 2);
    const upperDeck = new THREE.Mesh(upperGeo, deckMat);
    upperDeck.position.y = -0.04;
    upperDeck.receiveShadow = true;
    islandRoot.add(upperDeck);

    // 4 Under-chassis mag-lev hover thruster rings
    const thrusterRings: THREE.Mesh[] = [];
    const thrusterOffsets: [number, number][] = [
      [-3.2, -2.6],
      [3.2, -2.6],
      [-3.2, 2.6],
      [3.2, 2.6],
    ];
    for (const [tx, tz] of thrusterOffsets) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.035, 8, 28),
        goldGlowMat
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.set(tx, -0.82, tz);
      islandRoot.add(ring);
      thrusterRings.push(ring);
    }

    // Soft floating ambient glow halo below the mag-lev island (stays grounded at y = -1.05)
    const groundGlowMat = new THREE.MeshBasicMaterial({
      map: groundGlowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.85,
    });
    const groundGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(16.2, 14.8),
      groundGlowMat
    );
    groundGlow.rotation.x = -Math.PI / 2;
    groundGlow.position.y = -1.05;
    scene.add(groundGlow);

    // Optical fiber-optic conduits + animated streaming data packets linking Core to all 4 outer zones
    const dataPackets: DataPacket[] = [];
    const packetGeo = new THREE.BoxGeometry(0.28, 0.068, 0.1);

    for (const zone of DIORAMA_ZONES) {
      if (zone.id === "atelier") continue;
      const dx = zone.center[0];
      const dz = zone.center[2];
      const dist = Math.hypot(dx, dz);
      const angle = Math.atan2(dx, dz);

      // Dark metallic recessed conduit channel
      const track = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.018, dist - 1.0),
        titaniumDarkMat
      );
      track.position.set(dx * 0.5, 0.01, dz * 0.5);
      track.rotation.y = angle;
      islandRoot.add(track);

      // Dual illuminated fiber-optic gold rails
      for (const offset of [-0.08, 0.08]) {
        const rail = new THREE.Mesh(
          new THREE.BoxGeometry(0.03, 0.026, dist - 1.05),
          goldMetalMat
        );
        const perpX = Math.cos(angle) * offset;
        const perpZ = -Math.sin(angle) * offset;
        rail.position.set(dx * 0.5 + perpX, 0.015, dz * 0.5 + perpZ);
        rail.rotation.y = angle;
        islandRoot.add(rail);
      }

      // 3 streaming glowing data packets per conduit (12 total)
      const dir = new THREE.Vector3(dx, 0, dz).normalize();
      const startPt = dir.clone().multiplyScalar(1.05);
      startPt.y = 0.048;
      const endPt = new THREE.Vector3(dx, 0.048, dz).sub(
        dir.clone().multiplyScalar(1.05)
      );

      for (let p = 0; p < 3; p++) {
        const pkt = new THREE.Mesh(packetGeo, packetMat);
        pkt.rotation.y = angle + Math.PI / 2;
        islandRoot.add(pkt);
        const startPhase = (p / 3 + (dx > 0 ? 0.15 : 0.0)) % 1;
        dataPackets.push({
          mesh: pkt,
          zoneId: zone.id,
          start: startPt,
          end: endPt,
          speed: 0.52 + p * 0.12,
          phase: startPhase,
          reverse: p === 1,
          progress: startPhase,
        });
      }
    }

    // 4 Perimeter Aerospace Energy Telemetry Pylons (replaces antique trees!)
    const pylonCrystals: THREE.Mesh[] = [];
    const pylonPositions: [number, number][] = [
      [-4.3, -0.05],
      [4.25, -0.3],
      [-0.3, -3.55],
      [0.3, 3.5],
    ];
    for (const [px, pz] of pylonPositions) {
      const { group, crystal } = buildEnergyPylon(
        titaniumMidMat,
        goldMetalMat,
        goldGlowMat
      );
      group.position.set(px, 0, pz);
      islandRoot.add(group);
      pylonCrystals.push(crystal);
    }

    // 28 Rising Ambient Golden Data Motes floating clearly around the island
    const ambientMotes: AmbientMote[] = [];
    const moteGeo = new THREE.OctahedronGeometry(0.052, 0);
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2 + (i % 3) * 0.2;
      const r = 4.6 + (i % 4) * 0.55;
      const mesh = new THREE.Mesh(moteGeo, moteMat);
      const bx = Math.cos(a) * r;
      const bz = Math.sin(a) * (r * 0.88);
      mesh.position.set(bx, 0.2, bz);
      islandRoot.add(mesh);
      ambientMotes.push({
        mesh,
        baseX: bx,
        baseZ: bz,
        speed: 0.26 + (i % 5) * 0.05,
        phase: (i * 0.37) % 1,
        heightSpan: 3.1 + (i % 3) * 0.7,
      });
    }

    // Resident Aerospace Engineer: Astronaut Dachshund working across the platform deck
    const dachshund = buildAstronautDachshund(isSoftwareGl);
    const dachshundState = createDachshundState();
    islandRoot.add(dachshund.root);

    // Zone registration, hover/selection rings & dual staggered energy shockwave rings
    const zoneRingMats = new Map<DioramaZoneId, THREE.MeshStandardMaterial>();
    const zonePulseRings = new Map<DioramaZoneId, PulseRingItem>();
    const hitMeshes: THREE.Mesh[] = [];

    function registerZoneFoundation(
      zoneId: DioramaZoneId,
      ringRadius: number
    ): THREE.Group {
      const spec = DIORAMA_ZONES.find((z) => z.id === zoneId)!;
      const g = new THREE.Group();
      g.position.set(...spec.center);
      islandRoot.add(g);

      const ringMat = new THREE.MeshStandardMaterial({
        color: 0xe8c47a,
        roughness: 0.2,
        metalness: 0.88,
        emissive: 0xe8b54c,
        emissiveIntensity: 0.22,
        transparent: true,
        opacity: 0.65,
      });
      zoneRingMats.set(zoneId, ringMat);

      const ring = new THREE.Mesh(
        new THREE.RingGeometry(ringRadius - 0.055, ringRadius, 48),
        ringMat
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.022;
      g.add(ring);

      // Dual staggered expanding golden energy pulse rings fired on module selection (entering / exiting)
      const pulseMat = new THREE.MeshBasicMaterial({
        color: 0xf6d586,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const pulseMesh = new THREE.Mesh(
        new THREE.RingGeometry(ringRadius * 0.42, ringRadius * 0.58, 48),
        pulseMat
      );
      pulseMesh.rotation.x = -Math.PI / 2;
      pulseMesh.position.y = 0.045;
      pulseMesh.visible = false;
      g.add(pulseMesh);

      const pulseMat2 = new THREE.MeshBasicMaterial({
        color: 0xfff0c4,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const pulseMesh2 = new THREE.Mesh(
        new THREE.RingGeometry(ringRadius * 0.48, ringRadius * 0.6, 48),
        pulseMat2
      );
      pulseMesh2.rotation.x = -Math.PI / 2;
      pulseMesh2.position.y = 0.065;
      pulseMesh2.visible = false;
      g.add(pulseMesh2);

      zonePulseRings.set(zoneId, {
        mesh: pulseMesh,
        mat: pulseMat,
        mesh2: pulseMesh2,
        mat2: pulseMat2,
      });

      const [hw, hh, hd] = spec.hitBoxSize;
      const hitMesh = new THREE.Mesh(
        new THREE.BoxGeometry(hw, hh, hd),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitMesh.position.y = hh / 2;
      hitMesh.userData.zoneId = zoneId;
      g.add(hitMesh);
      hitMeshes.push(hitMesh);

      return g;
    }

    // =========================================================================
    // ZONE 01: COMMAND CORE (Holographic Cockpit + Spinning Crystal + Gantry Arch)
    // =========================================================================
    const atelier = registerZoneFoundation("atelier", 1.48);

    // Stepped hexagonal titanium & champagne command dais
    const coreStep1 = new THREE.Mesh(
      new THREE.CylinderGeometry(1.24, 1.36, 0.16, 6),
      titaniumMidMat
    );
    coreStep1.position.y = 0.08;
    coreStep1.receiveShadow = true;
    atelier.add(coreStep1);

    const coreStep2 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.98, 1.06, 0.12, 6),
      champagneAlloyMat
    );
    coreStep2.position.y = 0.22;
    coreStep2.receiveShadow = true;
    atelier.add(coreStep2);

    const coreEmitterRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.56, 0.032, 10, 36),
      goldGlowMat
    );
    coreEmitterRing.rotation.x = Math.PI / 2;
    coreEmitterRing.position.y = 0.295;
    atelier.add(coreEmitterRing);

    // Central levitating holographic crystal & dual counter-rotating energy halos
    const coreHoloGroup = new THREE.Group();
    coreHoloGroup.position.set(0, 1.05, 0);
    atelier.add(coreHoloGroup);

    const coreCrystal = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.24, 0),
      goldGlowMat
    );
    coreHoloGroup.add(coreCrystal);

    const coreCage = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.36, 0),
      holoWireMat
    );
    coreHoloGroup.add(coreCage);

    const coreRingA = new THREE.Mesh(
      new THREE.TorusGeometry(0.52, 0.018, 10, 42),
      goldMetalMat
    );
    coreRingA.rotation.x = Math.PI / 2.6;
    coreHoloGroup.add(coreRingA);

    const coreRingB = new THREE.Mesh(
      new THREE.TorusGeometry(0.66, 0.014, 10, 48),
      goldGlowMat
    );
    coreRingB.rotation.x = -Math.PI / 3.1;
    coreHoloGroup.add(coreRingB);

    // 3 Curved Floating Panoramic Holo-Screens framing the cockpit
    const cockpitScreens: THREE.Mesh[] = [];
    const cockpitAngles = [-0.72, 0, 0.72];
    cockpitAngles.forEach((ang, idx) => {
      const r = 0.88;
      const scr = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.3, 0.025),
        holoScreenMats[idx]
      );
      scr.position.set(Math.sin(ang) * r, 0.72, -Math.cos(ang) * r);
      scr.rotation.y = -ang;
      atelier.add(scr);
      cockpitScreens.push(scr);
    });

    // Swept Angular Aerospace Holo-Projector Gantry Arch overhead
    for (const side of [-1, 1]) {
      const strutLower = new THREE.Mesh(
        new THREE.BoxGeometry(0.09, 1.25, 0.14),
        titaniumDarkMat
      );
      strutLower.position.set(side * 0.96, 0.86, 0);
      strutLower.rotation.z = side * 0.16;
      atelier.add(strutLower);

      const strutAccent = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, 1.15, 0.16),
        goldMetalMat
      );
      strutAccent.position.set(side * 0.91, 0.86, 0);
      strutAccent.rotation.z = side * 0.16;
      atelier.add(strutAccent);

      const upperArm = new THREE.Mesh(
        new THREE.BoxGeometry(0.86, 0.085, 0.16),
        champagneAlloyMat
      );
      upperArm.position.set(side * 0.45, 1.72, 0);
      upperArm.rotation.z = -side * 0.34;
      atelier.add(upperArm);
    }

    const crownEmitter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.14, 0.12, 6),
      goldMetalMat
    );
    crownEmitter.position.set(0, 1.88, 0);
    atelier.add(crownEmitter);

    // Downward translucent holographic light beam cone
    const holoCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.68, 1.5, 24, 1, true),
      holoBeamMat
    );
    holoCone.position.set(0, 1.08, 0);
    atelier.add(holoCone);

    // =========================================================================
    // ZONE 02: HOLO-SHOWCASE (Futuristic Telemetry Theater & Floating Screens)
    // =========================================================================
    const gallery = registerZoneFoundation("gallery", 1.52);

    const galDeck = new THREE.Mesh(
      new THREE.BoxGeometry(2.38, 0.14, 2.08),
      titaniumMidMat
    );
    galDeck.position.y = 0.07;
    galDeck.receiveShadow = true;
    gallery.add(galDeck);

    // Sleek futuristic angled bulkhead backdrop with luminous gold horizontal slots (NO Roman arches)
    const bulkheadMain = new THREE.Mesh(
      new THREE.BoxGeometry(2.08, 1.28, 0.16),
      titaniumDarkMat
    );
    bulkheadMain.position.set(0, 0.78, -0.78);
    gallery.add(bulkheadMain);

    for (const side of [-1, 1]) {
      const wing = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 1.12, 0.12),
        champagneAlloyMat
      );
      wing.position.set(side * 1.14, 0.7, -0.64);
      wing.rotation.y = -side * 0.42;
      gallery.add(wing);
    }

    // 3 glowing horizontal telemetry slots across the futuristic bulkhead
    for (let s = 0; s < 3; s++) {
      const slot = new THREE.Mesh(
        new THREE.BoxGeometry(1.78, 0.032, 0.18),
        goldGlowMat
      );
      slot.position.set(0, 0.45 + s * 0.34, -0.77);
      gallery.add(slot);
    }

    // 3 Levitating Frameless Holographic Projection Slabs + circular base projectors + emitter beams
    const galleryHoloSlabs: THREE.Group[] = [];
    const galleryBeamMat = new THREE.MeshBasicMaterial({
      color: 0xf4cf7e,
      transparent: true,
      opacity: 0.06,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const gallerySlabBeams: THREE.Mesh[] = [];
    const slabX = [-0.7, 0, 0.7];
    slabX.forEach((sx, idx) => {
      // Base magnetic emitter pad
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.28, 0.07, 16),
        goldMetalMat
      );
      pad.position.set(sx, 0.175, -0.14);
      gallery.add(pad);

      const padGlow = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 0.08, 16),
        goldGlowMat
      );
      padGlow.position.set(sx, 0.18, -0.14);
      gallery.add(padGlow);

      // Vertical holographic projection cone illuminating the slab during deployment & inspection
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.14, 0.78, 16, 1, true),
        galleryBeamMat
      );
      beam.position.set(sx, 0.56, -0.14);
      gallery.add(beam);
      gallerySlabBeams.push(beam);

      // Levitating screen group (animated smoothly in idle + unfolds upward in entering/inspecting!)
      const holoGroup = new THREE.Group();
      holoGroup.position.set(sx, 0.76, -0.14);
      holoGroup.rotation.y = (idx - 1) * -0.14;

      const backing = new THREE.Mesh(
        new THREE.BoxGeometry(0.48, 0.76, 0.024),
        holoGlassMat
      );
      holoGroup.add(backing);

      const frontScreen = new THREE.Mesh(
        new THREE.PlaneGeometry(0.44, 0.7),
        holoScreenMats[idx]
      );
      frontScreen.position.z = 0.015;
      holoGroup.add(frontScreen);

      // Thin golden laser frame top & bottom
      const topBar = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 0.025, 0.036),
        goldGlowMat
      );
      topBar.position.y = 0.39;
      holoGroup.add(topBar);

      const botBar = topBar.clone();
      botBar.position.y = -0.39;
      holoGroup.add(botBar);

      gallery.add(holoGroup);
      galleryHoloSlabs.push(holoGroup);
    });

    // Front live animated holographic waveform equalizer bar array (7 luminous bars!)
    const eqTray = new THREE.Mesh(
      new THREE.BoxGeometry(1.76, 0.06, 0.38),
      titaniumDarkMat
    );
    eqTray.position.set(0, 0.17, 0.6);
    gallery.add(eqTray);

    const galleryEqBars: THREE.Mesh[] = [];
    for (let i = 0; i < 7; i++) {
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.4, 0.12),
        goldGlowMat
      );
      bar.position.set(-0.66 + i * 0.22, 0.38, 0.6);
      gallery.add(bar);
      galleryEqBars.push(bar);
    }

    // =========================================================================
    // ZONE 03: DATA VAULT (Quantum Blade Server Spire + 4 Levitating CV Cartridges)
    // =========================================================================
    const archive = registerZoneFoundation("archive", 1.46);

    const vaultDeck = new THREE.Mesh(
      new THREE.BoxGeometry(2.14, 0.16, 2.04),
      titaniumMidMat
    );
    vaultDeck.position.y = 0.08;
    vaultDeck.receiveShadow = true;
    archive.add(vaultDeck);

    // Sleek stacked quantum server blade spire (5 layered champagne & titanium blades with glowing optical gaps)
    const vaultBlades: VaultBladeTier[] = [];
    for (let tier = 0; tier < 5; tier++) {
      const ty = 0.36 + tier * 0.35;
      const taper = 1 - tier * 0.045;

      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(1.36 * taper, 0.24, 1.02 * taper),
        tier % 2 === 0 ? titaniumDarkMat : champagneAlloyMat
      );
      blade.position.set(0, ty, -0.34);
      blade.castShadow = true;
      archive.add(blade);

      const optGap = new THREE.Mesh(
        new THREE.BoxGeometry(1.28 * taper, 0.042, 0.94 * taper),
        goldGlowMat
      );
      optGap.position.set(0, ty + 0.15, -0.34);
      archive.add(optGap);

      vaultBlades.push({ blade, optGap, baseY: ty, tier });
    }

    // Vertical brushed-gold quantum data bus spines along the front edges
    for (const side of [-1, 1]) {
      const spine = new THREE.Mesh(
        new THREE.BoxGeometry(0.065, 1.88, 0.09),
        goldMetalMat
      );
      spine.position.set(side * 0.68, 1.12, 0.15);
      archive.add(spine);
    }

    // Tilted Orbiting Quantum Halo Ring around upper spire
    const vaultOrbitGroup = new THREE.Group();
    vaultOrbitGroup.position.set(0, 1.72, -0.34);
    vaultOrbitGroup.rotation.x = 0.28;
    archive.add(vaultOrbitGroup);

    const vaultHalo = new THREE.Mesh(
      new THREE.TorusGeometry(0.92, 0.022, 10, 48),
      goldMetalMat
    );
    vaultHalo.rotation.x = Math.PI / 2;
    vaultOrbitGroup.add(vaultHalo);

    for (let n = 0; n < 4; n++) {
      const na = (n / 4) * Math.PI * 2;
      const node = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.075, 0),
        goldGlowMat
      );
      node.position.set(Math.cos(na) * 0.92, 0, Math.sin(na) * 0.92);
      vaultOrbitGroup.add(node);
    }

    // Front metallic docking console + 4 levitating glowing Holo-Cartridges (4 tailored .docx CVs!)
    const dockBay = new THREE.Mesh(
      new THREE.BoxGeometry(1.56, 0.22, 0.44),
      titaniumDarkMat
    );
    dockBay.position.set(0, 0.27, 0.68);
    archive.add(dockBay);

    const cvCartridges: CvCartridgeItem[] = [];
    for (let i = 0; i < 4; i++) {
      const fx = -0.48 + i * 0.32;
      const slotGlow = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.025, 0.14),
        goldGlowMat
      );
      slotGlow.position.set(fx, 0.39, 0.68);
      archive.add(slotGlow);

      const cartGroup = new THREE.Group();
      cartGroup.position.set(fx, 0.68, 0.68);
      cartGroup.rotation.x = -0.14;

      const cardBody = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.32, 0.036),
        i === 0 ? goldMetalMat : holoGlassMat
      );
      cartGroup.add(cardBody);

      const cardChip = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.04, 0.046),
        goldGlowMat
      );
      cardChip.position.y = 0.08;
      cartGroup.add(cardChip);

      archive.add(cartGroup);
      cvCartridges.push({
        group: cartGroup,
        cardBody,
        baseX: fx,
        baseY: 0.68,
      });
    }

    // =========================================================================
    // ZONE 04: CLOUD REACTOR (3-Axis Gyro Core + Orbiting Satellites + Cryo Pylons)
    // =========================================================================
    const foundry = registerZoneFoundation("foundry", 1.46);

    const obsPlinth = new THREE.Mesh(
      new THREE.CylinderGeometry(1.18, 1.28, 0.2, 8),
      titaniumDarkMat
    );
    obsPlinth.position.y = 0.1;
    obsPlinth.receiveShadow = true;
    foundry.add(obsPlinth);

    const obsRim = new THREE.Mesh(
      new THREE.TorusGeometry(1.16, 0.028, 8, 8),
      goldMetalMat
    );
    obsRim.rotation.x = Math.PI / 2;
    obsRim.position.y = 0.21;
    foundry.add(obsRim);

    // Twin Cryo-Compute Server Pylons with stacked gold cooling fins
    const cryoFins: CryoFinItem[] = [];
    const pylonSpecs: [number, number, number][] = [
      [-0.66, 0.92, -0.34],
      [0.66, 0.78, -0.38],
    ];
    for (const [vx, vh, vz] of pylonSpecs) {
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.24, vh, 8),
        titaniumMidMat
      );
      col.position.set(vx, 0.2 + vh / 2, vz);
      foundry.add(col);

      // Stacked brushed-gold heat-sink rings
      for (let f = 0; f < 4; f++) {
        const baseY = 0.34 + f * (vh * 0.2);
        const fin = new THREE.Mesh(
          new THREE.CylinderGeometry(0.25, 0.25, 0.03, 8),
          goldMetalMat
        );
        fin.position.set(vx, baseY, vz);
        foundry.add(fin);
        cryoFins.push({ mesh: fin, baseY, finIndex: f });
      }

      const capGlow = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.2, 0.06, 8),
        goldGlowMat
      );
      capGlow.position.set(vx, 0.2 + vh + 0.03, vz);
      foundry.add(capGlow);
    }

    // Reactor core base emitter
    const reactorPedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.38, 0.34, 8),
      champagneAlloyMat
    );
    reactorPedestal.position.set(0, 0.37, 0.2);
    foundry.add(reactorPedestal);

    // 3-Axis Gyroscopic Cloud Reactor + 3 Orbiting Micro-Satellites
    const reactorRoot = new THREE.Group();
    reactorRoot.position.set(0, 1.24, 0.2);
    foundry.add(reactorRoot);

    const ringOuter = new THREE.Mesh(
      new THREE.TorusGeometry(0.58, 0.025, 12, 48),
      goldMetalMat
    );
    reactorRoot.add(ringOuter);

    const ringMid = new THREE.Mesh(
      new THREE.TorusGeometry(0.43, 0.022, 12, 42),
      champagneAlloyMat
    );
    ringMid.rotation.x = Math.PI / 3;
    reactorRoot.add(ringMid);

    const ringInner = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.018, 10, 36),
      goldGlowMat
    );
    ringInner.rotation.y = Math.PI / 2.6;
    reactorRoot.add(ringInner);

    const reactorCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.15, 0),
      goldGlowMat
    );
    reactorRoot.add(reactorCore);

    // 3 Orbiting Cloud Satellites
    const satellites: { pivot: THREE.Group; sat: THREE.Mesh; speed: number }[] = [];
    for (let s = 0; s < 3; s++) {
      const pivot = new THREE.Group();
      pivot.rotation.set(s * 0.65, s * 1.1, s * 0.45);
      const sat = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.06, 0),
        goldGlowMat
      );
      sat.position.set(0.76, 0, 0);
      pivot.add(sat);
      reactorRoot.add(pivot);
      satellites.push({ pivot, sat, speed: 0.9 + s * 0.35 });
    }

    // =========================================================================
    // ZONE 05: COMMS RELAY (Sweeping Parabolic Satellite Dish + Expanding Signal Waves)
    // =========================================================================
    const courtyard = registerZoneFoundation("courtyard", 1.48);

    // Stepped circular aerospace comms pad
    const commsPad1 = new THREE.Mesh(
      new THREE.CylinderGeometry(1.16, 1.26, 0.14, 24),
      titaniumMidMat
    );
    commsPad1.position.y = 0.07;
    commsPad1.receiveShadow = true;
    courtyard.add(commsPad1);

    const commsPadRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.88, 0.024, 8, 36),
      goldGlowMat
    );
    commsPadRing.rotation.x = Math.PI / 2;
    commsPadRing.position.y = 0.15;
    courtyard.add(commsPadRing);

    // Articulated Titanium & Gold Comms Tower Base
    const towerBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.4, 0.46, 8),
      titaniumDarkMat
    );
    towerBase.position.set(0, 0.37, 0);
    courtyard.add(towerBase);

    const towerMast = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.14, 0.56, 8),
      goldMetalMat
    );
    towerMast.position.set(0, 0.82, 0);
    courtyard.add(towerMast);

    // Animated Sweeping Parabolic Dish Head
    const dishGimbal = new THREE.Group();
    dishGimbal.position.set(0, 1.15, 0);
    courtyard.add(dishGimbal);

    const dishBowl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.56, 0.14, 0.24, 24, 1, true),
      champagneAlloyMat.clone()
    );
    (dishBowl.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
    dishBowl.rotation.x = Math.PI * 0.26;
    dishBowl.position.set(0, 0.08, 0.06);
    dishGimbal.add(dishBowl);

    const dishHub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.14, 0.06, 20),
      goldMetalMat
    );
    dishHub.rotation.x = Math.PI * 0.26;
    dishHub.position.set(0, 0.0, -0.01);
    dishGimbal.add(dishHub);

    const dishFeedArm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.028, 0.36, 8),
      titaniumDarkMat
    );
    dishFeedArm.rotation.x = Math.PI * 0.26;
    dishFeedArm.position.set(0, 0.15, 0.14);
    dishGimbal.add(dishFeedArm);

    const dishRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.56, 0.025, 10, 32),
      goldMetalMat
    );
    dishRim.rotation.x = Math.PI * 0.76;
    dishRim.position.set(0, 0.16, 0.15);
    dishGimbal.add(dishRim);

    const dishEmitter = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 12, 12),
      goldGlowMat
    );
    dishEmitter.position.set(0, 0.28, 0.28);
    dishGimbal.add(dishEmitter);

    // 2 Expanding Concentric Golden Signal Wave Pulses radiating upward
    const signalWaves: {
      mesh: THREE.Mesh;
      mat: THREE.MeshBasicMaterial;
      progress: number;
    }[] = [];
    for (let w = 0; w < 2; w++) {
      const waveMat = new THREE.MeshBasicMaterial({
        color: 0xf6d586,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const wave = new THREE.Mesh(
        new THREE.RingGeometry(0.195, 0.22, 36),
        waveMat
      );
      wave.rotation.x = -Math.PI / 2;
      wave.position.set(0, 1.48, 0);
      courtyard.add(wave);
      signalWaves.push({ mesh: wave, mat: waveMat, progress: w * 0.5 });
    }

    // Twin flanking compact comms relay antennas
    const commsAntTips: THREE.Mesh[] = [];
    for (const side of [-1, 1]) {
      const antBase = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.24, 0.24),
        titaniumDarkMat
      );
      antBase.position.set(side * 0.78, 0.26, 0.42);
      courtyard.add(antBase);

      const antRod = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.026, 0.64, 6),
        goldMetalMat
      );
      antRod.position.set(side * 0.78, 0.66, 0.42);
      courtyard.add(antRod);

      const antTip = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 8, 8),
        goldGlowMat
      );
      antTip.position.set(side * 0.78, 0.99, 0.42);
      courtyard.add(antTip);
      commsAntTips.push(antTip);
    }

    // =========================================================================
    // THEME APPLICATION (Dark Midnight Titanium <-> Light Warm Ceramic Alloy)
    // =========================================================================
    const applyTheme = (mode: "light" | "dark") => {
      if (mode === "dark") {
        scene.background = new THREE.Color(0x090e1c);
        scene.fog = new THREE.FogExp2(0x090e1c, 0.02);
        scene.environmentIntensity = 0.9;

        hemiLight.color.setHex(0x4b64a0);
        hemiLight.groundColor.setHex(0x21180e);
        hemiLight.intensity = 1.22;

        keyLight.color.setHex(0xffe7bf);
        keyLight.intensity = 2.25;

        rimLight.color.setHex(0xf0cc7f);
        rimLight.intensity = 1.18;

        coreLight.intensity = 3.0;
        commsLight.intensity = 2.0;

        deckMat.map = darkDeckTex;
        deckMat.color.setHex(0xffffff);
        deckMat.needsUpdate = true;

        titaniumDarkMat.color.setHex(0x0f172a);
        titaniumMidMat.color.setHex(0x1b2846);
        champagneAlloyMat.color.setHex(0xe8dcc8);
        groundGlowMat.opacity = 0.85;

        deepStarMat.opacity = 0.9;
        heroStarMat.opacity = 0.96;

        for (const sw of signalWaves) {
          sw.mat.color.setHex(0xf6d586);
          sw.mat.blending = THREE.AdditiveBlending;
          sw.mat.needsUpdate = true;
        }
        for (const ss of shootingStars) {
          ss.headMat.color.setHex(0xfffaf0);
          ss.haloMat.color.setHex(0xf6d586);
          ss.haloMat.blending = THREE.AdditiveBlending;
          ss.trailMat.color.setHex(0xf4cf7e);
          ss.trailMat.blending = THREE.AdditiveBlending;
          ss.haloMat.needsUpdate = true;
          ss.trailMat.needsUpdate = true;
        }
      } else {
        scene.background = new THREE.Color(0xf3ece0);
        scene.fog = new THREE.FogExp2(0xf3ece0, 0.015);
        scene.environmentIntensity = 0.92;

        hemiLight.color.setHex(0xffffff);
        hemiLight.groundColor.setHex(0xc8b59b);
        hemiLight.intensity = 1.45;

        keyLight.color.setHex(0xfff5e4);
        keyLight.intensity = 2.35;

        rimLight.color.setHex(0x7c98c2);
        rimLight.intensity = 0.65;

        coreLight.intensity = 1.5;
        commsLight.intensity = 1.0;

        deckMat.map = lightDeckTex;
        deckMat.color.setHex(0xffffff);
        deckMat.needsUpdate = true;

        titaniumDarkMat.color.setHex(0x16223d);
        titaniumMidMat.color.setHex(0x253659);
        champagneAlloyMat.color.setHex(0xf5ede0);
        groundGlowMat.opacity = 0.42;

        // Tasteful soft daytime star attenuation + brushed-gold meteor tint so Light Mode stays crisp
        deepStarMat.opacity = 0.14;
        heroStarMat.opacity = 0.22;

        for (const sw of signalWaves) {
          sw.mat.color.setHex(0xb88628);
          sw.mat.blending = THREE.NormalBlending;
          sw.mat.needsUpdate = true;
        }
        for (const ss of shootingStars) {
          ss.headMat.color.setHex(0xb88628);
          ss.haloMat.color.setHex(0xc89634);
          ss.haloMat.blending = THREE.NormalBlending;
          ss.trailMat.color.setHex(0xb88628);
          ss.trailMat.blending = THREE.NormalBlending;
          ss.haloMat.needsUpdate = true;
          ss.trailMat.needsUpdate = true;
        }
      }
    };
    applyTheme(themeRef.current);
    applyThemeRef.current = applyTheme;

    // =========================================================================
    // 4-PHASE ANIMATION LIFECYCLE STATE MACHINE + CAMERA GLIDE & IDLE BREATHING
    // =========================================================================
    const animMachine = createDioramaAnimMachine();
    if (activeZoneRef.current) {
      setActiveAnimZone(animMachine, activeZoneRef.current, disable3DMotion);
    }

    const overviewBasePos = new THREE.Vector3(
      ...getZoneCameraPose("overview", currentTier()).position
    );
    const overviewBaseTarget = new THREE.Vector3(
      ...getZoneCameraPose("overview", currentTier()).target
    );
    let userOrbited = false;
    let breathBlend = activeZoneRef.current === null && !disable3DMotion ? 1 : 0;
    let breathTime = 0;

    const triggerShootingStarNearAntenna = () => {
      // Immediately launch twin shooting stars across the antenna sky quadrant when entering Comms Relay
      if (shootingStars[0]) {
        shootingStars[0].timer = 0.08;
      }
      if (shootingStars[1]) {
        shootingStars[1].timer = 0.0;
      }
    };

    syncActiveZoneAnimRef.current = (zone) => {
      setActiveAnimZone(animMachine, zone, disable3DMotion);
      if (zone === "courtyard" && !disable3DMotion) {
        triggerShootingStarNearAntenna();
      }
    };

    const glide = {
      active: false,
      startTime: 0,
      duration: 740,
      fromPos: new THREE.Vector3(),
      toPos: new THREE.Vector3(),
      fromTarget: new THREE.Vector3(),
      toTarget: new THREE.Vector3(),
    };

    const triggerGlide = (focus: DioramaZoneId | "overview") => {
      const tier = currentTier();
      const ovPose = getZoneCameraPose("overview", tier);
      overviewBasePos.set(...ovPose.position);
      overviewBaseTarget.set(...ovPose.target);

      const pose = getZoneCameraPose(focus, tier);
      glide.fromPos.copy(camera.position);
      glide.toPos.set(...pose.position);
      glide.fromTarget.copy(controls.target);
      glide.toTarget.set(...pose.target);
      glide.startTime = performance.now();
      glide.active = true;

      if (focus === "overview") {
        userOrbited = false;
        breathBlend = 0;
        breathTime = 0;
      }
    };
    triggerCameraGlideRef.current = triggerGlide;

    const onControlStart = () => {
      glide.active = false;
      userOrbited = true;
    };
    controls.addEventListener("start", onControlStart);

    // =========================================================================
    // RAYCASTING (Hover highlight + Click to select zone)
    // =========================================================================
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let pointerDownX = 0;
    let pointerDownY = 0;
    let lastRaycastMs = 0;

    const pickZone = (clientX: number, clientY: number): DioramaZoneId | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return null;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0) {
        return (hits[0].object.userData.zoneId as DioramaZoneId) ?? null;
      }
      return null;
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastRaycastMs < 36) return;
      lastRaycastMs = now;
      const hit = pickZone(e.clientX, e.clientY);
      if (hit !== hoveredZoneRef.current) {
        hoveredZoneRef.current = hit;
        setHoveredZone(hit);
        renderer.domElement.style.cursor = hit ? "pointer" : "grab";
      }
    };

    const onPointerLeave = () => {
      if (hoveredZoneRef.current !== null) {
        hoveredZoneRef.current = null;
        setHoveredZone(null);
        renderer.domElement.style.cursor = "grab";
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
      if (!hoveredZoneRef.current) {
        renderer.domElement.style.cursor = "grabbing";
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(
        e.clientX - pointerDownX,
        e.clientY - pointerDownY
      );
      renderer.domElement.style.cursor = hoveredZoneRef.current
        ? "pointer"
        : "grab";
      if (dist <= 6) {
        const hit = pickZone(e.clientX, e.clientY);
        if (hit) {
          onSelectZoneRef.current(hit);
        }
      }
    };

    renderer.domElement.style.cursor = "grab";
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerleave", onPointerLeave);
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    // =========================================================================
    // DEFERRED RESIZE OBSERVER (3-Tier Responsive Camera Reframing)
    // =========================================================================
    let pendingW = 0;
    let pendingH = 0;
    let hasPendingResize = false;

    let lastTier = currentTier();
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.floor(entry.contentRect.width);
      const h = Math.floor(entry.contentRect.height);
      if (w > 0 && h > 0) {
        pendingW = w;
        pendingH = h;
        hasPendingResize = true;
        const nextTier = getViewportTier(w);
        if (nextTier !== lastTier) {
          lastTier = nextTier;
          triggerGlide(activeZoneRef.current ?? "overview");
        }
      }
    });
    ro.observe(container);

    // =========================================================================
    // RENDER LOOP WITH 4-PHASE ANIMATION LIFECYCLE, STARFIELD & FENCE PACING
    // =========================================================================
    const projVec = new THREE.Vector3();
    const starPos = new THREE.Vector3();
    const starNextPos = new THREE.Vector3();
    const starDir = new THREE.Vector3();
    const forwardZ = new THREE.Vector3(0, 0, 1);
    const starQuat = new THREE.Quaternion();

    // Integrated rotational accumulators (prevents any phase jump during speed bursts!)
    let coreSpin = 0;
    let vaultSpin = 0;
    let gyroOuterSpin = 0;
    let gyroMidSpin = 0;
    let gyroInnerSpin = 0;
    let dishSweepPhase = 0;
    let lastReportedPhase: ModuleAnimPhase | null = null;
    const cartridgeElevations = [0, 0, 0, 0];

    let rafId = 0;
    let disposed = false;
    let prevNow = performance.now();
    let elapsed = 0;

    const afterDraw = (onComplete: () => void) => {
      if (!isSoftwareGl) {
        rafId = requestAnimationFrame(onComplete);
        return;
      }
      const gl = renderer.getContext();
      if (gl instanceof WebGL2RenderingContext) {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (sync) {
          gl.flush();
          const poll = () => {
            if (disposed) {
              gl.deleteSync(sync);
              return;
            }
            const status = gl.clientWaitSync(sync, 0, 0);
            if (
              status === gl.ALREADY_SIGNALED ||
              status === gl.CONDITION_SATISFIED ||
              status === gl.WAIT_FAILED
            ) {
              gl.deleteSync(sync);
              rafId = requestAnimationFrame(onComplete);
            } else {
              rafId = requestAnimationFrame(poll);
            }
          };
          rafId = requestAnimationFrame(poll);
          return;
        }
      }
      rafId = requestAnimationFrame(onComplete);
    };

    const evalQuadBezier = (
      a: THREE.Vector3,
      b: THREE.Vector3,
      c: THREE.Vector3,
      t: number,
      out: THREE.Vector3
    ) => {
      const inv = 1 - t;
      out.set(
        inv * inv * a.x + 2 * inv * t * b.x + t * t * c.x,
        inv * inv * a.y + 2 * inv * t * b.y + t * t * c.y,
        inv * inv * a.z + 2 * inv * t * b.z + t * t * c.z
      );
    };

    const drawFrame = () => {
      if (disposed) return;

      const now = performance.now();
      const dt = Math.min((now - prevNow) / 1000, 0.08);
      prevNow = now;
      elapsed += dt;

      if (hasPendingResize) {
        hasPendingResize = false;
        renderer.setSize(pendingW, pendingH, false);
        camera.aspect = pendingW / pendingH;
        camera.updateProjectionMatrix();
      }

      // Advance pure 4-phase animation state machine for all 5 zones
      stepDioramaAnimMachine(animMachine, dt, disable3DMotion);

      // Expose headline animation phase on stage DOM (only mutates on phase changes, 0 re-renders)
      const headlinePhase = getOverallAnimationPhase(
        animMachine,
        activeZoneRef.current
      );
      if (headlinePhase !== lastReportedPhase) {
        lastReportedPhase = headlinePhase;
        if (stageRef.current) {
          stageRef.current.dataset.animPhase = headlinePhase;
        }
      }

      // Camera glide vs. smooth idle overview floating camera
      if (glide.active) {
        const t = Math.min((now - glide.startTime) / glide.duration, 1);
        const ease = 1 - Math.pow(1 - t, 3);
        camera.position.lerpVectors(glide.fromPos, glide.toPos, ease);
        controls.target.lerpVectors(glide.fromTarget, glide.toTarget, ease);
        if (t >= 1) {
          glide.active = false;
        }
      } else if (
        activeZoneRef.current === null &&
        !userOrbited &&
        !disable3DMotion
      ) {
        // Silky, clearly visible cinematic overview camera floating loop (yields immediately on user drag)
        breathTime += dt;
        breathBlend += (1 - breathBlend) * (1 - Math.exp(-2.2 * dt));
        const [bx, by, bz] = computeOverviewBreathOffset(breathTime);
        camera.position.set(
          overviewBasePos.x + bx * breathBlend,
          overviewBasePos.y + by * breathBlend,
          overviewBasePos.z + bz * breathBlend
        );
        controls.target.set(
          overviewBaseTarget.x,
          overviewBaseTarget.y + Math.sin(breathTime * 0.62) * 0.14 * breathBlend,
          overviewBaseTarget.z
        );
      }

      controls.update();

      const stAtelier = animMachine.atelier;
      const stGallery = animMachine.gallery;
      const stArchive = animMachine.archive;
      const stFoundry = animMachine.foundry;
      const stCourtyard = animMachine.courtyard;
      const isDark = themeRef.current === "dark";

      // =====================================================================
      // 1. DEEP COSMIC STARFIELD + SHOOTING STARS AROUND THE ANTENNA
      // =====================================================================
      if (!disable3DMotion) {
        starDome.rotation.y = elapsed * 0.015;
        const baseDeepOp = isDark ? 0.84 : 0.14;
        const baseHeroOp = isDark ? 0.9 : 0.22;
        deepStarMat.opacity = baseDeepOp + Math.sin(elapsed * 1.4) * (isDark ? 0.1 : 0.03);
        heroStarMat.opacity = baseHeroOp + Math.sin(elapsed * 2.8 + 1.1) * (isDark ? 0.12 : 0.04);

        const starThemeGain = isDark ? 1.0 : 0.72;
        for (const ss of shootingStars) {
          ss.timer = (ss.timer + dt) % ss.cycleDuration;
          if (ss.timer <= ss.activeDuration) {
            const u = ss.timer / ss.activeDuration;
            const easedU = u * u * (3 - 2 * u);
            evalQuadBezier(ss.start, ss.control, ss.end, easedU, starPos);
            evalQuadBezier(
              ss.start,
              ss.control,
              ss.end,
              Math.min(easedU + 0.025, 1),
              starNextPos
            );

            ss.group.visible = true;
            ss.group.position.copy(starPos);

            starDir.subVectors(starNextPos, starPos).normalize();
            if (starDir.lengthSq() > 0.0001) {
              starQuat.setFromUnitVectors(forwardZ, starDir);
              ss.group.quaternion.copy(starQuat);
            }

            const alpha = Math.sin(u * Math.PI) * starThemeGain;
            ss.headMat.opacity = Math.min(1, alpha * 1.3);
            ss.haloMat.opacity = alpha * 0.98;
            ss.trailMat.opacity = alpha * 0.92;
            const streakStretch = 0.72 + Math.sin(u * Math.PI) * 0.6;
            ss.group.scale.set(1, 1, streakStretch);
          } else {
            ss.group.visible = false;
          }
        }
      }

      // =====================================================================
      // 2. ISLAND MAG-LEV IDLE + CONDUIT DATA PACKETS + AMBIENT MOTES
      // =====================================================================
      if (!disable3DMotion) {
        islandRoot.position.y = Math.sin(elapsed * 1.15) * 0.13;

        const thrustScale = 1 + Math.sin(elapsed * 3.2) * 0.15;
        for (const tr of thrusterRings) {
          tr.scale.set(thrustScale, thrustScale, 1);
        }

        // Optical data packets accelerate vividly into whichever module is entering/inspecting!
        for (const pkt of dataPackets) {
          const zSt = animMachine[pkt.zoneId];
          const speedMul = 1 + zSt.inspect * 1.15 + zSt.burst * 2.6;
          pkt.progress = (pkt.progress + dt * pkt.speed * speedMul) % 1;
          const u = pkt.reverse ? 1 - pkt.progress : pkt.progress;
          pkt.mesh.position.lerpVectors(pkt.start, pkt.end, u);
          const pktScale = 1 + zSt.burst * 0.75 + zSt.inspect * 0.3;
          pkt.mesh.scale.set(pktScale, pktScale, pktScale);
        }

        pylonCrystals.forEach((c, idx) => {
          c.rotation.y = elapsed * 2.1 + idx;
          c.position.y = 0.84 + Math.sin(elapsed * 2.6 + idx * 1.4) * 0.11;
        });

        for (const m of ambientMotes) {
          const u = (elapsed * m.speed + m.phase) % 1;
          m.mesh.position.y = -0.3 + u * m.heightSpan;
          m.mesh.position.x =
            m.baseX + Math.sin(elapsed * 1.1 + m.phase * 6) * 0.18;
          m.mesh.rotation.y = elapsed * 1.8;
          const fade = Math.sin(u * Math.PI);
          m.mesh.scale.setScalar(0.65 + fade * 0.85);
        }
      }

      // =====================================================================
      // 3. BESPOKE 5-MODULE CHOREOGRAPHY (IDLE -> ENTERING -> INSPECTING -> EXITING)
      // =====================================================================

      // --- ZONE 01: COMMAND CORE (atelier) ---
      {
        const u = stAtelier.unfold;
        const b = stAtelier.burst;
        const ins = stAtelier.inspect;

        coreSpin += dt * (1.35 + b * 5.2 + ins * 1.75);
        const bobAmp = 0.095 + ins * 0.065;
        coreHoloGroup.position.y =
          1.05 + u * 0.52 + b * 0.22 + Math.sin(elapsed * 2.1) * bobAmp;
        const holoScale = 1 + u * 0.16 + b * 0.24;
        coreHoloGroup.scale.setScalar(holoScale);

        coreCrystal.rotation.y = coreSpin * 0.95;
        coreCrystal.rotation.x = coreSpin * 0.55;
        coreCage.rotation.y = -coreSpin * 0.68;
        coreCage.rotation.z = coreSpin * 0.42;
        coreRingA.rotation.z = coreSpin * 0.9;
        coreRingA.rotation.y = Math.sin(elapsed * 1.1) * 0.35 * ins;
        coreRingB.rotation.z = -coreSpin * 0.72;
        coreRingB.rotation.x = -Math.PI / 3.1 + Math.cos(elapsed * 1.3) * 0.28 * ins;

        holoBeamMat.opacity = 0.16 + u * 0.22 + b * 0.32 + Math.sin(elapsed * 3.2) * 0.04 * ins;
        const coneScale = 1 + u * 0.34 + b * 0.2;
        holoCone.scale.set(coneScale, 1 + u * 0.22, coneScale);

        // 3 curved cockpit HUD screens flare wide outward on entering & orbit actively during inspecting!
        cockpitScreens.forEach((scr, idx) => {
          const baseAng = cockpitAngles[idx];
          const inspectOrbit = Math.sin(elapsed * 1.45 + idx * 0.8) * 0.38 * ins;
          const ang = baseAng * (1 + u * 0.34) + inspectOrbit;
          const r = 0.88 + u * 0.42 + b * 0.14;
          const scrBob =
            Math.sin(elapsed * (2.2 + ins * 1.1) + idx * 1.2) * (0.055 + ins * 0.065);
          scr.position.set(
            Math.sin(ang) * r,
            0.72 + u * 0.34 + scrBob,
            -Math.cos(ang) * r
          );
          scr.rotation.y = -ang;
          const sc = 1 + u * 0.18 + b * 0.12;
          scr.scale.set(sc, sc, 1);
        });
      }

      // --- ZONE 02: HOLO-SHOWCASE (gallery) ---
      {
        const u = stGallery.unfold;
        const b = stGallery.burst;
        const ins = stGallery.inspect;

        galleryBeamMat.opacity =
          0.08 + u * 0.28 + b * 0.3 + Math.sin(elapsed * 3.4) * 0.05 * ins;
        galleryHoloSlabs.forEach((slab, idx) => {
          const staggerDelay = idx * 0.08;
          const localU = Math.max(0, Math.min(1.18, u * 1.12 - staggerDelay));
          const bob =
            Math.sin(elapsed * (1.9 + ins * 1.1) + idx * 1.45) *
            (0.08 + ins * 0.075);
          slab.position.y = 0.76 + localU * 0.46 + b * 0.14 + bob;
          slab.rotation.y =
            (idx - 1) * (-0.16 * (1 - u * 0.5)) +
            Math.sin(elapsed * 1.6 + idx * 1.1) * 0.12 * ins;
          slab.rotation.x = Math.sin(elapsed * 1.4 + idx) * 0.06 * ins;
          const sc = 1 + localU * 0.17 + b * 0.1;
          slab.scale.set(sc, sc, 1);

          const beam = gallerySlabBeams[idx];
          if (beam) {
            beam.scale.y = 1 + localU * 0.65;
            beam.position.y = 0.54 + localU * 0.26;
          }
        });

        galleryEqBars.forEach((bar, idx) => {
          const speed = 3.2 + ins * 2.2 + b * 5.0;
          const wave = 0.5 + 0.5 * Math.sin(elapsed * speed + idx * 0.9);
          const sweepBoost = b * (0.5 + 0.5 * Math.sin(b * Math.PI - idx * 0.4));
          const h =
            0.3 + (0.72 + ins * 0.45) * wave + Math.max(0, sweepBoost) * 0.55;
          bar.scale.y = h;
          bar.position.y = 0.2 + h * 0.2;
        });
      }

      // --- ZONE 03: DATA VAULT (archive) ---
      {
        const u = stArchive.unfold;
        const b = stArchive.burst;
        const ins = stArchive.inspect;

        // 5 stacked server blades separate dramatically to reveal glowing golden optical cores!
        for (const tierObj of vaultBlades) {
          const expandY = u * (tierObj.tier * 0.18) + b * (tierObj.tier * 0.045);
          const inspectWave =
            Math.sin(elapsed * 2.8 + tierObj.tier * 0.85) * 0.042 * ins;
          tierObj.blade.position.y = tierObj.baseY + expandY + inspectWave;
          tierObj.optGap.position.y =
            tierObj.baseY + 0.15 + expandY + inspectWave;
          tierObj.optGap.scale.y = 1 + u * 1.85 + b * 2.4 + Math.sin(elapsed * 3.5 + tierObj.tier) * 0.35 * ins;
        }

        vaultSpin += dt * (1.05 + b * 5.2 + ins * 2.1);
        vaultOrbitGroup.rotation.y = vaultSpin;
        vaultOrbitGroup.position.y =
          1.72 + u * 0.72 + b * 0.16 + Math.sin(elapsed * 2.2) * 0.06 * ins;
        vaultOrbitGroup.rotation.x = 0.28 + u * 0.32 + Math.sin(elapsed * 1.4) * 0.08 * ins;

        // 4 CV Holo-Cartridges fan upward & selected track floats high with continuous showcase swivel!
        const selectedIdx = getResumeTrackIndex(selectedTrackIdRef.current);
        cvCartridges.forEach((cart, idx) => {
          const isSelectedTrack = idx === selectedIdx;
          const targetTrackLift = isSelectedTrack ? 1 : 0;
          cartridgeElevations[idx] +=
            (targetTrackLift - cartridgeElevations[idx]) *
            (1 - Math.exp(-7.5 * dt));
          const sel = cartridgeElevations[idx];

          const bob =
            Math.sin(elapsed * (2.5 + ins * 1.3) + idx * 1.0) *
            (0.075 + ins * 0.05);
          cart.group.position.x = cart.baseX * (1 + u * 0.22);
          cart.group.position.y =
            cart.baseY + u * 0.32 + b * 0.14 + sel * (0.12 + u * 0.24) + bob;
          cart.group.position.z = 0.68 + sel * (0.06 + u * 0.14);
          cart.group.rotation.x = -0.14 * (1 - sel * u);
          cart.group.rotation.y =
            isSelectedTrack ? Math.sin(elapsed * 2.2) * (0.28 + ins * 0.38) : 0;
          const sc = 1 + u * 0.1 + sel * (0.08 + u * 0.18);
          cart.group.scale.setScalar(sc);

          const desiredMat = isSelectedTrack ? goldMetalMat : holoGlassMat;
          if (cart.cardBody.material !== desiredMat) {
            cart.cardBody.material = desiredMat;
          }
        });
      }

      // --- ZONE 04: CLOUD REACTOR (foundry) ---
      {
        const u = stFoundry.unfold;
        const b = stFoundry.burst;
        const ins = stFoundry.inspect;

        const speedFactor = 1.35 + b * 6.0 + ins * 2.2;
        gyroOuterSpin += dt * 0.58 * speedFactor;
        gyroMidSpin += dt * 0.78 * speedFactor;
        gyroInnerSpin += dt * 1.05 * speedFactor;

        reactorRoot.position.y =
          1.24 + u * 0.38 + b * 0.15 + Math.sin(elapsed * 2.4) * 0.06 * ins;
        ringOuter.rotation.y = gyroOuterSpin;
        ringOuter.rotation.x = Math.sin(gyroOuterSpin * 0.75) * (0.28 + u * 0.32);
        ringMid.rotation.z = -gyroMidSpin;
        ringInner.rotation.x = gyroInnerSpin;
        reactorCore.rotation.y = gyroInnerSpin * 1.45;

        const corePulse =
          Math.sin(elapsed * (3.2 + ins * 2.2)) * (0.11 + ins * 0.09);
        reactorCore.scale.setScalar(1 + u * 0.24 + b * 0.38 + corePulse);

        // Satellites expand orbital radius wide and orbit rapidly during entering/inspecting
        const satRadius = 0.76 + u * 0.46 + b * 0.2;
        for (const satObj of satellites) {
          satObj.pivot.rotation.y +=
            dt * satObj.speed * (1.2 + b * 4.5 + ins * 1.8);
          satObj.sat.position.x = satRadius;
          satObj.sat.scale.setScalar(1 + u * 0.28 + b * 0.35);
        }

        // Flanking cryo-pylon cooling fins spread visibly upward and pulse
        for (const finObj of cryoFins) {
          const finPulse = Math.sin(elapsed * 3.0 + finObj.finIndex * 0.8) * 0.018 * ins;
          finObj.mesh.position.y =
            finObj.baseY + u * (finObj.finIndex * 0.065) + b * 0.035 + finPulse;
        }
      }

      // --- ZONE 05: COMMS RELAY (courtyard) ---
      {
        const u = stCourtyard.unfold;
        const b = stCourtyard.burst;
        const ins = stCourtyard.inspect;

        dishSweepPhase += dt * (1.05 + b * 2.8 + ins * 0.95);
        dishGimbal.rotation.y = Math.sin(dishSweepPhase) * (0.76 + ins * 0.28);
        // Dish tilts skyward toward the passing shooting stars when active
        dishGimbal.rotation.x = -u * 0.36 - b * 0.18;

        for (const sw of signalWaves) {
          const waveSpeed = 0.62 + b * 1.8 + ins * 0.85;
          sw.progress = (sw.progress + dt * waveSpeed) % 1;
          const p = sw.progress;
          const sc = 0.7 + p * (3.2 + u * 1.45 + b * 0.95);
          sw.mesh.scale.set(sc, sc, 1);
          sw.mesh.position.y = 1.44 + p * (0.9 + u * 0.55);
          sw.mat.opacity = Math.min(0.98, (1 - p) * (0.76 + u * 0.24 + b * 0.2));
        }

        const tipScale = 1 + u * 0.35 + b * 0.55 + Math.sin(elapsed * 5.0) * 0.14 * ins;
        for (const tip of commsAntTips) {
          tip.scale.setScalar(tipScale);
        }
      }

      // --- RESIDENT ENGINEER: ASTRONAUT DACHSHUND WORKING AROUND PLATFORM ---
      const dachshundKinematics = stepDachshund(
        dachshundState,
        dt,
        activeZoneRef.current
      );
      dachshund.update(dachshundKinematics, elapsed, isDark);

      // =====================================================================
      // 4. LIGHTING BREATHING + PER-ZONE SELECTION RINGS & DUAL SHOCKWAVE PULSES
      // =====================================================================
      const baseCoreIntensity = isDark ? 3.0 : 1.5;
      coreLight.intensity =
        baseCoreIntensity +
        stAtelier.unfold * 1.4 +
        stAtelier.burst * 2.4 +
        Math.sin(elapsed * 2.4) * 0.45;

      const baseCommsIntensity = isDark ? 2.0 : 1.0;
      commsLight.intensity =
        baseCommsIntensity + stCourtyard.unfold * 1.2 + stCourtyard.burst * 1.9;

      for (const zone of DIORAMA_ZONES) {
        const ringMat = zoneRingMats.get(zone.id);
        const zSt = animMachine[zone.id];
        if (ringMat) {
          const isActive = activeZoneRef.current === zone.id;
          const isHovered = hoveredZoneRef.current === zone.id;
          const targetEmissive = isActive
            ? 1.5 + zSt.burst * 1.8
            : isHovered
              ? 0.85
              : 0.25;
          const targetOpacity = isActive ? 0.98 : isHovered ? 0.9 : 0.55;
          ringMat.emissiveIntensity +=
            (targetEmissive - ringMat.emissiveIntensity) * 0.18;
          ringMat.opacity += (targetOpacity - ringMat.opacity) * 0.18;
        }

        // Dual Staggered Golden Energy Shockwave Rings (Ring 1 fires on click, Ring 2 fires as camera arrives!)
        const pulse = zonePulseRings.get(zone.id);
        if (pulse) {
          if (zSt.phase === "entering" && zSt.pulseProgress < 1) {
            // Wave 1: 0.0 -> 0.72
            const p1 = Math.min(zSt.pulseProgress / 0.72, 1);
            if (p1 < 1) {
              const e1 = 1 - Math.pow(1 - p1, 2.2);
              pulse.mesh.visible = true;
              const sc1 = 0.52 + e1 * 2.25;
              pulse.mesh.scale.set(sc1, sc1, 1);
              pulse.mesh.position.y = 0.045 + p1 * 0.34;
              pulse.mat.opacity =
                Math.sin(p1 * Math.PI) * (isDark ? 0.95 : 0.72);
            } else {
              pulse.mesh.visible = false;
            }

            // Wave 2: 0.28 -> 1.0 (arrives right in close-up!)
            const p2 = Math.max(0, Math.min((zSt.pulseProgress - 0.28) / 0.72, 1));
            if (p2 > 0 && p2 < 1) {
              const e2 = 1 - Math.pow(1 - p2, 2.2);
              pulse.mesh2.visible = true;
              const sc2 = 0.58 + e2 * 2.05;
              pulse.mesh2.scale.set(sc2, sc2, 1);
              pulse.mesh2.position.y = 0.075 + p2 * 0.42;
              pulse.mat2.opacity =
                Math.sin(p2 * Math.PI) * (isDark ? 0.88 : 0.65);
            } else {
              pulse.mesh2.visible = false;
            }
          } else if (zSt.phase === "exiting" && zSt.exitPulse < 1) {
            const ep = zSt.exitPulse;
            pulse.mesh.visible = true;
            const sc = 1.65 - ep * 1.1;
            pulse.mesh.scale.set(sc, sc, 1);
            pulse.mesh.position.y = 0.045 + (1 - ep) * 0.18;
            pulse.mat.opacity = Math.sin(ep * Math.PI) * (isDark ? 0.55 : 0.38);
            pulse.mesh2.visible = false;
          } else {
            pulse.mesh.visible = false;
            pulse.mat.opacity = 0;
            pulse.mesh2.visible = false;
            pulse.mat2.opacity = 0;
          }
        }
      }

      renderer.render(scene, camera);

      // Project the 5 zone anchors to 2D viewport coordinates (synced with island hover!)
      const viewW = renderer.domElement.clientWidth || initialW;
      const viewH = renderer.domElement.clientHeight || initialH;
      const hoverY = islandRoot.position.y;

      for (const zone of DIORAMA_ZONES) {
        const el = pinRefs.current[zone.id];
        if (!el) continue;
        projVec.set(zone.anchor[0], zone.anchor[1] + hoverY, zone.anchor[2]);
        projVec.project(camera);

        if (projVec.z > 1) {
          el.style.opacity = "0";
          el.style.pointerEvents = "none";
          continue;
        }

        const sx = (projVec.x * 0.5 + 0.5) * viewW;
        const sy = (-projVec.y * 0.5 + 0.5) * viewH;

        const isFocusedMode = activeZoneRef.current !== null;
        const isClippedAtEdge =
          isFocusedMode &&
          (sx < 56 || sx > viewW - 56 || sy < 36 || sy > viewH - 20);

        if (isClippedAtEdge) {
          el.style.opacity = "0";
          el.style.pointerEvents = "none";
          continue;
        }

        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
        el.style.opacity = "";
        el.style.pointerEvents = "";
      }

      afterDraw(drawFrame);
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    setWebglReady(true);
    drawFrame();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.removeEventListener("start", onControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerleave", onPointerLeave);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);

      darkDeckTex.dispose();
      lightDeckTex.dispose();
      holoTex0.dispose();
      holoTex1.dispose();
      holoTex2.dispose();
      groundGlowTex.dispose();
      starSpriteTex.dispose();
      shootingTrailTex.dispose();
      envTarget.dispose();
      dachshund.dispose();

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        } else if (obj instanceof THREE.Sprite) {
          obj.material.dispose();
        }
      });

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={stageRef}
      className="relative h-full w-full overflow-hidden select-none"
      data-testid="isometric-diorama-stage"
      data-webgl-ready={webglReady ? "true" : "false"}
      data-active-zone={activeZone ?? "overview"}
      data-anim-phase="idle"
    >
      <div
        ref={containerRef}
        className="h-full w-full"
        aria-label={
          locale === "es"
            ? "Diorama tecnológico 3D interactivo del portafolio de Rolando Alvarez"
            : "Interactive futuristic 3D tech diorama of Rolando Alvarez's portfolio"
        }
      />

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {DIORAMA_ZONES.map((zone) => {
          const isActive = activeZone === zone.id;
          const isHovered = hoveredZone === zone.id;
          const isDimmed = activeZone !== null && !isActive;
          const label = zone.copy[locale].pinLabel;

          return (
            <button
              key={zone.id}
              ref={(node) => {
                pinRefs.current[zone.id] = node;
              }}
              type="button"
              data-testid={`zone-pin-${zone.id}`}
              aria-pressed={isActive}
              onClick={() => onSelectZone(zone.id)}
              onMouseEnter={() => {
                hoveredZoneRef.current = zone.id;
                setHoveredZone(zone.id);
              }}
              onMouseLeave={() => {
                if (hoveredZoneRef.current === zone.id) {
                  hoveredZoneRef.current = null;
                  setHoveredZone(null);
                }
              }}
              className={`pointer-events-auto absolute top-0 left-0 flex flex-col items-center transition-opacity duration-200 focus-visible:outline-none ${
                isDimmed ? "opacity-45 hover:opacity-100" : "opacity-100"
              }`}
              style={{
                willChange: "transform",
              }}
            >
              <span
                className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-1 text-xs font-medium whitespace-nowrap shadow-sm transition-colors duration-200 ${
                  isActive
                    ? "border-[#a67923] bg-[#a67923] text-[#faf6ee] dark:border-[#e8c47a] dark:bg-[#d4a853] dark:text-[#090e1c]"
                    : isHovered
                      ? "border-[#a67923]/60 bg-[#faf6ee] text-[#0e172a] dark:border-[#d4a853]/70 dark:bg-[#141f38] dark:text-[#f3ead8]"
                      : "border-[#0e172a]/16 bg-[#faf6ee]/95 text-[#0e172a] dark:border-[#e8dcc8]/20 dark:bg-[#0f1629]/95 dark:text-[#f3ead8]"
                }`}
              >
                <span
                  className={`font-mono-tabular text-[10px] ${
                    isActive
                      ? "text-[#faf6ee]/85 dark:text-[#090e1c]/80"
                      : "text-[#a67923] dark:text-[#d4a853]"
                  }`}
                >
                  {zone.code}
                </span>
                <span>{label}</span>
              </span>
              <span
                aria-hidden="true"
                className={`h-3 w-px transition-colors ${
                  isActive
                    ? "bg-[#a67923] dark:bg-[#e8c47a]"
                    : "bg-[#0e172a]/28 dark:bg-[#d4a853]/45"
                }`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
