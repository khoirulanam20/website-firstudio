/** Gambar berbagi yang sudah dibuat di public/images/og. Layanan baru memakai gambar dari CMS. */
const ready = new Set([
  "ai-integration",
  "sistem-berbasis-web",
  "mobile-apps",
  "pembuatan-website",
  "chatbot-layanan-pelanggan",
  "pos-inventaris",
  "company-profile",
  "landing-page",
  "toko-online",
]);

export const solutionImage = (locale: string, slug: string, image?: string) =>
  image ?? (ready.has(slug) ? `/images/og/${locale}/${slug}.png` : undefined);
