import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { getClients, getProducts, getUi } from "@/lib/content";
import { fill, localePath } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import type { ArticleSummary, Project } from "@/lib/types";
import { ButtonLink } from "./button";
import { ArticleCard, ProjectCard } from "./cards";
import { Arrow } from "./icon";
import { Lines } from "./lines";

/** Bagian yang dipakai di lebih dari satu halaman. */

export async function CtaBand() {
  const locale = await getLocale();
  const { cta } = await getUi(locale);
  return (
    <section className="bg-surface">
      <div data-reveal className="wrap flex flex-col gap-6 py-12 md:flex-row md:items-center md:justify-between md:py-14 lg:py-16">
        <h2 className="text-[26px] leading-[1.3] font-medium lg:text-[36px]">
          <Lines text={cta.title} always />
        </h2>
        <ButtonLink href={localePath(locale, "/kontak")} className="shrink-0">
          {cta.consult}
        </ButtonLink>
      </div>
    </section>
  );
}

export async function ProductsSection() {
  const locale = await getLocale();
  const [{ products: text, cta }, products] = await Promise.all([getUi(locale), getProducts(locale)]);
  return (
    <section id="produk" className="bg-surface">
      <div className="wrap py-14 md:py-16 lg:py-20">
        <h2 data-reveal className="t-h2">
          {text.title}
        </h2>
        <p data-reveal className="t-lead mt-3 max-w-[640px] text-muted">{text.text}</p>
        <div data-reveal="group" className="mt-8 grid gap-8 md:mt-10 md:grid-cols-2 md:gap-6 lg:gap-8">
          {products.map((product) => (
            <article key={product.slug} className="group relative flex flex-col gap-4">
              <div className="relative aspect-[584/280] overflow-hidden border border-line-soft bg-surface">
                <Image
                  src={product.image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 584px, (min-width: 768px) 45vw, 100vw"
                  className="object-cover transition-transform duration-400 ease-out group-hover:scale-103"
                />
              </div>
              <div className="flex flex-col items-start gap-2">
                <h3 className="t-title">{product.title}</h3>
                <p className="t-text text-muted">{product.text}</p>
                <a
                  href={product.url}
                  target="_blank"
                  rel="noopener"
                  className="text-[15px] leading-[19px] font-semibold text-brand group-hover:text-brand-dark after:absolute after:inset-0"
                >
                  {fill(cta.visit, { name: product.domain })}
                  <Arrow external />
                  <span className="sr-only">{cta.newTab}</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export async function ClientsSection({ title }: { title: string }) {
  const clients = await getClients();
  return (
    <section>
      <div className="wrap py-14 md:py-16 lg:py-20">
        <h2 data-reveal className="t-h2">
          {title}
        </h2>
        <ul data-reveal="group" className="mt-8 grid grid-cols-3 items-center gap-x-3 gap-y-6 md:mt-10 md:flex md:justify-between">
          {clients.map((client) => (
            <li key={client.name} className="flex h-[88px] items-center justify-center md:w-[160px]">
              <Image src={client.image} alt={client.name} width={client.width} height={client.height} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export async function RelatedProjects({
  title,
  projects,
  bordered = false,
}: {
  title: string;
  projects: Project[];
  bordered?: boolean;
}) {
  const locale = await getLocale();
  const { cases, cta } = await getUi(locale);
  if (!projects.length) return null;
  const single = projects.length === 1;
  const columns = projects.length === 2 ? "md:grid-cols-2 md:gap-6 lg:gap-8" : "md:grid-cols-3 md:gap-5 lg:gap-8";
  return (
    <section className={bordered ? "border-t border-line-soft" : undefined}>
      <div className="wrap py-14 md:py-16 lg:py-20">
        <h2 data-reveal className="t-h2">
          {title}
        </h2>
        <div
          data-reveal="group"
          className={`mt-8 grid gap-8 md:mt-10 ${single ? "" : columns}`}
        >
          {projects.map((project) => (
            <ProjectCard
              key={project.slug}
              href={localePath(locale, `/portofolio/${project.slug}`)}
              title={project.title}
              summary={single ? project.description : project.summary}
              wide={single}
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
  );
}

export async function RelatedArticles({ articles }: { articles: ArticleSummary[] }) {
  const locale = await getLocale();
  const { blog, cta } = await getUi(locale);
  if (!articles.length) return null;
  return (
    <section className="border-t border-line-soft">
      <div className="wrap py-14 md:py-16 lg:py-20">
        <h2 data-reveal className="t-h2">
          {blog.related}
        </h2>
        <div data-reveal="group" className="mt-8 grid gap-8 md:mt-10 md:grid-cols-3 md:gap-5 lg:gap-8">
          {articles.map((article) => (
            <ArticleCard
              key={article.slug}
              href={localePath(locale, `/artikel/${article.slug}`)}
              title={article.title}
              image={article.image}
              label={blog.categories[article.category]}
              author={article.author}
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
  );
}

/** Daftar bernomor di kanan, judul di kiri. Dipakai di Solusi dan detail studi kasus. */
export function NumberedList({
  title,
  text,
  items,
  children,
}: {
  title: string;
  text?: string;
  items: { id?: string; title: string; text: string; href?: string }[];
  children?: ReactNode;
}) {
  return (
    <section className="bg-surface">
      <div className="wrap grid gap-8 py-14 md:gap-10 md:py-16 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:gap-20 lg:py-20">
        <div data-reveal>
          <h2 className="t-h2">
            <Lines text={title} />
          </h2>
          {text && <p className="t-lead mt-4 text-muted">{text}</p>}
          {children}
        </div>
        <ol data-reveal="group">
          {items.map((item, index) => (
            <li key={item.title} id={item.id} className="flex gap-6 border-b border-line py-6">
              <span aria-hidden className="w-10 shrink-0 text-[15px] leading-[25px] font-semibold text-brand">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="t-title leading-[25px]!">
                  {item.href ? (
                    <Link href={item.href} className="transition-colors hover:text-brand-dark">
                      {item.title}
                      <Arrow />
                    </Link>
                  ) : (
                    item.title
                  )}
                </h3>
                <p className="t-text mt-1.5 text-muted">{item.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
