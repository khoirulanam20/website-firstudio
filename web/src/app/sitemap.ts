import type { MetadataRoute } from "next";
import { getArticles, getProjects, getSolutions } from "@/lib/content";
import { localePath } from "@/lib/i18n";
import { site } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [solutions, projects, articles] = await Promise.all([
    getSolutions("id"),
    getProjects("id"),
    getArticles("id"),
  ]);
  const url = (locale: "id" | "en", path: string) => site.url + localePath(locale, path);
  const paths = [
    "/",
    "/solusi",
    ...solutions.flatMap(({ slug, items }) => [
      `/solusi/${slug}`,
      ...items.filter((item) => item.page).map((item) => `/solusi/${slug}/${item.slug}`),
    ]),
    "/portofolio",
    ...projects.map((item) => `/portofolio/${item.slug}`),
    "/tentang",
    "/artikel",
    "/kontak",
    "/kebijakan-privasi",
    "/syarat-layanan",
  ];
  return [
    ...paths.flatMap((path) =>
      (["id", "en"] as const).map((locale) => ({
        url: url(locale, path),
        alternates: { languages: { id: url("id", path), en: url("en", path), "x-default": url("id", path) } },
      })),
    ),
    // Isi artikel baru tersedia dalam Bahasa Indonesia.
    ...articles.map((item) => ({ url: url("id", `/artikel/${item.slug}`), lastModified: item.updated })),
  ];
}
