"use client";

import { useRef } from "react";
import { fill, localePath, type Locale } from "@/lib/i18n";
import type { ArticleCategory, ArticleSummary, Ui } from "@/lib/types";
import { setQuery, usePageSize, useQuery } from "@/lib/use-query";
import { ArticleCard } from "./cards";
import { FilterTabs } from "./filter-tabs";
import { Arrow } from "./icon";

type Item = Pick<ArticleSummary, "slug" | "title" | "image" | "category" | "author">;

export function ArticleList({ items, text, locale }: { items: Item[]; text: Ui["blog"]; locale: Locale }) {
  const query = useQuery("kategori");
  const pageQuery = useQuery("page");
  const size = usePageSize();
  const top = useRef<HTMLDivElement>(null);

  const categories = (Object.keys(text.categories) as ArticleCategory[]).filter((key) =>
    items.some((item) => item.category === key),
  );
  const category = categories.find((key) => key === query) ?? "";
  const matches = items.filter((item) => !category || item.category === category);
  const pages = Math.max(1, Math.ceil(matches.length / size));
  const page = Math.min(pages, Math.max(1, Number.parseInt(pageQuery, 10) || 1));
  const visible = new Set(matches.slice((page - 1) * size, page * size).map((item) => item.slug));

  const go = (next: number) => {
    setQuery({ page: next > 1 ? String(next) : null });
    top.current?.scrollIntoView({ block: "start" });
  };
  const square = "flex size-11 items-center justify-center border text-[14px] font-semibold lg:size-10";

  return (
    <div ref={top} className="scroll-mt-6">
      <div className="border-b border-line-soft">
        <FilterTabs
          label={text.filter}
          options={[{ key: "", label: text.all }, ...categories.map((key) => ({ key, label: text.categories[key] }))]}
          value={category}
          onSelect={(key) => setQuery({ kategori: key || null, page: null })}
        />
      </div>
      <ul data-reveal="group" className="mt-8 grid gap-8 md:mt-10 md:grid-cols-2 md:gap-x-6 md:gap-y-10 lg:mt-12 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-12">
        {items.map((item) => (
          <li key={item.slug} hidden={!visible.has(item.slug)}>
            <ArticleCard
              heading="h2"
              href={localePath(locale, `/artikel/${item.slug}`)}
              title={item.title}
              image={item.image}
              label={text.categories[item.category]}
              author={item.author}
            />
          </li>
        ))}
      </ul>
      {pages > 1 && (
        <nav aria-label={text.pagination} className="mt-8 flex flex-wrap justify-center gap-2 md:mt-10 lg:mt-12">
          {Array.from({ length: pages }, (_, index) => index + 1).map((number) => (
            <button
              key={number}
              type="button"
              aria-label={fill(text.page, { n: number })}
              aria-current={number === page ? "page" : undefined}
              onClick={() => go(number)}
              className={`${square} ${number === page ? "border-navy bg-navy text-white" : "border-line hover:border-navy"}`}
            >
              {number}
            </button>
          ))}
          {page < pages && (
            <button
              type="button"
              aria-label={text.next}
              onClick={() => go(page + 1)}
              className={`${square} border-line hover:border-navy`}
            >
              <Arrow className="" />
            </button>
          )}
        </nav>
      )}
    </div>
  );
}
