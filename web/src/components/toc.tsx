"use client";

import { useEffect, useState } from "react";
import type { Heading } from "@/lib/html";

/** Daftar isi yang menandai bagian yang sedang dibaca. */
export function Toc({ title, headings }: { title: string; headings: Heading[] }) {
  const [active, setActive] = useState(headings[0]?.id);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = headings[0]?.id;
      for (const heading of headings) {
        const element = document.getElementById(heading.id);
        if (element && element.getBoundingClientRect().top <= 120) current = heading.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [headings]);

  return (
    <nav aria-label={title} className="border-t border-navy pt-5">
      <p className="text-[16px] leading-5 font-semibold">{title}</p>
      <ol className="mt-3.5 flex flex-col gap-3.5">
        {headings.map((heading) => (
          <li key={heading.id}>
            <a
              href={`#${heading.id}`}
              aria-current={heading.id === active ? "location" : undefined}
              className={`t-small block ${heading.id === active ? "font-semibold text-brand" : "text-muted hover:text-ink"}`}
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
