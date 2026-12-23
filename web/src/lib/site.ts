/** Nama dan alamat situs. Kontak, alamat, dan pelacak ada di Pengaturan CMS (lihat getSettings). */
export const site = {
  name: "Firstudio",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://firstudio.id").replace(/\/$/, ""),
};

/** Gambar dari CMS sudah berupa alamat lengkap, gambar bawaan belum. */
export const absoluteUrl = (path: string) => (path.startsWith("/") ? site.url + path : path);
