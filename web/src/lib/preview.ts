import "server-only";

type Entry = { slug?: string; hasPage?: boolean; parent?: { slug: string } | null };

/** Halaman web untuk tiap jenis isi di CMS. */
const singles: Record<string, string> = {
  "home-page": "/",
  "solutions-page": "/solusi",
  "cases-page": "/portofolio",
  "about-page": "/tentang",
  "blog-page": "/artikel",
  "contact-page": "/kontak",
  "privacy-page": "/kebijakan-privasi",
  "terms-page": "/syarat-layanan",
  "general-text": "/",
  setting: "/kontak",
};
const collections: Record<string, { api: string; query?: string; path: (entry: Entry) => string | undefined }> = {
  article: { api: "articles", path: ({ slug }) => slug && `/artikel/${slug}` },
  project: { api: "projects", path: ({ slug }) => slug && `/portofolio/${slug}` },
  solution: { api: "solutions", path: ({ slug }) => slug && `/solusi/${slug}` },
  "service-item": {
    api: "service-items",
    query: "&populate[parent][fields]=slug",
    path: ({ slug, hasPage, parent }) => slug && parent?.slug && `/solusi/${parent.slug}${hasPage ? "/" : "#"}${slug}`,
  },
  product: { api: "products", path: () => "/#produk" },
  client: { api: "clients", path: () => "/" },
};

export async function findPreviewPath(type: string, documentId: string, draft: boolean) {
  if (Object.hasOwn(singles, type)) return singles[type];
  if (!Object.hasOwn(collections, type) || !/^[a-z0-9]+$/.test(documentId)) return undefined;
  const { api, query = "", path } = collections[type];
  const status = draft ? "draft" : "published";
  const response = await fetch(
    `${process.env.STRAPI_URL}/api/${api}?status=${status}&filters[documentId][$eq]=${documentId}${query}`,
    {
      headers: { Authorization: `Bearer ${process.env.STRAPI_READ_TOKEN}` },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    },
  );
  const entry = response.ok ? ((await response.json()).data as Entry[])[0] : undefined;
  return entry && path(entry);
}
