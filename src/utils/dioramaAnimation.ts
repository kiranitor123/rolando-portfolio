import { DIORAMA_ZONES, type DioramaZoneId } from "./dioramaZones";

export type ModuleAnimPhase = "idle" | "entering" | "inspecting" | "exiting";

export interface ZoneAnimState {
  phase: ModuleAnimPhase;
  /** Seconds elapsed inside the current phase */
  phaseTime: number;
  /** Structural deployment factor: 0 at rest, 1 fully deployed (brief subtle overshoot during entering) */
  unfold: number;
  /** Initial unfold value captured when entering begins, preventing snaps on mid-exit re-entry */
  enterStartUnfold: number;
  /** High-energy ignition curve during entering: peaks quickly then decays cleanly to 0 */
  burst: number;
  /** Radial base energy shockwave ring progress [0..1] during entering */
  pulseProgress: number;
  /** Continuous active-inspection loop weight [0..1], smoothly blended in at the end of entering */
  inspect: number;
  /** Subtle inward closing energy pulse progress [0..1] during exiting */
  exitPulse: number;
}

export type DioramaAnimMachine = Record<DioramaZoneId, ZoneAnimState>;

export const ENTER_DURATION_SEC = 1.65;
export const PULSE_DURATION_SEC = 1.45;
export const EXIT_PULSE_DURATION_SEC = 0.85;
export const EXIT_SETTLE_THRESHOLD = 0.012;

export const RESUME_TRACK_ORDER = [
  "fs-angular-node",
  "fs-angular-java",
  "fs-react-node",
  "fe-angular-react",
] as const;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function createInitialZoneState(): ZoneAnimState {
  return {
    phase: "idle",
    phaseTime: 0,
    unfold: 0,
    enterStartUnfold: 0,
    burst: 0,
    pulseProgress: 0,
    inspect: 0,
    exitPulse: 0,
  };
}

export function createDioramaAnimMachine(): DioramaAnimMachine {
  const machine = {} as DioramaAnimMachine;
  for (const zone of DIORAMA_ZONES) {
    machine[zone.id] = createInitialZoneState();
  }
  return machine;
}

/**
 * Transitions the state machine when the active zone changes (or closes to overview).
 * Supports direct zone-to-zone switches (A -> B): A enters smooth exiting while B fires entering.
 */
export function setActiveAnimZone(
  machine: DioramaAnimMachine,
  nextZone: DioramaZoneId | null,
  reducedMotion = false
): void {
  for (const zone of DIORAMA_ZONES) {
    const id = zone.id;
    const st = machine[id];

    if (id === nextZone) {
      if (reducedMotion) {
        st.phase = "inspecting";
        st.phaseTime = 0;
        st.unfold = 1;
        st.enterStartUnfold = 1;
        st.burst = 0;
        st.pulseProgress = 1;
        st.inspect = 1;
        st.exitPulse = 0;
      } else if (st.phase !== "entering" && st.phase !== "inspecting") {
        st.phase = "entering";
        st.phaseTime = 0;
        st.enterStartUnfold = st.unfold;
        st.burst = 0;
        st.pulseProgress = 0;
        st.exitPulse = 0;
      }
    } else if (st.phase === "entering" || st.phase === "inspecting") {
      if (reducedMotion) {
        st.phase = "idle";
        st.phaseTime = 0;
        st.unfold = 0;
        st.enterStartUnfold = 0;
        st.burst = 0;
        st.pulseProgress = 0;
        st.inspect = 0;
        st.exitPulse = 0;
      } else {
        st.phase = "exiting";
        st.phaseTime = 0;
        st.burst = 0;
        st.pulseProgress = 0;
        st.exitPulse = 0;
      }
    }
  }
}

/**
 * Advances all 5 module animation phases by dt seconds using frame-rate-independent math.
 */
