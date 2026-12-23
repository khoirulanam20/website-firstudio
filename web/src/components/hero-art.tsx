"use client";

import Image from "next/image";
import type { PointerEvent } from "react";

/** Garis putus-putus di gambar, dari tiap layanan menuju logo. */
const flows = ["M221 527L277 558L362 508", "M320 443L343 456", "M678 491L575 549", "M520 620L566 593L540 577"];
const cubes = [
  { x: 289, y: 231, w: 24, h: 13.5, d: 26.5 },
  { x: 767, y: 257, w: 18.5, h: 10.5, d: 20.5 },
];

/** Gerakannya berhenti sendiri setelah sekitar lima detik dan diputar lagi saat kursor masuk. */
const replay = (event: PointerEvent<HTMLElement>) => {
  if (event.pointerType !== "mouse") return;
  for (const animation of event.currentTarget.getAnimations({ subtree: true })) animation.play();
};

export function HeroArt({ className }: { className: string }) {
  return (
    <div className={className} onPointerEnter={replay}>
      <Image
        src="/images/hero-base.png"
        alt=""
        fill
        preload
        sizes="(min-width: 1536px) 704px, (min-width: 1280px) 640px, (min-width: 1024px) 46vw, (min-width: 768px) 620px, 90vw"
        className="object-contain"
      />
      <svg aria-hidden viewBox="0 0 916 900" className="absolute inset-0 size-full">
        <g fill="none" stroke="#d6e5ff" strokeWidth="4" strokeLinecap="round">
          {flows.map((path, index) => (
            <path key={path} d={path} pathLength="100" className="hero-flow" style={{ animationDelay: `${600 + index * 250}ms` }} />
          ))}
        </g>
        {cubes.map(({ x, y, w, h, d }, index) => (
          <g
            key={x}
            className="hero-cube"
            stroke="#061e57"
            strokeWidth="1.5"
            strokeLinejoin="round"
            style={{ animationDelay: `${index * 400}ms` }}
          >
            <path fill="#6fa4ff" d={`M${x} ${y}l${w} ${h}l${-w} ${h}l${-w} ${-h}z`} />
            <path fill="#3f7bec" d={`M${x - w} ${y + h}l${w} ${h}v${d}l${-w} ${-h}z`} />
            <path fill="#2459c8" d={`M${x + w} ${y + h}l${-w} ${h}v${d}l${w} ${-h}z`} />
          </g>
        ))}
      </svg>
    </div>
  );
}
