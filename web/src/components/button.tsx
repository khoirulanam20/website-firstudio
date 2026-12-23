import Link from "next/link";
import type { ComponentProps } from "react";

const base =
  "inline-flex items-center justify-center border px-[22px] py-3 text-center text-[15px] leading-[19px] font-semibold transition-colors";

export const buttonStyles = {
  solid: `${base} border-brand bg-brand text-white hover:border-brand-dark hover:bg-brand-dark disabled:border-slate-400 disabled:bg-slate-400`,
  outline: `${base} border-brand text-brand hover:bg-brand hover:text-white`,
  white: `${base} border-white text-white hover:bg-white hover:text-navy`,
};

type Variant = keyof typeof buttonStyles;

export function ButtonLink({
  variant = "solid",
  className = "",
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link {...props} className={`${buttonStyles[variant]} ${className}`} />;
}

export function Button({
  variant = "solid",
  className = "",
  type = "button",
  ...props
}: ComponentProps<"button"> & { variant?: Variant }) {
  return <button {...props} type={type} className={`${buttonStyles[variant]} ${className}`} />;
}