export function stepDioramaAnimMachine(
  machine: DioramaAnimMachine,
  dt: number,
  reducedMotion = false
): void {
  const safeDt = Math.max(0, Math.min(dt, 0.1));

  for (const zone of DIORAMA_ZONES) {
    const st = machine[zone.id];

    if (st.phase === "entering") {
      if (reducedMotion) {
        st.phase = "inspecting";
        st.phaseTime = 0;
        st.unfold = 1;
        st.burst = 0;
        st.pulseProgress = 1;
        st.inspect = 1;
        continue;
      }

      st.phaseTime += safeDt;
      const t = Math.min(st.phaseTime / ENTER_DURATION_SEC, 1);

      // Expressive cubic ease-out + distinct holographic overshoot settling smoothly at 1.0
      const easeOut = 1 - Math.pow(1 - t, 3);
      const overshoot = Math.sin(t * Math.PI) * 0.14 * (1 - st.enterStartUnfold);
      st.unfold =
        st.enterStartUnfold + (1 - st.enterStartUnfold) * easeOut + overshoot;

      // High-energy ignition curve peaking right as camera approaches, then smoothly decaying
      st.burst = Math.sin(Math.pow(t, 0.78) * Math.PI);
      st.pulseProgress = Math.min(st.phaseTime / PULSE_DURATION_SEC, 1);

      // Smoothly ramp active inspection loop in during the final 40% of entering
      st.inspect = smoothstep(0.6, 1.0, t);

      if (st.phaseTime >= ENTER_DURATION_SEC) {
        st.phase = "inspecting";
        st.phaseTime = 0;
        st.unfold = 1;
        st.burst = 0;
        st.pulseProgress = 1;
        st.inspect = 1;
      }
    } else if (st.phase === "inspecting") {
      st.phaseTime += safeDt;
      st.unfold = 1;
      st.burst = 0;
      st.pulseProgress = 1;
      st.inspect = 1;
      st.exitPulse = 0;
    } else if (st.phase === "exiting") {
      if (reducedMotion) {
        st.phase = "idle";
        st.phaseTime = 0;
        st.unfold = 0;
        st.burst = 0;
        st.pulseProgress = 0;
        st.inspect = 0;
        st.exitPulse = 0;
        continue;
      }

      st.phaseTime += safeDt;
      const kUnfold = 1 - Math.exp(-3.9 * safeDt);
      const kInspect = 1 - Math.exp(-5.8 * safeDt);
      const kBurst = 1 - Math.exp(-9 * safeDt);

      st.unfold += (0 - st.unfold) * kUnfold;
      st.inspect += (0 - st.inspect) * kInspect;
      st.burst += (0 - st.burst) * kBurst;
      st.exitPulse = Math.min(st.phaseTime / EXIT_PULSE_DURATION_SEC, 1);

      if (
        st.unfold <= EXIT_SETTLE_THRESHOLD &&
        st.inspect <= EXIT_SETTLE_THRESHOLD
      ) {
        st.phase = "idle";
        st.phaseTime = 0;
        st.unfold = 0;
        st.enterStartUnfold = 0;
        st.burst = 0;
        st.pulseProgress = 0;
        st.inspect = 0;
        st.exitPulse = 0;
      }
    } else {
      st.phaseTime += safeDt;
    }
  }
}

/**
 * Returns the headline animation phase for the stage DOM attribute and telemetry.
 */
export function getOverallAnimationPhase(
  machine: DioramaAnimMachine,
  activeZone: DioramaZoneId | null
): ModuleAnimPhase {
  if (activeZone !== null) {
    return machine[activeZone].phase;
  }
  for (const zone of DIORAMA_ZONES) {
    if (machine[zone.id].phase === "exiting") {
      return "exiting";
    }
  }
  return "idle";
}

/**
 * Smooth, clearly perceptible cinematic orbital float for the idle overview camera.
 * Keeps amplitude graceful so floating 3D pins remain legible and easy to click.
 */
export function computeOverviewBreathOffset(
  elapsed: number
): [number, number, number] {
  const x = Math.sin(elapsed * 0.48) * 1.45;
  const y = Math.sin(elapsed * 0.66 + 0.4) * 0.52;
  const z = Math.sin(elapsed * 0.4 + 1.35) * 1.18;
  return [x, y, z];
}

/**
 * Maps a ResumeVariant id to its corresponding 3D holo-cartridge slot [0..3] in Data Vault.
 */
export function getResumeTrackIndex(trackId: string): number {
  const idx = RESUME_TRACK_ORDER.indexOf(
    trackId as (typeof RESUME_TRACK_ORDER)[number]
  );
  return idx >= 0 ? idx : 0;
}
