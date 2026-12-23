"use client";

import Script from "next/script";
import { useEffect } from "react";
import { useConsent } from "@/lib/consent";
import { trackLinkClicks } from "@/lib/track";

type TrackingWindow = Window & { dataLayer?: unknown[]; fbq?: (...args: unknown[]) => void };

/** Pelacak baru dimuat setelah pengunjung menyetujuinya. Tanpa ID di Pengaturan CMS, tidak ada yang dipasang. */
export function Analytics({ gtmId, pixelId }: { gtmId?: string; pixelId?: string }) {
  const consent = useConsent();
  const statistics = Boolean(consent?.statistics);
  const marketing = Boolean(consent?.marketing);

  useEffect(() => {
    if (!consent?.decided) return;
    const target = window as TrackingWindow;
    const layer = (target.dataLayer ??= []);
    const state = (granted: boolean) => (granted ? "granted" : "denied");
    // GTM hanya mengenali perintah consent dalam bentuk objek `arguments`.
    (function (...args: unknown[]) {
      void args;
      // eslint-disable-next-line prefer-rest-params
      layer.push(arguments);
    })("consent", "update", {
      analytics_storage: state(statistics),
      ad_storage: state(marketing),
      ad_user_data: state(marketing),
      ad_personalization: state(marketing),
    });
    target.fbq?.("consent", marketing ? "grant" : "revoke");
  }, [consent?.decided, statistics, marketing]);

  useEffect(trackLinkClicks, []);

  return (
    <>
      {gtmId && (statistics || marketing) && (
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer',${JSON.stringify(gtmId)});`}
        </Script>
      )}
      {pixelId && marketing && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',${JSON.stringify(pixelId)});fbq('track','PageView');`}
        </Script>
      )}
    </>
  );
}
