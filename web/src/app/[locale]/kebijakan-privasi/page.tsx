import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { getLegal, getUi } from "@/lib/content";
import { getLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/metadata";

const path = "/kebijakan-privasi";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const doc = await getLegal(locale, "privacy");
  return pageMetadata({ locale, path, title: doc.title, description: doc.text });
}

export default async function PrivacyPage() {
  const locale = await getLocale();
  const [{ blog }, doc] = await Promise.all([getUi(locale), getLegal(locale, "privacy")]);
  return <LegalPage doc={doc} path={path} toc={blog.toc} />;
}
