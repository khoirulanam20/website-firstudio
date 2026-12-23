import Link from "next/link";
import { getSettings, getUi } from "@/lib/content";
import { fill, localePath } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { CookieSettingsButton } from "./cookie-dialog";
import { Logo } from "./logo";
import { Newsletter } from "./newsletter";

export async function Footer() {
  const locale = await getLocale();
  const [ui, settings] = await Promise.all([getUi(locale), getSettings(locale)]);
  const year = new Date().getFullYear();
  const { footer, nav } = ui;
  const link = "transition-colors hover:text-white";
  const heading = "text-[14px] leading-[18px] font-semibold text-white";
  return (
    <footer className="bg-navy text-[13px] leading-4 text-[#c2c9d9]">
      <div className="wrap pt-12 pb-8 md:pt-14 lg:pt-16">
        <div className="grid gap-8 md:grid-cols-2 md:gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <h2 className="text-[18px] leading-[23px] font-semibold text-white">{footer.stay}</h2>
            <p className="mt-4 max-w-[300px] leading-[1.65]">{footer.stayText}</p>
            <Newsletter text={footer} locale={locale} />
          </div>
          <div>
            <h2 className={heading}>{footer.quick}</h2>
            <ul className="mt-4 flex flex-col gap-3">
              {[
                [nav.home, "/"],
                [nav.about, "/tentang"],
                [nav.caseStudies, "/portofolio"],
                [nav.contact, "/kontak"],
              ].map(([label, path]) => (
                <li key={path}>
                  <Link href={localePath(locale, path)} className={link}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className={heading}>{nav.contact}</h2>
            <ul className="mt-4 flex flex-col gap-3">
              <li>
                <a href={`tel:${settings.phoneIntl}`} className={link}>
                  {fill(footer.phone, { v: settings.phone })}
                </a>
              </li>
              <li>
                <a href={`mailto:${settings.email}`} className={link}>
                  {fill(footer.email, { v: settings.email })}
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h2 className={heading}>{ui.contact.addressLabel}</h2>
            <p className="mt-4 leading-[1.65]">{settings.address}</p>
          </div>
        </div>
        <div className="mt-8 flex flex-col gap-5 border-t border-white/15 pt-6 text-[#b6bed0] md:mt-12 lg:mt-14 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center">
          <p>{fill(footer.rights, { year })}</p>
          <Logo size={28} />
          <ul className="flex flex-wrap gap-x-5 gap-y-2.5 lg:justify-end">
            <li>
              <Link href={localePath(locale, "/kebijakan-privasi")} className={link}>
                {footer.privacy}
              </Link>
            </li>
            <li>
              <Link href={localePath(locale, "/syarat-layanan")} className={link}>
                {footer.terms}
              </Link>
            </li>
            <li>
              <CookieSettingsButton className={link}>{footer.cookies}</CookieSettingsButton>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
