"use client";

import { useSyncExternalStore } from "react";

export type Consent = { statistics: boolean; marketing: boolean; external: boolean };
type State = Consent & { decided: boolean };

const KEY = "firstudio-consent";
const none: State = { statistics: false, marketing: false, external: false, decided: false };
const listeners = new Set<() => void>();
let cache: { raw: string | null; value: State } = { raw: null, value: none };
let memory: string | null = null;

function read(): State {
  let raw = memory;
  try {
    raw = localStorage.getItem(KEY) ?? memory;
  } catch {
    // Penyimpanan diblokir browser: pakai pilihan selama halaman ini terbuka saja.
  }
  if (raw !== cache.raw) {
    let value = none;
    try {
      const saved = raw ? JSON.parse(raw) : null;
      if (saved) {
        value = {
          statistics: saved.statistics === true,
          marketing: saved.marketing === true,
          external: saved.external === true,
          decided: true,
        };
      }
    } catch {
      value = none;
    }
    cache = { raw, value };
  }
  return cache.value;
}

export function saveConsent(consent: Consent) {
  memory = JSON.stringify(consent);
  try {
    localStorage.setItem(KEY, memory);
  } catch {
    // Lihat catatan di read().
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** null selama render di server dan hidrasi. */
export const useConsent = () => useSyncExternalStore<State | null>(subscribe, read, () => null);

/** Untuk dipakai di luar komponen, misalnya saat mencatat klik. */
export function hasTrackingConsent() {
  const { statistics, marketing } = read();
  return statistics || marketing;
}

const OPEN_EVENT = "firstudio:cookie-settings";
export const openCookieSettings = () => window.dispatchEvent(new Event(OPEN_EVENT));
export function onOpenCookieSettings(handler: () => void) {
  window.addEventListener(OPEN_EVENT, handler);
  return () => window.removeEventListener(OPEN_EVENT, handler);
}
