import type { Metadata } from "next";
import Image from "next/image";
import { Lines } from "@/components/lines";
import { PageHero } from "@/components/page-hero";
import { ClientsSection, CtaBand } from "@/components/sections";
import { getUi } from "@/lib/content";
import { getLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { seo } = await getUi(locale);
  return pageMetadata({ locale, path: "/tentang", title: seo.about.title, description: seo.about.text });
}

export default async function AboutPage() {
  const { about, home, nav } = await getUi(await getLocale());
  return (
    <>
      <PageHero crumbs={[{ title: nav.about, path: "/tentang" }]} title={about.title} text={about.text} />

      <section>
        <div data-reveal="group" className="wrap grid items-center gap-8 py-14 md:gap-10 md:py-16 lg:grid-cols-[616fr_520fr] lg:gap-16 lg:py-20">
          <div>
            <h2 className="t-h2">{about.storyTitle}</h2>
            {about.story.map((paragraph) => (
              <p key={paragraph} className="mt-5 text-[16px] leading-[1.7] text-muted">
                {paragraph}
              </p>
            ))}
          </div>
          <div className="relative h-64 overflow-hidden border border-line bg-placeholder md:h-[440px] lg:h-[380px]">
            <Image
              src={about.photo}
              alt={about.storyImage}
              fill
              sizes="(min-width: 1024px) 520px, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <section>
        <div className="wrap py-14 md:py-16 lg:py-20">
          <h2 data-reveal className="t-h2 max-w-[960px]">
            <Lines text={about.howTitle} />
          </h2>
          <ol data-reveal="steps" className="mt-10 grid gap-7 md:mt-12 md:grid-cols-3 md:gap-6 lg:gap-12">
            {about.how.map((item, index) => (
              <li key={item.title} className="step-line">
                <span aria-hidden className="block text-[15px] leading-[19px] font-semibold text-brand">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="t-title mt-2.5 leading-[25px]!">{item.title}</h3>
                <p className="t-text mt-2.5 text-muted">{item.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-surface">
        <div className="wrap py-14 md:py-16 lg:py-20">
          <h2 data-reveal className="t-h2">
            {about.valuesTitle}
          </h2>
          <ul data-reveal="group" className="mt-10 grid gap-6 md:mt-12 md:grid-cols-3 md:gap-x-6 md:gap-y-8 lg:grid-cols-5 lg:gap-8">
            {about.values.map((value) => (
              <li key={value.title} className="flex gap-5 md:block">
                <span
                  aria-hidden
                  className="block w-9 shrink-0 text-[40px] leading-[1.15] font-bold text-brand md:text-[48px]"
                >
                  {value.title[0]}
                </span>
                <div>
                  <h3 className="text-[18px] leading-[23px] font-semibold md:mt-2">{value.title}</h3>
                  <p className="mt-1 text-[14px] leading-[1.65] text-muted md:mt-2">{value.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ClientsSection title={home.clients} />
      <CtaBand />
    </>
  );
}
