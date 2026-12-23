import { slugify } from "@/lib/html";
import type { LegalDoc } from "@/lib/types";
import { PageHero } from "./page-hero";
import { Toc } from "./toc";

export function LegalPage({ doc, path, toc }: { doc: LegalDoc; path: string; toc: string }) {
  const sections = doc.sections.map((section) => ({ ...section, id: slugify(section.title) }));
  const paragraph = "text-[16px] leading-[1.75] text-body md:text-[17px]";
  return (
    <>
      <PageHero crumbs={[{ title: doc.title, path }]} title={doc.title} text={doc.text} />
      <div className="wrap grid gap-8 pt-12 pb-14 md:gap-10 md:pt-14 md:pb-16 lg:grid-cols-[minmax(0,760px)_minmax(260px,360px)] lg:justify-between lg:gap-x-16 lg:pt-16 lg:pb-20 xl:gap-x-20">
        <aside className="lg:order-2">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+24px)] lg:max-h-[calc(100dvh-var(--header-h)-48px)] lg:overflow-y-auto">
            <Toc title={toc} headings={sections.map(({ id, title }) => ({ id, text: title }))} />
          </div>
        </aside>
        <div>
          <p className="t-small text-muted">{doc.updated}</p>
          <p className={`mt-4 ${paragraph}`}>{doc.intro}</p>
          {sections.map((section) => (
            <section key={section.id} className="mt-10">
              <h2 id={section.id} className="t-h3">
                {section.title}
              </h2>
              {section.body.map((block, index) =>
                typeof block === "string" ? (
                  <p key={index} className={`mt-4 ${paragraph}`}>
                    {block}
                  </p>
                ) : (
                  <ul key={index} className="mt-5 flex flex-col gap-4">
                    {block.map((item) => (
                      <li key={item.title} className="flex gap-4">
                        <span aria-hidden className="mt-[11px] mr-0.5 size-1.5 shrink-0 bg-brand" />
                        <div>
                          <p className="text-[16px] leading-[1.65] font-semibold md:text-[17px]">{item.title}</p>
                          <p className="mt-0.5 text-[16px] leading-[1.65] text-body">{item.text}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                ),
              )}
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
