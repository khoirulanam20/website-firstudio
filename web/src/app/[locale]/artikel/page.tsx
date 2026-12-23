import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArticleList } from "@/components/article-list";
import { Arrow } from "@/components/icon";
import { PageHero } from "@/components/page-hero";
import { CtaBand } from "@/components/sections";
import { getArticles, getUi } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { fill, localePath } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { seo } = await getUi(locale);
  return pageMetadata({ locale, path: "/artikel", title: seo.blog.title, description: seo.blog.text });
}

export default async function ArticlesPage() {
  const locale = await getLocale();
  const [{ blog, cta, nav }, [featured, ...rest]] = await Promise.all([getUi(locale), getArticles(locale)]);

  return (
    <>
      <PageHero crumbs={[{ title: nav.blog, path: "/artikel" }]} title={blog.title} text={blog.text} />

      <section>
        <div className="wrap pt-14 md:pt-16 lg:pt-20">
          <article className="group relative grid items-center gap-6 md:grid-cols-[320px_minmax(0,1fr)] md:gap-7 lg:grid-cols-[624fr_528fr] lg:gap-12">
            <div className="relative aspect-video overflow-hidden bg-surface md:aspect-[8/5] lg:aspect-video">
              <Image
                src={featured.image}
                alt=""
                fill
                preload
                sizes="(min-width: 1024px) 624px, (min-width: 768px) 320px, 100vw"
                className="object-cover"
              />
            </div>
            <div>
              <p className="text-[13px] leading-4 font-semibold text-brand">{blog.categories[featured.category]}</p>
              <h2 className="mt-3.5 text-[24px] leading-[1.3] font-medium transition-colors group-hover:text-brand-dark md:text-[22px] lg:text-[32px]">
                <Link href={localePath(locale, `/artikel/${featured.slug}`)} className="after:absolute after:inset-0">
                  {featured.title}
                </Link>
              </h2>
              {featured.excerpt && <p className="t-lead mt-3.5 text-muted">{featured.excerpt}</p>}
              <p className="mt-3.5 text-[13px] leading-normal text-muted">
                {featured.author} · {formatDate(featured.date, locale)} · {fill(blog.minutes, { n: featured.minutes })}
              </p>
              <p aria-hidden className="mt-3.5 text-[15px] leading-[19px] font-semibold text-brand">
                {cta.readArticle}
                <Arrow />
              </p>
            </div>
          </article>
        </div>
      </section>

      <section>
        <div className="wrap pt-12 pb-14 md:pt-14 md:pb-16 lg:pt-16 lg:pb-20">
          <ArticleList
            locale={locale}
            text={blog}
            items={rest.map(({ slug, title, image, category, author }) => ({ slug, title, image, category, author }))}
          />
        </div>
      </section>
      <CtaBand />
    </>
  );
}
