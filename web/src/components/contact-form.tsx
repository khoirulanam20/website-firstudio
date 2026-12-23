"use client";

import { useEffect, useId, useRef, useState } from "react";
import { fill, type Locale } from "@/lib/i18n";
import { track } from "@/lib/track";
import type { Ui } from "@/lib/types";
import { invalidContactFields, limits, needKeys, type ContactField, type ContactInput } from "@/lib/validation";
import { Button, buttonStyles } from "./button";
import { CloseIcon } from "./icon";
import { useSite } from "./site-context";
import { useTurnstile } from "./turnstile";

type Status = "idle" | "sending" | "invalid" | "failed" | "sent";
const inputStyle =
  "w-full border bg-white px-4 text-base text-ink placeholder:text-slate-500 focus:outline-2 focus:-outline-offset-2 focus:outline-navy md:text-[15px]";

export function ContactForm({ text, locale }: { text: Ui["contact"]; locale: Locale }) {
  const { whatsapp } = useSite();
  const { container, visible, prepare, getToken, reset } = useTurnstile("contact", locale, "light");
  const [status, setStatus] = useState<Status>("idle");
  const [invalid, setInvalid] = useState<ContactField[]>([]);
  const id = useId();
  const errors: Record<ContactField, string> = {
    name: text.errName,
    email: text.errEmail,
    message: text.errMessage,
  };
  const labels: Record<ContactField, string> = { name: text.name, email: text.email, message: text.message };

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const value = (name: string) => String(data.get(name) ?? "").trim();
    const input: ContactInput = {
      name: value("name"),
      company: value("company"),
      email: value("email"),
      phone: value("phone"),
      needs: data.getAll("needs").map(String),
      message: value("message"),
    };
    const fields = invalidContactFields(input);
    setInvalid(fields);
    if (fields.length) {
      setStatus("invalid");
      form.querySelector<HTMLElement>(`[name="${fields[0]}"]`)?.focus();
      return;
    }
    setStatus("sending");
    const token = await getToken();
    const response = token
      ? await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...input, website: value("website"), locale, "cf-turnstile-response": token }),
        }).catch(() => null)
      : null;
    reset();
    if (response?.ok) {
      form.reset();
      track("generate_lead", { needs: input.needs.join(",") });
    }
    setStatus(response?.ok ? "sent" : "failed");
  }

  // Tanda salah hilang begitu isiannya diubah.
  const clear = (field: ContactField) =>
    invalid.includes(field) && setInvalid((current) => current.filter((item) => item !== field));

  const field = (name: "name" | "company" | "email" | "phone", type: string, autoComplete: string) => {
    const required = name === "name" || name === "email";
    const wrong = required && invalid.includes(name);
    return (
      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-${name}`} className="text-[14px] leading-[18px] font-semibold">
          {text[name]} {!required && <span className="font-normal text-muted">{text.optional}</span>}
        </label>
        <input
          id={`${id}-${name}`}
          name={name}
          type={type}
          autoComplete={autoComplete}
          maxLength={limits[name]}
          placeholder={text[`${name}Ph`]}
          required={required}
          aria-invalid={wrong || undefined}
          aria-describedby={wrong ? `${id}-${name}-error` : undefined}
          onChange={required ? () => clear(name) : undefined}
          className={`${inputStyle} h-12 ${wrong ? "border-danger" : "border-line"}`}
        />
        {wrong && <FieldError id={`${id}-${name}-error`}>{errors[name]}</FieldError>}
      </div>
    );
  };

  const wrongMessage = invalid.includes("message");
  const names = invalid.map((item) => labels[item]);
  const fieldNames = names.length > 1 ? `${names.slice(0, -1).join(", ")} ${text.and} ${names.at(-1)}` : names[0];

  return (
    <>
      <form method="post" noValidate onSubmit={onSubmit} onFocus={prepare} className="flex flex-col gap-6">
        {status === "invalid" && invalid.length > 0 && (
          <Alert title={invalid.length === 1 ? text.errTitleOne : fill(text.errTitle, { n: invalid.length })}>
            {fill(text.errText, { fields: fieldNames ?? "" })}
          </Alert>
        )}
        {status === "failed" && <Alert title={text.failTitle}>{text.failText}</Alert>}

        <div className="grid items-start gap-6 md:grid-cols-2">
          {field("name", "text", "name")}
          {field("company", "text", "organization")}
          {field("email", "email", "email")}
          {field("phone", "tel", "tel")}
        </div>

        <fieldset>
          <legend className="text-[14px] leading-[18px] font-semibold">{text.needs}</legend>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 md:gap-x-7">
            {needKeys.map((key) => (
              <label key={key} className="flex items-center gap-2.5 py-1.5 text-[15px] leading-[19px]">
                <input
                  type="checkbox"
                  name="needs"
                  value={key}
                  className="size-[18px] appearance-none border border-slate-400 bg-white bg-center bg-no-repeat checked:border-navy checked:bg-navy checked:bg-[url('data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20width=%2210%22%20height=%228%22%20fill=%22none%22%20stroke=%22white%22%20stroke-width=%221.8%22%3E%3Cpath%20d=%22M1%204l2.7%202.8L9%201%22/%3E%3C/svg%3E')]"
                />
                {text.needOptions[key]}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-col gap-2">
          <label htmlFor={`${id}-message`} className="text-[14px] leading-[18px] font-semibold">
            {text.message}
          </label>
          <textarea
            id={`${id}-message`}
            name="message"
            maxLength={limits.message}
            placeholder={text.messagePh}
            required
            aria-invalid={wrongMessage || undefined}
            aria-describedby={wrongMessage ? `${id}-message-error` : undefined}
            onChange={() => clear("message")}
            className={`${inputStyle} h-40 resize-y py-3.5 leading-normal ${wrongMessage ? "border-danger" : "border-line"}`}
          />
          {wrongMessage && <FieldError id={`${id}-message-error`}>{errors.message}</FieldError>}
        </div>

        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

        <div>
          <div ref={container} className={visible ? "mb-6 max-w-[300px]" : undefined} />
          <div className="flex flex-col gap-3 md:flex-row md:gap-4">
            <Button type="submit" disabled={status === "sending"}>
              {status === "sending" ? text.sending : status === "failed" ? text.retry : text.send}
            </Button>
            {status === "failed" && (
              <a href={whatsapp} target="_blank" rel="noopener" className={buttonStyles.outline}>
                {text.whatsapp}
              </a>
            )}
          </div>
        </div>
      </form>
      {status === "sent" && (
        <Toast title={text.okTitle} text={text.okText} close={text.closeToast} onClose={() => setStatus("idle")} />
      )}
    </>
  );
}

function FieldError({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} className="text-[13px] leading-normal font-medium text-danger">
      {children}
    </p>
  );
}

function Alert({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div role="alert" className="flex gap-3 border border-danger bg-danger-bg p-4 md:pr-5">
      <span aria-hidden className="w-6 shrink-0 text-center text-[18px] leading-6 font-bold text-danger">
        !
      </span>
      <div>
        <p className="text-[16px] leading-normal font-semibold">{title}</p>
        <p className="t-text mt-1 text-muted">{children}</p>
      </div>
    </div>
  );
}

function Toast({
  title,
  text,
  close,
  onClose,
}: {
  title: string;
  text: string;
  close: string;
  onClose: () => void;
}) {
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });
  useEffect(() => {
    const timer = setTimeout(() => onCloseRef.current(), 8000);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div
      role="status"
      className="enter-toast fixed inset-x-5 top-[72px] z-50 flex gap-3 border border-success bg-white p-4 md:right-10 md:left-auto md:w-[400px] lg:top-[98px] lg:right-16 xl:right-[max(120px,calc(50vw-600px))]"
    >
      <span aria-hidden className="flex size-6 shrink-0 items-center justify-center bg-success text-white">
        <svg width="13" height="10" viewBox="0 0 13 10" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M1 5l4 4 7-8" />
        </svg>
      </span>
      <div className="flex-1">
        <p className="text-[16px] leading-normal font-semibold">{title}</p>
        <p className="t-small mt-0.5 text-muted">{text}</p>
      </div>
      <button
        type="button"
        aria-label={close}
        onClick={onClose}
        className="-mt-2.5 -mr-2.5 flex size-11 items-center justify-center text-muted hover:text-ink"
      >
        <CloseIcon />
      </button>
    </div>
  );
}
