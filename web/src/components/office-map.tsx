"use client";

import { saveConsent, useConsent } from "@/lib/consent";
import type { Locale } from "@/lib/i18n";
import type { Ui } from "@/lib/types";
import { Button } from "./button";
import { useSite } from "./site-context";

/** Google Maps baru dimuat setelah pengunjung setuju. */
export function OfficeMap({ text, locale }: { text: Ui["contact"]; locale: Locale }) {
  const consent = useConsent();
  const { mapQuery } = useSite();
  const box = "h-[260px] w-full border border-line bg-placeholder md:h-80 lg:h-[360px]";
  if (consent?.external) {
    return (
      <iframe
        title={text.mapTitle}
        src={`https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&hl=${locale}&output=embed`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className={box}
      />
    );
  }
  return (
    <div className={`${box} flex flex-col items-center justify-center gap-4 p-6 text-center`}>
      <p className="text-[14px] leading-[1.4] font-medium text-muted">{text.mapNote}</p>
      <Button
        variant="outline"
        disabled={!consent}
        onClick={() =>
          consent && saveConsent({ statistics: consent.statistics, marketing: consent.marketing, external: true })
        }
      >
        {text.showMap}
      </Button>
    </div>
  );
}
