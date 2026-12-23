import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumb } from "@/components/breadcrumb";
import { ButtonLink } from "@/components/button";
import { ArticleCard } from "@/components/cards";
import { Arrow } from "@/components/icon";
import { JsonLd } from "@/components/json-ld";
import { CtaBand } from "@/components/sections";
import { Toc } from "@/components/toc";
import { getArticle, getArticles, getSolutionLink, getUi } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { withHeadings } from "@/lib/html";
import { fill, localePath } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { missing } from "@/lib/missing";
import { pageMetadata } from "@/lib/metadata";
import { articleSchema } from "@/lib/schema";

export const generateStaticParams = async () => (await getArticles("id")).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/[locale]/artikel/[slug]">): Promise<Metadata> {
  const [{ slug }, locale] = await Promise.all([params, getLocale()]);
  const article = await getArticle(locale, slug);
  if (!article) return { title: (await getUi(locale)).notFound.title };
  return pageMetadata({
    locale,
    path: `/artikel/${slug}`,
    title: article.metaTitle,
    description: article.metaText,
    image: article.image,
    article: { publishedTime: article.date, modifiedTime: article.updated, author: article.author },
    available: article.available,
  });
}

export default async function ArticlePage({ params }: PageProps<"/[locale]/artikel/[slug]">) {
  const [{ slug }, locale] = await Promise.all([params, getLocale()]);
  const [ui, article, all] = await Promise.all([getUi(locale), getArticle(locale, slug), getArticles(locale)]);
  if (!article) return missing(locale, `/artikel/${slug}`);
  const { blog, nav, cta } = ui;
  const solution = article.solution && (await getSolutionLink(locale, article.solution));
  const { html, headings } = withHeadings(article.body);
  const others = all.filter((item) => item.slug !== slug);
  const related = [
    ...others.filter((item) => item.category === article.category),
    ...others.filter((item) => item.category !== article.category),
  ].slice(0, 3);
  const initials = article.author
    .split(/\s+/)
    .map((word) => word[0].toUpperCase());

  const ask = (
    <div className="flex flex-col items-start gap-3.5 bg-surface p-6">
      <h2 className="text-[18px] leading-[1.45] font-semibold">{blog.askTitle}</h2>
      <p className="text-[14px] leading-[1.65] text-muted">{blog.askText}</p>
      <ButtonLink href={localePath(locale, "/kontak")}>{cta.consult}</ButtonLink>
      <Link
        href={solution ? solution.href : localePath(locale, "/solusi")}
        className="text-[15px] leading-[1.45] font-semibold text-brand hover:text-brand-dark"
      >
        {solution ? fill(cta.explore, { name: solution.title }) : nav.seeAllSolutions}
        <Arrow />
      </Link>
    </div>
  );

  return (
    <>
      <article>
        <header className="wrap pt-8 pb-10 md:pt-10 lg:pt-14 lg:pb-12">
          <Breadcrumb
            tone="light"
            items={[
              { title: nav.blog, path: "/artikel" },
              { title: article.title, path: `/artikel/${slug}` },
            ]}
          />
          <p className="mt-7 text-[14px] leading-[18px] font-semibold text-brand">
            {blog.categories[article.category]}
          </p>
          <h1 className="mt-3 max-w-[920px] text-[32px] leading-[1.23] font-bold tracking-[-0.01em] md:text-[36px] lg:text-[44px]">
            {article.title}
          </h1>
          <p className="mt-6 text-[14px] leading-normal text-muted">
            {article.author} · <time dateTime={article.date}>{formatDate(article.date, locale)}</time> ·{" "}
            {article.updated !== article.date && (
              <>
                {blog.updated} <time dateTime={article.updated}>{formatDate(article.updated, locale)}</time> ·{" "}
              </>
            )}
            {fill(blog.minutes, { n: article.minutes })}
          </p>
          {article.bodyLocale !== locale && blog.onlyIndonesian && (
            <p className="mt-6 border-l-2 border-brand bg-surface px-4 py-3 text-[14px] leading-normal text-muted">
              {blog.onlyIndonesian}
            </p>
          )}
        </header>

        <div className="wrap">
          <div className="relative aspect-video overflow-hidden bg-surface lg:aspect-[1200/520]">
            <Image
              src={article.image}
              alt={article.imageAlt}
              fill
              preload
              sizes="(min-width: 1440px) 1200px, 95vw"
              className="object-cover"
            />
          </div>
        </div>

        <div className="wrap grid gap-8 pt-12 pb-14 md:gap-10 md:pt-14 md:pb-16 lg:grid-cols-[minmax(0,760px)_minmax(260px,360px)] lg:justify-between lg:gap-x-16 lg:pt-16 lg:pb-20 xl:gap-x-20">
          <aside className="lg:order-2">
            <div className="flex flex-col gap-8 lg:sticky lg:top-[calc(var(--header-h)+24px)] lg:max-h-[calc(100dvh-var(--header-h)-48px)] lg:overflow-y-auto">
              {headings.length > 1 && <Toc title={blog.toc} headings={headings} />}
              <div className="hidden lg:block">{ask}</div>
            </div>
          </aside>
          <div className="min-w-0">
            <div
              lang={article.bodyLocale}
              className="article-body"
              // Sudah dibersihkan oleh renderMarkdown di src/lib/html.ts.
              dangerouslySetInnerHTML={{ __html: html }}
            />
            <div className="mt-8 flex items-center gap-4 border-t border-line pt-6">
              <span
                aria-hidden
                className="flex size-14 shrink-0 items-center justify-center bg-navy text-[16px] font-semibold text-white"
              >
                {initials[0]}
                {initials.length > 1 && initials.at(-1)}
              </span>
              <div>
                <p className="text-[16px] leading-5 font-semibold">{article.author}</p>
                <p className="mt-0.5 text-[14px] leading-[18px] text-muted">{blog.authorRole}</p>
              </div>
            </div>
          </div>
          <div className="lg:hidden">{ask}</div>
        </div>
        <JsonLd data={articleSchema(article)} />
      </article>

      <section className="border-t border-line-soft">
        <div className="wrap py-14 md:py-16 lg:py-20">
          <h2 className="t-h2">{blog.related}</h2>
          <div className="mt-8 grid gap-8 md:mt-10 md:grid-cols-3 md:gap-5 lg:gap-8">
            {related.map((item) => (
              <ArticleCard
                key={item.slug}
                href={localePath(locale, `/artikel/${item.slug}`)}
                title={item.title}
                image={item.image}
                label={blog.categories[item.category]}
                author={item.author}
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
