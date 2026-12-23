"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { itemHref, localePath, stripLocale, type Locale } from "@/lib/i18n";
import type { Product, Ui } from "@/lib/types";
import { buttonStyles } from "./button";
import { Arrow, Chevron, CloseIcon } from "./icon";
import { Logo } from "./logo";

export type HeaderSolution = { slug: string; title: string; items: { slug: string; title: string; page: boolean }[] };
type Panel = "solutions" | "products";
type Props = {
  locale: Locale;
  nav: Ui["nav"];
  consult: string;
  newTab: string;
  solutions: HeaderSolution[];
  products: Product[];
};

const onScroll = (notify: () => void) => {
  window.addEventListener("scroll", notify, { passive: true });
  return () => window.removeEventListener("scroll", notify);
};

export function Header({ locale, nav, consult, newTab, solutions, products }: Props) {
  const path = stripLocale(usePathname());
  const [panel, setPanel] = useState<Panel | null>(null);
  // Panel hanya memudar saat dibuka dari keadaan tertutup, tidak saat berpindah antarmenu.
  const [fresh, setFresh] = useState(true);
  const scrolled = useSyncExternalStore(
    onScroll,
    () => window.scrollY > 0,
    () => false,
  );
  const header = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const open = panel !== null;

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setPanel(null);
      header.current?.querySelector<HTMLElement>('[aria-expanded="true"]')?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Menu mobile tidak dipakai lagi begitu layar cukup lebar untuk menu biasa.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1024px)");
    const close = () => wide.matches && menu.current?.close();
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  const to = (target: string) => localePath(locale, target);
  const isActive = (target: string) => path === target || path.startsWith(`${target}/`);
  const linkClass = (active: boolean) =>
    `flex items-center gap-2 py-2.5 text-[15px] leading-[19px] whitespace-nowrap transition-colors ${
      active ? "font-semibold text-brand" : `font-medium hover:text-brand ${open ? "text-ink" : "text-white"}`
    }`;

  const show = (id: Panel) => {
    if (panel === id) return;
    setFresh(panel === null);
    setPanel(id);
  };
  const panelClass = `absolute inset-x-0 top-full max-h-[calc(100dvh-var(--header-h))] overflow-y-auto overscroll-contain bg-white ${
    fresh ? "enter-drop" : ""
  }`;

  const trigger = (id: Panel, label: string, active: boolean) => (
    <button
      type="button"
      aria-expanded={panel === id}
      aria-controls={`panel-${id}`}
      onPointerEnter={(event) => event.pointerType === "mouse" && show(id)}
      onClick={(event) => {
        // Dengan mouse, panel sudah terbuka saat kursor masuk, jadi klik tidak boleh menutupnya lagi.
        const mouse = (event.nativeEvent as PointerEvent).pointerType === "mouse";
        if (panel === id && !mouse) setPanel(null);
        else show(id);
      }}
      className={linkClass(panel === id || (!open && active))}
    >
      {label}
      <Chevron open={panel === id} />
    </button>
  );
  const link = (target: string, label: string) => (
    <Link
      href={to(target)}
      aria-current={path === target ? "page" : undefined}
      onPointerEnter={() => setPanel(null)}
      className={linkClass(!open && isActive(target))}
    >
      {label}
    </Link>
  );

  return (
    <header
      ref={header}
      onPointerLeave={(event) => event.pointerType === "mouse" && setPanel(null)}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setPanel(null);
      }}
      className={`sticky top-0 z-40 transition-[background-color,box-shadow] duration-150 ${
        open ? "bg-white shadow-[0_1px_0_var(--color-line-soft)]" : `bg-navy ${scrolled ? "shadow-[0_1px_0_rgb(255_255_255/0.14)]" : ""}`
      }`}
    >
      <div className="wrap flex h-(--header-h) items-center justify-between">
        <Link href={to("/")} aria-label="Firstudio">
          <Logo tone={open ? "navy" : "white"} />
        </Link>

        <nav aria-label={nav.main} className="hidden items-center gap-6 lg:flex xl:gap-9">
          {trigger("solutions", nav.solutions, isActive("/solusi"))}
          {link("/portofolio", nav.caseStudies)}
          {trigger("products", nav.products, false)}
          {link("/tentang", nav.about)}
          {link("/artikel", nav.blog)}
        </nav>

        <div className="flex items-center gap-5">
          <LanguageSwitch locale={locale} path={path} label={nav.language} light={open} />
          <Link
            href={to("/kontak")}
            className="hidden bg-brand px-[18px] py-2.5 text-[14px] leading-[18px] font-semibold text-white transition-colors hover:bg-brand-dark md:block"
          >
            {consult}
          </Link>
          <button
            type="button"
            aria-label={nav.openMenu}
            aria-haspopup="dialog"
            onClick={() => menu.current?.showModal()}
            className="-mr-2.5 flex size-11 flex-col items-center justify-center gap-[5px] lg:hidden"
          >
            <span className="h-0.5 w-[22px] bg-white" />
            <span className="h-0.5 w-[22px] bg-white" />
            <span className="h-0.5 w-[22px] bg-white" />
          </button>
        </div>
      </div>

      <div
        id="panel-solutions"
        hidden={panel !== "solutions"}
        className={panelClass}
      >
        <div className="wrap grid grid-cols-4 gap-6 pt-4 pb-10">
          {solutions.map((solution) => (
            <div key={solution.slug}>
              <Link
                href={to(`/solusi/${solution.slug}`)}
                onClick={() => setPanel(null)}
                className="block border-b border-line px-4 py-3 text-[16px] leading-5 font-semibold text-brand hover:text-brand-dark"
              >
                {solution.title}
              </Link>
              <ul className="mt-2">
                {solution.items.map((item) => (
                  <li key={item.slug}>
                    <Link
                      href={itemHref(locale, solution.slug, item)}
                      onClick={() => setPanel(null)}
                      className="block px-4 py-2 text-[14px] leading-[22px] hover:bg-hover"
                    >
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <Link
            href={to("/solusi")}
            onClick={() => setPanel(null)}
            className="col-span-4 justify-self-start px-4 text-[14px] font-semibold text-brand hover:text-brand-dark"
          >
            {nav.seeAllSolutions}
            <Arrow />
          </Link>
        </div>
      </div>

      <div id="panel-products" hidden={panel !== "products"} className={panelClass}>
        <div className="wrap pt-4 pb-10">
          <p className="border-b border-line px-4 py-3 text-[16px] leading-5 font-semibold text-brand xl:w-[588px]">
            {nav.ourAiProducts}
          </p>
          <div className="mt-2 grid grid-cols-2 gap-6 xl:w-[588px]">
            {products.map((product) => (
              <a
                key={product.slug}
                href={product.url}
                target="_blank"
                rel="noopener"
                className="flex flex-col gap-1 px-4 py-3 hover:bg-hover"
              >
                <span className="text-[15px] leading-[19px] font-semibold">{product.title}</span>
                <span className="text-[13px] leading-[1.6] text-muted">{product.menuText}</span>
                <span className="text-[13px] leading-4 font-semibold text-brand">
                  {product.domain}
                  <Arrow external />
                  <span className="sr-only">{newTab}</span>
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>

      <dialog
        ref={menu}
        aria-label={nav.main}
        className="sheet m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto bg-white text-ink lg:hidden"
      >
        <div className="flex min-h-full flex-col">
          <div className="flex h-[71px] shrink-0 items-center justify-between border-b border-line px-5 md:h-[74px] md:px-10">
            <Link href={to("/")} aria-label="Firstudio" onClick={() => menu.current?.close()}>
              <Logo tone="navy" />
            </Link>
            <button
              type="button"
              aria-label={nav.closeMenu}
              onClick={() => menu.current?.close()}
              className="-mr-3 flex size-11 items-center justify-center"
            >
              <CloseIcon size={18} />
            </button>
          </div>
          {/* Tautan apa pun di dalam menu menutup menunya. */}
          <nav
            aria-label={nav.main}
            className="px-5 pt-2 md:px-10"
            onClick={(event) => (event.target as HTMLElement).closest("a") && menu.current?.close()}
          >
            <MenuGroup title={nav.solutions}>
              <div className="md:grid md:grid-cols-2 md:gap-x-8 md:gap-y-4">
                {solutions.map((solution) => (
                  <div key={solution.slug} className="relative px-3 py-[9px] md:p-0">
                    <Link
                      href={to(`/solusi/${solution.slug}`)}
                      className="text-[16px] leading-[1.4] font-semibold max-md:after:absolute max-md:after:inset-0 md:text-brand"
                    >
                      {solution.title}
                    </Link>
                    <p className="mt-0.5 text-[13px] leading-normal text-muted md:hidden">
                      {solution.items.map((item) => item.title).join(", ")}
                    </p>
                    <ul className="hidden md:block">
                      {solution.items.map((item) => (
                        <li key={item.slug}>
                          <Link
                            href={itemHref(locale, solution.slug, item)}
                            className="block py-[3px] text-[15px] leading-6"
                          >
                            {item.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <Link href={to("/solusi")} className="block px-3 pt-2 pb-1 text-[15px] font-semibold text-brand md:px-0">
                {nav.seeAllSolutions}
                <Arrow />
              </Link>
            </MenuGroup>
            <MenuLink href={to("/portofolio")} active={isActive("/portofolio")}>
              {nav.caseStudies}
            </MenuLink>
            <MenuGroup title={nav.products}>
              <div className="md:grid md:grid-cols-2 md:gap-8">
                {products.map((product) => (
                  <a
                    key={product.slug}
                    href={product.url}
                    target="_blank"
                    rel="noopener"
                    className="flex flex-col gap-1 px-3 py-2.5 md:p-0"
                  >
                    <span className="text-[16px] leading-[1.4] font-semibold">{product.title}</span>
                    <span className="t-small text-muted">{product.menuText}</span>
                    <span className="text-[14px] leading-[1.4] font-semibold text-brand">
                      {product.domain}
                      <Arrow external />
                      <span className="sr-only">{newTab}</span>
                    </span>
                  </a>
                ))}
              </div>
            </MenuGroup>
            <MenuLink href={to("/tentang")} active={isActive("/tentang")}>
              {nav.about}
            </MenuLink>
            <MenuLink href={to("/artikel")} active={isActive("/artikel")}>
              {nav.blog}
            </MenuLink>
            <MenuLink href={to("/kontak")} active={isActive("/kontak")}>
              {nav.contact}
            </MenuLink>
          </nav>
          <div className="mt-auto px-5 pt-3.5 pb-5 md:px-10 md:pt-5 md:pb-10">
            <p className="flex items-center gap-2.5 text-[15px]">
              {(["id", "en"] as const).map((item, index) => (
                <span key={item} className="flex items-center gap-2.5">
                  {index > 0 && (
                    <span aria-hidden className="text-slate-400">
                      /
                    </span>
                  )}
                  <Link
                    href={localePath(item, path)}
                    hrefLang={item}
                    lang={item}
                    aria-current={item === locale ? "true" : undefined}
                    onClick={() => menu.current?.close()}
                    className={`py-1.5 ${item === locale ? "font-semibold" : "text-muted"}`}
                  >
                    {item === "id" ? "Indonesia" : "English"}
                  </Link>
                </span>
              ))}
            </p>
            <Link
              href={to("/kontak")}
              onClick={() => menu.current?.close()}
              className={`${buttonStyles.solid} mt-2.5 w-full py-3.5!`}
            >
              {consult}
            </Link>
          </div>
        </div>
      </dialog>
    </header>
  );
}

function MenuGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details name="menu" className="group border-b border-line">
      <summary className="flex list-none items-center justify-between py-[11px] text-[18px] leading-[1.3] font-semibold group-open:text-brand md:py-[18px] md:text-[20px]">
        {title}
        <Chevron className="mr-1.5 scale-125 group-open:rotate-180" />
      </summary>
      <div className="pb-4">{children}</div>
    </details>
  );
}

function MenuLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`block border-b border-line py-[11px] text-[18px] leading-[1.3] font-semibold md:py-[18px] md:text-[20px] ${active ? "text-brand" : ""}`}
    >
      {children}
    </Link>
  );
}

function LanguageSwitch({
  locale,
  path,
  label,
  light,
}: {
  locale: Locale;
  path: string;
  label: string;
  light: boolean;
}) {
  return (
    <div role="group" aria-label={label} className="hidden items-center gap-1.5 text-[14px] leading-[18px] lg:flex">
      {(["id", "en"] as const).map((item, index) => {
        const current = item === locale;
        const tone = current
          ? `font-semibold ${light ? "text-ink" : "text-white"}`
          : light
            ? "text-slate-500 hover:text-ink"
            : "text-on-navy-dim hover:text-white";
        return (
          <span key={item} className="flex items-center gap-1.5">
            {index > 0 && (
              <span aria-hidden className={light ? "text-slate-400" : "text-on-navy-faint"}>
                /
              </span>
            )}
            <Link
              href={localePath(item, path)}
              hrefLang={item}
              lang={item}
              aria-label={item === "id" ? "Bahasa Indonesia" : "English"}
              aria-current={current ? "true" : undefined}
              className={`py-1.5 ${tone}`}
            >
              {item.toUpperCase()}
            </Link>
          </span>
        );
      })}
    </div>
  );
}
