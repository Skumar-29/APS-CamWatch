// The journey engine: turns GPS readings into "next camera", "last passed" and pass events.
// It is pure logic with no browser code, so it can be tested by replaying recorded trips
// and reused unchanged in a future native app.
//
// Version 1 limits (shown to drivers in the app):
// - Distances are straight-line, because road matching arrives with route data later.
// - A camera with no published direction is treated as applying to both directions.

import { angleDiff, bearingDeg, distanceM, type LatLng } from "./geo";
import type { CameraSite } from "./cameras/types";

export interface GpsReading extends LatLng {
  /** Accuracy radius reported by the phone, in metres. */
  accuracyM: number;
  /** Metres per second, if the phone reports it. */
  speedMps: number | null;
  /** Compass heading, if the phone reports it. */
  headingDeg: number | null;
  /** Milliseconds since 1970. */
  timestamp: number;
}

export type JourneyCamera = Pick<
  CameraSite,
  | "id"
  | "category"
  | "subtype"
  | "latitude"
  | "longitude"
  | "roadName"
  | "nearestTown"
  | "facingBearing"
  | "status"
  | "accuracy"
  | "accuracyRadiusM"
>;

export interface PassRecord {
  cameraId: string;
  category: CameraSite["category"];
  subtype: string;
  road: string;
  town: string | null;
  passedAt: string; // ISO time
  headingDeg: number;
}

export interface NextCamera {
  camera: JourneyCamera;
  distanceM: number;
  /** Minutes, only when speed has been steady. */
  etaMinutes: number | null;
}

export type GpsQuality = "good" | "weak" | "waiting";

interface Tracker {
  armed: boolean;
  closestM: number;
  behindCount: number;
}

export interface JourneyState {
  lastAccepted: GpsReading | null;
  headingDeg: number | null;
  speedKmh: number | null;
  smoothedSpeedKmh: number | null;
  steadySince: number | null;
  gpsQuality: GpsQuality;
  next: NextCamera | null;
  lastPassed: PassRecord | null;
  trackers: Record<string, Tracker>;
  /** Camera id -> time of last recorded pass, to avoid double counting. */
  recentPasses: Record<string, number>;
  /** Camera id -> distance thresholds already announced. */
  announced: Record<string, number[]>;
}

export type JourneyEvent =
  | { type: "pass"; pass: PassRecord }
  | { type: "approaching"; camera: JourneyCamera; distanceM: number; thresholdM: number };

export const DEFAULT_CONFIG = {
  /** Readings less accurate than this are ignored. */
  maxAccuracyM: 30,
  /** Below this speed the heading is not updated (it is unreliable when nearly stopped). */
  minSpeedKmh: 10,
  /** Only cameras within this distance are considered. */
  lookaheadM: 50_000,
  /** A camera further away counts as "ahead" if it is within this angle of the heading. */
  aheadAngleDeg: 60,
  /** A camera's published direction must be within this angle of the heading. */
  facingToleranceDeg: 45,
  /** The truck must pass within this distance of the camera point (plus its accuracy radius). */
  passZoneM: 150,
  /** Readings in a row that must show the camera behind before a pass is recorded. */
  confirmReadings: 2,
  /** The same camera cannot be passed again within this time. */
  repassCooldownMs: 10 * 60 * 1000,
  /** Spoken or on-screen announcements at these distances. */
  announceAtM: [2000, 500],
  /** Minutes of steady speed before an arrival time is shown. */
  steadyMinutesForEta: 2,
};
export type JourneyConfig = typeof DEFAULT_CONFIG;

export function initialJourneyState(): JourneyState {
  return {
    lastAccepted: null,
    headingDeg: null,
    speedKmh: null,
    smoothedSpeedKmh: null,
    steadySince: null,
    gpsQuality: "waiting",
    next: null,
    lastPassed: null,
    trackers: {},
    recentPasses: {},
    announced: {},
  };
}

