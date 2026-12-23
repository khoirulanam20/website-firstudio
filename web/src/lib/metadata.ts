import type { Metadata } from "next";
import { getSettings } from "./content";
import { locales, localePath, type Locale } from "./i18n";
import { site } from "./site";

type Options = {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  image?: string;
  article?: { publishedTime: string; modifiedTime: string; author: string };
  /** Bahasa yang benar-benar punya isi. Bahasa lain menunjuk ke bahasa pertama supaya tidak dihitung ganda. */
  available?: readonly Locale[];
};

/** Google memotong judul di sekitar panjang ini. */
export const TITLE_LIMIT = 60;
const suffix = ` | ${site.name}`;
/** Judul lengkap yang masih muat setelah ditambah nama situs. */
export const fitsWithName = (title: string) => title.length + suffix.length <= TITLE_LIMIT;

const defaultImage = { url: "/images/og.png", width: 1200, height: 630 };

export async function pageMetadata({
  locale,
  path,
  title,
  description,
  image,
  article,
  available = locales,
}: Options): Promise<Metadata> {
  const url = localePath(available.includes(locale) ? locale : available[0], path);
  const shared = image ?? (await getSettings(locale)).shareImage;
  const images = [{ ...(shared ? { url: shared } : defaultImage), alt: title }];
  // Nama situs hanya ditambahkan kalau belum ada di judul dan masih muat.
  const absolute = title.includes(site.name) || !fitsWithName(title);
  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: {
      canonical: url,
      languages:
        available.length > 1
          ? {
              ...Object.fromEntries(available.map((item) => [item, localePath(item, path)])),
              "x-default": localePath(available[0], path),
            }
          : undefined,
    },
    openGraph: {
      title,
      description,
      url,
      siteName: site.name,
      locale: locale === "id" ? "id_ID" : "en_US",
      images,
      ...(article
        ? {
            type: "article" as const,
            publishedTime: article.publishedTime,
            modifiedTime: article.modifiedTime,
            authors: [article.author],
          }
        : { type: "website" as const }),
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
