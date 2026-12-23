"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n";

/** Kunci publik widget, memang terlihat di browser. Pasangannya, TURNSTILE_SECRET, hanya ada di server. */
const sitekey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "0x4AAAAAAG9VBSXuzCkTXMgk";
const WAIT = 60_000;

type Api = {
  render: (container: HTMLElement, options: Record<string, unknown>) => string | undefined;
  getResponse: (id: string) => string | undefined;
  reset: (id: string) => void;
  remove: (id: string) => void;
};
const api = () => (window as { turnstile?: Api }).turnstile;

let loading: Promise<Api> | undefined;
function load() {
  loading ??= new Promise<Api>((resolve, reject) => {
    const script = document.createElement("script");
    const fail = () => {
      script.remove();
      loading = undefined;
      reject(new Error("Turnstile gagal dimuat"));
    };
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.onload = () => {
      const loaded = api();
      if (loaded) resolve(loaded);
      else fail();
    };
    script.onerror = fail;
    document.head.append(script);
  });
  return loading;
}

/**
 * Pemeriksaan bot untuk satu formulir. Skripnya baru dimuat saat `prepare` dipanggil, yaitu ketika formulir disentuh,
 * dan kotaknya hanya tampil kalau Cloudflare perlu memastikan. Panggil `reset` setelah setiap kiriman.
 */
export function useTurnstile(action: "contact" | "newsletter", locale: Locale, theme: "light" | "dark") {
  const container = useRef<HTMLDivElement>(null);
  const widget = useRef<string | undefined>(undefined);
  const preparing = useRef<Promise<string | undefined> | undefined>(undefined);
  const waiting = useRef<((token: string) => void) | undefined>(undefined);
  const failed = useRef(false);
  const [visible, setVisible] = useState(false);

  const prepare = useCallback(() => {
    const settle = (token: string) => {
      failed.current = !token;
      waiting.current?.(token);
      return true;
    };
    preparing.current ??= load()
      .then((turnstile) => {
        const element = container.current;
        if (!element) return undefined;
        widget.current = turnstile.render(element, {
          sitekey,
          action,
          theme,
          language: locale,
          appearance: "interaction-only",
          size: element.clientWidth < 300 ? "compact" : "flexible",
          "response-field": false,
          callback: settle,
          "error-callback": () => settle(""),
          "unsupported-callback": () => settle(""),
          "before-interactive-callback": () => setVisible(true),
        });
        return widget.current;
      })
      .catch(() => undefined)
      .then((id) => {
        // Gagal dimuat: boleh dicoba lagi di kiriman berikutnya.
        if (!id) preparing.current = undefined;
        return id;
      });
    return preparing.current;
  }, [action, locale, theme]);

  useEffect(
    () => () => {
      waiting.current?.("");
      if (widget.current) api()?.remove(widget.current);
      widget.current = undefined;
      preparing.current = undefined;
    },
    [],
  );

  /** Token untuk satu kiriman, atau teks kosong kalau pemeriksaannya gagal. */
  const getToken = useCallback(async () => {
    const id = await prepare();
    const turnstile = api();
    if (!id || !turnstile) return "";
    const ready = turnstile.getResponse(id);
    if (ready) return ready;
    return new Promise<string>((resolve) => {
      const timer = setTimeout(() => waiting.current?.(""), WAIT);
      waiting.current = (token) => {
        clearTimeout(timer);
        waiting.current = undefined;
        resolve(token);
      };
      if (failed.current) {
        failed.current = false;
        turnstile.reset(id);
      }
    });
  }, [prepare]);

  /** Token hanya berlaku sekali, jadi setiap kiriman butuh yang baru. */
  const reset = useCallback(() => {
    failed.current = false;
    if (widget.current) api()?.reset(widget.current);
  }, []);

  return { container, visible, prepare, getToken, reset };
}
