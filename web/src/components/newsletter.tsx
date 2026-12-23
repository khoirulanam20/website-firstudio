"use client";

import { useId, useState } from "react";
import type { Locale } from "@/lib/i18n";
import type { Ui } from "@/lib/types";
import { isEmail } from "@/lib/validation";
import { useTurnstile } from "./turnstile";

type Status = "idle" | "sending" | "ok" | "invalid" | "failed";

export function Newsletter({ text, locale }: { text: Ui["footer"]; locale: Locale }) {
  const [status, setStatus] = useState<Status>("idle");
  const messageId = useId();
  const { container, visible, prepare, getToken, reset } = useTurnstile("newsletter", locale, "dark");
  const error = status === "invalid" || status === "failed";
  const message = { ok: text.ok, invalid: text.errEmail, failed: text.errFail, idle: "", sending: "" }[status];

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "").trim();
    if (!isEmail(email)) {
      setStatus("invalid");
      form.querySelector<HTMLInputElement>('[name="email"]')?.focus();
      return;
    }
    setStatus("sending");
    const token = await getToken();
    const response = token
      ? await fetch("/api/newsletter", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, website: data.get("website"), locale, "cf-turnstile-response": token }),
        }).catch(() => null)
      : null;
    reset();
    if (response?.ok) form.reset();
    setStatus(response?.ok ? "ok" : "failed");
  }

  return (
    <form method="post" noValidate onSubmit={onSubmit} onFocus={prepare} className="mt-4">
      <div
        className={`flex h-11 items-center border bg-white/20 pr-1 has-[input:focus-visible]:border-white lg:h-10 ${error ? "border-red-300" : "border-transparent"}`}
      >
        <input
          name="email"
          type="email"
          autoComplete="email"
          aria-label={text.emailPh}
          placeholder={text.emailPh}
          aria-invalid={error || undefined}
          aria-describedby={messageId}
          onChange={() => status !== "idle" && setStatus("idle")}
          className="h-full min-w-0 flex-1 bg-transparent px-4 text-base text-white outline-none placeholder:text-[#c2c9d9] lg:text-[13px]"
        />
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
        <button
          type="submit"
          aria-label={text.subscribe}
          disabled={status === "sending"}
          className="flex size-9 items-center justify-center bg-white text-navy hover:bg-hover disabled:opacity-60 lg:size-8"
        >
          <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M1 1.5l14 6.5-14 6.5L3 8zM3 8h6" />
          </svg>
        </button>
      </div>
      <div ref={container} className={visible ? "mt-3" : undefined} />
      <p
        id={messageId}
        role="status"
        className={`text-[13px] leading-normal font-medium empty:hidden ${message ? "mt-2.5" : ""} ${error ? "text-red-300" : "text-green-300"}`}
      >
        {message}
      </p>
    </form>
  );
}
