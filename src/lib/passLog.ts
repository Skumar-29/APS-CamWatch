// The passing log: a record of monitoring sites passed, kept only on this phone.
// It is for the driver's own reference and is NOT a work diary.
import type { PassRecord } from "./journey";
import { notifyStoredValueChanged } from "./useStoredValue";

export const PASS_LOG_KEY = "aps-tcam.passLog.v1";
const KEY = PASS_LOG_KEY;
export const KEEP_DAYS = 30;

/** Parses the saved log text and drops entries older than KEEP_DAYS. */
export function parsePassLog(text: string | null): PassRecord[] {
  try {
    const all = JSON.parse(text || "[]") as PassRecord[];
    const cutoff = Date.now() - KEEP_DAYS * 86_400_000;
    return all.filter((p) => Date.parse(p.passedAt) >= cutoff);
  } catch {
    return [];
  }
}

export function readPassLog(): PassRecord[] {
  if (typeof window === "undefined") return [];
  return parsePassLog(window.localStorage.getItem(KEY));
}

export function addPass(pass: PassRecord): void {
  const log = readPassLog();
  log.push(pass);
  window.localStorage.setItem(KEY, JSON.stringify(log));
  notifyStoredValueChanged();
}

export function clearPassLog(): void {
  window.localStorage.removeItem(KEY);
  notifyStoredValueChanged();
}
