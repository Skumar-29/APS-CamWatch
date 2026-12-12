import { describe, expect, it } from "vitest";
import { angleDiff, bearingDeg, directionWord, distanceM, formatDistance } from "../src/lib/geo";

describe("geo helpers", () => {
  it("measures one degree of latitude as about 111 km", () => {
    const d = distanceM({ latitude: -34, longitude: 147 }, { latitude: -35, longitude: 147 });
    expect(d).toBeGreaterThan(111_000);
    expect(d).toBeLessThan(111_400);
  });
  it("gives bearing 180 for due south and 90 for due east", () => {
    expect(bearingDeg({ latitude: -34, longitude: 147 }, { latitude: -35, longitude: 147 })).toBeCloseTo(180, 5);
    expect(bearingDeg({ latitude: 0, longitude: 147 }, { latitude: 0, longitude: 148 })).toBeCloseTo(90, 5);
  });
  it("finds the smallest angle between bearings across north", () => {
    expect(angleDiff(350, 10)).toBe(20);
    expect(angleDiff(10, 350)).toBe(20);
    expect(angleDiff(0, 180)).toBe(180);
  });
  it("names directions and formats distances", () => {
    expect(directionWord(182)).toBe("Southbound");
    expect(formatDistance(456)).toBe("460 m");
    expect(formatDistance(12_345)).toBe("12.3 km");
  });
});
