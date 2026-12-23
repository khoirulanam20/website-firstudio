import type { ReactNode } from "react";
import { Breadcrumb, type Crumb } from "./breadcrumb";
import { Lines } from "./lines";

/** Hero pendek berlatar navy untuk halaman dalam. */
export function PageHero({
  crumbs,
  title,
  text,
  children,
}: {
  crumbs: Crumb[];
  title: string;
  text: string;
  children?: ReactNode;
}) {
  return (
    <section className="bg-navy">
      <div className="wrap pt-12 pb-12 md:pt-14 md:pb-14 lg:pt-16 lg:pb-[72px]">
        <Breadcrumb items={crumbs} />
        <h1 className="t-h1 mt-6 max-w-[900px] text-white">
          <Lines text={title} />
        </h1>
        <p className="t-lead mt-5 max-w-[640px] text-on-navy">{text}</p>
        {children}
      </div>
    </section>
  );
}
