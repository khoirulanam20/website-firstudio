import Link from "next/link";
import { getUi } from "@/lib/content";
import { localePath } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { breadcrumbSchema } from "@/lib/schema";
import { JsonLd } from "./json-ld";

export type Crumb = { title: string; path: string };

/** Jejak halaman. Item terakhir adalah halaman yang sedang dibuka. */
export async function Breadcrumb({ items, tone = "dark" }: { items: Crumb[]; tone?: "dark" | "light" }) {
  const locale = await getLocale();
  const { nav } = await getUi(locale);
  const all = [{ title: nav.home, path: "/" }, ...items];
  const dark = tone === "dark";
  return (
    <nav aria-label={nav.breadcrumb}>
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] leading-4">
        {all.map((item, index) => {
          const last = index === all.length - 1;
          return (
            <li key={item.path} className="flex items-center gap-2">
              {last ? (
                <span aria-current="page" className={`font-semibold ${dark ? "text-white" : "text-ink"}`}>
                  {item.title}
                </span>
              ) : (
                <Link
                  href={localePath(locale, item.path)}
                  className={dark ? "text-on-navy-dim hover:text-white" : "text-muted hover:text-ink"}
                >
                  {item.title}
                </Link>
              )}
              {!last && (
                <span aria-hidden className={dark ? "text-on-navy-faint" : "text-slate-400"}>
                  /
                </span>
              )}
            </li>
          );
        })}
      </ol>
      <JsonLd data={breadcrumbSchema(locale, all)} />
    </nav>
  );
}
