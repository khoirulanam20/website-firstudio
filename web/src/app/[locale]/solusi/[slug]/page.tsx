import type { Metadata } from "next";
import { Lines } from "@/components/lines";
import { NumberedList } from "@/components/sections";
import { SolutionView } from "@/components/solution-view";
import { getSolution, getSolutions, getUi } from "@/lib/content";
import { itemHref } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { missing } from "@/lib/missing";
import { pageMetadata } from "@/lib/metadata";
import { solutionImage } from "@/lib/og";

export const generateStaticParams = async () => (await getSolutions("id")).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/[locale]/solusi/[slug]">): Promise<Metadata> {
  const [{ slug }, locale] = await Promise.all([params, getLocale()]);
  const solution = await getSolution(locale, slug);
  if (!solution) return { title: (await getUi(locale)).notFound.title };
  return pageMetadata({
    locale,
    path: `/solusi/${slug}`,
    title: solution.metaTitle,
    description: solution.metaText,
    image: solutionImage(locale, slug, solution.image),
  });
}

export default async function SolutionPage({ params }: PageProps<"/[locale]/solusi/[slug]">) {
  const [{ slug }, locale] = await Promise.all([params, getLocale()]);
  const [ui, solution] = await Promise.all([getUi(locale), getSolution(locale, slug)]);
  if (!solution) return missing(locale, `/solusi/${slug}`);
  const text = ui.solution;

  return (
    <SolutionView
      crumbs={[
        { title: ui.nav.solutions, path: "/solusi" },
        { title: solution.title, path: `/solusi/${slug}` },
      ]}
      page={solution}
      list={
        <NumberedList
          title={text.build}
          text={text.buildText}
          items={solution.items.map((item) => ({
            id: item.slug,
            title: item.title,
            text: item.text,
            href: item.page && itemHref(locale, slug, item),
          }))}
        />
      }
      process={
        <section id="proses" className="bg-surface">
          <div className="wrap py-14 md:py-16 lg:py-20">
            <h2 data-reveal className="t-h2">
              <Lines text={text.processTitle} />
            </h2>
            <p data-reveal className="t-lead mt-3 max-w-[640px] text-muted">
              {text.processText}
            </p>
            <ol data-reveal="steps" className="mt-10 grid gap-8 md:mt-12 md:grid-cols-2 md:gap-x-6 md:gap-y-10 lg:grid-cols-3 lg:gap-x-8">
              {text.process.map((step, index) => (
                <li key={step.title} className="step-line">
                  <span aria-hidden className="block text-[15px] leading-[19px] font-semibold text-brand">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="t-title mt-2.5 leading-[25px]!">{step.title}</h3>
                  <p className="t-text mt-2.5 text-muted">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      }
    />
  );
}
