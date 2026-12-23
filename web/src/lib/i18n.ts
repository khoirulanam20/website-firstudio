export const locales = ["id", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "id";

export const isLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);

/** Alamat publik: Indonesia tanpa awalan, Inggris memakai /en. */
export function localePath(locale: Locale, path = "/") {
  if (locale === defaultLocale) return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

/** Membuang awalan bahasa dari pathname, termasuk awalan internal /id hasil rewrite. */
export function stripLocale(pathname: string) {
  const [, first, ...rest] = pathname.split("/");
  return isLocale(first ?? "") ? `/${rest.join("/")}` : pathname || "/";
}

/** Alamat sub-layanan: halamannya sendiri kalau ada, kalau tidak bagiannya di halaman induk. */
export function itemHref(locale: Locale, solution: string, item: { slug: string; page?: unknown }) {
  return localePath(locale, `/solusi/${solution}${item.page ? "/" : "#"}${item.slug}`);
}

/** Mengisi penanda {nama} di dalam teks. */
export function fill(text: string, values: Record<string, string | number>) {
  return text.replace(/\{(\w+)\}/g, (match, key) => String(values[key] ?? match));
}
