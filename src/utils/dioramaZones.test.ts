import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  DIORAMA_ZONES,
  OVERVIEW_CAMERA_DESKTOP,
  OVERVIEW_CAMERA_MOBILE,
  OVERVIEW_CAMERA_TABLET,
  getAdjacentZoneId,
  getViewportTier,
  getZoneById,
  getZoneCameraPose,
} from "./dioramaZones.ts";

describe("dioramaZones", () => {
  it("defines 5 distinct architectural zones with bilingual EN/ES copy", () => {
    assert.equal(DIORAMA_ZONES.length, 5);
    const ids = new Set(DIORAMA_ZONES.map((z) => z.id));
    assert.equal(ids.size, 5);

    for (const zone of DIORAMA_ZONES) {
      assert.ok(zone.copy.en.navLabel.length > 0);
      assert.ok(zone.copy.es.navLabel.length > 0);
      assert.ok(zone.copy.en.pinLabel.length > 0);
      assert.ok(zone.copy.es.pinLabel.length > 0);
      assert.ok(zone.anchor[1] > 1.5, `${zone.id} pin anchor should float above the pavilion`);
    }
  });

  it("classifies viewport widths into desktop, tablet, and mobile tiers", () => {
    assert.equal(getViewportTier(1440), "desktop");
    assert.equal(getViewportTier(1024), "desktop");
    assert.equal(getViewportTier(768), "tablet");
    assert.equal(getViewportTier(640), "tablet");
    assert.equal(getViewportTier(390), "mobile");
    assert.equal(getViewportTier(360), "mobile");
  });

  it("shifts desktop zone targets right for the side drawer and lowers sheet targets for bottom sheets", () => {
    for (const zone of DIORAMA_ZONES) {
      const desktopPose = getZoneCameraPose(zone.id, "desktop");
      const tabletPose = getZoneCameraPose(zone.id, "tablet");
      const mobilePose = getZoneCameraPose(zone.id, "mobile");

      assert.deepEqual(tabletPose, mobilePose);
      assert.ok(
        desktopPose.target[0] > tabletPose.target[0],
        `${zone.id} desktop target X should shift right for the right-side drawer`
      );
      assert.ok(
        tabletPose.target[1] < desktopPose.target[1],
        `${zone.id} bottom-sheet target Y should sit lower so the pavilion stays visible in the top half`
      );
    }
  });

  it("returns progressively wider overview poses from desktop to tablet to mobile", () => {
    assert.deepEqual(getZoneCameraPose("overview", "desktop"), OVERVIEW_CAMERA_DESKTOP);
    assert.deepEqual(getZoneCameraPose("overview", "tablet"), OVERVIEW_CAMERA_TABLET);
    assert.deepEqual(getZoneCameraPose("overview", "mobile"), OVERVIEW_CAMERA_MOBILE);
    assert.ok(OVERVIEW_CAMERA_TABLET.position[0] > OVERVIEW_CAMERA_DESKTOP.position[0]);
    assert.ok(OVERVIEW_CAMERA_MOBILE.position[0] > OVERVIEW_CAMERA_TABLET.position[0]);
  });

  it("wraps circularly when stepping to adjacent zones", () => {
    assert.equal(getAdjacentZoneId("atelier", "next"), "gallery");
    assert.equal(getAdjacentZoneId("courtyard", "next"), "atelier");
    assert.equal(getAdjacentZoneId("atelier", "prev"), "courtyard");
    assert.equal(getAdjacentZoneId("foundry", "prev"), "archive");
  });

  it("resolves zone specs by id", () => {
    const archive = getZoneById("archive");
    assert.equal(archive.code, "03");
    assert.equal(archive.copy.en.navLabel, "Resumes");
  });
});
