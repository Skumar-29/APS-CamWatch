// Converts rows from the TfNSW camera CSV files into camera records.
// Kept separate from the download step so it can be tested without the internet.

// Generous box around NSW and the ACT. Anything outside is rejected, never "fixed up".
const NSW_BOUNDS = { minLat: -37.6, maxLat: -28.1, minLng: 140.9, maxLng: 153.7 };

function slug(s) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

export function convertNswRows(rows, kind, { sourceUrl, today, firstSeen = new Map() }) {
  const [header, ...data] = rows;
  const col = (name) => header.findIndex((h) => h.trim().toUpperCase() === name);
  const iSchool = col("SZ?");
  const iTown = col("SUBURB/TOWN");
  const iRoad = col("ROAD/S");
  if (iTown < 0 || iRoad < 0) throw new Error(`Unexpected columns in NSW ${kind} file: ${header.join(" | ")}`);

  // Coordinate columns come in pairs: Lat(1), Long(1), Lat(2), Long(2), ...
  const pairs = [];
  for (let n = 1; n <= 6; n++) {
    const a = col(`LAT(${n})`);
    const b = col(`LONG(${n})`);
    if (a >= 0 && b >= 0) pairs.push([a, b, n]);
  }

  const cameras = [];
  const problems = [];
  for (const r of data) {
    const town = (r[iTown] || "").trim();
    const road = (r[iRoad] || "").trim();
    if (!town && !road) continue;
    const schoolZone = (r[iSchool] || "").trim().toUpperCase() === "Y";
    let found = 0;
    for (const [a, b, n] of pairs) {
      const latText = (r[a] || "").trim();
      const lngText = (r[b] || "").trim();
      if (!latText && !lngText) continue;
      const lat = Number(latText);
      const lng = Number(lngText);
      if (
        !Number.isFinite(lat) ||
        !Number.isFinite(lng) ||
        lat < NSW_BOUNDS.minLat ||
        lat > NSW_BOUNDS.maxLat ||
        lng < NSW_BOUNDS.minLng ||
        lng > NSW_BOUNDS.maxLng
      ) {
        problems.push(`${kind}: "${town} - ${road}" camera ${n} has an invalid position (${latText}, ${lngText})`);
        continue;
      }
      found++;
      const id = `nsw-${kind === "red_light" ? "rl" : "fx"}-${slug(town)}-${slug(road)}-${n}`;
      cameras.push({
        id,
        category: "fixed_speed",
        subtype: kind === "red_light" ? "red_light_speed" : "fixed_speed",
        latitude: Math.round(lat * 1e6) / 1e6,
        longitude: Math.round(lng * 1e6) / 1e6,
        roadName: road,
        state: "NSW",
        nearestTown: town,
        townRelation: "unknown",
        facingBearing: null,
        directionLabel: null,
        schoolZone,
        status: "believed_operational",
        accuracy: "official_coordinates",
        accuracyRadiusM: null,
        confidence: 70,
        sourceUrl,
        sourceOrganisation: "Transport for NSW",
        firstRecorded: firstSeen.get(id) || today,
        lastVerified: today,
        accuracyNotes:
          "Position from the official TfNSW open data file (dataset last updated by TfNSW in August 2023). Direction not published.",
      });
    }
    if (found === 0) problems.push(`${kind}: "${town} - ${road}" has no usable position and was skipped`);
  }
  return { cameras, problems };
}
