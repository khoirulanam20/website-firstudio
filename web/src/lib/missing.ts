import "server-only";
import { notFound, permanentRedirect } from "next/navigation";
import { getRedirect } from "./content";
import { localePath, type Locale } from "./i18n";

/** Untuk alamat yang isinya tidak ada: dialihkan kalau terdaftar di Pengalihan Alamat, selain itu 404. */
export async function missing(locale: Locale, path: string): Promise<never> {
  const target = await getRedirect(path);
  if (target) permanentRedirect(localePath(locale, target));
  notFound();
}
