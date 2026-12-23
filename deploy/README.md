# Memasang di VPS

Isinya: `caddy` (HTTPS), `web` (Next.js), `cms` (Strapi), `db` (PostgreSQL 17), dan `backup`.
Hanya Caddy yang terbuka ke internet.

> Pemasangan, pembaruan, backup, dan pemulihan sudah diuji dengan Docker di komputer lokal pada 22 Desember 2026, memakai domain tiruan.
> Sertifikat Let's Encrypt dan SMTP asli baru bisa diuji di VPS, jadi pasang dulu di subdomain uji coba.

## Kebutuhan

- Linux 64-bit dengan Docker 25 atau lebih baru dan plugin Compose.
- RAM minimal 4 GB. Dengan 2 GB, tambahkan swap 4 GB karena build bisa kehabisan memori.
- Ruang kosong minimal 15 GB.
- Port 80 dan 443 terbuka.
- DNS `A` untuk domain web dan CMS sudah mengarah ke VPS.

## Pemasangan pertama

```bash
cd deploy
bash deploy.sh        # membuat .env berisi kunci acak, lalu berhenti
nano .env          # isi domain, ACME_EMAIL, SMTP, dan TURNSTILE_SECRET
bash deploy.sh        # memasang semuanya dan mengisi CMS
```

Setelah itu langsung buka `https://<CMS_DOMAIN>/admin` dan buat akun pertama. **Siapa pun yang lebih dulu membukanya menjadi Super Admin**, jadi jangan ditunda.
Lalu isi **Pengaturan > Penerima pesan formulir**, terbitkan, dan coba kirim formulir.

Formulir dijaga Cloudflare Turnstile. Di dashboard Cloudflare, buka **Turnstile > widget-nya**, salin **Secret key** ke `TURNSTILE_SECRET`, dan tambahkan alamat web ke daftar **Hostname**. Token hanya diterima dari alamat di `WEB_DOMAINS`. Kalau formulir selalu gagal, lihat alasannya di `docker compose logs web`.

Simpan salinan `.env` di tempat aman, misalnya pengelola kata sandi. Backup tidak menyertakannya.

## Memperbarui

```bash
git pull
bash deploy.sh
```

Skrip membuat backup dulu, lalu mengganti CMS dan web. Isi CMS tidak ditimpa, dan web tetap bisa dibuka selama prosesnya.
Perubahan di `caddy/Caddyfile` ikut dipasang; kalau isinya salah, skrip berhenti dan pengaturan lama tetap dipakai. Perubahan isi dari CMS tidak perlu langkah ini.
Kalau tim sempat mengubah isi langsung di database, jalankan `bash refresh.sh`.

## Pindah ke domain utama

1. Turunkan TTL DNS `firstudio.id` sehari sebelumnya.
2. Ubah `.env`:
   - `WEB_DOMAINS='firstudio.id, www.firstudio.id'`
   - `WEB_URL=https://firstudio.id`
   - `SITE_NOINDEX=` (**kosong**)
3. Tambahkan `firstudio.id` ke daftar **Hostname** widget Turnstile. Arahkan DNS ke VPS, lalu jalankan `bash deploy.sh`.
4. Cek: `curl -sI https://firstudio.id | grep -i x-robots-tag` harus kosong.
5. Lanjutkan daftar cek di [web/docs/SEO.md](../web/docs/SEO.md).

## Kalau sudah ada Nginx atau Traefik

Kosongkan `COMPOSE_PROFILES` di `.env`. Teruskan domain web ke `127.0.0.1:3000` dan CMS ke `127.0.0.1:1337`.

```nginx
proxy_set_header Host $host;
proxy_set_header X-Forwarded-Proto $scheme;
proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
client_max_body_size 50m;   # untuk CMS
```

`X-Forwarded-For` wajib ada. Tanpanya, batas 5 kiriman formulir per 10 menit berlaku untuk semua pengunjung sekaligus.

## Menjalankan di komputer sendiri

Dengan Docker Desktop di Windows, dari folder proyek:

```powershell
powershell -ExecutionPolicy Bypass -File deploy\lokal.ps1         # menyalakan, atau memperbarui setelah kode berubah
powershell -ExecutionPolicy Bypass -File deploy\lokal.ps1 stop    # mematikan, isinya tetap tersimpan
```

Web di `http://localhost:3000`, CMS di `http://localhost:1337/admin`, dan semua email tertangkap di `http://localhost:8025`.
Isinya terpisah dari `npm run develop` (SQLite) dan dari VPS. Port-nya sama dengan `npm run dev`, jadi jangan dinyalakan bersamaan.

## Backup dan pemulihan

Backup dibuat setiap hari jam 02.00 WIB dan sebelum tiap pembaruan, disimpan 14 hari di `deploy/backups`. Isinya database dan gambar.

```bash
docker compose run --rm backup now                  # backup sekarang
bash restore.sh backups/2026-01-31_020000 --coba       # periksa backup, tanpa mengubah apa pun
bash restore.sh backups/2026-01-31_020000              # ganti isi CMS dengan backup
```

Pemulihan juga mengembalikan akun CMS dan pesan masuk ke keadaan saat backup dibuat. Isi yang sekarang disimpan dulu sebagai backup baru.

Jalankan `--coba` sekali setelah pemasangan, lalu sebulan sekali.
Backup ini berada di VPS yang sama. Salin juga ke tempat lain; kalau VPS rusak, keduanya hilang. Isinya memuat data pengirim formulir, jadi simpan di tempat yang aksesnya terbatas.

## Kalau ada masalah

| Gejala | Yang dicek |
| --- | --- |
| Status layanan | `docker compose ps` |
| Sertifikat HTTPS gagal | DNS dan port 80; `docker compose logs caddy` |
| Terbit di CMS, web tidak berubah | `docker compose logs cms`, lalu `bash refresh.sh` |
| Email tidak masuk | `docker compose logs cms`, cari "Email pesan masuk gagal dikirim" |
| CMS mati | Web tetap menampilkan halaman terakhir. Formulir menampilkan status gagal dan tombol WhatsApp |
| Build web berhenti | Web membaca isi dari `https://<CMS_DOMAIN>`, jadi alamat itu harus bisa dibuka dari VPS |

## Mengganti kunci

Ubah nilainya di `.env`, lalu `bash deploy.sh`. Jangan ganti `ENCRYPTION_KEY`. `DATABASE_PASSWORD` harus diganti di PostgreSQL juga:

```bash
docker compose exec db psql -U cms -c "\password cms"
```
