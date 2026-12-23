"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const timing = { duration: 500, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)", fill: "backwards" } as const;
const rise = [
  { opacity: 0, transform: "translateY(16px)" },
  { opacity: 1, transform: "none" },
];
const draw = [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }];

/**
 * Memunculkan elemen bertanda `data-reveal` saat masuk layar.
 * - `data-reveal`: elemen itu sendiri.
 * - `data-reveal="group"`: tiap anaknya, berurutan.
 * - `data-reveal="steps"`: garis `::before` tiap anaknya (lihat `step-line`), berurutan.
 *
 * HTML dari server selalu terlihat. Hanya elemen di bawah layar yang ditahan, setelah JavaScript jalan.
 */
export function Reveal() {
  const path = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const waiting = new Map<Element, { animation: Animation; gap: number }>();

    const hold = (element: Element, steps: boolean) => {
      if (element.getBoundingClientRect().top < window.innerHeight) return;
      const animation = steps
        ? element.animate(draw, { ...timing, pseudoElement: "::before" })
        : element.animate(rise, timing);
      animation.pause();
      waiting.set(element, { animation, gap: steps ? 90 : 60 });
    };
    for (const element of document.querySelectorAll<HTMLElement>("[data-reveal]")) {
      const kind = element.dataset.reveal;
      if (kind === "group" || kind === "steps") for (const child of element.children) hold(child, kind === "steps");
      else hold(element, false);
    }

    const release = (element: Element, delay: number) => {
      const item = waiting.get(element);
      if (!item) return;
      waiting.delete(element);
      observer.unobserve(element);
      item.animation.effect?.updateTiming({ delay });
      item.animation.play();
    };
    const observer = new IntersectionObserver(
      (entries) => {
        // Saudara yang masuk layar bersamaan muncul bergantian.
        const order = new Map<Element | null, number>();
        for (const { isIntersecting, target } of entries) {
          const item = waiting.get(target);
          if (!isIntersecting || !item) continue;
          const index = order.get(target.parentElement) ?? 0;
          order.set(target.parentElement, index + 1);
          release(target, index * item.gap);
        }
      },
      // Batas atas dibuat jauh supaya elemen yang terlewat saat scroll cepat ikut dimunculkan.
      { rootMargin: "1000000px 0px -8% 0px" },
    );
    for (const element of waiting.keys()) observer.observe(element);

    // Elemen yang sedang difokus dengan keyboard tidak boleh tersembunyi.
    const onFocus = (event: FocusEvent) => {
      for (const element of waiting.keys()) if (element.contains(event.target as Node)) release(element, 0);
    };
    const finishAll = () => {
      observer.disconnect();
      for (const { animation } of waiting.values()) animation.cancel();
      waiting.clear();
    };
    document.addEventListener("focusin", onFocus);
    window.addEventListener("beforeprint", finishAll);
    return () => {
      document.removeEventListener("focusin", onFocus);
      window.removeEventListener("beforeprint", finishAll);
      finishAll();
    };
  }, [path]);

  return null;
}
