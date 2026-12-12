import { describe, expect, it } from "vitest";
import { parseCsv } from "../scripts/csv.mjs";
import { convertNswRows } from "../scripts/nsw-convert.mjs";

// Sample rows in the same layout as the TfNSW file. Coordinates here are test values only.
const sample = `SZ?,SUBURB/TOWN,ROAD/S,Cameras,Lat(1),Long(1),Lat(2),Long(2)
Y,Sampletown,"Test Road, between A Street and B Street (school zone)",2,-33.5,151.0,-33.6,151.1
N,Elsewhere,Bad Road,1,-10.0,151.0,,
N,Nowhere,Blank Road,1,,,,
`;

describe("NSW import conversion", () => {
  const rows = parseCsv(sample);
  const { cameras, problems } = convertNswRows(rows, "fixed", { sourceUrl: "https://example.test", today: "2026-12-12" });

  it("reads quoted road names containing commas", () => {
    expect(cameras[0].roadName).toBe("Test Road, between A Street and B Street (school zone)");
  });
  it("creates one record per camera position", () => {
    expect(cameras).toHaveLength(2);
    expect(cameras[1].latitude).toBe(-33.6);
  });
  it("marks school zones", () => {
    expect(cameras[0].schoolZone).toBe(true);
  });
  it("rejects positions outside NSW and rows with no position, without inventing anything", () => {
    expect(problems).toHaveLength(3);
    expect(cameras.find((c: { nearestTown: string }) => c.nearestTown === "Elsewhere")).toBeUndefined();
  });
});
