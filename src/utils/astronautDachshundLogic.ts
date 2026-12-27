import type { DioramaZoneId } from "./dioramaZones";

export type DachshundPhase = "walking" | "working";

export type DachshundTaskType =
  | "diagnostics"
  | "calibrate"
  | "audit"
  | "tune"
  | "uplink";

export interface DachshundWorkstation {
  zoneId: DioramaZoneId;
  /** Safe walkable position on the deck (y = 0) right beside the module */
  x: number;
  z: number;
  /** World point the dachshund faces while working at this station */
  lookX: number;
  lookZ: number;
  task: DachshundTaskType;
}

/**
 * 5 unobstructed deck workstations around the Tech Command Island.
 * Every point sits safely outside all 5 module foundations and perimeter pylons,
 * well inside the chamfered octagon deck (rx=5.28, rz=4.68).
 */
export const DACHSHUND_WORKSTATIONS: DachshundWorkstation[] = [
  {
    zoneId: "atelier",
    x: 0.72,
    z: 1.98,
    lookX: 0.0,
    lookZ: 0.0,
    task: "diagnostics",
  },
  {
    zoneId: "courtyard",
    x: -1.22,
    z: 3.02,
    lookX: -2.5,
    lookZ: 2.3,
    task: "uplink",
  },
  {
    zoneId: "gallery",
    x: -1.78,
    z: -0.58,
    lookX: -3.0,
    lookZ: -1.8,
    task: "calibrate",
  },
  {
    zoneId: "archive",
    x: 1.52,
    z: -0.82,
    lookX: 2.3,
    lookZ: -2.3,
    task: "audit",
  },
  {
    zoneId: "foundry",
    x: 1.36,
    z: 2.68,
    lookX: 2.7,
    lookZ: 1.7,
    task: "tune",
  },
];

export interface DachshundState {
  x: number;
  z: number;
  /** Heading in radians (atan2(dx, dz), where 0 faces +Z) */
  heading: number;
  phase: DachshundPhase;
  stationIndex: number;
  phaseTimer: number;
  workDuration: number;
  walkCycle: number;
  /** Optional intermediate detour point to walk cleanly around the central hub */
  viaX: number | null;
  viaZ: number | null;
  /** Last user-selected zone tracked to trigger responsive trot-over */
  lastActiveZone: DioramaZoneId | null;
}

export interface DachshundKinematics {
  x: number;
  z: number;
  heading: number;
  phase: DachshundPhase;
  task: DachshundTaskType;
  /** 0 = standing/working, 1 = full brisk trot */
  walkWeight: number;
  walkCycle: number;
  /** 0..1 smooth blend for deploying holographic clipboard & scanner */
  workBlend: number;
  /** Continuous timer inside working state */
  workTime: number;
  /** Wagging frequency multiplier */
  tailWagSpeed: number;
  /** Vertical bounce from brisk walking or happy micro-hop */
  bounceY: number;
  /** Expressive head nods & curious tilts */
  headPitch: number;
  headYaw: number;
  headRoll: number;
  /** Right front paw gesture weight when tapping holo-tablet */
  pawWorkCycle: number;
}

export const WALK_SPEED_PATROL = 1.28;
export const WALK_SPEED_ASSIST = 1.95;
export const WORK_DURATION_PATROL = 4.6;
export const WORK_DURATION_ASSIST = 7.2;
const ARRIVAL_EPSILON = 0.08;
const CORE_CLEARANCE_RADIUS = 1.72;

