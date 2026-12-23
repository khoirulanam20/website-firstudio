import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { notFound } from "next/navigation";
import { Analytics } from "@/components/analytics";
import { CookieDialog } from "@/components/cookie-dialog";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { JsonLd } from "@/components/json-ld";
import { PreviewBar } from "@/components/preview-bar";
import { Reveal } from "@/components/reveal";
import { SiteProvider } from "@/components/site-context";
import { getProducts, getSettings, getSolutions, getUi } from "@/lib/content";
import { isLocale, locales } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { siteSchema } from "@/lib/schema";
import { site } from "@/lib/site";
import { isPreview } from "@/lib/strapi";
import "../globals.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });

export const viewport: Viewport = { themeColor: "#0b1f4d" };

/** Halaman statis dibuat ulang paling lama sehari sekali. */
export const revalidate = 86400;

export const generateStaticParams = () => locales.map((locale) => ({ locale }));

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const [{ seo }, settings] = await Promise.all([getUi(locale), getSettings(locale)]);
  return {
    metadataBase: new URL(site.url),
    title: { default: seo.home.title, template: `%s | ${site.name}` },
    description: seo.home.text,
    verification: {
      google: settings.googleVerification,
      other: settings.bingVerification ? { "msvalidate.01": settings.bingVerification } : undefined,
    },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[locale]">) {
  // Berkas yang tidak ada (misalnya /foto.png) tidak lewat proxy dan sampai di sini sebagai "locale".
  if (!isLocale((await params).locale)) notFound();
  const locale = await getLocale();
  const [ui, solutions, products, settings, preview] = await Promise.all([
    getUi(locale),
    getSolutions(locale),
    getProducts(locale),
    getSettings(locale),
    isPreview(),
  ]);
  // Web uji coba dan pratinjau tidak dilacak supaya datanya tidak tercampur.
  const tracked = process.env.SITE_NOINDEX !== "1" && !preview;
  const gtmId = tracked ? settings.gtmId : undefined;
  const pixelId = tracked ? settings.pixelId : undefined;

  return (
    <html lang={locale} className={jakarta.variable} data-scroll-behavior="smooth">
      <body className="flex min-h-dvh flex-col">
        <a
          href="#isi"
          className="sr-only z-50 bg-white px-4 py-3 text-[15px] font-semibold focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          {ui.nav.skip}
        </a>
        <Header
          locale={locale}
          nav={ui.nav}
          consult={ui.cta.consult}
          newTab={ui.cta.newTab}
          solutions={solutions.map(({ slug, title, items }) => ({
            slug,
            title,
            items: items.map((item) => ({ slug: item.slug, title: item.title, page: Boolean(item.page) })),
          }))}
          products={products}
        />
        <main id="isi" tabIndex={-1} className="flex-1 outline-none">
          <SiteProvider value={{ whatsapp: settings.whatsapp, mapQuery: settings.mapQuery }}>{children}</SiteProvider>
        </main>
        <Footer />
        <Reveal />
        <CookieDialog text={ui.cookie} ask={Boolean(gtmId || pixelId)} />
        <Analytics gtmId={gtmId} pixelId={pixelId} />
        <JsonLd data={siteSchema(settings)} />
        {preview && <PreviewBar />}
      </body>
    </html>
  );
}
