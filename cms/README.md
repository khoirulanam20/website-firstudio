# CMS Firstudio

Strapi 5 (Community), TypeScript. Panduan untuk tim konten ada di [docs/CMS.md](../docs/CMS.md), pemasangan di VPS di [deploy/README.md](../deploy/README.md).

## Menjalankan

```bash
npm install
cp .env.example .env    # isi kuncinya
npm run build
npm run seed            # sekali, hanya untuk database kosong
npm run develop         # http://localhost:1337/admin
```

Pakai `npm run develop` untuk mengubah struktur isi, dan `npm start` untuk sekadar menjalankan.

## Isi folder

| Tempat | Isi |
| --- | --- |
| `src/api/*/content-types/*/schema.json` | Struktur isi. Label dan petunjuk kolom ada di `config.metadatas` |
| `src/components` | Bagian yang dipakai berulang, misalnya tanya jawab |
| `src/setup/access.ts` | Bahasa, izin peran, dan token web. Dijalankan saat Strapi menyala |
| `src/setup/webhook.ts` | Pemberitahuan ke web saat ada isi yang terbit |
| `src/api/contact-message/.../lifecycles.ts` | Email pemberitahuan formulir |
| `config/admin.ts` | Tombol pratinjau |
| `seed` | Isi awal dari web, dibuat oleh `npm run seed:export` |

## Yang perlu diketahui

- Izin Editor dan Penulis hanya dipasang sekali. Setelah itu diatur di **Settings > Roles**. Koleksi baru perlu ditambahkan ke `src/setup/access.ts` dan ke peran lewat panel.
- Token web dibuat ulang dari env setiap Strapi menyala. Mengubahnya di panel tidak bertahan.
- Label di `config.metadatas` hanya dipakai saat koleksinya pertama kali dibuat. Setelah itu label diubah lewat **Configure the view**.
- Menambah kolom berarti juga menambahnya di `web/src/lib/content-cms.ts` dan `types.ts`.
- Hook `afterCreate` berjalan di dalam transaksi database. Pekerjaan yang ditinggal di belakang tidak boleh membaca database.
