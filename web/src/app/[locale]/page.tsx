import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink } from "@/components/button";
import { ArticleCard, ProjectCard } from "@/components/cards";
import { HeroArt } from "@/components/hero-art";
import { Icon } from "@/components/icon";
import { Lines } from "@/components/lines";
import { ClientsSection, CtaBand, ProductsSection } from "@/components/sections";
import { getArticles, getProjects, getSolutions, getUi } from "@/lib/content";
import { localePath } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { seo } = await getUi(locale);
  return pageMetadata({ locale, path: "/", title: seo.home.title, description: seo.home.text });
}

export default async function HomePage() {
  const locale = await getLocale();
  const [ui, solutions, projects, articles] = await Promise.all([
    getUi(locale),
    getSolutions(locale),
    getProjects(locale),
    getArticles(locale),
  ]);
  const { home, cta, cases, nav } = ui;

  return (
    <>
      <section className="overflow-hidden bg-navy">
        <div className="wrap flex min-h-[calc(100svh-var(--header-h))] flex-col md:max-lg:landscape:grid md:max-lg:landscape:grid-cols-[372fr_316fr] md:max-lg:landscape:items-center lg:grid lg:min-h-[max(520px,calc(100svh-var(--header-h)))] lg:grid-cols-[1.35fr_1fr] lg:items-center xl:grid-cols-[660px_minmax(0,1fr)]">
          <div className="pt-6 md:pt-14 md:max-lg:landscape:py-10 lg:py-10">
            <h1 className="text-[34px] leading-[1.23] font-bold tracking-[-0.01em] text-white md:text-[48px] md:max-lg:landscape:text-[36px] lg:text-[44px] xl:text-[52px]">
              {home.title}
            </h1>
            <p className="t-lead mt-5 max-w-[520px] text-on-navy">{home.text}</p>
            <ButtonLink href={localePath(locale, "/solusi")} variant="white" className="mt-7">
              {cta.seeSolutions}
            </ButtonLink>
          </div>
          <HeroArt className="relative mx-auto min-h-[310px] w-full max-w-[420px] flex-1 md:max-w-[620px] lg:-mr-10 lg:-ml-5 lg:h-full lg:max-h-[760px] lg:w-auto lg:max-w-none xl:-mr-20 2xl:-mr-36" />
        </div>
      </section>

      <section>
        <div className="wrap flex flex-col items-center py-14 md:py-16 lg:py-20">
          <h2 data-reveal className="t-h2 max-w-[640px] text-center">
            <Lines text={home.solutions} />
          </h2>
          <div data-reveal="group" className="mt-10 grid w-full gap-7 md:mt-12 md:grid-cols-2 md:gap-x-6 md:gap-y-8 lg:gap-x-16 lg:gap-y-10">
            {solutions.map((solution) => (
              <article key={solution.slug} className="group relative flex gap-4 md:gap-5">
                <div className="w-8 shrink-0 text-navy">
                  <Icon name={solution.icon} />
                </div>
                <div>
                  <h3 className="t-title leading-[25px]! transition-colors group-hover:text-brand-dark">
                    <Link href={localePath(locale, `/solusi/${solution.slug}`)} className="after:absolute after:inset-0">
                      {solution.title}
                    </Link>
                  </h3>
                  <p className="t-text mt-2 text-muted">{solution.summary}</p>
                </div>
              </article>
            ))}
          </div>
          <ButtonLink href={localePath(locale, "/solusi")} variant="outline" className="mt-10 md:mt-12">
            {nav.seeAllSolutions}
          </ButtonLink>
        </div>
      </section>

      <section>
        <div className="wrap pt-8 pb-14 md:pt-10 md:pb-16 lg:pb-20">
          <h2 data-reveal className="t-h2">
            {home.cases}
          </h2>
          <div data-reveal="group" className="mt-8 grid gap-8 md:mt-10 md:grid-cols-2 md:gap-x-6 md:gap-y-10 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-12">
            {projects.slice(0, 6).map((project) => (
              <ProjectCard
                key={project.slug}
                href={localePath(locale, `/portofolio/${project.slug}`)}
                title={project.title}
                summary={project.summary}
                cover={project.cover}
                label={cases.categories[project.category]}
              />
            ))}
          </div>
          <div className="mt-8 flex justify-center md:mt-10">
            <ButtonLink href={localePath(locale, "/portofolio")} variant="outline">
              {cta.allCases}
            </ButtonLink>
          </div>
        </div>
      </section>

      <ProductsSection />
      <ClientsSection title={home.clients} />

      <section>
        <div className="wrap pt-8 pb-14 md:pt-10 md:pb-16 lg:pb-20">
          <h2 data-reveal className="t-h2">
            {home.blog}
          </h2>
          <div data-reveal="group" className="mt-8 grid gap-8 md:mt-10 md:grid-cols-2 md:gap-6 lg:grid-cols-4">
            {articles.slice(0, 4).map((article) => (
              <ArticleCard
                key={article.slug}
                compact
                href={localePath(locale, `/artikel/${article.slug}`)}
                title={article.title}
                image={article.image}
              />
            ))}
          </div>
          <div className="mt-8 flex justify-center md:mt-10">
            <ButtonLink href={localePath(locale, "/artikel")} variant="outline">
              {cta.allArticles}
            </ButtonLink>
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
