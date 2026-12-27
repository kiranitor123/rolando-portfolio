import test from "node:test";
import assert from "node:assert/strict";
import {
  DACHSHUND_WORKSTATIONS,
  createDachshundState,
  stepDachshund,
  computeCoreDetourWaypoint,
  shortestAngleDelta,
} from "./astronautDachshundLogic";
import { DIORAMA_ZONES } from "./dioramaZones";

test("all 5 dachshund workstations stay inside the deck and clear of module centers", () => {
  assert.equal(DACHSHUND_WORKSTATIONS.length, 5);
  for (const ws of DACHSHUND_WORKSTATIONS) {
    assert.ok(Math.abs(ws.x) < 4.5, `${ws.zoneId} x inside deck`);
    assert.ok(Math.abs(ws.z) < 4.0, `${ws.zoneId} z inside deck`);
    for (const zone of DIORAMA_ZONES) {
      const dist = Math.hypot(ws.x - zone.center[0], ws.z - zone.center[2]);
      assert.ok(
        dist >= 1.45,
        `workstation ${ws.zoneId} too close (${dist.toFixed(2)}) to ${zone.id}`
      );
    }
  }
});

test("computeCoreDetourWaypoint creates a safe detour when a straight path crosses the center", () => {
  const detour = computeCoreDetourWaypoint(-1.8, -0.8, 1.8, 0.8);
  assert.ok(detour !== null, "should generate detour around central core");
  const radius = Math.hypot(detour.x, detour.z);
  assert.ok(radius >= 2.0, "detour should stay outside core clearance");

  const clearPath = computeCoreDetourWaypoint(0.7, 2.0, -0.95, 2.38);
  assert.equal(clearPath, null, "front corridor should not require detour");
});

test("autonomous overview patrol visits multiple stations and transitions working -> walking -> working", () => {
  const st = createDachshundState();
  assert.equal(st.phase, "working");
  assert.equal(st.stationIndex, 0);

  let sawWalking = false;
  const visitedStations = new Set<number>([st.stationIndex]);

  for (let i = 0; i < 400; i++) {
    const k = stepDachshund(st, 0.05, null);
    assert.ok(Number.isFinite(k.x) && Number.isFinite(k.z));
    assert.ok(Number.isFinite(k.heading));
    if (k.phase === "walking") sawWalking = true;
    visitedStations.add(st.stationIndex);
  }

  assert.equal(sawWalking, true, "dachshund should walk between stations");
  assert.ok(
    visitedStations.size >= 3,
    `expected visiting >=3 stations, saw ${visitedStations.size}`
  );
});

test("selecting a zone redirects the dachshund to trot over and work at that zone", () => {
  const st = createDachshundState();
  // User selects courtyard (Comms Relay)
  const kStart = stepDachshund(st, 0.05, "courtyard");
  assert.equal(kStart.phase, "walking");

  let arrived = false;
  for (let i = 0; i < 120; i++) {
    const k = stepDachshund(st, 0.05, "courtyard");
    if (k.phase === "working") {
      arrived = true;
      break;
    }
  }
  assert.equal(arrived, true, "should arrive at courtyard workstation");
  const courtyardWs = DACHSHUND_WORKSTATIONS.find((w) => w.zoneId === "courtyard")!;
  assert.ok(Math.hypot(st.x - courtyardWs.x, st.z - courtyardWs.z) < 0.15);
});

test("shortestAngleDelta wraps cleanly across +/- PI", () => {
  const d = shortestAngleDelta(Math.PI - 0.1, -Math.PI + 0.1);
  assert.ok(Math.abs(d - 0.2) < 0.001);
});
