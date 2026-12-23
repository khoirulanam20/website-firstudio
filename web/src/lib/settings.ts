import type { Settings } from "./types";

/** Bentuk halaman Pengaturan di CMS. */
export type RawSettings = Omit<Settings, "phoneIntl" | "whatsapp" | "social" | "shareImage"> & {
  /** Nomor dengan kode negara, tanpa tanda plus. */
  whatsapp: string;
  social?: { url: string }[];
};

/** 0851… menjadi +62851… untuk tautan telepon dan data terstruktur. */
const toIntl = (phone: string) => {
  const digits = phone.replace(/\D/g, "");
  return digits.startsWith("0") ? `+62${digits.slice(1)}` : `+${digits}`;
};

export const toSettings = (raw: RawSettings, shareImage?: string): Settings => ({
  ...raw,
  phoneIntl: toIntl(raw.phone),
  whatsapp: `https://wa.me/${raw.whatsapp}`,
  social: raw.social?.map(({ url }) => url) ?? [],
  shareImage,
});
