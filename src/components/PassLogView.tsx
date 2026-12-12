"use client";

import { useMemo } from "react";
import { CATEGORY_STYLES, SUBTYPE_LABELS } from "@/lib/cameras/categories";
import { directionWord } from "@/lib/geo";
import type { PassRecord } from "@/lib/journey";
import { clearPassLog, KEEP_DAYS, parsePassLog, PASS_LOG_KEY } from "@/lib/passLog";
import { useStoredValue } from "@/lib/useStoredValue";

export function PassLogView() {
  const [raw] = useStoredValue(PASS_LOG_KEY);
  const log = useMemo(() => (raw === null ? null : parsePassLog(raw)), [raw]);

  if (log === null) return <p className="muted">Loading…</p>;

  const byDay = new Map<string, PassRecord[]>();
  for (const p of [...log].sort((a, b) => b.passedAt.localeCompare(a.passedAt))) {
    const day = new Date(p.passedAt).toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    byDay.set(day, [...(byDay.get(day) ?? []), p]);
  }

  return (
    <>
      {log.length === 0 ? (
        <p className="card">No camera passes recorded yet. Passes are recorded during a Live Journey.</p>
      ) : (
        [...byDay.entries()].map(([day, passes]) => (
          <div key={day} className="card">
            <h2 style={{ marginTop: 0 }}>{day}</h2>
            <ul className="loglist">
              {passes.map((p) => (
                <li key={p.cameraId + p.passedAt}>
                  <strong>{new Date(p.passedAt).toLocaleTimeString("en-AU", { hour: "2-digit", minute: "2-digit" })}</strong>{" "}
                  {SUBTYPE_LABELS[p.subtype] ?? CATEGORY_STYLES[p.category].shortLabel}
                  <div className="muted">
                    {p.town ? `${p.town} · ` : ""}
                    {p.road} · {directionWord(p.headingDeg)}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))
      )}
      {log.length > 0 && (
        <button
          className="btn danger"
          onClick={() => {
            if (window.confirm("Delete the whole passing log from this phone?")) {
              clearPassLog();
            }
          }}
        >
          Delete passing log
        </button>
      )}
      <p className="muted">Entries older than {KEEP_DAYS} days are removed automatically.</p>
    </>
  );
}
