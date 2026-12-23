import type uiId from "@/content/id/ui.json";
import type { Locale } from "./i18n";

export type Ui = typeof uiId;

export type IconName = "ai" | "web" | "mobile" | "site" | "chat" | "doc" | "chart";
export type ProjectCategory = "ai" | "system" | "mobile" | "website";
export type ArticleCategory = "ai" | "tren-teknologi" | "website";

type Problem = { icon: IconName; title: string; text: string };
type Faq = { q: string; a: string };

/** Halaman sendiri untuk satu sub-layanan, di /solusi/[slug]/[item]. */
export type SolutionItemPage = {
  metaTitle: string;
  metaText: string;
  heroTitle: string;
  heroText: string;
  problems: Problem[];
  includes: { title: string; text: string }[];
  faqs: Faq[];
  /** Slug proyek. */
  related: string[];
  /** Slug artikel. */
  articles: string[];
  /** Gambar saat dibagikan, kalau diisi di CMS. */
  image?: string;
};

export type SolutionItem = { slug: string; title: string; short: string; text: string; page?: SolutionItemPage };

export type Solution = {
  slug: string;
  icon: IconName;
  title: string;
  /** Judul dan deskripsi untuk hasil pencarian. */
  metaTitle: string;
  metaText: string;
  summary: string;
  short: string;
  heroTitle: string;
  heroText: string;
  problems: Problem[];
  items: SolutionItem[];
  faqs: Faq[];
  /** Slug proyek. */
  related: string[];
  /** Slug artikel. */
  articles: string[];
  /** Gambar saat dibagikan, kalau diisi di CMS. */
  image?: string;
};

export type Product = {
  slug: string;
  title: string;
  text: string;
  menuText: string;
  url: string;
  domain: string;
  image: string;
};

export type Project = {
  slug: string;
  cover: string;
  category: ProjectCategory;
  title: string;
  summary: string;
  description: string;
  /** Deskripsi untuk Google, kalau `description` terlalu pendek atau terlalu panjang. */
  metaText?: string;
  client?: string;
  industry?: string;
  year?: string;
  challenge?: string;
  solution?: string;
  result?: string;
  featuresText?: string;
  features?: { title: string; text: string }[];
  gallery?: { src: string; alt: string }[];
  tech?: string[];
  /** Tombol di bawah judul, misalnya ke Google Play. */
  links?: { label: string; url: string }[];
};

export type ArticleSummary = {
  slug: string;
  title: string;
  category: ArticleCategory;
  author: string;
  date: string;
  /** Tanggal terakhir diperbarui. Sama dengan `date` kalau belum pernah. */
  updated: string;
  minutes: number;
  image: string;
  featured: boolean;
  excerpt: string | null;
};

export type Article = ArticleSummary & {
  /** Judul dan deskripsi untuk hasil pencarian. */
  metaTitle: string;
  metaText: string;
  imageAlt: string;
  /** Layanan terkait: "slug" atau "slug/sub-layanan". */
  solution?: string;
  /** Bahasa yang isinya sudah tersedia. */
  available: Locale[];
  body: string;
  /** Bahasa isi artikel. Bisa berbeda dari bahasa halaman kalau belum diterjemahkan. */
  bodyLocale: Locale;
};

export type LegalDoc = {
  title: string;
  text: string;
  updated: string;
  intro: string;
  sections: { title: string; body: (string | { title: string; text: string }[])[] }[];
};

/** Satu artikel dengan kedua bahasanya, sebelum dipilih untuk satu halaman. */
export type ArticleRecord = {
  slug: string;
  title: Record<Locale, string>;
  category: ArticleCategory;
  author: string;
  date: string;
  updated?: string;
  /** Dihitung dari isi, bukan diisi manual. */
  minutes: number;
  image: string;
  imageAlt: Record<Locale, string>;
  featured?: boolean;
  excerpt: { id?: string; en?: string };
  metaTitle?: string;
  metaText: string;
  /** Hanya ada kalau isi Inggrisnya ada. */
  metaEn?: { title: string; text: string };
  /** Layanan terkait: "slug" atau "slug/sub-layanan". */
  solution?: string;
  /** HTML yang sudah bersih. */
  body: { id: string; en?: string };
};

export type Client = { name: string; image: string; width: number; height: number };

/** Halaman Pengaturan di CMS. */
export type Settings = {
  legalName: string;
  phone: string;
  /** Untuk tautan telepon, misalnya +62851… */
  phoneIntl: string;
  /** Tautan wa.me lengkap. */
  whatsapp: string;
  email: string;
  hours: string;
  address: string;
  /** Format schema.org, misalnya "Mo-Fr 09:00-18:00". */
  openingHours: string;
  streetAddress: string;
  city: string;
  region: string;
  postalCode: string;
  mapQuery: string;
  social: string[];
  shareImage?: string;
  gtmId?: string;
  pixelId?: string;
  googleVerification?: string;
  bingVerification?: string;
};

/** Yang harus disediakan setiap sumber isi (Strapi atau JSON). */
export type ContentSource = {
  getUi(locale: Locale): Promise<Ui>;
  getSolutions(locale: Locale): Promise<Solution[]>;
  getProducts(locale: Locale): Promise<Product[]>;
  getProjects(locale: Locale): Promise<Project[]>;
  getLegal(locale: Locale, doc: "privacy" | "terms"): Promise<LegalDoc>;
  getArticleRecords(): Promise<ArticleRecord[]>;
  getClients(): Promise<Client[]>;
  getSettings(locale: Locale): Promise<Settings>;
  getRedirects(): Promise<{ from: string; to: string }[]>;
};
