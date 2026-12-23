# Website Firstudio

Frontend website Firstudio: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4.

## Menjalankan

```bash
npm install
cp .env.example .env.local
npm run dev        # http://localhost:3000
```

Sebelum rilis: `npm run lint`, `npx tsc --noEmit`, lalu `npm run build` dan `npm start`.

## Variabel lingkungan

Penjelasannya ada di `.env.example`. Di VPS nilainya diatur oleh [deploy/docker-compose.yml](../deploy/docker-compose.yml).
`NEXT_PUBLIC_SITE_URL`, `SITE_NOINDEX`, dan `STRAPI_PUBLIC_URL` dibaca saat build, jadi build ulang setelah mengubahnya.

## Bahasa

Indonesia tampil tanpa awalan (`/tentang`), Inggris di `/en` (`/en/tentang`). `src/proxy.ts` meneruskan
alamat tanpa awalan ke `src/app/[locale]`. Karena itu `optimisticRouting` dimatikan di `next.config.ts`.

## Isi

| Isi | Tempat |
| --- | --- |
| Konten, teks halaman, kontak, media sosial, pelacak | Strapi. Panduan tim: [docs/CMS.md](../docs/CMS.md) |
| Label tombol, pesan error, nama kategori | `src/content/{id,en}/ui.json` |

Halaman mengambil isi hanya lewat `src/lib/content.ts`, yang memilih sumbernya:

- `STRAPI_URL` diisi: dari Strapi (`src/lib/content-cms.ts`).
- `STRAPI_URL` kosong: dari JSON di `src/content` (`src/lib/content-json.ts`). Hanya untuk pengembangan, dan isinya tidak ikut berubah dengan CMS.

Untuk memakai Strapi di komputer sendiri, nyalakan `cms`, lalu salin `.env.local.cms` ke `.env.local` dan jalankan ulang `npm run dev`.

## Terbit dan pratinjau

- Strapi memanggil `/api/revalidate` saat ada yang terbit. Halaman lama tetap disajikan sampai yang baru berhasil dibuat, jadi web tidak ikut mati bersama Strapi.
- Kalau pemberitahuan itu gagal, halaman dibuat ulang paling lama sehari kemudian (`revalidate` di `src/app/[locale]/layout.tsx`).
- `/api/preview` menyalakan mode draf untuk tombol **Open preview** di CMS.
- Isi artikel berupa Markdown. `src/lib/html.ts` mengubahnya ke HTML dan membuang skrip berbahaya.
- Alamat yang tidak ditemukan dicek ke koleksi Pengalihan Alamat sebelum menampilkan 404 (`src/lib/missing.ts`).

## SEO

Peta kata kunci, daftar cek peluncuran, dan pemantauan ada di [docs/SEO.md](docs/SEO.md).

Kolom "Judul di Google" dan "Deskripsi di Google" ada di tiap isi dan halaman di CMS.

- Judul maksimal 60 karakter, deskripsi 70 sampai 160. Nama situs ditambahkan otomatis selama masih muat (`src/lib/metadata.ts`).
- Data terstruktur ada di `src/lib/schema.ts`. Kontak dan media sosialnya dari Pengaturan di CMS.
- Peristiwa untuk GTM ada di `src/lib/track.ts` dan hanya dikirim setelah pengunjung memberi izin.
- Gambar berbagi halaman layanan ada di `public/images/og/{id,en}/{slug}.png`, 1200x630. Layanan atau sub-layanan baru perlu gambarnya juga.

## Navbar dan animasi

Navbar menempel di atas. Tingginya ada di `--header-h` (`src/app/globals.css`), yang juga dipakai untuk jarak scroll dan daftar isi.

Tandai elemen dengan `data-reveal` supaya muncul saat masuk layar:

| Nilai | Yang bergerak |
| --- | --- |
| `data-reveal` | Elemen itu sendiri |
| `data-reveal="group"` | Tiap anaknya, berurutan |
| `data-reveal="steps"` | Garis atas tiap anaknya. Anaknya memakai kelas `step-line` |

Pengaturnya `src/components/reveal.tsx`. Jangan pasang di isi yang tampil pertama kali, seperti `PageHero`.
Semua animasi mati saat pengunjung memilih gerakan minimal (`prefers-reduced-motion`).

## Alamat lama

`/artikel` dan `/portofolio` beserta slug-nya sama dengan situs lama. Alamat lain yang berubah dialihkan di `next.config.ts`.
