/** Isi dari berkas JSON. Dipakai saat STRAPI_URL kosong, dan sebagai bahan awal CMS (cms/scripts/export-web.mjs). */
import articlesData from "@/content/articles.json";
import legalEn from "@/content/en/legal.json";
import productsEn from "@/content/en/products.json";
import projectsEn from "@/content/en/projects.json";
import solutionsEn from "@/content/en/solutions.json";
import legalId from "@/content/id/legal.json";
import productsId from "@/content/id/products.json";
import projectsId from "@/content/id/projects.json";
import solutionsId from "@/content/id/solutions.json";
import { readingMinutes } from "./html";
import type { Locale } from "./i18n";
import { toSettings } from "./settings";
import type { ArticleRecord, Client, ContentSource, LegalDoc, Product, Project, Solution } from "./types";
import { labels } from "./ui";

const solutions = { id: solutionsId, en: solutionsEn } as Record<Locale, Solution[]>;
const products: Record<Locale, Product[]> = { id: productsId, en: productsEn };
const projects = { id: projectsId, en: projectsEn } as Record<Locale, Project[]>;
const legal = { id: legalId, en: legalEn } as Record<Locale, Record<"privacy" | "terms", LegalDoc>>;
const articles = (articlesData as unknown as Omit<ArticleRecord, "minutes">[]).map((item) => ({
  ...item,
  minutes: readingMinutes(item.body.id),
}));
const clients: Client[] = [
  { name: "Universitas Dian Nuswantoro", image: "/images/clients/udinus.png", width: 80, height: 80 },
  { name: "RSUD Kabupaten Temanggung", image: "/images/clients/rsud-temanggung.png", width: 80, height: 80 },
  { name: "GIA Print", image: "/images/clients/gia-print.png", width: 80, height: 78 },
  { name: "Saga Seragam", image: "/images/clients/saga.png", width: 94, height: 80 },
  { name: "Sazime", image: "/images/clients/sazime.png", width: 70, height: 80 },
  { name: "LADIMAS", image: "/images/clients/ladimas.png", width: 48, height: 48 },
];

export const jsonSource: ContentSource = {
  getUi: async (locale) => labels[locale],
  getSolutions: async (locale) => solutions[locale],
  getProducts: async (locale) => products[locale],
  getProjects: async (locale) => projects[locale],
  getLegal: async (locale, doc) => legal[locale][doc],
  getArticleRecords: async () => articles,
  getClients: async () => clients,
  getRedirects: async () => [],
  getSettings: async (locale) =>
    toSettings({
      legalName: "CV Protika Komputindo",
      phone: "085117494221",
      whatsapp: "6285117494221",
      email: "admin@firstudio.id",
      hours: labels[locale].site.hours,
      address: labels[locale].site.address,
      openingHours: "Mo-Fr 09:00-18:00",
      streetAddress: "Jl. Taman Lembayung No. 37, Sendangguwo, Kec. Tembalang",
      city: "Semarang",
      region: "Jawa Tengah",
      postalCode: "50273",
      mapQuery: "Jl. Taman Lembayung No. 37, Sendangguwo, Tembalang, Semarang 50273",
    }),
};
