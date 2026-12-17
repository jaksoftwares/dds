"use client";

import { useSyncExternalStore } from "react";

// The visitor's choice for analytics and advertising cookies. Stored only in
// this browser. Nothing non-essential loads until the choice is "granted".

export type Consent = "granted" | "denied" | null;
const KEY = "dp_consent";
const listeners = new Set<() => void>();

function read(): Consent {
  try {
    const v = window.localStorage.getItem(KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

export function setConsent(value: Exclude<Consent, null>): void {
  try {
    window.localStorage.setItem(KEY, value);
  } catch {
    // Storage blocked: the choice applies to this page view only.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The current choice. Null means the visitor has not chosen yet. */
export function useConsent(): Consent {
  return useSyncExternalStore(subscribe, read, () => null);
}
