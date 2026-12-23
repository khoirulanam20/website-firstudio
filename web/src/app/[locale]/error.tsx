"use client";

import { usePathname } from "next/navigation";
import { Button, buttonStyles } from "@/components/button";
import { useSite } from "@/components/site-context";
import en from "@/content/en/error.json";
import id from "@/content/id/error.json";

export default function ErrorPage() {
  const { whatsapp } = useSite();
  const text = usePathname().startsWith("/en") ? en : id;
  return (
    <section className="bg-navy">
      <div className="wrap py-16 lg:py-24">
        <h1 className="t-h1 text-white">{text.title}</h1>
        <p className="t-lead mt-5 max-w-[600px] text-on-navy">{text.text}</p>
        <div className="mt-7 flex flex-col gap-3 md:flex-row md:gap-4">
          <Button onClick={() => window.location.reload()}>{text.retry}</Button>
          <a href={whatsapp} target="_blank" rel="noopener" className={buttonStyles.white}>
            {text.whatsapp}
          </a>
        </div>
      </div>
    </section>
  );
}
