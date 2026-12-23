# Panduan SEO dan peluncuran

Disusun 22 Desember 2026. Peringkat Google tidak bisa dijamin; dokumen ini memastikan web siap dibaca Google dan hasilnya bisa diukur.

## Peta kata kunci

Satu halaman punya satu kata kunci utama. Jangan membuat halaman atau artikel lain dengan target yang sama. Frasanya berasal dari saran pencarian Google Indonesia, bukan data volume.

| Halaman | Kata kunci utama |
| --- | --- |
| `/` | software house semarang |
| `/solusi` | jasa pembuatan website, sistem, aplikasi (gambaran umum) |
| `/solusi/pembuatan-website` | jasa pembuatan website semarang |
| `/solusi/pembuatan-website/company-profile` | jasa pembuatan website company profile |
| `/solusi/pembuatan-website/landing-page` | jasa pembuatan landing page |
| `/solusi/pembuatan-website/toko-online` | jasa pembuatan website toko online |
| `/solusi/sistem-berbasis-web` | jasa pembuatan sistem informasi berbasis web |
| `/solusi/sistem-berbasis-web/pos-inventaris` | jasa pembuatan aplikasi kasir |
| `/solusi/mobile-apps` | jasa pembuatan aplikasi android dan ios |
| `/solusi/ai-integration` | jasa integrasi AI |
| `/solusi/ai-integration/chatbot-layanan-pelanggan` | jasa pembuatan chatbot whatsapp |
| `/artikel/jasa-pembuatan-website-semarang-…` | biaya dan cara memilih jasa website semarang |

Artikel menjawab pertanyaan (apa, berapa, bagaimana), halaman layanan menawarkan jasanya. Setiap artikel menautkan layanan terkait lewat kolom **Layanan terkait** di CMS.

## Sebelum rilis

- [ ] Isi `deploy/.env`, lalu jalankan `deploy/deploy.sh`:
  - `WEB_URL=https://firstudio.id`
  - `SITE_NOINDEX` **kosong**. Isi `1` hanya di web uji coba.
- [ ] Isi **ID Google Tag Manager** di CMS, menu Pengaturan. Web lama memakai `GTM-NSW99PRB`; pastikan masih container yang benar.
- [ ] Arahkan DNS `www.firstudio.id` ke server yang sama, dengan sertifikat HTTPS. Pengalihannya sudah diatur di aplikasi.
- [ ] `http://` dialihkan ke `https://`. Caddy di `deploy` melakukannya sendiri.
- [ ] Isi **Media sosial** di CMS, menu Pengaturan, dengan alamat Instagram, LinkedIn, dan Facebook yang benar.
- [ ] Artikel pajak e-commerce dibaca orang yang paham pajak.

## Hari peluncuran

