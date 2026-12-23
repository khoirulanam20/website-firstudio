import Image from "next/image";

export function Logo({ tone = "white", size = 32 }: { tone?: "white" | "navy"; size?: number }) {
  return (
    <span className={`flex items-center ${size > 30 ? "gap-2.5 text-[17px]" : "gap-2 text-[14px]"}`}>
      <Image src={`/images/logo-${tone}.png`} alt="" width={size} height={size} />
      <span className={`leading-tight font-bold tracking-[0.04em] ${tone === "white" ? "text-white" : "text-navy"}`}>FIRSTUDIO</span>
    </span>
  );
}
