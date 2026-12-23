import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { ProjectList } from "@/components/project-list";
import { CtaBand } from "@/components/sections";
import { getProjects, getUi } from "@/lib/content";
import { fill } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/metadata";

async function getText() {
  const locale = await getLocale();
  const [{ cases, nav, seo }, projects] = await Promise.all([getUi(locale), getProjects(locale)]);
  const count = projects.length;
  const meta = { title: seo.cases.title, description: fill(seo.cases.text, { count }) };
  return { locale, cases, nav, projects, meta, intro: fill(cases.text, { count }) };
}

export async function generateMetadata(): Promise<Metadata> {
  const { locale, meta } = await getText();
  return pageMetadata({ locale, path: "/portofolio", ...meta });
}

export default async function ProjectsPage() {
  const { locale, cases, nav, projects, intro } = await getText();
  return (
    <>
      <PageHero crumbs={[{ title: nav.caseStudies, path: "/portofolio" }]} title={cases.title} text={intro} />
      <section>
        <div className="wrap py-14 md:py-16 lg:py-20">
          <ProjectList
            locale={locale}
            text={cases}
            items={projects.map(({ slug, title, summary, cover, category }) => ({
              slug,
              title,
              summary,
              cover,
              category,
            }))}
          />
        </div>
      </section>
      <CtaBand />
    </>
  );
}
