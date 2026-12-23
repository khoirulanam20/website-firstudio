import "server-only";
import { readingMinutes, renderMarkdown } from "./html";
import type { Locale } from "./i18n";
import { toSettings, type RawSettings } from "./settings";
import { mediaUrl, readEntries, readSingle, type Media } from "./strapi";
import type {
  ArticleRecord,
  ContentSource,
  LegalDoc,
  Product,
  Project,
  Solution,
  SolutionItemPage,
  Ui,
} from "./types";
import { labels } from "./ui";

type Slug = { slug: string };
type Pair<T> = { base: T; text: T };
const slugs = (items: Slug[] = []) => items.map(({ slug }) => slug);
const media = (field: string) => ({ [`populate[${field}][fields]`]: "url,width,height" });
const relation = (field: string) => ({ [`populate[${field}][fields]`]: "slug" });
const all = (...fields: string[]) => Object.fromEntries(fields.map((field) => [`populate[${field}]`, "true"]));

/**
 * Entri versi Indonesia menentukan daftar, urutan, gambar, dan relasi. `text` adalah versi
 * bahasa yang diminta, atau versi Indonesia kalau terjemahannya belum terbit.
 */
async function pairs<T>(query: Parameters<typeof readEntries>[0], locale: Locale): Promise<Pair<T & { key: string }>[]> {
  const [base, translated] = await Promise.all([
    readEntries<T>(query, "id"),
    locale === "id" ? null : readEntries<T>(query, locale),
  ]);
  const byKey = new Map(translated?.map((item) => [item.key, item]));
  return base.map((item) => ({ base: item, text: byKey.get(item.key) ?? item }));
}

type RawPage = Omit<SolutionItemPage, "related" | "articles" | "image"> & {
  related?: Slug[];
  articles?: Slug[];
  shareImage?: Media;
};
type RawSolution = Omit<Solution, "items" | "related" | "articles" | "image"> & RawPage;
type RawItem = Slug & RawPage & { title: string; short: string; text: string; hasPage: boolean; parent?: Slug };

const salesParams = {
  "sort[0]": "order:asc",
  "sort[1]": "createdAt:desc",
  ...relation("related"),
  ...relation("articles"),
  ...media("shareImage"),
};

async function getSolutions(locale: Locale): Promise<Solution[]> {
  const uses = ["project", "article"];
  const [solutions, items] = await Promise.all([
    pairs<RawSolution>(
      { path: "solutions", type: "solution", uses, params: { ...salesParams, ...all("problems", "faqs") } },
      locale,
    ),
    pairs<RawItem>(
      {
        path: "service-items",
        type: "service-item",
        uses: [...uses, "solution"],
        params: { ...salesParams, ...all("problems", "faqs", "includes"), ...relation("parent") },
      },
      locale,
    ),
  ]);
  const page = ({ base, text }: Pair<RawPage>): SolutionItemPage => ({
    metaTitle: text.metaTitle ?? "",
    metaText: text.metaText ?? "",
    heroTitle: text.heroTitle ?? "",
    heroText: text.heroText ?? "",
    problems: text.problems ?? [],
    includes: text.includes ?? [],
    faqs: text.faqs ?? [],
    related: slugs(base.related),
    articles: slugs(base.articles),
    image: text.shareImage && mediaUrl(text.shareImage),
  });
  return solutions.map((entry) => {
    const { base, text } = entry;
    return {
      ...page(entry),
      slug: base.slug,
      icon: base.icon,
      title: text.title,
      summary: text.summary,
      short: text.short,
      items: items
        .filter((item) => item.base.parent?.slug === base.slug)
        .map((item) => ({
          slug: item.base.slug,
          title: item.text.title,
          short: item.text.short,
          text: item.text.text,
          ...(item.base.hasPage ? { page: page(item) } : {}),
        })),
    };
  });
}

type RawProject = Omit<Project, "cover" | "gallery" | "tech"> & {
  cover: Media;
  gallery?: { image: Media; alt: string }[];
  tech?: string;
};
const filled = <T>(items?: T[]) => (items?.length ? items : undefined);

