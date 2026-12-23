# Panduan CMS Firstudio

Untuk tim yang mengisi web. Buka alamat CMS, lalu masuk dengan akun masing-masing.
Bahasa tombol bisa diganti di foto profil > **Profile settings** > **Interface language**. Terjemahan Strapi belum lengkap, jadi sebagian tombol tetap berbahasa Inggris.

## Siapa boleh apa

| Peran | Boleh |
| --- | --- |
| Penulis | Membuat dan mengubah artikelnya sendiri, mengunggah gambar |
| Editor | Mengubah dan menerbitkan semua isi dan teks halaman, membaca pesan masuk |
| Super Admin | Semuanya, termasuk Pengaturan dan akun |

Menambah akun: **Settings > Users > Invite new user**, pilih peran, lalu kirim tautan undangannya ke orangnya.

## Tiga hal yang perlu diingat

1. **Save menyimpan draf, Publish menampilkannya di web.** Perubahan biasanya tampil dalam beberapa detik. Kalau belum, muat ulang halamannya sekali lagi.
2. **Isi dua bahasa sebelum menerbitkan.** Ganti bahasa di kanan atas (Indonesia / Inggris). Tiap bahasa diterbitkan sendiri. Kalau versi Inggris belum terbit, halaman Inggris memakai isi Indonesia.
3. **Cek dulu dengan Open preview.** Draf hanya terlihat di pratinjau. Tekan **Keluar** di bar bawah untuk kembali ke tampilan pengunjung.

## Menulis artikel

1. **Artikel > Create new entry**.
2. Isi judul. Alamat (slug) terisi dari judul; pendekkan kalau terlalu panjang.
3. Tulis isinya. Pakai **Judul 2** untuk tiap bagian, karena daftar isi dibuat dari situ. Jangan pakai Judul 1.
4. Pasang gambar utama mendatar, lebar minimal 1200 piksel, dan isi keterangannya.
5. Pilih kategori, penulis, tanggal terbit, dan layanan terkait. Layanan terkait menentukan ajakan di akhir artikel.
6. Isi **Judul di Google** (maksimal 60 karakter) dan **Deskripsi di Google** (70 sampai 160 karakter).
7. **Save**, lalu beri tahu editor. Editor memeriksa pratinjau dan menekan **Publish**.

Lama baca dihitung otomatis. Setelah mengubah artikel lama secara berarti, ganti **Tanggal diperbarui**.

Tabel ditulis seperti ini:

```
| Paket | Isi |
| --- | --- |
| A | Lima halaman |
```

Versi Inggris boleh tanpa isi. Halaman Inggrisnya lalu menampilkan isi Indonesia, dan Google diarahkan ke versi Indonesia.

## Menambah proyek

1. **Proyek > Create new entry**, isi nama, kategori, gambar utama, ringkasan, dan deskripsi.
2. Angka **Urutan** yang lebih kecil tampil lebih dulu.
3. Tantangan, Solusi, Hasil, fitur, dan galeri boleh kosong; bagiannya tidak ditampilkan.
4. Tulis hanya hasil yang bisa dibuktikan dan sudah disetujui klien.

## Mengubah alamat halaman

Mengganti slug membuat alamat lama mati dan peringkatnya di Google hilang. Kalau memang perlu:

1. Ganti slug, lalu **Publish**.
2. Buka **Pengalihan Alamat**, isi alamat lama (`/artikel/judul-lama`) dan alamat baru (`/artikel/judul-baru`), lalu **Publish**.

Alamat Inggris ikut dialihkan. Lakukan hal yang sama sebelum menghapus halaman yang sudah lama terbit.

## Layanan dan sub-layanan

- Sub-layanan dengan **Punya halaman sendiri** aktif mendapat halaman sendiri. Isi juga judul besar, masalah, yang termasuk, tanya jawab, dan kolom Google.
- **Layanan induk**, studi kasus, dan artikel terkait cukup diatur di versi Indonesia.
- Slug layanan dipakai di banyak tempat. Jangan diganti tanpa menambah pengalihan.

## Pengaturan

Hanya Super Admin. Isinya telepon, WhatsApp, email, jam buka, alamat, peta, media sosial, dan ID pelacak.

- **Penerima pesan formulir**: alamat email yang diberi tahu saat ada pesan baru, dipisah koma. Tidak pernah tampil di web.
- **Media sosial**: ikonnya baru tampil di web setelah diisi.
- **ID Google Tag Manager** dan **ID Meta Pixel**: hanya dimuat setelah pengunjung menyetujui cookie, dan tidak pernah di web uji coba.
- Tekan **Publish** setelah mengubah. Jam buka dan alamat perlu diisi di dua bahasa.

## Pesan masuk

Semua kiriman formulir ada di **Pesan Masuk**, walau emailnya gagal terkirim. Ubah **Status** menjadi diproses atau selesai, dan tulis catatan kalau perlu.
Balas langsung dari email pemberitahuan; balasannya menuju pengirim.

Data ini milik orang yang menghubungi kita. Hapus kalau sudah tidak dibutuhkan (hanya Super Admin).

## Yang tidak ada di CMS

Label tombol, pesan error, pilihan kategori, menu, dan alamat halaman utama ada di kode. Mintalah ke developer.
