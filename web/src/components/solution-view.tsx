import type { ReactNode } from "react";
import { getArticlesBySlug, getProjectsBySlug, getUi } from "@/lib/content";
import { localePath } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { faqSchema, serviceSchema } from "@/lib/schema";
import type { SolutionItemPage } from "@/lib/types";
import type { Crumb } from "./breadcrumb";
import { ButtonLink } from "./button";
import { Icon } from "./icon";
import { JsonLd } from "./json-ld";
import { Lines } from "./lines";
import { PageHero } from "./page-hero";
import { CtaBand, RelatedArticles, RelatedProjects } from "./sections";

type Props = {
  /** Item terakhir adalah halaman ini. */
  crumbs: Crumb[];
  page: Omit<SolutionItemPage, "includes" | "metaTitle">;
  /** Daftar isi layanan, di bawah bagian masalah. */
  list: ReactNode;
  /** Langkah kerja. Hanya di halaman induk. */
  process?: ReactNode;
};

/** Susunan yang sama untuk halaman layanan dan halaman sub-layanannya. */
export async function SolutionView({ crumbs, page, list, process }: Props) {
  const locale = await getLocale();
  const [ui, projects, articles] = await Promise.all([
    getUi(locale),
    getProjectsBySlug(locale, page.related),
    getArticlesBySlug(locale, page.articles),
  ]);
  const text = ui.solution;
  const { title, path } = crumbs[crumbs.length - 1];

  return (
    <>
      <PageHero crumbs={crumbs} title={page.heroTitle} text={page.heroText}>
        <ButtonLink href={localePath(locale, "/kontak")} className="mt-7">
          {ui.cta.consult}
        </ButtonLink>
      </PageHero>

      <section>
        <div className="wrap py-14 md:py-16 lg:py-20">
          <h2 data-reveal className="t-h2">
            {text.problems}
          </h2>
          <div data-reveal="group" className="mt-10 grid gap-7 md:mt-12 md:grid-cols-3 md:gap-6 lg:gap-12">
            {page.problems.map((problem) => (
              <div key={problem.title}>
                <div className="flex size-8 items-center justify-center text-navy">
                  <Icon name={problem.icon} />
                </div>
                <h3 className="t-title mt-4">{problem.title}</h3>
                <p className="t-text mt-2 text-muted">{problem.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {list}
      <RelatedProjects title={text.related} projects={projects} />
      {process}

      <section className={process ? undefined : "border-t border-line-soft"}>
        <div className="wrap grid gap-8 py-14 md:gap-10 md:py-16 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:gap-20 lg:py-20">
          <h2 data-reveal className="t-h2">
            <Lines text={text.faq} />
          </h2>
          <div data-reveal="group">
            {page.faqs.map((faq, index) => (
              <details key={faq.q} open={index === 0} className="group border-b border-line">
                <summary className="flex list-none items-center justify-between gap-4 py-5 text-[16px] leading-[1.35] font-semibold md:py-6 md:text-[18px]">
                  {faq.q}
                  <span aria-hidden className="relative size-3 shrink-0 text-ink group-open:text-brand">
                    <span className="absolute inset-x-0 top-1/2 h-[1.5px] -translate-y-1/2 bg-current" />
                    <span className="absolute inset-y-0 left-1/2 w-[1.5px] -translate-x-1/2 bg-current transition-transform duration-250 group-open:rotate-90" />
                  </span>
                </summary>
                <p className="t-text -mt-2 max-w-[600px] pb-6 text-muted">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <RelatedArticles articles={articles} />
      <CtaBand />
      <JsonLd data={serviceSchema(locale, { path, name: title, description: page.metaText })} />
      <JsonLd data={faqSchema(page.faqs)} />
    </>
  );
}