async function getProjects(locale: Locale): Promise<Project[]> {
  const rows = await pairs<RawProject>(
    {
      path: "projects",
      type: "project",
      params: {
        "sort[0]": "order:asc",
        "sort[1]": "createdAt:desc",
        ...media("cover"),
        ...all("features", "links"),
        "populate[gallery][populate][image][fields]": "url,width,height",
      },
    },
    locale,
  );
  return rows.map(({ base, text }) => ({
    slug: base.slug,
    cover: mediaUrl(base.cover),
    category: base.category,
    title: text.title,
    summary: text.summary,
    description: text.description,
    metaText: text.metaText,
    client: text.client,
    industry: text.industry,
    year: base.year,
    challenge: text.challenge,
    solution: text.solution,
    result: text.result,
    featuresText: text.featuresText,
    features: filled(text.features),
    gallery: filled(text.gallery)?.map(({ image, alt }) => ({ src: mediaUrl(image), alt })),
    tech: filled(base.tech?.split("\n").map((name) => name.trim()).filter(Boolean)),
    links: filled(text.links),
  }));
}

async function getProducts(locale: Locale): Promise<Product[]> {
  const rows = await pairs<Omit<Product, "image"> & { image: Media }>(
    {
      path: "products",
      type: "product",
      params: { "sort[0]": "order:asc", "sort[1]": "createdAt:desc", ...media("image") },
    },
    locale,
  );
  return rows.map(({ base, text }) => ({
    slug: base.slug,
    title: base.title,
    text: text.text,
    menuText: text.menuText,
    url: base.url,
    domain: base.domain,
    image: mediaUrl(base.image),
  }));
}

type RawArticle = Slug & {
  title: string;
  excerpt?: string;
  body?: string;
  image: Media;
  imageAlt?: string;
  category: ArticleRecord["category"];
  author?: { name: string };
  date: string;
  updated?: string;
  featured?: boolean;
  solution?: Slug;
  serviceItem?: Slug & { parent?: Slug };
  metaTitle?: string;
  metaText?: string;
};

async function getArticleRecords(): Promise<ArticleRecord[]> {
  const rows = await pairs<RawArticle>(
    {
      path: "articles",
      type: "article",
      uses: ["author", "solution", "service-item"],
      params: {
        "sort[0]": "date:desc",
        "sort[1]": "createdAt:desc",
        ...media("image"),
        "populate[author][fields]": "name",
        ...relation("solution"),
        "populate[serviceItem][fields]": "slug",
        "populate[serviceItem][populate][parent][fields]": "slug",
      },
    },
    "en",
  );
  return rows.flatMap(({ base, text }) => {
    // Artikel tanpa isi Indonesia belum siap tampil.
    if (!base.body) return [];
    const en = text === base ? undefined : text;
    const body = { id: renderMarkdown(base.body), en: en?.body && renderMarkdown(en.body) };
    const item = base.serviceItem;
    return {
      slug: base.slug,
      title: { id: base.title, en: en?.title ?? base.title },
      category: base.category,
      author: base.author?.name ?? "Firstudio",
      date: base.date,
      updated: base.updated,
      minutes: readingMinutes(body.id),
      image: mediaUrl(base.image),
      imageAlt: { id: base.imageAlt ?? base.title, en: en?.imageAlt ?? base.imageAlt ?? base.title },
      featured: base.featured,
      excerpt: { id: base.excerpt, en: en?.excerpt },
      metaTitle: base.metaTitle,
      metaText: base.metaText ?? base.excerpt ?? base.title,
      metaEn: en?.body ? { title: en.metaTitle ?? en.title, text: en.metaText ?? en.excerpt ?? en.title } : undefined,
      solution: item?.parent ? `${item.parent.slug}/${item.slug}` : base.solution?.slug,
      body,
    };
  });
}

type Texts = Record<string, unknown>;
const page = (type: string, locale: Locale, params = all("seo")) =>
  readSingle<Texts & { seo?: Ui["seo"]["home"] }>({ path: type, type, params }, locale);

