import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { getLegal, getUi } from "@/lib/content";
import { getLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/metadata";

const path = "/syarat-layanan";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const doc = await getLegal(locale, "terms");
  return pageMetadata({ locale, path, title: doc.title, description: doc.text });
}

export default async function TermsPage() {
  const locale = await getLocale();
  const [{ blog }, doc] = await Promise.all([getUi(locale), getLegal(locale, "terms")]);
  return <LegalPage doc={doc} path={path} toc={blog.toc} />;
}
