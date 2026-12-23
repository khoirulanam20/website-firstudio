"use client";

import { useEffect, useRef, useState } from "react";
import { onOpenCookieSettings, openCookieSettings, saveConsent, useConsent, type Consent } from "@/lib/consent";
import type { Ui } from "@/lib/types";
import { Button } from "./button";
import { CloseIcon } from "./icon";

const kinds = ["statistics", "marketing", "external"] as const;

export function CookieSettingsButton({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <button type="button" onClick={openCookieSettings} className={className}>
      {children}
    </button>
  );
}

/** `ask`: buka sendiri di kunjungan pertama. Hanya perlu kalau ada pelacak yang terpasang. */
export function CookieDialog({ text, ask }: { text: Ui["cookie"]; ask: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const consent = useConsent();
  const [draft, setDraft] = useState<Consent | null>(null);
  const values = draft ?? consent ?? { statistics: false, marketing: false, external: false };
  const shouldAsk = ask && consent?.decided === false;

  useEffect(() => onOpenCookieSettings(() => dialog.current?.showModal()), []);
  useEffect(() => {
    if (shouldAsk && !dialog.current?.open) dialog.current?.showModal();
  }, [shouldAsk]);

  const finish = (value: Consent) => {
    saveConsent({ statistics: value.statistics, marketing: value.marketing, external: value.external });
    dialog.current?.close();
  };
  const all = (value: boolean) => finish({ statistics: value, marketing: value, external: value });

  return (
    <dialog
      ref={dialog}
      aria-labelledby="cookie-title"
      onClose={() => setDraft(null)}
      onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
      className="modal mx-0 mt-auto mb-0 max-h-dvh w-screen max-w-none overflow-y-auto bg-white text-ink backdrop:bg-[#071231]/70 md:m-auto md:w-[600px]"
    >
      <div className="flex flex-col gap-4 p-5 md:gap-5 md:p-8">
        <div className="flex items-start gap-4">
          <div className="flex-1">
            <h2 id="cookie-title" className="text-[22px] leading-[1.25] font-medium md:text-[28px]">
              {text.title}
            </h2>
            <p className="mt-2 text-[14px] leading-[1.6] text-muted md:text-[15px]">{text.text}</p>
          </div>
          <button
            type="button"
            aria-label={text.close}
            onClick={() => dialog.current?.close()}
            className="-mt-2.5 -mr-2.5 flex size-11 items-center justify-center"
          >
            <CloseIcon />
          </button>
        </div>
        <div className="border-b border-line">
          <Row title={text.required[0]} text={text.required[1]}>
            <span className="text-[13px] leading-[1.6] font-medium whitespace-nowrap text-muted">{text.always}</span>
            <Switch label={text.required[0]} checked locked />
          </Row>
          {kinds.map((kind) => (
            <Row key={kind} title={text[kind][0]} text={text[kind][1]}>
              <Switch
                label={text[kind][0]}
                checked={values[kind]}
                onChange={() => setDraft({ ...values, [kind]: !values[kind] })}
              />
            </Row>
          ))}
        </div>
        <div className="flex flex-col gap-2.5 md:flex-row md:gap-3">
          <Button className="flex-1" onClick={() => finish(values)}>
            {text.save}
          </Button>
          <Button variant="outline" className="flex-1" onClick={() => all(true)}>
            {text.acceptAll}
          </Button>
          <Button variant="outline" className="flex-1" onClick={() => all(false)}>
            {text.rejectAll}
          </Button>
        </div>
      </div>
    </dialog>
  );
}

function Row({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-4 border-t border-line py-3.5 md:gap-5 md:py-4">
      <div className="flex-1">
        <p className="text-[16px] leading-normal font-semibold">{title}</p>
        <p className="mt-0.5 text-[13px] leading-[1.55] text-muted md:text-[14px]">{text}</p>
      </div>
      {children}
    </div>
  );
}

function Switch({
  label,
  checked,
  locked = false,
  onChange,
}: {
  label: string;
  checked: boolean;
  locked?: boolean;
  onChange?: () => void;
}) {
  const track = locked ? "border-slate-400 bg-slate-400" : checked ? "border-navy bg-navy" : "border-slate-500 bg-white";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={locked}
      onClick={onChange}
      className={`relative h-6 w-11 shrink-0 border transition-colors ${track}`}
    >
      <span
        className={`absolute top-1/2 left-[3px] size-[18px] -translate-y-1/2 transition-transform ${checked ? "translate-x-[18px] bg-white" : "bg-slate-500"}`}
      />
    </button>
  );
}