/** Label kecil dari ui.json, judul dan paragraf dari CMS. Nama kolomnya sama, jadi cukup ditimpa. */
async function getUi(locale: Locale): Promise<Ui> {
  const [home, solutions, cases, about, blog, contact, general] = await Promise.all([
    page("home-page", locale),
    page("solutions-page", locale, { ...all("seo"), "populate[detail][populate]": "*" }),
    page("cases-page", locale),
    page("about-page", locale, { ...all("seo", "how", "values"), ...media("photo") }),
    page("blog-page", locale),
    page("contact-page", locale),
    page("general-text", locale, {}),
  ]);
  const base = labels[locale];
  const { detail, ...solutionsText } = solutions ?? {};
  const story = (about?.story as string | undefined)?.split(/\n\s*\n/).map((text) => text.trim());
  const photo = about?.photo as Media | undefined;
  return {
    ...base,
    seo: {
      home: home?.seo ?? base.seo.home,
      solutions: solutions?.seo ?? base.seo.solutions,
      cases: cases?.seo ?? base.seo.cases,
      about: about?.seo ?? base.seo.about,
      blog: blog?.seo ?? base.seo.blog,
      contact: contact?.seo ?? base.seo.contact,
    },
    home: { ...base.home, ...home },
    solutions: { ...base.solutions, ...solutionsText },
    solution: { ...base.solution, ...(detail as object) },
    cases: { ...base.cases, ...cases },
    about: { ...base.about, ...about, ...(story && { story }), photo: photo ? mediaUrl(photo) : base.about.photo },
    blog: { ...base.blog, ...blog },
    contact: { ...base.contact, ...contact },
    cta: { ...base.cta, ...given("title", general?.ctaTitle) },
    products: { ...base.products, ...given("title", general?.productsTitle), ...given("text", general?.productsText) },
    footer: { ...base.footer, ...given("stay", general?.footerStay), ...given("stayText", general?.footerStayText) },
  };
}
const given = (key: string, value: unknown) => (value ? { [key]: value } : {});

async function getLegal(locale: Locale, doc: "privacy" | "terms"): Promise<LegalDoc> {
  type Raw = Omit<LegalDoc, "sections"> & {
    sections: { title: string; text?: string; points?: { title: string; text: string }[] }[];
  };
  const query = { path: `${doc}-page`, type: `${doc}-page`, params: { "populate[sections][populate]": "*" } };
  const raw = (await readSingle<Raw>(query, locale)) ?? (await readSingle<Raw>(query, "id"));
  if (!raw) throw new Error(`[strapi] Halaman ${doc} belum diterbitkan.`);
  return {
    ...raw,
    sections: raw.sections.map(({ title, text, points }) => ({
      title,
      body: [...(text ? text.split(/\n\s*\n/) : []), ...(points?.length ? [points] : [])],
    })),
  };
}

async function getSettings(locale: Locale) {
  type Raw = RawSettings & { shareImage?: Media };
  const query = { path: "setting", type: "setting", params: { ...all("social"), ...media("shareImage") } };
  const raw = (await readSingle<Raw>(query, locale)) ?? (await readSingle<Raw>(query, "id"));
  if (!raw) throw new Error("[strapi] Pengaturan belum diterbitkan.");
  return toSettings(raw, raw.shareImage && mediaUrl(raw.shareImage));
}

async function getClients() {
  const rows = await readEntries<{ name: string; logo: Media; width: number }>({
    path: "clients",
    type: "client",
    params: { "sort[0]": "order:asc", "sort[1]": "createdAt:desc", ...media("logo") },
  });
  return rows.map(({ name, logo, width }) => ({
    name,
    image: mediaUrl(logo),
    width,
    height: Math.round((width * logo.height) / logo.width),
  }));
}

export const cmsSource: ContentSource = {
  getUi,
  getSolutions,
  getProducts,
  getProjects,
  getLegal,
  getArticleRecords,
  getClients,
  getSettings,
  getRedirects: () => readEntries<{ from: string; to: string }>({ path: "redirects", type: "redirect" }),
};
