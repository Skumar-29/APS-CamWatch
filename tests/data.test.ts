import { describe, expect, it } from "vitest";
import { ALL_CAMERAS } from "../src/data";
import { CAMERA_CATEGORIES, LOCATION_ACCURACIES, OPERATIONAL_STATUSES, STATES } from "../src/lib/cameras/types";

// Checks every camera record shipped with the app.
describe("camera data", () => {
  it("has records", () => {
    expect(ALL_CAMERAS.length).toBeGreaterThan(0);
  });
  it("gives every record a source, valid position inside Australia and valid labels", () => {
    for (const c of ALL_CAMERAS) {
      expect(c.sourceUrl, c.id).toMatch(/^https:\/\//);
      expect(c.sourceOrganisation, c.id).not.toBe("");
      expect(c.latitude, c.id).toBeGreaterThan(-44);
      expect(c.latitude, c.id).toBeLessThan(-10);
      expect(c.longitude, c.id).toBeGreaterThan(112);
      expect(c.longitude, c.id).toBeLessThan(154);
      expect(CAMERA_CATEGORIES).toContain(c.category);
      expect(OPERATIONAL_STATUSES).toContain(c.status);
      expect(LOCATION_ACCURACIES).toContain(c.accuracy);
      expect(STATES).toContain(c.state);
      expect(c.lastVerified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
  it("never shows a town-level record as an exact point", () => {
    expect(ALL_CAMERAS.filter((c) => c.accuracy === "town_level")).toHaveLength(0);
  });
  it("requires an uncertainty radius for approximate positions", () => {
    for (const c of ALL_CAMERAS.filter((c) => c.accuracy === "approximate")) expect(c.accuracyRadiusM).toBeGreaterThan(0);
  });
  it("has unique ids", () => {
    expect(new Set(ALL_CAMERAS.map((c) => c.id)).size).toBe(ALL_CAMERAS.length);
  });
});
