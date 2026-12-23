import type { IconName } from "@/lib/types";

/** Ikon garis dari desain. Ukuran mengikuti gambar aslinya di dalam kotak 32px. */
const icons: Record<IconName, { width: number; height: number; path: string }> = {
  ai: { width: 24, height: 24, path: "M8 0v4M16 0v4M8 20v4M16 20v4M0 8h4M0 16h4M20 8h4M20 16h4M4 4h16v16H4zM9 9h6v6H9z" },
  web: { width: 24, height: 20, path: "M0 6h24M8 6v14M0 0h24v20H0z" },
  mobile: { width: 12, height: 26, path: "M4 22h4M0 0h12v26H0z" },
  site: { width: 24, height: 20, path: "M0 5h24M4 10h10M4 14h16M0 0h24v20H0z" },
  chat: { width: 22, height: 19, path: "M0 0h22v14H9l-5 5v-5H0z" },
  doc: { width: 17, height: 24, path: "M12 0v5h5M4 11h9M4 16h9M0 0h12l5 5v19H0z" },
  chart: { width: 22, height: 22, path: "M0 0v22h22M5 17v-7M11 17V5M17 17v-5" },
};

export function Icon({ name, className }: { name: IconName; className?: string }) {
  const { width, height, path } = icons[name];
  return (
    <svg
      aria-hidden
      width={width + 2}
      height={height + 2}
      viewBox={`-1 -1 ${width + 2} ${height + 2}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className={className}
    >
      <path d={path} />
    </svg>
  );
}

export function Chevron({ open, className = "" }: { open?: boolean; className?: string }) {
  return (
    <svg
      aria-hidden
      width="10"
      height="6"
      viewBox="0 0 10 6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className={`shrink-0 transition-transform ${open ? "rotate-180" : ""} ${className}`}
    >
      <path d="M1 1l4 4 4-4" />
    </svg>
  );
}

/** Panah tautan: kanan untuk halaman sendiri, serong untuk situs lain. */
export function Arrow({ external, className = "ml-1.5" }: { external?: boolean; className?: string }) {
  return (
    <svg
      aria-hidden
      width="10"
      height="10"
      viewBox="0 0 10 10"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      className={`arrow inline-block shrink-0 ${className}`}
    >
      <path d={external ? "M2 8l6-6M3 2h5v5" : "M0.5 5h8.5M5.5 1.5L9 5 5.5 8.5"} />
    </svg>
  );
}

export function CloseIcon({ size = 14 }: { size?: number }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M1 1l12 12M13 1L1 13" />
    </svg>
  );
}
