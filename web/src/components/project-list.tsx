"use client";

import { useState } from "react";
import { fill, localePath, type Locale } from "@/lib/i18n";
import type { Project, ProjectCategory, Ui } from "@/lib/types";
import { setQuery, usePageSize, useQuery } from "@/lib/use-query";
import { Button } from "./button";
import { ProjectCard } from "./cards";
import { FilterTabs } from "./filter-tabs";

type Item = Pick<Project, "slug" | "title" | "summary" | "cover" | "category">;

export function ProjectList({ items, text, locale }: { items: Item[]; text: Ui["cases"]; locale: Locale }) {
  const query = useQuery("kategori");
  const size = usePageSize();
  const [steps, setSteps] = useState(1);

  // Kategori yang belum punya proyek tidak ditampilkan.
  const categories = (Object.keys(text.categories) as ProjectCategory[]).filter((key) =>
    items.some((item) => item.category === key),
  );
  const category = categories.find((key) => key === query) ?? "";
  const matches = items.filter((item) => !category || item.category === category);
  const shown = Math.min(size * steps, matches.length);
  const visible = new Set(matches.slice(0, shown).map((item) => item.slug));

  return (
    <>
      <div className="flex flex-col gap-5 border-b border-line-soft pb-2.5 md:gap-4 lg:flex-row lg:items-end lg:justify-between lg:pb-0">
        <FilterTabs
          label={text.filter}
          options={[{ key: "", label: text.all }, ...categories.map((key) => ({ key, label: text.categories[key] }))]}
          value={category}
          onSelect={(key) => {
            setSteps(1);
            setQuery({ kategori: key || null });
          }}
        />
        <p role="status" className="text-[14px] leading-[18px] whitespace-nowrap text-muted lg:pb-3.5">
          {fill(text.showing, { shown, total: matches.length })}
        </p>
      </div>
      {/* Semua kartu tetap ada di HTML supaya terbaca mesin pencari; yang belum tampil disembunyikan. */}
      <ul data-reveal="group" className="mt-8 grid gap-8 md:mt-10 md:grid-cols-2 md:gap-x-6 md:gap-y-10 lg:mt-12 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-12">
        {items.map((item) => (
          <li key={item.slug} hidden={!visible.has(item.slug)}>
            <ProjectCard
              heading="h2"
              href={localePath(locale, `/portofolio/${item.slug}`)}
              title={item.title}
              summary={item.summary}
              cover={item.cover}
              label={text.categories[item.category]}
            />
          </li>
        ))}
      </ul>
      {shown < matches.length && (
        <div className="mt-8 flex justify-center md:mt-10 lg:mt-12">
          <Button variant="outline" onClick={() => setSteps(steps + 1)}>
            {text.more}
          </Button>
        </div>
      )}
    </>
  );
}
