import "server-only";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { draftMode } from "next/headers";
import { cache } from "react";

/** Alamat Strapi dari server web. Di Docker berbeda dengan alamat yang dibuka pengunjung. */
const base = (process.env.STRAPI_URL ?? "").replace(/\/$/, "");
/** Alamat Strapi yang terbuka untuk umum, dipakai untuk gambar. */
const publicBase = (process.env.STRAPI_PUBLIC_URL ?? base).replace(/\/$/, "");

/** Tanpa STRAPI_URL, web memakai isi JSON di src/content. Hanya untuk pengembangan lokal. */
export const hasCms = Boolean(base);

export type Media = { url: string; width: number; height: number };
export const mediaUrl = (media: Media) => (media.url.startsWith("/") ? publicBase + media.url : media.url);

/** Tag cache. Dihapus oleh /api/revalidate saat isinya terbit di Strapi. */
export const cmsTag = (type?: string) => (type ? `cms:${type}` : "cms");

/** Mode pratinjau menampilkan draf. Di luar permintaan halaman (misalnya saat build) selalu mati. */
export async function isPreview() {
  try {
    return (await draftMode()).isEnabled;
  } catch {
    return false;
  }
}

const system = new Set(["id", "documentId", "createdAt", "updatedAt", "publishedAt", "locale"]);
/** Membuang kolom milik Strapi dan isian kosong, supaya bentuknya sama dengan src/lib/types.ts. */
function clean(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(clean);
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value)
      .filter(([key, item]) => !system.has(key) && item !== null && item !== "")
      .map(([key, item]) => [key, clean(item)]),
  );
}

type Row = { documentId: string };

/** Saat build, satu koneksi yang tersendat akan membatalkan semuanya, jadi dicoba lagi. Di luar build cukup sekali. */
const attempts = process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD ? 4 : 1;

async function load(path: string, init: () => RequestInit) {
  for (let attempt = 1; ; attempt++) {
    const result = await fetch(`${base}/api/${path}`, init()).catch((error: Error) => error);
    if (!(result instanceof Error) && result.status < 500) return result;
    if (attempt >= attempts) {
      if (result instanceof Error) throw result;
      return result;
    }
    const reason = result instanceof Error ? result.message : `status ${result.status}`;
    console.warn(`[strapi] ${path.split("?")[0]} dicoba lagi (${attempt}): ${reason}`);
    await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
  }
}

const request = cache(async (path: string, tags: string) => {
  const response = await load(path, () => ({
    headers: { Authorization: `Bearer ${process.env.STRAPI_READ_TOKEN}` },
    // Webhook menyegarkan isi begitu terbit. Batas sehari hanya cadangan kalau webhook gagal.
    cache: "force-cache",
    next: { revalidate: 86400, tags: tags.split(",") },
    signal: AbortSignal.timeout(15_000),
  }));
  if (response.status === 404) return null;
  // Dilempar supaya Next.js mempertahankan halaman terakhir yang berhasil dibuat.
  if (!response.ok) throw new Error(`[strapi] ${path.split("?")[0]} menjawab ${response.status}.`);
  return (await response.json()) as { data: unknown; meta?: { pagination?: { pageCount: number } } };
});

type Query = {
  /** Nama API, misalnya "articles". Untuk halaman tunggal sama dengan `type`. */
  path: string;
  type: string;
  /** Koleksi lain yang ikut terbaca lewat relasi. */
  uses?: string[];
  params?: Record<string, string>;
};

async function toPath({ path, params }: Query, extra: Record<string, string>) {
  const status = (await isPreview()) ? "draft" : "published";
  return `${path}?${new URLSearchParams({ status, ...params, ...extra })}`;
}
const toTags = ({ type, uses = [] }: Query) => [cmsTag(), ...[type, ...uses].map(cmsTag)].join();

/** Semua entri satu koleksi, dengan documentId sebagai kunci untuk memasangkan dua bahasa. */
export async function readEntries<T>(query: Query, locale?: string): Promise<(T & { key: string })[]> {
  const rows: Row[] = [];
  for (let page = 1, last = 1; page <= last; page++) {
    const path = await toPath(query, {
      ...(locale ? { locale } : {}),
      "pagination[page]": String(page),
      "pagination[pageSize]": "100",
    });
    const body = await request(path, toTags(query));
    if (!body) throw new Error(`[strapi] ${query.path} tidak ditemukan.`);
    rows.push(...(body.data as Row[]));
    last = body.meta?.pagination?.pageCount ?? 1;
  }
  return rows.map((row) => ({ ...(clean(row) as T), key: row.documentId }));
}

/** Satu halaman tunggal, atau null kalau belum diterbitkan di bahasa itu. */
export async function readSingle<T>(query: Query, locale: string): Promise<T | null> {
  const body = await request(await toPath(query, { locale }), toTags(query));
  return body ? (clean(body.data) as T) : null;
}

type Created = "ok" | "duplicate" | "failed";

/** Mengirim satu entri ke Strapi. "duplicate" berarti nilai uniknya sudah ada. */
export async function createEntry(collection: string, data: Record<string, unknown>): Promise<Created> {
  const token = process.env.STRAPI_WRITE_TOKEN;
  if (!base || !token) {
    console.error(`[strapi] STRAPI_URL atau STRAPI_WRITE_TOKEN belum diatur, entri "${collection}" tidak terkirim.`);
    return "failed";
  }
  try {
    const response = await fetch(`${base}/api/${collection}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ data }),
      signal: AbortSignal.timeout(10_000),
    });
    if (response.ok) return "ok";
    const body = await response.json().catch(() => null);
    if (response.status === 400 && /unique/i.test(body?.error?.message ?? "")) return "duplicate";
    console.error(`[strapi] "${collection}" ditolak dengan status ${response.status}.`);
  } catch (error) {
    console.error(`[strapi] "${collection}" gagal dikirim.`, error);
  }
  return "failed";
}
