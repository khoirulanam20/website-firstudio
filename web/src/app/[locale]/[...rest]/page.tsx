import type { Metadata } from "next";
import { getUi } from "@/lib/content";
import { getLocale } from "@/lib/locale";
import { missing } from "@/lib/missing";

export const dynamic = "force-dynamic"; // jangan simpan alamat asal-asalan sebagai halaman statis

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getUi(await getLocale())).notFound.title };
}

/** Alamat yang tidak dikenal dialihkan kalau terdaftar di CMS, selain itu memakai halaman 404 situs. */
export default async function UnknownPage({ params }: PageProps<"/[locale]/[...rest]">) {
  const [{ rest }, locale] = await Promise.all([params, getLocale()]);
  return missing(locale, `/${rest.map(decodeURIComponent).join("/")}`);
}
