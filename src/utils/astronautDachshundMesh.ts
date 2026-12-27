import * as THREE from "three";
import type { DachshundKinematics } from "./astronautDachshundLogic";

export interface AstronautDachshundHandle {
  root: THREE.Group;
  update: (
    kinematics: DachshundKinematics,
    elapsed: number,
    isDark: boolean
  ) => void;
  dispose: () => void;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.08,
    size / 2,
    size / 2,
    size * 0.48
  );
  grad.addColorStop(0, "rgba(4, 7, 16, 0.56)");
  grad.addColorStop(0.55, "rgba(4, 7, 16, 0.26)");
  grad.addColorStop(1, "rgba(4, 7, 16, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWorkTabletTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 180;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "rgba(11, 18, 36, 0.92)";
  ctx.fillRect(0, 0, w, h);

  // Outer technical border
  ctx.strokeStyle = "#f0ca78";
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, w - 8, h - 8);

  // Top header bar
  ctx.fillStyle = "rgba(212, 168, 83, 0.24)";
  ctx.fillRect(10, 10, w - 20, 26);

  // Tiny paw-print operator emblem on top-left
  ctx.fillStyle = "#f5d78e";
  ctx.beginPath();
  ctx.arc(28, 25, 5.5, 0, Math.PI * 2);
  ctx.fill();
  const toes: [number, number][] = [
    [21, 18],
    [26, 15.5],
    [31, 15.5],
    [35.5, 18.5],
  ];
  for (const [tx, ty] of toes) {
    ctx.beginPath();
    ctx.arc(tx, ty, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Header status blocks
  ctx.fillStyle = "#f4e6c4";
  ctx.fillRect(46, 19, 86, 6);
  ctx.fillStyle = "#62e2b8";
  ctx.fillRect(w - 58, 17, 38, 10);

  // Live telemetry waveform grid
  ctx.strokeStyle = "rgba(212, 168, 83, 0.22)";
  ctx.lineWidth = 1;
  for (let gx = 16; gx < w - 16; gx += 24) {
    ctx.beginPath();
    ctx.moveTo(gx, 46);
    ctx.lineTo(gx, 114);
    ctx.stroke();
  }
  for (let gy = 48; gy <= 114; gy += 22) {
    ctx.beginPath();
    ctx.moveTo(16, gy);
    ctx.lineTo(w - 16, gy);
    ctx.stroke();
  }

  // Bright gold telemetry wave
  ctx.strokeStyle = "#f8d886";
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 18; x <= w - 18; x += 6) {
    const t = (x - 18) / (w - 36);
    const y =
      80 -
      Math.sin(t * Math.PI * 4.2) * 18 -
      Math.cos(t * Math.PI * 9.0) * 6;
    if (x === 18) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Diagnostic progress bars at bottom
  const barWidths = [156, 192, 128];
  barWidths.forEach((bw, idx) => {
    const by = 128 + idx * 14;
    ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
    ctx.fillRect(16, by, w - 32, 7);
    ctx.fillStyle = idx === 1 ? "#62e2b8" : "#e8c068";
    ctx.fillRect(16, by, bw, 7);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds an articulated, multi-part procedural 3D Astronaut Dachshund
 * (Perro Salchicha Astronauta) in champagne-white spacesuit + brushed gold hardware
 * + clear glass bubble helmet + chestnut dachshund head & floppy ears + PLSS backpack
 * + floating holographic work clipboard, sweeping scanner cone, and mini space wrench.
 *
 * Pivot: bottom-center flush at y = 0.0, facing +Z.
 */
export function buildAstronautDachshund(
  isSoftwareGl: boolean
): AstronautDachshundHandle {
  const root = new THREE.Group();
  root.name = "astronaut-dachshund";

  const textures: THREE.Texture[] = [];
  const shadowTex = createContactShadowTexture();
  const tabletTex = createWorkTabletTexture();
  textures.push(shadowTex, tabletTex);

  // =========================================================================
  // PBR MATERIAL PALETTE (Varied roughness & metalness matching the island)
  // =========================================================================
  const suitWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf4eee4,
    roughness: 0.62,
    metalness: 0.06,
  });

  const suitSandTrimMat = new THREE.MeshStandardMaterial({
    color: 0xe3d6c1,
    roughness: 0.52,
    metalness: 0.14,
  });

  const suitNavyMat = new THREE.MeshStandardMaterial({
    color: 0x1a2540,
    roughness: 0.42,
    metalness: 0.28,
  });

  const goldHardwareMat = new THREE.MeshStandardMaterial({
    color: 0xe3b659,
    roughness: 0.2,
    metalness: 0.9,
  });

  const furChestnutMat = new THREE.MeshStandardMaterial({
    color: 0x8e4725,
    roughness: 0.82,
    metalness: 0.02,
  });

  const furEarDarkMat = new THREE.MeshStandardMaterial({
    color: 0x5c2a14,
    roughness: 0.84,
    metalness: 0.02,
  });

  const furTanAccentMat = new THREE.MeshStandardMaterial({
    color: 0xd6965d,
    roughness: 0.78,
    metalness: 0.02,
  });

  const noseEyeBlackMat = new THREE.MeshStandardMaterial({
    color: 0x141110,
    roughness: 0.1,
    metalness: 0.15,
  });

  const eyeHighlightMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
  });

  const helmetGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xecf5ff,
    transparent: true,
    opacity: isSoftwareGl ? 0.26 : 0.24,
    depthWrite: false,
    roughness: 0.05,
    metalness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  });

  const visorGoldMat = new THREE.MeshStandardMaterial({
    color: 0xf2c86c,
    roughness: 0.12,
    metalness: 0.94,
    emissive: 0x4e350d,
    emissiveIntensity: 0.28,
  });

  const beaconGoldMat = new THREE.MeshStandardMaterial({
    color: 0xffdf8e,
    emissive: 0xf0be58,
    emissiveIntensity: 1.6,
    roughness: 0.2,
    metalness: 0.2,
  });

  const statusMintMat = new THREE.MeshStandardMaterial({
    color: 0x6ae8c0,
    emissive: 0x3ec99c,
    emissiveIntensity: 1.35,
    roughness: 0.25,
    metalness: 0.1,
  });

  const thrusterGlowMat = new THREE.MeshBasicMaterial({
    color: 0xfad77e,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const tabletScreenMat = new THREE.MeshBasicMaterial({
    map: tabletTex,
    transparent: true,
    opacity: 0.94,
    side: THREE.DoubleSide,
  });

  const scannerBeamMat = new THREE.MeshBasicMaterial({
    color: 0xf4cd74,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });

  const wrenchMetalMat = new THREE.MeshStandardMaterial({
    color: 0xdbe3ee,
    roughness: 0.22,
    metalness: 0.88,
  });

  // Grounded soft radial contact shadow (prevents floating appearance)
  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.72,
  });
  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.86, 1.38),
    contactShadowMat
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.set(0, 0.008, 0.04);
  root.add(contactShadow);

  // =========================================================================
  // BODY PIVOT (Iconic long low-slung dachshund spacesuit torso)
  // =========================================================================
  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 0.255, 0);
  root.add(bodyPivot);

  // Primary elongated sausage torso
  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.146, 0.50, 10, 22),
    suitWhiteMat
  );
  torso.rotation.x = Math.PI / 2;
  torso.castShadow = !isSoftwareGl;
  torso.receiveShadow = true;
  bodyPivot.add(torso);

  // Quilted chest harness band (midnight navy)
  const chestBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.151, 0.151, 0.095, 22),
    suitNavyMat
  );
  chestBand.rotation.x = Math.PI / 2;
  chestBand.position.set(0, 0, 0.165);
  bodyPivot.add(chestBand);

  // Brushed gold waist belt + utility pouches
  const waistBelt = new THREE.Mesh(
    new THREE.TorusGeometry(0.149, 0.015, 10, 24),
    goldHardwareMat
  );
  waistBelt.position.set(0, 0, -0.02);
  bodyPivot.add(waistBelt);

  const rearBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.147, 0.012, 8, 22),
    goldHardwareMat
  );
  rearBand.position.set(0, 0, -0.225);
  bodyPivot.add(rearBand);

  // Side utility pouches on harness
  for (const sx of [-0.152, 0.152]) {
    const pouch = new THREE.Mesh(
      new THREE.BoxGeometry(0.042, 0.068, 0.092),
      suitSandTrimMat
    );
    pouch.position.set(sx, -0.01, -0.02);
    bodyPivot.add(pouch);

    const clasp = new THREE.Mesh(
      new THREE.BoxGeometry(0.048, 0.018, 0.036),
      goldHardwareMat
    );
    clasp.position.set(sx, 0.012, -0.02);
    bodyPivot.add(clasp);
  }

  // Front Chest Display & Control Module (DCM)
  const chestUnit = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.088, 0.046),
    suitNavyMat
  );
  chestUnit.position.set(0, -0.015, 0.375);
  bodyPivot.add(chestUnit);

  const chestBezel = new THREE.Mesh(
    new THREE.BoxGeometry(0.104, 0.072, 0.052),
    goldHardwareMat
  );
  chestBezel.position.set(0, -0.015, 0.375);
  bodyPivot.add(chestBezel);

  const chestLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.058, 0.022, 0.056),
    statusMintMat
  );
  chestLed.position.set(0, 0.004, 0.376);
  bodyPivot.add(chestLed);

  // =========================================================================
  // LIFE-SUPPORT BACKPACK (PLSS) + TWIN O2 TANKS + MINI THRUSTERS + ANTENNA
  // =========================================================================
  const backpack = new THREE.Group();
  backpack.position.set(0, 0.155, -0.055);
  bodyPivot.add(backpack);

  const packChassis = new THREE.Mesh(
    new THREE.BoxGeometry(0.20, 0.118, 0.31),
    suitSandTrimMat
  );
  packChassis.castShadow = !isSoftwareGl;
  backpack.add(packChassis);

  const packTopPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.022, 0.25),
    suitNavyMat
  );
  packTopPlate.position.set(0, 0.064, 0);
  backpack.add(packTopPlate);

  // Twin brushed gold O2 cylinders flanking the backpack
  for (const tx of [-0.118, 0.118]) {
    const tank = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.036, 0.21, 6, 14),
      goldHardwareMat
    );
    tank.rotation.x = Math.PI / 2;
    tank.position.set(tx, -0.005, -0.005);
    backpack.add(tank);
  }

  // Backpack status LED strip
  const packStatusLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.088, 0.024, 0.018),
    statusMintMat
  );
  packStatusLed.position.set(0, 0.022, -0.158);
  backpack.add(packStatusLed);

  // Slim comms whip antenna rising from rear-left of backpack
  const antRod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.006, 0.009, 0.24, 8),
    goldHardwareMat
  );
  antRod.position.set(0.072, 0.16, -0.11);
  antRod.rotation.x = -0.14;
  backpack.add(antRod);

  const antTip = new THREE.Mesh(
    new THREE.SphereGeometry(0.024, 12, 10),
    beaconGoldMat
  );
  antTip.position.set(0.072, 0.282, -0.127);
  backpack.add(antTip);

  // Twin mini thruster nozzles + glowing exhaust plumes
  const thrusterPlumes: THREE.Mesh[] = [];
  for (const nx of [-0.056, 0.056]) {
    const nozzle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.032, 0.058, 12),
      suitNavyMat
    );
    nozzle.position.set(nx, -0.035, -0.175);
    nozzle.rotation.x = Math.PI * 0.34;
    backpack.add(nozzle);

    const plume = new THREE.Mesh(
      new THREE.ConeGeometry(0.032, 0.15, 10),
      thrusterGlowMat
    );
    plume.position.set(nx, -0.075, -0.235);
    plume.rotation.x = -Math.PI * 0.66;
    backpack.add(plume);
    thrusterPlumes.push(plume);
  }

  // =========================================================================
  // 4 ARTICULATED STUBBY DACHSHUND LEGS + GOLD-CUFFED SPACE BOOTS
  // =========================================================================
  const makeLeg = (x: number, z: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, -0.105, z);

    const upperLeg = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.044, 0.052, 6, 12),
      suitWhiteMat
    );
    upperLeg.position.set(0, -0.046, 0);
    pivot.add(upperLeg);

    const cuff = new THREE.Mesh(
      new THREE.TorusGeometry(0.044, 0.01, 8, 16),
      goldHardwareMat
    );
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(0, -0.095, 0);
    pivot.add(cuff);

    const bootBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.092, 0.048, 0.112),
      suitNavyMat
    );
    bootBase.position.set(0, -0.126, 0.014);
    pivot.add(bootBase);

    const bootToe = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 10, 8),
      suitNavyMat
    );
    bootToe.scale.set(1.0, 0.62, 1.05);
    bootToe.position.set(0, -0.128, 0.062);
    pivot.add(bootToe);

    const bootSole = new THREE.Mesh(
      new THREE.BoxGeometry(0.096, 0.012, 0.132),
      goldHardwareMat
    );
    bootSole.position.set(0, -0.144, 0.018);
    pivot.add(bootSole);

    bodyPivot.add(pivot);
    return pivot;
  };

  const legFL = makeLeg(0.094, 0.22);
  const legFR = makeLeg(-0.094, 0.22);
  const legRL = makeLeg(0.094, -0.22);
  const legRR = makeLeg(-0.094, -0.22);

  // =========================================================================
  // CURVED WAGGING TAIL IN SPACESUIT SLEEVE
  // =========================================================================
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.045, -0.355);
  bodyPivot.add(tailPivot);

  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.055, -0.10),
    new THREE.Vector3(0, 0.145, -0.18),
    new THREE.Vector3(0, 0.215, -0.23),
  ]);
  const tailMesh = new THREE.Mesh(
    new THREE.TubeGeometry(tailCurve, 14, 0.025, 10, false),
    suitWhiteMat
  );
  tailPivot.add(tailMesh);

  const tailCollar = new THREE.Mesh(
    new THREE.TorusGeometry(0.032, 0.008, 8, 14),
    goldHardwareMat
  );
  tailCollar.position.set(0, 0.01, -0.015);
  tailPivot.add(tailCollar);

  const tailTip = new THREE.Mesh(
    new THREE.SphereGeometry(0.029, 10, 8),
    goldHardwareMat
  );
  tailTip.position.set(0, 0.218, -0.232);
  tailPivot.add(tailTip);

  // =========================================================================
  // NECK COLLAR + CLEAR BUBBLE HELMET + ADORABLE DACHSHUND HEAD INSIDE
  // =========================================================================
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.11, 0.335);
  bodyPivot.add(headPivot);

  // Brushed-gold pressurized neck locking collar
  const neckCollar = new THREE.Mesh(
    new THREE.TorusGeometry(0.145, 0.026, 10, 24),
    goldHardwareMat
  );
  neckCollar.rotation.x = Math.PI / 2;
  neckCollar.position.set(0, -0.01, 0.015);
  headPivot.add(neckCollar);

  // Dachshund head assembly positioned squarely inside the glass bubble
  const dogHead = new THREE.Group();
  dogHead.position.set(0, 0.115, 0.032);
  headPivot.add(dogHead);

  // Rounded cranium
  const cranium = new THREE.Mesh(
    new THREE.SphereGeometry(0.112, 18, 16),
    furChestnutMat
  );
  cranium.scale.set(0.95, 0.96, 1.06);
  dogHead.add(cranium);

  // Signature long tapered dachshund snout!
  const snoutBridge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.044, 0.068, 0.155, 14),
    furChestnutMat
  );
  snoutBridge.rotation.x = Math.PI / 2;
  snoutBridge.position.set(0, -0.018, 0.125);
  dogHead.add(snoutBridge);

  const snoutTip = new THREE.Mesh(
    new THREE.SphereGeometry(0.044, 12, 10),
    furChestnutMat
  );
  snoutTip.scale.set(1.0, 0.88, 1.1);
  snoutTip.position.set(0, -0.018, 0.202);
  dogHead.add(snoutTip);

  // Warm tan muzzle & cheek markings (classic red/black-and-tan dachshund charm)
  const jawTan = new THREE.Mesh(
    new THREE.SphereGeometry(0.042, 10, 8),
    furTanAccentMat
  );
  jawTan.scale.set(1.08, 0.62, 1.75);
  jawTan.position.set(0, -0.048, 0.115);
  dogHead.add(jawTan);

  // Cute glossy black button nose
  const buttonNose = new THREE.Mesh(
    new THREE.SphereGeometry(0.025, 12, 10),
    noseEyeBlackMat
  );
  buttonNose.scale.set(1.15, 0.88, 0.95);
  buttonNose.position.set(0, -0.004, 0.244);
  dogHead.add(buttonNose);

  // Expressive glossy dark eyes + specular highlights + warm tan eyebrow spots
  for (const ex of [-0.056, 0.056]) {
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 12, 10),
      noseEyeBlackMat
    );
    eye.position.set(ex, 0.032, 0.09);
    dogHead.add(eye);

    const glint = new THREE.Mesh(
      new THREE.SphereGeometry(0.007, 8, 6),
      eyeHighlightMat
    );
    glint.position.set(ex + (ex > 0 ? 0.005 : -0.005), 0.039, 0.109);
    dogHead.add(glint);

    const browSpot = new THREE.Mesh(
      new THREE.SphereGeometry(0.015, 8, 6),
      furTanAccentMat
    );
    browSpot.scale.set(1.1, 0.72, 0.8);
    browSpot.position.set(ex * 0.86, 0.064, 0.088);
    dogHead.add(browSpot);
  }

  // Iconic long floppy dachshund ears (pivoted so they bounce gently!)
  const makeEar = (side: -1 | 1) => {
    const earPivot = new THREE.Group();
    earPivot.position.set(side * 0.096, 0.036, -0.005);

    const earLobe = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.036, 0.115, 8, 12),
      furEarDarkMat
    );
    earLobe.scale.set(0.55, 1.0, 1.28);
    earLobe.position.set(side * 0.012, -0.072, 0.012);
    earLobe.rotation.z = side * 0.16;
    earLobe.rotation.x = 0.12;
    earPivot.add(earLobe);

    dogHead.add(earPivot);
    return earPivot;
  };
  const leftEarPivot = makeEar(1);
  const rightEarPivot = makeEar(-1);

  // Outer Clear Glass Space Helmet Bubble (spacious around long snout & ears!)
  const helmetBubble = new THREE.Mesh(
    new THREE.SphereGeometry(0.242, 26, 20),
    helmetGlassMat
  );
  helmetBubble.position.set(0, 0.115, 0.056);
  helmetBubble.renderOrder = 10;
  headPivot.add(helmetBubble);

  // Sleek Retracted Golden Sun-Visor Shield on upper front of helmet (Apollo EVA brow)
  const goldVisorBrim = new THREE.Mesh(
    new THREE.SphereGeometry(
      0.246,
      24,
      12,
      Math.PI * 0.14,
      Math.PI * 0.72,
      Math.PI * 0.16,
      Math.PI * 0.24
    ),
    visorGoldMat
  );
  goldVisorBrim.position.set(0, 0.115, 0.056);
  headPivot.add(goldVisorBrim);

  // Subtle brushed-gold helmet equator trim ring behind the bubble
  const helmetRearArch = new THREE.Mesh(
    new THREE.TorusGeometry(0.242, 0.011, 8, 28, Math.PI),
    goldHardwareMat
  );
  helmetRearArch.position.set(0, 0.115, 0.036);
  headPivot.add(helmetRearArch);

  // Side Gold Comms Ear-Caps + Helmet Headlamp
  for (const sx of [-0.238, 0.238]) {
    const earCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.044, 0.044, 0.03, 14),
      goldHardwareMat
    );
    earCap.rotation.z = Math.PI / 2;
    earCap.position.set(sx, 0.115, 0.038);
    headPivot.add(earCap);
  }

  const headLampPod = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.038, 0.068),
    suitNavyMat
  );
  headLampPod.position.set(-0.22, 0.175, 0.095);
  headPivot.add(headLampPod);

  const headLampLens = new THREE.Mesh(
    new THREE.SphereGeometry(0.016, 10, 8),
    beaconGoldMat
  );
  headLampLens.position.set(-0.22, 0.175, 0.13);
  headPivot.add(headLampLens);

  // =========================================================================
  // ACTIVE "WORKING ON THE PLATFORM" PROPS
  // (Floating holographic work tablet + sweeping scanner cone + mini wrench)
  // =========================================================================
  const workPropsGroup = new THREE.Group();
  root.add(workPropsGroup);

  // Holographic Diagnostic Tablet floating in front of the dachshund
  const tabletGroup = new THREE.Group();
  tabletGroup.position.set(0, 0.44, 0.78);
  tabletGroup.rotation.x = -0.22;
  workPropsGroup.add(tabletGroup);

  const tabletFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.33, 0.016),
    goldHardwareMat
  );
  tabletGroup.add(tabletFrame);

  const tabletScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.43, 0.30),
    tabletScreenMat
  );
  tabletScreen.position.z = -0.011;
  tabletScreen.rotation.y = Math.PI;
  tabletGroup.add(tabletScreen);

  const tabletScreenFront = new THREE.Mesh(
    new THREE.PlaneGeometry(0.43, 0.30),
    tabletScreenMat
  );
  tabletScreenFront.position.z = 0.011;
  tabletGroup.add(tabletScreenFront);

  // Sweeping Golden Telemetry Scanner Cone projecting toward the module
  const scannerPivot = new THREE.Group();
  scannerPivot.position.set(0, 0.44, 0.80);
  workPropsGroup.add(scannerPivot);

  const scannerCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.16, 0.56, 18, 1, true),
    scannerBeamMat
  );
  // -PI/2 puts the narrow apex (+Y) cleanly at the tablet and fans the open base (-Y) forward (+Z)
  scannerCone.rotation.x = -Math.PI / 2;
  scannerCone.position.z = 0.29;
  scannerCone.renderOrder = 11;
  scannerPivot.add(scannerCone);

  // Mini Brushed-Silver Space Wrench hovering beside the tablet while working
  const wrenchGroup = new THREE.Group();
  wrenchGroup.position.set(0.32, 0.40, 0.64);
  workPropsGroup.add(wrenchGroup);

  const wrenchShaft = new THREE.Mesh(
    new THREE.BoxGeometry(0.026, 0.16, 0.014),
    wrenchMetalMat
  );
  wrenchGroup.add(wrenchShaft);

  const wrenchHeadL = new THREE.Mesh(
    new THREE.BoxGeometry(0.018, 0.05, 0.016),
    goldHardwareMat
  );
  wrenchHeadL.position.set(-0.02, 0.095, 0);
  wrenchHeadL.rotation.z = 0.22;
  wrenchGroup.add(wrenchHeadL);

  const wrenchHeadR = new THREE.Mesh(
    new THREE.BoxGeometry(0.018, 0.05, 0.016),
    goldHardwareMat
  );
  wrenchHeadR.position.set(0.02, 0.095, 0);
  wrenchHeadR.rotation.z = -0.22;
  wrenchGroup.add(wrenchHeadR);

  // Scale slightly so the dachshund has crisp hero presence in both overview & close-up
  root.scale.setScalar(1.08);

  // =========================================================================
  // PER-FRAME ZERO-GC ANIMATION UPDATE
  // =========================================================================
  const update = (
    k: DachshundKinematics,
    elapsed: number,
    isDark: boolean
  ) => {
    root.position.set(k.x, 0, k.z);
    root.rotation.y = k.heading;

    // Body vertical bounce + playful dachshund waddle sway while trotting
    bodyPivot.position.y = 0.255 + k.bounceY;
    bodyPivot.rotation.z =
      Math.sin(k.walkCycle) * 0.075 * k.walkWeight;
    bodyPivot.rotation.x =
      k.walkWeight > 0.1
        ? 0.035 + Math.cos(k.walkCycle * 2) * 0.025
        : Math.sin(k.workTime * 2.2) * 0.025;

    // 4 stubby legs: lively diagonal trot gait while walking; front right paw taps while working!
    const swing = Math.sin(k.walkCycle) * 0.54 * k.walkWeight;
    legFL.rotation.x = swing;
    legRR.rotation.x = swing;
    legRL.rotation.x = -swing;

    if (k.workBlend > 0.15) {
      // Lift right front paw to tap/operate the floating diagnostic tablet!
      const tapLift =
        -0.62 - Math.abs(Math.sin(k.pawWorkCycle)) * 0.34;
      legFR.rotation.x =
        -swing * (1 - k.workBlend) + tapLift * k.workBlend;
    } else {
      legFR.rotation.x = -swing;
    }

    // Happy wagging tail!
    tailPivot.rotation.y = Math.sin(elapsed * k.tailWagSpeed) * 0.44;
    tailPivot.rotation.x =
      0.08 + Math.sin(elapsed * k.tailWagSpeed * 2) * 0.06;

    // Expressive head nods, curious side tilts & floppy ear bounce
    headPivot.rotation.x = k.headPitch;
    headPivot.rotation.y = k.headYaw;
    headPivot.rotation.z = k.headRoll;

    const earBounce =
      Math.abs(Math.sin(k.walkCycle)) * 0.16 * k.walkWeight +
      Math.sin(elapsed * 3.8) * 0.05;
    leftEarPivot.rotation.z = earBounce;
    rightEarPivot.rotation.z = -earBounce;

    // Backpack antenna beacon pulse + mini thruster flare during hops / fast trot
    beaconGoldMat.emissiveIntensity =
      1.2 + Math.sin(elapsed * 5.2) * 0.55;
    statusMintMat.emissiveIntensity =
      1.0 + Math.sin(elapsed * 3.6 + 1.1) * 0.45;

    const thrusterPower =
      k.bounceY > 0.032 ? Math.min(1, (k.bounceY - 0.03) * 24) : 0;
    thrusterGlowMat.opacity = thrusterPower * (isDark ? 0.85 : 0.55);
    for (const plume of thrusterPlumes) {
      plume.visible = thrusterPower > 0.05;
      plume.scale.set(1, 0.7 + thrusterPower * 0.8, 1);
    }

    // Deploy floating holographic work tablet, sweeping scanner cone & hovering wrench while working!
    const wb = k.workBlend;
    workPropsGroup.visible = wb > 0.02;
    if (wb > 0.02) {
      const easeOut = 1 - Math.pow(1 - wb, 3);
      tabletGroup.scale.setScalar(easeOut);
      tabletGroup.position.y =
        0.44 + Math.sin(elapsed * 2.8) * 0.026;
      tabletGroup.rotation.y = Math.sin(elapsed * 1.4) * 0.08;

      scannerPivot.scale.setScalar(easeOut);
      scannerPivot.rotation.y = Math.sin(elapsed * 2.4) * 0.36;
      scannerPivot.rotation.x = Math.cos(elapsed * 1.7) * 0.1;
      scannerBeamMat.blending = isDark
        ? THREE.AdditiveBlending
        : THREE.NormalBlending;
      scannerBeamMat.opacity =
        (isDark ? 0.15 : 0.11) *
        easeOut *
        (0.84 + Math.sin(elapsed * 6.0) * 0.16);

      wrenchGroup.scale.setScalar(easeOut);
      wrenchGroup.position.y =
        0.41 + Math.sin(elapsed * 3.6 + 0.8) * 0.04;
      wrenchGroup.rotation.z =
        0.35 + Math.sin(elapsed * 4.8) * 0.55;
      wrenchGroup.rotation.y = elapsed * 1.6;
    }

    // Contact shadow subtly shrinks when dog does a happy hop
    const shadowScale = 1 - k.bounceY * 1.8;
    contactShadow.scale.set(shadowScale, shadowScale, 1);
    contactShadowMat.opacity = isDark ? 0.65 : 0.38;
  };

  const dispose = () => {
    for (const tex of textures) {
      tex.dispose();
    }
    root.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });
  };

  return { root, update, dispose };
}
