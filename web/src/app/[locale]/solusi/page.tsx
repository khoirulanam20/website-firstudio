import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink } from "@/components/button";
import { Arrow, Icon } from "@/components/icon";
import { PageHero } from "@/components/page-hero";
import { CtaBand, ProductsSection } from "@/components/sections";
import { getSolutions, getUi } from "@/lib/content";
import { fill, itemHref, localePath } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { seo } = await getUi(locale);
  return pageMetadata({ locale, path: "/solusi", title: seo.solutions.title, description: seo.solutions.text });
}

export default async function SolutionsPage() {
  const locale = await getLocale();
  const [ui, solutions] = await Promise.all([getUi(locale), getSolutions(locale)]);

  return (
    <>
      <PageHero
        crumbs={[{ title: ui.nav.solutions, path: "/solusi" }]}
        title={ui.solutions.title}
        text={ui.solutions.text}
      >
        <ButtonLink href={localePath(locale, "/kontak")} className="mt-7">
          {ui.cta.consult}
        </ButtonLink>
      </PageHero>

      <section>
        <div className="wrap py-14 md:py-16 lg:py-20">
          {solutions.map((solution) => {
            const href = localePath(locale, `/solusi/${solution.slug}`);
            return (
              <article
                key={solution.slug}
                data-reveal
                className="grid gap-6 border-t border-line py-9 md:gap-7 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:gap-20 lg:py-12"
              >
                <div>
                  <div className="h-8 text-navy">
                    <Icon name={solution.icon} />
                  </div>
                  <h2 className="t-h3 mt-3">{solution.title}</h2>
                  <p className="t-lead mt-3 text-muted">{solution.short}</p>
                  <Link
                    href={href}
                    className="mt-3 inline-block text-[15px] leading-[19px] font-semibold text-brand hover:text-brand-dark"
                  >
                    {fill(ui.cta.explore, { name: solution.title })}
                    <Arrow />
                  </Link>
                </div>
                <ul className="grid content-start gap-6 md:grid-cols-2 md:gap-x-8 md:gap-y-7">
                  {solution.items.map((item) => (
                    <li key={item.slug}>
                      <h3 className="text-[17px] leading-normal font-semibold">
                        <Link href={itemHref(locale, solution.slug, item)} className="hover:text-brand-dark">
                          {item.title}
                        </Link>
                      </h3>
                      <p className="t-small mt-1.5 text-muted">{item.short}</p>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </section>

      <ProductsSection />
      <CtaBand />
    </>
  );
}
