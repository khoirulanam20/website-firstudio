import { revalidateTag } from "next/cache";
import { after } from "next/server";
import { locales, localePath } from "@/lib/i18n";
import { findPreviewPath } from "@/lib/preview";
import { isSecret } from "@/lib/secret";
import { cmsTag } from "@/lib/strapi";

/** Halaman yang merangkum banyak isi, jadi hampir selalu ikut berubah. */
const summaries = ["/", "/solusi", "/portofolio", "/artikel"];

/**
 * Webhook Strapi. Isi lama ditandai kedaluwarsa, tapi tetap disajikan sampai halaman barunya berhasil dibuat.
 * Jangan diganti `{ expire: 0 }`: kalau Strapi mati sesaat setelah ada yang terbit, seluruh web akan error.
 */
export async function POST(request: Request) {
  const token = request.headers.get("authorization")?.replace(/^Bearer /, "") ?? null;
  if (!isSecret(token, process.env.REVALIDATE_SECRET)) return Response.json({ ok: false }, { status: 401 });

  const body = await request.json().catch(() => null);
  const event = typeof body?.event === "string" ? body.event : "";
  // Gambar bisa dipakai di mana saja.
  const type: string | undefined = event.startsWith("media.")
    ? undefined
    : body?.uid?.match?.(/^api::([a-z-]+)\./)?.[1];
  if (!event.startsWith("media.") && !type) return Response.json({ ok: true, ignored: true });

  revalidateTag(cmsTag(type), "max");
  after(() => visit(type, body?.entry?.documentId));
  return Response.json({ ok: true });
}

/** Halaman baru dibuat saat dikunjungi. Kunjungan dari sini membuat editor langsung melihat hasilnya. */
async function visit(type?: string, documentId?: unknown) {
  const own = type && (await findPreviewPath(type, String(documentId ?? ""), false).catch(() => undefined));
  const paths = new Set([...(own ? [own.split("#")[0]] : []), ...summaries]);
  const urls = [...paths].flatMap((path) => locales.map((locale) => localePath(locale, path)));
  for (const url of [...urls, "/sitemap.xml"]) {
    await fetch(`http://127.0.0.1:${process.env.PORT ?? 3000}${url}`, {
      method: "HEAD",
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    }).catch(() => {});
  }
}
