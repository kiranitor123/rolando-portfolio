import test from "node:test";
import assert from "node:assert/strict";
import {
  ENTER_DURATION_SEC,
  computeOverviewBreathOffset,
  createDioramaAnimMachine,
  getOverallAnimationPhase,
  getResumeTrackIndex,
  setActiveAnimZone,
  stepDioramaAnimMachine,
} from "./dioramaAnimation";

test("all 5 zones initialize cleanly in idle phase with zeroed weights", () => {
  const m = createDioramaAnimMachine();
  assert.equal(getOverallAnimationPhase(m, null), "idle");
  for (const id of ["atelier", "gallery", "archive", "foundry", "courtyard"] as const) {
    assert.equal(m[id].phase, "idle");
    assert.equal(m[id].unfold, 0);
    assert.equal(m[id].burst, 0);
    assert.equal(m[id].inspect, 0);
    assert.equal(m[id].pulseProgress, 0);
  }
});

test("selecting a zone runs idle -> entering -> inspecting -> exiting -> idle smoothly", () => {
  const m = createDioramaAnimMachine();

  // Trigger selection
  setActiveAnimZone(m, "archive");
  assert.equal(m.archive.phase, "entering");
  assert.equal(getOverallAnimationPhase(m, "archive"), "entering");

  // Mid-entering (~0.65s): pulse expanding, burst active, unfold advancing
  for (let i = 0; i < 13; i++) {
    stepDioramaAnimMachine(m, 0.05);
  }
  assert.equal(m.archive.phase, "entering");
  assert.ok(m.archive.burst > 0.65, `expected strong burst, got ${m.archive.burst}`);
  assert.ok(m.archive.pulseProgress > 0.4 && m.archive.pulseProgress < 0.7);
  assert.ok(m.archive.unfold > 0.75);

  // Complete entering (> ENTER_DURATION_SEC)
  for (let i = 0; i < 24; i++) {
    stepDioramaAnimMachine(m, 0.05);
  }
  assert.equal(m.archive.phase, "inspecting");
  assert.equal(getOverallAnimationPhase(m, "archive"), "inspecting");
  assert.equal(m.archive.unfold, 1);
  assert.equal(m.archive.inspect, 1);
  assert.equal(m.archive.burst, 0);

  // Close zone -> enters exiting
  setActiveAnimZone(m, null);
  assert.equal(m.archive.phase, "exiting");
  assert.equal(getOverallAnimationPhase(m, null), "exiting");

  // Mid-exiting (~0.3s): still folding back
  for (let i = 0; i < 6; i++) {
    stepDioramaAnimMachine(m, 0.05);
  }
  assert.equal(m.archive.phase, "exiting");
  assert.ok(m.archive.unfold > 0.1 && m.archive.unfold < 0.85);
  assert.ok(m.archive.exitPulse > 0.2);

  // Settle completely back to idle (~1.6s total)
  for (let i = 0; i < 36; i++) {
    stepDioramaAnimMachine(m, 0.05);
  }
  assert.equal(m.archive.phase, "idle");
  assert.equal(getOverallAnimationPhase(m, null), "idle");
  assert.equal(m.archive.unfold, 0);
  assert.equal(m.archive.inspect, 0);
});

test("direct zone-to-zone switch puts outgoing zone into exiting and incoming zone into entering", () => {
  const m = createDioramaAnimMachine();
  setActiveAnimZone(m, "gallery");
  for (let i = 0; i < 38; i++) {
    stepDioramaAnimMachine(m, 0.05);
  }
  assert.equal(m.gallery.phase, "inspecting");

  // Direct jump gallery -> courtyard
  setActiveAnimZone(m, "courtyard");
  assert.equal(m.gallery.phase, "exiting");
  assert.equal(m.courtyard.phase, "entering");
  assert.equal(getOverallAnimationPhase(m, "courtyard"), "entering");

  // Advance ENTER_DURATION_SEC + buffer: courtyard reaches inspecting, gallery finishes folding to idle
  const steps = Math.ceil((ENTER_DURATION_SEC + 0.45) / 0.05);
  for (let i = 0; i < steps; i++) {
    stepDioramaAnimMachine(m, 0.05);
  }
  assert.equal(m.courtyard.phase, "inspecting");
  assert.equal(m.gallery.phase, "idle");
  assert.equal(m.gallery.unfold, 0);
});

test("reduced motion snaps cleanly without intermediate burst or exiting lag", () => {
  const m = createDioramaAnimMachine();
  setActiveAnimZone(m, "foundry", true);
  assert.equal(m.foundry.phase, "inspecting");
  assert.equal(m.foundry.unfold, 1);
  assert.equal(m.foundry.burst, 0);

  setActiveAnimZone(m, null, true);
  assert.equal(m.foundry.phase, "idle");
  assert.equal(m.foundry.unfold, 0);
});

test("overview breath offset stays gently bounded across full cycles", () => {
  for (let t = 0; t < 40; t += 0.37) {
    const [x, y, z] = computeOverviewBreathOffset(t);
    assert.ok(Math.abs(x) <= 1.5, `x out of bounds: ${x}`);
    assert.ok(Math.abs(y) <= 0.55, `y out of bounds: ${y}`);
    assert.ok(Math.abs(z) <= 1.25, `z out of bounds: ${z}`);
  }
});

test("getResumeTrackIndex maps all 4 tailored CV tracks deterministically", () => {
  assert.equal(getResumeTrackIndex("fs-angular-node"), 0);
  assert.equal(getResumeTrackIndex("fs-angular-java"), 1);
  assert.equal(getResumeTrackIndex("fs-react-node"), 2);
  assert.equal(getResumeTrackIndex("fe-angular-react"), 3);
  assert.equal(getResumeTrackIndex("unknown-id"), 0);
});
