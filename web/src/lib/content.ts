/**
 * Satu-satunya pintu masuk isi web. Sumbernya Strapi kalau STRAPI_URL diisi,
 * atau berkas JSON di src/content untuk pengembangan lokal.
 */
import { cmsSource } from "./content-cms";
import { jsonSource } from "./content-json";
import { itemHref, locales, localePath, type Locale } from "./i18n";
import { hasCms } from "./strapi";
import type { Article, ArticleRecord, ArticleSummary } from "./types";

const source = hasCms ? cmsSource : jsonSource;
export const { getUi, getSolutions, getProducts, getProjects, getLegal, getSettings, getClients } = source;

export const getSolution = async (locale: Locale, slug: string) =>
  (await getSolutions(locale)).find((item) => item.slug === slug);

/** Sub-layanan yang punya halaman sendiri. */
export async function getSolutionItem(locale: Locale, slug: string, itemSlug: string) {
  const solution = await getSolution(locale, slug);
  const item = solution?.items.find((entry) => entry.slug === itemSlug);
  return solution && item?.page ? { solution, item, page: item.page } : undefined;
}

/** Nama dan alamat layanan dari "slug" atau "slug/sub-layanan". */
export async function getSolutionLink(locale: Locale, target: string) {
  const [slug, itemSlug] = target.split("/");
  const solution = await getSolution(locale, slug);
  if (!solution) return undefined;
  const item = solution.items.find((entry) => entry.slug === itemSlug);
  return item
    ? { title: item.title, href: itemHref(locale, slug, item) }
    : { title: solution.title, href: localePath(locale, `/solusi/${slug}`) };
}

export const getProject = async (locale: Locale, slug: string) =>
  (await getProjects(locale)).find((item) => item.slug === slug);

export async function getProjectsBySlug(locale: Locale, slugs: string[]) {
  const all = await getProjects(locale);
  return slugs.flatMap((slug) => all.find((item) => item.slug === slug) ?? []);
}

const summarize = (item: ArticleRecord, locale: Locale): ArticleSummary => ({
  slug: item.slug,
  title: item.title[locale],
  category: item.category,
  author: item.author,
  date: item.date,
  updated: item.updated ?? item.date,
  minutes: item.minutes,
  image: item.image,
  featured: Boolean(item.featured),
  excerpt: item.excerpt[locale] ?? null,
});

export async function getArticlesBySlug(locale: Locale, slugs: string[]) {
  const all = await source.getArticleRecords();
  return slugs.flatMap((slug) => {
    const item = all.find((article) => article.slug === slug);
    return item ? summarize(item, locale) : [];
  });
}

/** Artikel pilihan selalu di urutan pertama, sisanya dari yang terbaru. */
export async function getArticles(locale: Locale): Promise<ArticleSummary[]> {
  return (await source.getArticleRecords())
    .map((item) => summarize(item, locale))
    .sort((a, b) => Number(b.featured) - Number(a.featured));
}

export async function getArticle(locale: Locale, slug: string): Promise<Article | undefined> {
  const item = (await source.getArticleRecords()).find((article) => article.slug === slug);
  if (!item) return undefined;
  const translated = item.body[locale];
  // Judul dan deskripsi Google mengikuti bahasa isinya.
  const meta = locale === "en" ? item.metaEn : undefined;
  return {
    ...summarize(item, locale),
    metaTitle: meta?.title ?? (locale === "id" ? (item.metaTitle ?? item.title.id) : item.title.en),
    metaText: meta?.text ?? item.metaText,
    imageAlt: item.imageAlt[locale],
    solution: item.solution,
    available: locales.filter((entry) => item.body[entry]),
    body: translated ?? item.body.id,
    bodyLocale: translated ? locale : "id",
  };
}

/** Alamat baru dari koleksi Pengalihan Alamat, tanpa awalan bahasa. */
export async function getRedirect(path: string) {
  const match = (await source.getRedirects()).find(({ from }) => from.replace(/(.)\/$/, "$1") === path);
  return match && match.to !== path ? match.to : undefined;
}
