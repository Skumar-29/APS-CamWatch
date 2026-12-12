"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ALL_CAMERAS } from "@/data";
import { CATEGORY_STYLES, STATUS_LABELS, SUBTYPE_LABELS } from "@/lib/cameras/categories";
import { directionWord, formatDistance } from "@/lib/geo";
import {
  initialJourneyState,
  updateJourney,
  type GpsReading,
  type JourneyCamera,
  type JourneyEvent,
  type JourneyState,
} from "@/lib/journey";
import { addPass } from "@/lib/passLog";
import { buildDemoDrive } from "@/lib/demoDrive";
import { useStoredValue } from "@/lib/useStoredValue";

type Mode = "idle" | "live" | "demo";

function cameraName(c: Pick<JourneyCamera, "subtype" | "category">) {
  return SUBTYPE_LABELS[c.subtype] ?? CATEGORY_STYLES[c.category].shortLabel;
}

function speak(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-AU";
  u.rate = 1;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

function spokenDistance(m: number) {
  return m < 1000 ? `${Math.round(m / 100) * 100} metres` : `${(m / 1000).toFixed(1)} kilometres`;
}

export function JourneyView() {
  const [mode, setMode] = useState<Mode>("idle");
  const [state, setState] = useState<JourneyState>(initialJourneyState);
  const [voiceSetting, setVoiceSetting] = useStoredValue("aps-tcam.voice");
  const voiceOn = voiceSetting !== "off";
  const [error, setError] = useState<string | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const stateRef = useRef<JourneyState>(initialJourneyState());
  const voiceRef = useRef(true);
  const watchId = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const wakeLock = useRef<WakeLockSentinel | null>(null);
  const modeRef = useRef<Mode>("idle");

  const cameras: JourneyCamera[] = useMemo(() => ALL_CAMERAS, []);

  useEffect(() => {
    voiceRef.current = voiceOn;
  }, [voiceOn]);

  const handleEvents = useCallback((events: JourneyEvent[]) => {
    for (const e of events) {
      if (e.type === "pass") {
        if (modeRef.current === "live") addPass(e.pass);
        if (voiceRef.current) speak(`Passed ${cameraName(e.pass)}${e.pass.town ? `, ${e.pass.town}` : ""}.`);
      } else if (e.type === "approaching" && voiceRef.current) {
        speak(`${cameraName(e.camera)} ahead, about ${spokenDistance(e.distanceM)}.`);
      }
    }
  }, []);

  const onReading = useCallback(
    (r: GpsReading) => {
      setAccuracy(r.accuracyM);
      const { state: next, events } = updateJourney(stateRef.current, r, cameras);
      stateRef.current = next;
      setState(next);
      handleEvents(events);
    },
    [cameras, handleEvents],
  );

  const keepAwake = async () => {
    try {
      if ("wakeLock" in navigator) wakeLock.current = await navigator.wakeLock.request("screen");
    } catch {
      /* Not supported or refused: the journey still works while the screen is on. */
    }
  };

  const stop = useCallback(() => {
    if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current);
    if (timer.current) clearInterval(timer.current);
    watchId.current = null;
    timer.current = null;
    wakeLock.current?.release().catch(() => {});
    wakeLock.current = null;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    modeRef.current = "idle";
    setMode("idle");
  }, []);

  useEffect(() => stop, [stop]);

  // Re-acquire the screen wake lock when the page becomes visible again.
  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === "visible" && modeRef.current !== "idle") keepAwake();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const reset = () => {
    stateRef.current = initialJourneyState();
    setState(stateRef.current);
    setError(null);
    setAccuracy(null);
  };

  const startLive = () => {
    reset();
    if (!("geolocation" in navigator)) {
      setError("This device or browser does not provide GPS location.");
      return;
    }
    if ("speechSynthesis" in window && voiceRef.current) speak("Live camera journey started.");
    modeRef.current = "live";
    setMode("live");
    keepAwake();
    watchId.current = navigator.geolocation.watchPosition(
      (p) =>
        onReading({
          latitude: p.coords.latitude,
          longitude: p.coords.longitude,
          accuracyM: p.coords.accuracy,
          speedMps: p.coords.speed,
          headingDeg: p.coords.heading,
          timestamp: p.timestamp,
        }),
      (err) => {
        setError(
          err.code === err.PERMISSION_DENIED
            ? "Location permission was refused. Allow location for this site in your phone settings, then try again."
            : "Your location is not available right now. Waiting for GPS…",
        );
        if (err.code === err.PERMISSION_DENIED) stop();
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 },
    );
  };

  const startDemo = () => {
    reset();
    const drive = buildDemoDrive(ALL_CAMERAS);
    if (!drive) {
      setError("No suitable camera is available for a demo drive.");
      return;
    }
    modeRef.current = "demo";
    setMode("demo");
    let i = 0;
    timer.current = setInterval(() => {
      if (i >= drive.length) {
        stop();
        return;
      }
      onReading(drive[i++]);
    }, 250);
  };

  const toggleVoice = () => {
    const v = !voiceOn;
    voiceRef.current = v;
    setVoiceSetting(v ? "on" : "off");
    if (!v && "speechSynthesis" in window) window.speechSynthesis.cancel();
  };

  if (mode === "idle") {
    return (
      <div className="page">
        <h1>Live Camera Journey</h1>
        <p>
          While this screen is open, the app shows the next documented camera ahead in your direction of travel, how far
          away it is, and the last camera you passed. Each pass is saved in your <Link href="/log">passing log</Link> so
          you can check it against your work diary at your next stop.
        </p>
        <div className="notice">
          <strong>Before you start</strong>
          <ul>
            <li>Mount your phone in a fixed cradle and start the journey before you drive. Nothing needs a tap while moving.</li>
            <li>Keep this screen open. iPhones stop GPS for web apps when the screen locks or another app is in front.</li>
            <li>Only cameras shown on the map are announced. See <Link href="/coverage">coverage</Link>.</li>
            <li>Distances in this version are straight-line, so they can be shorter than the road distance.</li>
            <li>This app is a guide. Always follow road signs, road rules and your fatigue obligations.</li>
          </ul>
        </div>
        <p className="muted">Privacy: your location is used only on this phone. It is never sent to our servers.</p>
        {error && <p className="notice" role="alert">{error}</p>}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
          <button className="btn primary" onClick={startLive}>
            Start live journey
          </button>
          <button className="btn" onClick={startDemo}>
            Try a demo drive
          </button>
        </div>
      </div>
    );
  }

  const next = state.next;
  const last = state.lastPassed;
  const historical = next && next.camera.status === "historical_unconfirmed";
  return (
    <div className="drive">
      {mode === "demo" && (
        <div className="notice">Demo: a simulated drive past a real camera from the map. Your location is not used and nothing is saved.</div>
      )}
      <div className="status" aria-live="polite">
        {state.gpsQuality === "good" ? (
          <span className="good">GPS good{accuracy ? ` ±${Math.round(accuracy)} m` : ""}</span>
        ) : state.gpsQuality === "weak" ? (
          <span className="weak">GPS weak{accuracy ? ` ±${Math.round(accuracy)} m` : ""}, waiting for a better signal</span>
        ) : (
          <span>Waiting for GPS…</span>
        )}
        {state.headingDeg !== null && <span>{directionWord(state.headingDeg)}</span>}
        {state.speedKmh !== null && <span>{Math.round(state.speedKmh)} km/h</span>}
      </div>
      {error && <p className="notice" role="alert">{error}</p>}

      <section>
        <div className="label">Next camera</div>
        {next ? (
          <>
            <div className="bigcat">{cameraName(next.camera)}</div>
            <div className="sub">
              {next.camera.nearestTown ? `Near ${next.camera.nearestTown} · ` : ""}
              {next.camera.roadName}
            </div>
            <div className="bigdist">{formatDistance(next.distanceM)}</div>
            <div className="muted">
              Straight-line distance{next.etaMinutes ? ` · about ${next.etaMinutes} min` : ""}
            </div>
            <p>
              <span className={`statuschip${historical ? " hist" : ""}`}>{STATUS_LABELS[next.camera.status]}</span>
            </p>
          </>
        ) : (
          <div className="sub muted">
            {state.headingDeg === null
              ? "Start moving so the app can work out your direction."
              : "No documented camera ahead within 50 km in your direction."}
          </div>
        )}
      </section>

      <section>
        <div className="label">Last passed</div>
        {last ? (
          <div className="sub">
            {cameraName(last)} at {new Date(last.passedAt).toLocaleTimeString("en-AU", { hour: "2-digit", minute: "2-digit" })}
            <div className="muted">
              {last.town ? `${last.town} · ` : ""}
              {last.road}
            </div>
          </div>
        ) : (
          <div className="sub muted">None yet on this journey.</div>
        )}
      </section>

      <div className="drivebtns">
        <button className="btn danger" onClick={stop}>
          Stop journey
        </button>
        <button className="btn" onClick={toggleVoice} aria-pressed={voiceOn} style={{ flex: "0 0 120px" }}>
          Voice {voiceOn ? "on" : "off"}
        </button>
      </div>
    </div>
  );
}
