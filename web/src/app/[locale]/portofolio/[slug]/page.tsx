import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { buttonStyles } from "@/components/button";
import { Arrow } from "@/components/icon";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { CtaBand, NumberedList, RelatedProjects } from "@/components/sections";
import { getProject, getProjects, getUi } from "@/lib/content";
import { fill, localePath } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { missing } from "@/lib/missing";
import { pageMetadata, TITLE_LIMIT } from "@/lib/metadata";
import { projectSchema } from "@/lib/schema";
import type { ProjectCategory } from "@/lib/types";

/** Layanan untuk tiap kategori proyek. */
const service: Record<ProjectCategory, string> = {
  ai: "ai-integration",
  system: "sistem-berbasis-web",
  mobile: "mobile-apps",
  website: "pembuatan-website",
};

export const generateStaticParams = async () => (await getProjects("id")).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/[locale]/portofolio/[slug]">): Promise<Metadata> {
  const [{ slug }, locale] = await Promise.all([params, getLocale()]);
  const [{ cases, notFound: missing }, project] = await Promise.all([getUi(locale), getProject(locale, slug)]);
  if (!project) return { title: missing.title };
  const long = fill(cases.metaTitle, { name: project.title, category: cases.categories[project.category] });
  return pageMetadata({
    locale,
    path: `/portofolio/${slug}`,
    title: long.length <= TITLE_LIMIT ? long : project.title,
    description: project.metaText ?? project.description,
    image: project.cover,
  });
}

export default async function ProjectPage({ params }: PageProps<"/[locale]/portofolio/[slug]">) {
  const [{ slug }, locale] = await Promise.all([params, getLocale()]);
  const [ui, project, all] = await Promise.all([getUi(locale), getProject(locale, slug), getProjects(locale)]);
  if (!project) return missing(locale, `/portofolio/${slug}`);
  const text = ui.cases;

  // Proyek sejenis lebih dulu, lalu diisi proyek lain sampai tiga.
  const others = all.filter((item) => item.slug !== slug);
  const related = [
    ...others.filter((item) => item.category === project.category),
    ...others.filter((item) => item.category !== project.category),
  ].slice(0, 3);

  const facts = [
    { label: text.client, value: project.client },
    { label: text.industry, value: project.industry },
    {
      label: text.service,
      value: text.categories[project.category],
      href: localePath(locale, `/solusi/${service[project.category]}`),
    },
    { label: text.published, value: project.year },
  ].filter((fact) => fact.value);
  const story = [
    [text.challenge, project.challenge],
    [text.solution, project.solution],
    [text.result, project.result],
  ].filter((block): block is [string, string] => Boolean(block[1]));

  return (
    <>
      <PageHero
        crumbs={[
          { title: ui.nav.caseStudies, path: "/portofolio" },
          { title: project.title, path: `/portofolio/${slug}` },
        ]}
        title={project.title}
        text={project.description}
      >
        {project.links && (
          <div className="mt-7 flex flex-wrap gap-3">
            {project.links.map((link) => (
              <a key={link.url} href={link.url} target="_blank" rel="noopener" className={buttonStyles.white}>
                {link.label}
                <Arrow external />
                <span className="sr-only">{ui.cta.newTab}</span>
              </a>
            ))}
          </div>
        )}
        <dl className="mt-10 grid grid-cols-2 gap-5 border-t border-white/20 pt-6 md:grid-cols-4 lg:gap-12">
          {facts.map(({ label, value, href }) => (
            <div key={label}>
              <dt className="text-[13px] leading-4 text-on-navy-dim">{label}</dt>
              <dd className="mt-1.5 text-[16px] leading-5 font-semibold text-white">
                {href ? (
                  <Link href={href} className="underline decoration-white/40 underline-offset-4 hover:decoration-white">
                    {value}
                  </Link>
                ) : (
                  value
                )}
              </dd>
            </div>
          ))}
        </dl>
      </PageHero>

      <section>
        <div className="wrap pt-12 md:pt-14 lg:pt-16">
          <div className="relative aspect-video overflow-hidden border border-line-soft bg-surface">
            <Image
              src={project.cover}
              alt={project.title}
              fill
              preload
              sizes="(min-width: 1440px) 1200px, 95vw"
              className="object-cover object-top"
            />
          </div>
        </div>
      </section>

      {story.length > 0 ? (
        <section>
          <div className="wrap pt-8 pb-14 md:pt-10 md:pb-16 lg:pb-20">
            {story.map(([label, value]) => (
              <div
                key={label}
                data-reveal
                className="grid gap-2.5 border-b border-line py-7 md:grid-cols-[180px_1fr] md:gap-8 md:py-10 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:gap-20"
              >
                <h2 className="text-[22px] leading-[1.3] font-medium md:text-[24px] lg:text-[28px]">{label}</h2>
                <p className="text-[16px] leading-[1.7] text-muted md:text-[17px]">{value}</p>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <div className="h-14 md:h-16 lg:h-20" />
      )}

      {project.features && <NumberedList title={text.features} text={project.featuresText} items={project.features} />}

      {project.gallery && (
        <section>
          <div data-reveal="group" className="wrap grid gap-5 pt-14 pb-8 md:grid-cols-2 md:gap-6 md:pt-16 md:pb-10 lg:gap-8 lg:pt-20">
            {project.gallery.map((image) => (
              <div key={image.src} className="relative aspect-[584/360] overflow-hidden border border-line bg-placeholder">
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(min-width: 1024px) 584px, (min-width: 768px) 45vw, 100vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {project.tech && (
        <section>
          <div data-reveal className="wrap grid gap-5 pt-8 pb-14 md:pt-10 md:pb-16 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:items-center lg:gap-20 lg:pb-20">
            <h2 className="t-title">{text.tech}</h2>
            <ul className="flex flex-wrap gap-3">
              {project.tech.map((name) => (
                <li key={name} className="border border-line px-4 py-2.5 text-[14px] leading-[18px] font-medium">
                  {name}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <RelatedProjects title={text.other} projects={related} bordered />
      <CtaBand />
      <JsonLd data={projectSchema(locale, project)} />
    </>
  );
}
