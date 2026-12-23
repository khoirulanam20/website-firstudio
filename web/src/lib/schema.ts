/** Data terstruktur (JSON-LD). Perusahaan dan situs punya @id tetap, halaman lain cukup merujuk ke sana. */
import { localePath, type Locale } from "./i18n";
import { absoluteUrl, site } from "./site";
import type { Article, Project, Settings } from "./types";

type Node = Record<string, unknown>;
const context = { "@context": "https://schema.org" };
const organization = { "@id": `${site.url}/#organization` };
const website = { "@id": `${site.url}/#website` };
const address = (locale: Locale, path: string) => site.url + localePath(locale, path);

export const siteSchema = (settings: Settings): Node => ({
  ...context,
  "@graph": [
    {
      "@type": "ProfessionalService",
      ...organization,
      name: site.name,
      legalName: settings.legalName,
      url: site.url,
      logo: `${site.url}/images/logo-navy.png`,
      image: `${site.url}/images/og.png`,
      telephone: settings.phoneIntl,
      email: settings.email,
      address: {
        "@type": "PostalAddress",
        streetAddress: settings.streetAddress,
        addressLocality: settings.city,
        addressRegion: settings.region,
        postalCode: settings.postalCode,
        addressCountry: "ID",
      },
      areaServed: { "@type": "Country", name: "Indonesia" },
      openingHours: settings.openingHours,
      ...(settings.social.length ? { sameAs: settings.social } : {}),
    },
    {
      "@type": "WebSite",
      ...website,
      name: site.name,
      url: site.url,
      inLanguage: ["id", "en"],
      publisher: organization,
    },
  ],
});

export const breadcrumbSchema = (locale: Locale, items: { title: string; path: string }[]): Node => ({
  ...context,
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: item.title,
    item: address(locale, item.path),
  })),
});

export const serviceSchema = (
  locale: Locale,
  { path, name, description }: { path: string; name: string; description: string },
): Node => ({
  ...context,
  "@type": "Service",
  "@id": `${address(locale, path)}#service`,
  name,
  serviceType: name,
  description,
  url: address(locale, path),
  provider: organization,
  areaServed: { "@type": "Country", name: "Indonesia" },
});

export const faqSchema = (faqs: { q: string; a: string }[]): Node => ({
  ...context,
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.q,
    acceptedAnswer: { "@type": "Answer", text: faq.a },
  })),
});

export const articleSchema = (article: Article): Node => ({
  ...context,
  "@type": "BlogPosting",
  headline: article.title,
  description: article.metaText,
  image: absoluteUrl(article.image),
  datePublished: article.date,
  dateModified: article.updated,
  inLanguage: article.bodyLocale,
  author: { "@type": "Person", name: article.author },
  publisher: organization,
  isPartOf: website,
  mainEntityOfPage: address(article.bodyLocale, `/artikel/${article.slug}`),
});

/** Proyek yang punya tautan Google Play ditandai sebagai aplikasi Android. */
export function projectSchema(locale: Locale, project: Project): Node {
  const url = address(locale, `/portofolio/${project.slug}`);
  const store = project.links?.find((link) => link.url.startsWith("https://play.google.com/"));
  return {
    ...context,
    "@type": store ? "MobileApplication" : "CreativeWork",
    "@id": `${url}#project`,
    name: project.title,
    description: project.description,
    image: absoluteUrl(project.cover),
    url,
    creator: organization,
    ...(store ? { operatingSystem: "ANDROID", applicationCategory: "BusinessApplication", installUrl: store.url } : {}),
  };
}
