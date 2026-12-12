import { describe, expect, it } from "vitest";
import { initialJourneyState, updateJourney, type GpsReading, type JourneyCamera, type JourneyEvent } from "../src/lib/journey";

// Test geometry only: a straight road running due south along longitude 147.0.
// These points are made up for the test and are NOT camera locations.
const LNG = 147.0;
const START_LAT = -34.0;
const M_PER_DEG_LAT = 111_195;

function camera(id: string, metresSouth: number, extra: Partial<JourneyCamera> = {}): JourneyCamera {
  return {
    id,
    category: "safe_t_cam",
    subtype: "safe_t_cam",
    latitude: START_LAT - metresSouth / M_PER_DEG_LAT,
    longitude: LNG,
    roadName: "Test Highway",
    nearestTown: "Testville",
    facingBearing: null,
    status: "confirmed_operational",
    accuracy: "surveyed",
    accuracyRadiusM: null,
    ...extra,
  };
}

/** Drives south at 90 km/h (25 m/s), one reading per second, offset metres east of the road. */
function drive(cameras: JourneyCamera[], metres: number, opts: { eastOffsetM?: number; accuracyM?: number; heading?: number | null; northbound?: boolean } = {}) {
  let state = initialJourneyState();
  const events: JourneyEvent[] = [];
  const dLng = (opts.eastOffsetM ?? 0) / (M_PER_DEG_LAT * Math.cos((START_LAT * Math.PI) / 180));
  for (let s = 0, t = 0; s <= metres; s += 25, t++) {
    const south = opts.northbound ? metres - s : s;
    const reading: GpsReading = {
      latitude: START_LAT - south / M_PER_DEG_LAT,
      longitude: LNG + dLng,
      accuracyM: opts.accuracyM ?? 8,
      speedMps: 25,
      headingDeg: opts.heading === undefined ? (opts.northbound ? 0 : 180) : opts.heading,
      timestamp: 1_700_000_000_000 + t * 1000,
    };
    const r = updateJourney(state, reading, cameras);
    state = r.state;
    events.push(...r.events);
  }
  return { state, events };
}

describe("journey engine", () => {
  it("records a pass when driving straight past a camera", () => {
    const { state, events } = drive([camera("a", 3000)], 6000);
    const passes = events.filter((e) => e.type === "pass");
    expect(passes).toHaveLength(1);
    expect(state.lastPassed?.cameraId).toBe("a");
  });

  it("shows the next camera ahead and its distance before passing", () => {
    const { state } = drive([camera("a", 3000), camera("b", 9000)], 1000);
    expect(state.next?.camera.id).toBe("a");
    expect(state.next!.distanceM).toBeGreaterThan(1900);
    expect(state.next!.distanceM).toBeLessThan(2100);
  });

  it("moves on to the following camera after a pass", () => {
    const { state } = drive([camera("a", 3000), camera("b", 9000)], 4000);
    expect(state.lastPassed?.cameraId).toBe("a");
    expect(state.next?.camera.id).toBe("b");
  });

  it("does not record a pass on a parallel road 400 m away", () => {
    const { events } = drive([camera("a", 3000)], 6000, { eastOffsetM: 400 });
    expect(events.filter((e) => e.type === "pass")).toHaveLength(0);
  });

  it("ignores a camera that faces the opposite direction", () => {
    const northboundOnly = camera("a", 3000, { facingBearing: 0 });
    const { events, state } = drive([northboundOnly], 6000);
    expect(events.filter((e) => e.type === "pass")).toHaveLength(0);
    expect(state.next).toBeNull();
  });

  it("counts a camera facing our direction", () => {
    const southbound = camera("a", 3000, { facingBearing: 180 });
    const { events } = drive([southbound], 6000);
    expect(events.filter((e) => e.type === "pass")).toHaveLength(1);
  });

  it("ignores inaccurate GPS readings", () => {
    const { events, state } = drive([camera("a", 3000)], 6000, { accuracyM: 80 });
    expect(events).toHaveLength(0);
    expect(state.gpsQuality).toBe("weak");
  });

  it("announces 2 km and 500 m once each", () => {
    const { events } = drive([camera("a", 5000)], 4900);
    const thresholds = events.filter((e) => e.type === "approaching").map((e) => (e.type === "approaching" ? e.thresholdM : 0));
    expect(thresholds).toEqual([2000, 500]);
  });

  it("works out heading from movement when the phone gives none", () => {
    const { events } = drive([camera("a", 3000)], 6000, { heading: null });
    expect(events.filter((e) => e.type === "pass")).toHaveLength(1);
  });

  it("does not treat a camera behind as the next camera", () => {
    const { state } = drive([camera("a", 3000)], 6000, { northbound: true });
    // Driving north from 6 km south: camera at 3 km is passed, then nothing ahead.
    expect(state.lastPassed?.cameraId).toBe("a");
    expect(state.next).toBeNull();
  });
});
