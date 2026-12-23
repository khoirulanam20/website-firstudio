import type { Metadata } from "next";
import Link from "next/link";
import { Arrow } from "@/components/icon";
import { NumberedList } from "@/components/sections";
import { SolutionView } from "@/components/solution-view";
import { getSolutionItem, getSolutions, getUi } from "@/lib/content";
import { localePath } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { missing } from "@/lib/missing";
import { pageMetadata } from "@/lib/metadata";
import { solutionImage } from "@/lib/og";

/** Hanya sub-layanan yang punya `page` di isinya. Sisanya tetap berupa bagian di halaman induk. */
export const generateStaticParams = async () =>
  (await getSolutions("id")).flatMap(({ slug, items }) =>
    items.filter((item) => item.page).map((item) => ({ slug, item: item.slug })),
  );

export async function generateMetadata({ params }: PageProps<"/[locale]/solusi/[slug]/[item]">): Promise<Metadata> {
  const [{ slug, item: itemSlug }, locale] = await Promise.all([params, getLocale()]);
  const found = await getSolutionItem(locale, slug, itemSlug);
  if (!found) return { title: (await getUi(locale)).notFound.title };
  return pageMetadata({
    locale,
    path: `/solusi/${slug}/${itemSlug}`,
    title: found.page.metaTitle,
    description: found.page.metaText,
    image: solutionImage(locale, itemSlug, found.page.image),
  });
}

export default async function SolutionItemPage({ params }: PageProps<"/[locale]/solusi/[slug]/[item]">) {
  const [{ slug, item: itemSlug }, locale] = await Promise.all([params, getLocale()]);
  const [ui, found] = await Promise.all([getUi(locale), getSolutionItem(locale, slug, itemSlug)]);
  if (!found) return missing(locale, `/solusi/${slug}/${itemSlug}`);
  const { solution, item, page } = found;
  const text = ui.solution;

  return (
    <SolutionView
      crumbs={[
        { title: ui.nav.solutions, path: "/solusi" },
        { title: solution.title, path: `/solusi/${slug}` },
        { title: item.title, path: `/solusi/${slug}/${itemSlug}` },
      ]}
      page={page}
      list={
        <NumberedList title={text.includes} text={text.includesText} items={page.includes}>
          <Link
            href={localePath(locale, `/solusi/${slug}#proses`)}
            className="mt-4 inline-block text-[15px] leading-[19px] font-semibold text-brand hover:text-brand-dark"
          >
            {text.processLink}
            <Arrow />
          </Link>
        </NumberedList>
      }
    />
  );
}
