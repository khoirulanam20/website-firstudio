import Link from "next/link";
import { ButtonLink } from "@/components/button";
import { Arrow } from "@/components/icon";
import { getUi } from "@/lib/content";
import { localePath } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";

export default async function NotFound() {
  const locale = await getLocale();
  const { notFound: text, nav } = await getUi(locale);
  const links = [
    { title: nav.solutions, text: text.solutions, path: "/solusi" },
    { title: nav.caseStudies, text: text.cases, path: "/portofolio" },
    { title: nav.blog, text: text.blog, path: "/artikel" },
  ];
  return (
    <>
      <section className="bg-navy">
        <div className="wrap pt-10 pb-12 md:pt-14 md:pb-14 lg:pt-16 lg:pb-[72px]">
          <p className="text-[80px] leading-[1.1] font-bold text-brand md:text-[104px] lg:text-[120px]">404</p>
          <h1 className="t-h1 mt-6 text-white">{text.title}</h1>
          <p className="t-lead mt-5 max-w-[600px] text-on-navy">{text.text}</p>
          <div className="mt-7 flex flex-col gap-3 md:flex-row md:gap-4">
            <ButtonLink href={localePath(locale, "/")}>{text.home}</ButtonLink>
            <ButtonLink href={localePath(locale, "/kontak")} variant="white">
              {text.contact}
            </ButtonLink>
          </div>
        </div>
      </section>
      <section>
        <div className="wrap py-14 md:py-16 lg:py-20">
          <h2 className="t-h2">{text.maybe}</h2>
          <ul className="mt-8 grid gap-7 md:mt-10 md:grid-cols-3 md:gap-6 lg:gap-12">
            {links.map((link) => (
              <li key={link.path} className="group relative border-t border-ink pt-5">
                <Link
                  href={localePath(locale, link.path)}
                  className="t-title leading-[1.3]! group-hover:text-brand-dark after:absolute after:inset-0"
                >
                  {link.title}
                  <Arrow />
                </Link>
                <p className="t-text mt-2 text-muted">{link.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
