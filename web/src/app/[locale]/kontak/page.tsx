import type { Metadata } from "next";
import { buttonStyles } from "@/components/button";
import { ContactForm } from "@/components/contact-form";
import { OfficeMap } from "@/components/office-map";
import { PageHero } from "@/components/page-hero";
import { getSettings, getUi } from "@/lib/content";
import { getLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { seo } = await getUi(locale);
  return pageMetadata({ locale, path: "/kontak", title: seo.contact.title, description: seo.contact.text });
}

export default async function ContactPage() {
  const locale = await getLocale();
  const [{ contact, nav }, settings] = await Promise.all([getUi(locale), getSettings(locale)]);
  const rows = [
    { label: contact.phoneLabel, value: settings.phone, href: `tel:${settings.phoneIntl}` },
    { label: contact.emailLabel, value: settings.email, href: `mailto:${settings.email}` },
    { label: contact.hoursLabel, value: settings.hours },
    { label: contact.addressLabel, value: settings.address },
  ];

  return (
    <>
      <PageHero crumbs={[{ title: nav.contact, path: "/kontak" }]} title={contact.title} text={contact.text} />
      <section>
        <div className="wrap grid items-start gap-8 py-14 md:gap-10 md:py-16 lg:grid-cols-[680fr_440fr] lg:gap-14 lg:py-20 xl:gap-20">
          <div>
            <h2 className="t-h2">{contact.formTitle}</h2>
            <p className="t-lead mt-3 mb-6 text-muted">{contact.formText}</p>
            <ContactForm text={contact} locale={locale} />
          </div>
          <div className="bg-surface p-6 md:p-8">
            <h2 className="t-title leading-[25px]!">{contact.info}</h2>
            <dl className="mt-2">
              {rows.map((row) => (
                <div key={row.label} className="border-b border-line py-5">
                  <dt className="text-[13px] leading-4 text-muted">{row.label}</dt>
                  <dd className="mt-1.5 text-[16px] leading-[1.6] font-medium whitespace-pre-line">
                    {row.href ? (
                      <a href={row.href} className="hover:text-brand-dark">
                        {row.value}
                      </a>
                    ) : (
                      row.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
            <a href={settings.whatsapp} target="_blank" rel="noopener" className={`${buttonStyles.outline} mt-6`}>
              {contact.whatsapp}
            </a>
          </div>
        </div>
      </section>
      <div className="wrap pb-14 md:pb-16 lg:pb-20">
        <OfficeMap text={contact} locale={locale} />
      </div>
    </>
  );
}
