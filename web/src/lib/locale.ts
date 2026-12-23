import { locale as localeParam } from "next/root-params";
import { defaultLocale, isLocale, type Locale } from "./i18n";

/** Bahasa halaman yang sedang dirender. Hanya untuk Server Component. */
export async function getLocale(): Promise<Locale> {
  const value = await localeParam();
  return typeof value === "string" && isLocale(value) ? value : defaultLocale;
}
