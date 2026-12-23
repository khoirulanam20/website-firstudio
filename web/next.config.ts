import type { NextConfig } from "next";

/** Alamat situs lama yang berubah. /artikel dan /portofolio tetap sama supaya peringkat di Google aman. */
const moved: Record<string, string> = {
  "/about": "/tentang",
  "/ads": "/kontak",
  "/contact": "/kontak",
  "/layanan/website": "/solusi/pembuatan-website",
  "/layanan/website/katalog": "/solusi/pembuatan-website",
  "/layanan/company": "/solusi/pembuatan-website",
  "/layanan/mobile": "/solusi/mobile-apps",
  "/layanan/itconsul": "/solusi/ai-integration",
  "/layanan/itoutsourcing": "/solusi",
};

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://firstudio.id").replace(/\/$/, "");
const host = new URL(siteUrl).host;
/** www diarahkan ke alamat utama supaya Google hanya mengenal satu alamat. */
const fromWww = { has: [{ type: "host" as const, value: `www\\.${host.replaceAll(".", "\\.")}` }], permanent: true };

/** Dibaca saat build. Isi "1" di web uji coba supaya tidak masuk Google. */
const noindex = process.env.SITE_NOINDEX === "1";

/** Diisi saat build untuk VPS, supaya web tidak pernah terbit dengan isi JSON lama. */
const forServer = process.env.REQUIRE_CMS === "1";
if (forServer && !process.env.STRAPI_URL) {
  throw new Error("STRAPI_URL belum diisi. Web untuk VPS harus di-build dengan isi dari Strapi.");
}

/** Alamat Strapi yang terbuka untuk umum: sumber gambar, dan yang boleh membuka web di panel pratinjau. */
const cmsUrl = process.env.STRAPI_PUBLIC_URL || process.env.STRAPI_URL;
const cms = cmsUrl ? new URL(cmsUrl) : undefined;

const nextConfig: NextConfig = {
  poweredByHeader: false,
  output: forServer ? "standalone" : undefined,
  images: {
    remotePatterns: cms ? [new URL("/uploads/**", cms)] : [],
    // Hanya untuk Strapi di komputer sendiri.
    dangerouslyAllowLocalIP: cms?.hostname === "localhost",
  },
  experimental: {
    // Router klien menebak /tentang sebagai /[locale] karena awalan "id" disembunyikan oleh proxy.
    optimisticRouting: false,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    const entries = Object.entries(moved);
    return [
      // Alamat lama di www langsung ke halaman barunya, tanpa pengalihan ganda.
      ...entries.map(([source, target]) => ({ source, destination: siteUrl + target, ...fromWww })),
      { source: "/:path*", destination: `${siteUrl}/:path*`, ...fromWww },
      ...entries.map(([source, destination]) => ({ source, destination, permanent: true })),
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Content-Security-Policy", value: `frame-ancestors 'self'${cms ? ` ${cms.origin}` : ""}` },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          ...(noindex ? [{ key: "X-Robots-Tag", value: "noindex" }] : []),
        ],
      },
    ];
  },
};

export default nextConfig;
