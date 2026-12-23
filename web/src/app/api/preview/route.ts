import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { isLocale, localePath } from "@/lib/i18n";
import { findPreviewPath } from "@/lib/preview";
import { isSecret } from "@/lib/secret";

/** Dibuka oleh tombol Pratinjau di Strapi. Alamatnya disusun dari isi CMS, bukan dari permintaan. */
export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  if (!isSecret(query.get("secret"), process.env.PREVIEW_SECRET)) return new Response("Kunci salah.", { status: 401 });

  const draft = query.get("status") !== "published";
  const path = await findPreviewPath(query.get("type") ?? "", query.get("id") ?? "", draft);
  if (!path) return new Response("Isi ini belum bisa dipratinjau. Simpan dulu, lalu coba lagi.", { status: 404 });

  const mode = await draftMode();
  if (draft) mode.enable();
  else mode.disable();
  const locale = query.get("locale") ?? "id";
  redirect(localePath(isLocale(locale) ? locale : "id", path));
}

/** Tombol Keluar di bar pratinjau. */
export async function POST() {
  (await draftMode()).disable();
  return new Response(null, { status: 303, headers: { Location: "/" } });
}
