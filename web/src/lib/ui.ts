import en from "@/content/en/ui.json";
import id from "@/content/id/ui.json";
import type { Locale } from "./i18n";
import type { Ui } from "./types";

/** Semua teks antarmuka. Judul dan paragraf halaman di dalamnya ditimpa oleh isi CMS. */
export const labels: Record<Locale, Ui> = { id, en };
