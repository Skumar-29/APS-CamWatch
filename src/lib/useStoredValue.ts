"use client";

import { useCallback, useSyncExternalStore } from "react";

// Reads and writes a value saved on this phone (localStorage), and updates the screen
// when it changes. Returns null before the page has loaded in the browser.
const EVENT = "aps-tcam-storage";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

export function notifyStoredValueChanged() {
  window.dispatchEvent(new Event(EVENT));
}

export function useStoredValue(key: string): [string | null, (v: string | null) => void] {
  const value = useSyncExternalStore(
    subscribe,
    () => window.localStorage.getItem(key) ?? "",
    () => null,
  );
  const set = useCallback(
    (v: string | null) => {
      if (v === null) window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, v);
      notifyStoredValueChanged();
    },
    [key],
  );
  return [value, set];
}