function blendHeading(previous: number | null, current: number, weight = 0.5): number {
  if (previous === null) return current;
  const a = (previous * Math.PI) / 180;
  const b = (current * Math.PI) / 180;
  const x = (1 - weight) * Math.cos(a) + weight * Math.cos(b);
  const y = (1 - weight) * Math.sin(a) + weight * Math.sin(b);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

/** True when the camera applies to the direction the truck is travelling. */
function appliesToDirection(camera: JourneyCamera, heading: number, cfg: JourneyConfig): boolean {
  if (camera.facingBearing === null || camera.facingBearing === undefined) return true;
  return angleDiff(camera.facingBearing, heading) <= cfg.facingToleranceDeg;
}

/**
 * Processes one GPS reading. Returns the new state and any events (passes, announcements).
 * The input state is not modified.
 */
export function updateJourney(
  prev: JourneyState,
  reading: GpsReading,
  cameras: readonly JourneyCamera[],
  cfg: JourneyConfig = DEFAULT_CONFIG,
): { state: JourneyState; events: JourneyEvent[] } {
  const events: JourneyEvent[] = [];

  if (!(reading.accuracyM <= cfg.maxAccuracyM)) {
    return { state: { ...prev, gpsQuality: "weak" }, events };
  }

  const state: JourneyState = {
    ...prev,
    trackers: { ...prev.trackers },
    recentPasses: { ...prev.recentPasses },
    announced: { ...prev.announced },
    gpsQuality: "good",
  };

  // Speed: prefer the phone's value, otherwise work it out from the last reading.
  let speedKmh: number | null = reading.speedMps !== null && reading.speedMps >= 0 ? reading.speedMps * 3.6 : null;
  const last = prev.lastAccepted;
  const moved = last ? distanceM(last, reading) : 0;
  const seconds = last ? (reading.timestamp - last.timestamp) / 1000 : 0;
  if (speedKmh === null && last && seconds > 0) speedKmh = (moved / seconds) * 3.6;
  state.speedKmh = speedKmh;

  // Heading: only updated while moving, because it is unreliable when nearly stopped.
  if (speedKmh !== null && speedKmh >= cfg.minSpeedKmh) {
    let measured: number | null = null;
    if (reading.headingDeg !== null && Number.isFinite(reading.headingDeg)) measured = reading.headingDeg;
    else if (last && moved >= 15) measured = bearingDeg(last, reading);
    if (measured !== null) state.headingDeg = blendHeading(prev.headingDeg, measured);
  }

  // Smoothed speed and "steady" tracking for arrival times.
  if (speedKmh !== null) {
    const s = prev.smoothedSpeedKmh === null ? speedKmh : prev.smoothedSpeedKmh * 0.8 + speedKmh * 0.2;
    state.smoothedSpeedKmh = s;
    const steady = s >= 30 && Math.abs(speedKmh - s) < 15;
    state.steadySince = steady ? (prev.steadySince ?? reading.timestamp) : null;
  }

  state.lastAccepted = reading;
  const heading = state.headingDeg;
  if (heading === null) {
    state.next = null;
    return { state, events };
  }

  let best: NextCamera | null = null;
  for (const cam of cameras) {
    const d = distanceM(reading, cam);
    const tracker = state.trackers[cam.id];
    if (d > cfg.lookaheadM && !tracker) continue;
    if (!appliesToDirection(cam, heading, cfg)) {
      if (tracker) delete state.trackers[cam.id];
      continue;
    }
    const zone = cfg.passZoneM + (cam.accuracyRadiusM ?? 0);
    const toCam = bearingDeg(reading, cam);
    const offset = angleDiff(heading, toCam);
    // Close to the camera the angle swings quickly, so allow a wider "ahead" angle.
    const aheadLimit = d < 300 ? 90 : cfg.aheadAngleDeg;
    const isAhead = offset <= aheadLimit;
    const isBehind = offset >= 100;

    // Pass detection.
    if (isAhead && d <= zone) {
      const t = tracker ?? { armed: true, closestM: d, behindCount: 0 };
      state.trackers[cam.id] = { armed: true, closestM: Math.min(t.closestM, d), behindCount: 0 };
    } else if (tracker?.armed) {
      if (isBehind && d <= zone * 2) {
        const behindCount = tracker.behindCount + 1;
        const closestM = Math.min(tracker.closestM, d);
        if (behindCount >= cfg.confirmReadings) {
          delete state.trackers[cam.id];
          const lastPass = state.recentPasses[cam.id];
          if (closestM <= zone && (lastPass === undefined || reading.timestamp - lastPass > cfg.repassCooldownMs)) {
            const pass: PassRecord = {
              cameraId: cam.id,
              category: cam.category,
              subtype: cam.subtype,
              road: cam.roadName,
              town: cam.nearestTown,
              passedAt: new Date(reading.timestamp).toISOString(),
              headingDeg: Math.round(heading),
            };
            state.recentPasses[cam.id] = reading.timestamp;
            state.lastPassed = pass;
            delete state.announced[cam.id];
            events.push({ type: "pass", pass });
          }
        } else {
          state.trackers[cam.id] = { ...tracker, closestM, behindCount };
        }
      } else if (d > zone * 3) {
        delete state.trackers[cam.id];
      }
    }

    // Next camera ahead.
    const recentlyPassed =
      state.recentPasses[cam.id] !== undefined && reading.timestamp - state.recentPasses[cam.id] < cfg.repassCooldownMs;
    if (isAhead && d <= cfg.lookaheadM && !recentlyPassed && (!best || d < best.distanceM)) {
      best = { camera: cam, distanceM: d, etaMinutes: null };
    }
  }

  if (best) {
    const steadyFor = state.steadySince === null ? 0 : (reading.timestamp - state.steadySince) / 60000;
    if (state.smoothedSpeedKmh && steadyFor >= cfg.steadyMinutesForEta) {
      best.etaMinutes = Math.max(1, Math.round(best.distanceM / 1000 / state.smoothedSpeedKmh * 60));
    }
    // Announce once per threshold. If several are crossed at once (for example when the
    // journey starts close to a camera), announce only the nearest one.
    const done = state.announced[best.camera.id] ?? [];
    const crossed = cfg.announceAtM.filter((t) => best!.distanceM <= t && !done.includes(t));
    if (crossed.length) {
      state.announced[best.camera.id] = [...done, ...crossed];
      events.push({ type: "approaching", camera: best.camera, distanceM: best.distanceM, thresholdM: Math.min(...crossed) });
    }
  }
  state.next = best;
  return { state, events };
}