1. Buka `/robots.txt` dan `/sitemap.xml` di domain asli. Alamat di sitemap harus `https://firstudio.id/...`.
2. Pastikan halaman tidak mengirim noindex: `curl -I https://firstudio.id` tidak boleh menampilkan `X-Robots-Tag: noindex`.
3. Coba alamat lama. Semuanya harus sampai ke halaman baru: `/about`, `/ads`, `/contact`, `/layanan/website`, `/layanan/company`, `/layanan/mobile`, `/layanan/itconsul`, `/layanan/itoutsourcing`, dan `www.firstudio.id`.
4. [Google Search Console](https://search.google.com/search-console): tambahkan properti **Domain** `firstudio.id`, verifikasi lewat DNS, lalu kirim `sitemap.xml`. Kalau DNS tidak bisa diubah, isi **Kode verifikasi Google** di CMS, menu Pengaturan.
5. Di Inspeksi URL, minta pengindeksan untuk beranda, empat halaman layanan, dan lima halaman sub-layanan.
6. [Bing Webmaster Tools](https://www.bing.com/webmasters): impor dari Search Console.
7. Periksa satu halaman layanan dan satu artikel di [Rich Results Test](https://search.google.com/test/rich-results).

### Peristiwa di GTM

Buat pemicu *Custom Event* untuk nama berikut, lalu kirim ke GA4. Tandai `generate_lead` sebagai peristiwa utama.

| Peristiwa | Kapan |
| --- | --- |
| `generate_lead` | Formulir kontak terkirim. Membawa `needs`, misalnya `ai,website` |
| `click_whatsapp` | Tautan WhatsApp diklik |
| `click_phone` | Nomor telepon diklik |
| `click_app` | Tautan Google Play diklik |

Peristiwa hanya dicatat setelah pengunjung memberi izin cookie, jadi angkanya lebih kecil daripada jumlah sebenarnya. Jangan menambahkan nama, email, nomor, atau isi pesan.

## Google Business Profile

Profil ini yang menentukan kemunculan di Google Maps dan hasil "software house terdekat". Isinya harus sama persis dengan web.

| Isian | Draf |
| --- | --- |
| Nama | Firstudio (tanpa tambahan kata kunci) |
| Kategori utama | Perusahaan Software |
| Kategori tambahan | Desainer Situs Web |
| Alamat | Jl. Taman Lembayung No. 37, Sendangguwo, Kec. Tembalang, Kota Semarang, Jawa Tengah 50273 |
| Telepon | 085117494221 |
| Situs | https://firstudio.id |
| Jam buka | Senin sampai Jumat 09.00–18.00, Sabtu dan Minggu tutup |
| Layanan | Pembuatan website, sistem berbasis web, aplikasi mobile, integrasi AI |

**Deskripsi:** Firstudio adalah software house di Semarang yang membuat website, sistem berbasis web, aplikasi mobile, dan integrasi AI untuk usaha, kampus, dan pemerintah. Kami juga membangun produk sendiri, DaycareAI dan Rekamin. Konsultasi awal gratis, bisa online atau di kantor Anda.

**Meminta ulasan.** Kirim ke semua klien setelah serah terima, bukan hanya yang puas. Jangan memberi imbalan dan jangan menuliskan ulasannya.

> Halo {nama}, terima kasih sudah bekerja sama dengan Firstudio untuk {proyek}. Kalau berkenan, ceritakan pengalaman Anda di Google: {tautan}. Masukan yang jujur, termasuk yang perlu kami perbaiki, sangat membantu.

### Samakan nama, alamat, dan telepon

[Direktori SGPGrid](https://sgpgrid.com/company/firstudio-ID0000) mencantumkan Firstudio di Jl. Kauman Barat IV, Palebon, Pedurungan. Pastikan alamat mana yang berlaku, lalu samakan di web, Google Business Profile, media sosial, dan direktori.

## Pemantauan

| Waktu | Yang diperiksa | Tindakan |
| --- | --- | --- |
| Minggu 1 | Search Console: sitemap terbaca, error 404, halaman terindeks | Perbaiki alamat lama yang belum dialihkan |
| Minggu 4 | Kata kunci dan klik per halaman, peristiwa `generate_lead` | Perbaiki judul halaman yang sering tampil tapi jarang diklik |
| Minggu 12 | Bandingkan dengan peta kata kunci di atas | Perdalam halaman di posisi 8–20 lebih dulu |

Peringkat bisa naik turun beberapa minggu setelah pindah web. Jangan mengubah alamat halaman lagi di masa itu.

## Artikel yang perlu diperpanjang

Isinya di bawah 420 kata. Urut dari yang paling dekat dengan layanan.

1. `ecommerce-website`: tambahkan contoh proyek toko online.
2. `transformasi-bisnis-…`: tambahkan contoh alur stok dari proyek POS bengkel.
3. `ai-chatbot`: tambahkan pengalaman membuat Chatbot CS 24/7.
4. `sistem-yang-tepat-…`: tambahkan contoh sebelum dan sesudah memakai sistem.
5. `bisnis-jalan-…`: tambahkan daftar proses yang bisa diotomasi.
6. `bahaya-psikologis-…`: jauh dari layanan, prioritas rendah.
7. `pentingnya-pendidikan-it-…`: jauh dari layanan, prioritas rendah.

Artikel pajak e-commerce sudah ditulis ulang. Periksa lagi setiap ada aturan baru dari DJP.

## Yang masih perlu dilengkapi

- Cerita proyek: 22 dari 24 proyek belum punya tantangan, solusi, dan hasil. Ini bukti terkuat untuk halaman layanan.
- Nama penulis: "Faradhita Aulia Rizky Maharani", "Faradhita Aulia", dan "Faradhita" belum digabung karena perlu dipastikan orangnya sama.
- Isi artikel berbahasa Inggris. Selama belum ada, versi `/en/artikel/...` menunjuk ke versi Indonesia dan tidak masuk sitemap.
