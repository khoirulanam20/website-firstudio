"use client";

import { useSyncExternalStore } from "react";

const EVENT = "firstudio:query";

function subscribe(listener: () => void) {
  window.addEventListener("popstate", listener);
  window.addEventListener(EVENT, listener);
  return () => {
    window.removeEventListener("popstate", listener);
    window.removeEventListener(EVENT, listener);
  };
}

/** Nilai parameter URL. Kosong saat render di server, jadi HTML awal selalu berisi daftar lengkap. */
export const useQuery = (name: string) =>
  useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(window.location.search).get(name) ?? "",
    () => "",
  );

export function setQuery(values: Record<string, string | null>) {
  const url = new URL(window.location.href);
  for (const [name, value] of Object.entries(values)) {
    if (value) url.searchParams.set(name, value);
    else url.searchParams.delete(name);
  }
  window.history.pushState(null, "", url);
  window.dispatchEvent(new Event(EVENT));
}

const queries = ["(min-width: 1024px)", "(min-width: 768px)"];
function subscribeSize(listener: () => void) {
  const lists = queries.map((query) => window.matchMedia(query));
  lists.forEach((list) => list.addEventListener("change", listener));
  return () => lists.forEach((list) => list.removeEventListener("change", listener));
}

/** Jumlah kartu per tahap: 9 di desktop, 8 di tablet, 6 di mobile. */
export const usePageSize = () =>
  useSyncExternalStore(
    subscribeSize,
    () => (window.matchMedia(queries[0]).matches ? 9 : window.matchMedia(queries[1]).matches ? 8 : 6),
    () => 9,
  );
