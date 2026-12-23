import { hasTrackingConsent } from "./consent";

type TrackEvent = "generate_lead" | "click_whatsapp" | "click_phone" | "click_app";

/** Mengirim peristiwa ke GTM. Jangan sertakan nama, email, nomor telepon, atau isi pesan. */
export function track(event: TrackEvent, details: Record<string, string> = {}) {
  if (!hasTrackingConsent()) return;
  const target = window as Window & { dataLayer?: unknown[] };
  (target.dataLayer ??= []).push({ event, ...details });
}

const links: [prefix: string, event: TrackEvent][] = [
  ["https://wa.me/", "click_whatsapp"],
  ["tel:", "click_phone"],
  ["https://play.google.com/", "click_app"],
];

/** Mencatat klik tautan kontak di seluruh situs dari satu tempat. */
export function trackLinkClicks() {
  const onClick = (event: MouseEvent) => {
    const href = event.target instanceof Element ? event.target.closest("a")?.getAttribute("href") : null;
    const match = links.find(([prefix]) => href?.startsWith(prefix));
    if (match) track(match[1]);
  };
  document.addEventListener("click", onClick);
  return () => document.removeEventListener("click", onClick);
}
