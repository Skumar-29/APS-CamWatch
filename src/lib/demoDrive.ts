// Builds a simulated drive past a real camera from the map, for trying Live Journey
// without driving. The camera position is real; the drive itself is simulated.
import type { GpsReading } from "./journey";
import type { CameraSite } from "./cameras/types";

const M_PER_DEG_LAT = 111_195;

export function buildDemoDrive(cameras: CameraSite[]): GpsReading[] | null {
  // Prefer a highway camera outside Sydney so the demo looks like a truck route.
  const pick =
    cameras.find((c) => /highway|motorway|M1|M31/i.test(c.roadName) && c.latitude < -34.2) ??
    cameras.find((c) => c.category === "fixed_speed");
  if (!pick) return null;
  const readings: GpsReading[] = [];
  const start = Date.now();
  // Drive due south from 3 km north of the camera to 1.5 km past it at 90 km/h (25 m per second).
  for (let i = 0, m = -3000; m <= 1500; m += 25, i++) {
    readings.push({
      latitude: pick.latitude - m / M_PER_DEG_LAT,
      longitude: pick.longitude,
      accuracyM: 6,
      speedMps: 25,
      headingDeg: 180,
      timestamp: start + i * 1000,
    });
  }
  return readings;
}