export function shortestAngleDelta(from: number, to: number): number {
  let diff = (to - from) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

/**
 * Checks whether the straight segment from (x0, z0) to (x1, z1) passes too close
 * to the central Command Core at (0, 0). If so, returns a safe orbital detour point
 * around the core so the dachshund never clips through the center pavilion.
 */
export function computeCoreDetourWaypoint(
  x0: number,
  z0: number,
  x1: number,
  z1: number
): { x: number; z: number } | null {
  const dx = x1 - x0;
  const dz = z1 - z0;
  const lenSq = dx * dx + dz * dz;
  if (lenSq < 0.0001) return null;

  const t = Math.max(0, Math.min(1, -(x0 * dx + z0 * dz) / lenSq));
  const closestX = x0 + t * dx;
  const closestZ = z0 + t * dz;
  const distToOrigin = Math.hypot(closestX, closestZ);

  if (distToOrigin >= CORE_CLEARANCE_RADIUS) {
    return null;
  }

  // Push outward perpendicular to the path (or radially from closest point)
  let nx = closestX;
  let nz = closestZ;
  if (distToOrigin < 0.05) {
    nx = -dz;
    nz = dx;
  }
  const nLen = Math.hypot(nx, nz) || 1;
  const detourRadius = 2.08;
  return {
    x: (nx / nLen) * detourRadius,
    z: (nz / nLen) * detourRadius,
  };
}

export function getStationIndexByZone(zoneId: DioramaZoneId): number {
  const idx = DACHSHUND_WORKSTATIONS.findIndex((s) => s.zoneId === zoneId);
  return idx >= 0 ? idx : 0;
}

export function createDachshundState(): DachshundState {
  const start = DACHSHUND_WORKSTATIONS[0];
  const initialHeading = Math.atan2(start.lookX - start.x, start.lookZ - start.z);
  return {
    x: start.x,
    z: start.z,
    heading: initialHeading,
    phase: "working",
    stationIndex: 0,
    phaseTimer: 0.9,
    workDuration: WORK_DURATION_PATROL,
    walkCycle: 0,
    viaX: null,
    viaZ: null,
    lastActiveZone: null,
  };
}

function setTargetStation(
  state: DachshundState,
  targetIndex: number,
  workDuration: number
): void {
  const target = DACHSHUND_WORKSTATIONS[targetIndex];
  state.stationIndex = targetIndex;
  state.workDuration = workDuration;
  const dist = Math.hypot(target.x - state.x, target.z - state.z);
  if (dist <= ARRIVAL_EPSILON * 1.5) {
    state.phase = "working";
    state.phaseTimer = 0;
    state.viaX = null;
    state.viaZ = null;
    return;
  }
  const detour = computeCoreDetourWaypoint(state.x, state.z, target.x, target.z);
  state.viaX = detour ? detour.x : null;
  state.viaZ = detour ? detour.z : null;
  state.phase = "walking";
  state.phaseTimer = 0;
}

export function stepDachshund(
  state: DachshundState,
  dt: number,
  activeZone: DioramaZoneId | null
): DachshundKinematics {
  const safeDt = Math.min(Math.max(dt, 0), 0.1);

  // React immediately when the user focuses a specific module: trot over to help!
  if (activeZone !== state.lastActiveZone) {
    state.lastActiveZone = activeZone;
    if (activeZone !== null) {
      const targetIdx = getStationIndexByZone(activeZone);
      if (targetIdx !== state.stationIndex || state.phase !== "working") {
        setTargetStation(state, targetIdx, WORK_DURATION_ASSIST);
      } else {
        state.workDuration = WORK_DURATION_ASSIST;
        state.phaseTimer = 0.25;
      }
    } else {
      state.workDuration = WORK_DURATION_PATROL;
    }
  }

  const station = DACHSHUND_WORKSTATIONS[state.stationIndex];
  const isAssisting = activeZone !== null && station.zoneId === activeZone;
  state.phaseTimer += safeDt;

  let walkWeight = 0;
  let bounceY = 0;

  if (state.phase === "walking") {
    const destX = state.viaX !== null ? state.viaX : station.x;
    const destZ = state.viaZ !== null ? state.viaZ : station.z;
    const dx = destX - state.x;
    const dz = destZ - state.z;
    const dist = Math.hypot(dx, dz);

    const speed = isAssisting ? WALK_SPEED_ASSIST : WALK_SPEED_PATROL;
    const step = speed * safeDt;

    if (dist <= Math.max(ARRIVAL_EPSILON, step)) {
      state.x = destX;
      state.z = destZ;
      if (state.viaX !== null) {
        // Reached intermediate detour point; now head straight to workstation
        state.viaX = null;
        state.viaZ = null;
      } else {
        // Arrived at workstation -> begin active work!
        state.phase = "working";
        state.phaseTimer = 0;
      }
    } else {
      const targetHeading = Math.atan2(dx, dz);
      const turnRate = 1 - Math.exp(-9.5 * safeDt);
      state.heading += shortestAngleDelta(state.heading, targetHeading) * turnRate;

      state.x += (dx / dist) * step;
      state.z += (dz / dist) * step;
    }

    state.walkCycle += safeDt * (isAssisting ? 14.5 : 10.8);
    walkWeight = 1;
    bounceY = Math.abs(Math.sin(state.walkCycle)) * 0.028;
  } else {
    // Working phase: face the target module cleanly and perform inspection actions
    const lookHeading = Math.atan2(
      station.lookX - state.x,
      station.lookZ - state.z
    );
    const turnRate = 1 - Math.exp(-7.5 * safeDt);
    state.heading += shortestAngleDelta(state.heading, lookHeading) * turnRate;

    // Gentle happy micro-hop periodically while working
    const hopCycle = state.phaseTimer % 3.2;
    if (hopCycle > 2.65 && hopCycle < 3.05) {
      const hp = (hopCycle - 2.65) / 0.4;
      bounceY = Math.sin(hp * Math.PI) * 0.065;
    }

    // In overview patrol mode, automatically move to the next station after workDuration
    if (!isAssisting && state.phaseTimer >= state.workDuration) {
      const nextIndex = (state.stationIndex + 1) % DACHSHUND_WORKSTATIONS.length;
      setTargetStation(state, nextIndex, WORK_DURATION_PATROL);
    }
  }

  const workBlend =
    state.phase === "working"
      ? Math.min(1, state.phaseTimer / 0.45)
      : 0;

  const t = state.phaseTimer;
  const headPitch =
    state.phase === "working"
      ? -0.06 + Math.sin(t * 3.4) * 0.11
      : Math.sin(state.walkCycle * 0.5) * 0.06;
  const headYaw =
    state.phase === "working"
      ? Math.sin(t * 1.9) * 0.24
      : Math.sin(state.walkCycle * 0.5) * 0.08;
  const headRoll =
    state.phase === "working"
      ? Math.sin(t * 1.45 + 0.6) * 0.16
      : Math.sin(state.walkCycle) * 0.05;

  return {
    x: state.x,
    z: state.z,
    heading: state.heading,
    phase: state.phase,
    task: station.task,
    walkWeight,
    walkCycle: state.walkCycle,
    workBlend,
    workTime: t,
    tailWagSpeed: isAssisting ? 14.0 : state.phase === "working" ? 10.5 : 8.0,
    bounceY,
    headPitch,
    headYaw,
    headRoll,
    pawWorkCycle: t * 5.6,
  };
}
