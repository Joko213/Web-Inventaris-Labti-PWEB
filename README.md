# Sistem Peminjaman Inventaris & Ruang Laboratorium

Aplikasi web untuk mendigitalisasi proses peminjaman alat praktikum (proyektor, router, perangkat jaringan, kit praktikum) dan ruang laboratorium. Sistem ini dilengkapi dengan katalog ketersediaan secara *real-time*, deteksi bentrok jadwal otomatis (*anti-double booking*) menggunakan validasi irisan waktu di sisi server, serta pencatatan kondisi barang saat pengembalian.

---

## 1. Fitur Utama

- **Katalog Ketersediaan Real-Time:** Menampilkan daftar alat dan ruang laboratorium beserta kode barang, kategori, deskripsi, dan status (`Tersedia`, `Dipinjam`, `Maintenance`).
- **Pencarian & Filter Kategori:** Memudahkan pencarian berdasarkan nama atau kode barang serta penyaringan kategori (`Alat Praktikum`, `Jaringan`, `Multimedia`, `Ruangan`).
- **Deteksi Bentrok Jadwal Otomatis (*Anti-Double Booking*):** Memvalidasi rentang waktu pengajuan terhadap jadwal aktif (`Menunggu` dan `Disetujui`) pada item yang sama, serta menolak pengajuan yang bertabrakan dengan respons HTTP `409 Conflict`.
- **Pelacakan Riwayat & Status Peminjaman:** Halaman khusus untuk memantau status pengajuan (`Menunggu`, `Disetujui`, `Ditolak`, `Selesai`) dan kondisi pengembalian.
- **Dashboard Admin / Laboran:** Pengelolaan persetujuan/penolakan peminjaman, proses pengembalian beserta kondisi akhir barang (`Baik`, `Rusak Ringan`, `Rusak Berat`), dan manajemen CRUD master inventaris.

---

## 2. Tech Stack & Arsitektur

Aplikasi ini menggunakan arsitektur 3-layer yang terpisah (*decoupled*) antara antarmuka pengguna dan layanan API:

- **Frontend (Presentation Layer):** Next.js (App Router), JavaScript ES6+ murni, dan Vanilla CSS (`globals.css`) tanpa library UI eksternal, berjalan pada port `3000`.
- **Backend (Application Layer):** Native PHP 8.x REST API menggunakan `mysqli` OOP dengan *Prepared Statements* untuk keamanan kueri, berjalan di Apache XAMPP pada port standar `80`.
- **Database (Data Layer):** MySQL / MariaDB pada host `127.0.0.1` port default `3306`, nama database `db_lab_inventaris` (`utf8mb4_unicode_ci`) dengan 3 tabel relasional: `inventaris`, `peminjam`, dan `peminjaman`.

---

## 3. Struktur Direktori Proyek

```text
Sistem_Lab_Inventaris/
├── docs/                  # Dokumen spesifikasi proyek (PRD & SDD pada BLUEPRINT.md)
├── database/              # Skrip SQL DDL pembuatan tabel & data dummy (db_lab_inventaris.sql)
├── backend/               # Layanan REST API PHP (koneksi.php, helper.php, dan folder api/)
│   └── api/               # Endpoint inventaris.php, peminjaman.php, pengembalian.php, login.php
└── frontend/              # Aplikasi antarmuka Next.js (App Router, src/, JavaScript & CSS murni)
```

---

## 4. Panduan Instalasi & Cara Menjalankan Proyek (Lokal)

### Prasyarat
- **XAMPP** (Apache Port `80` dan MySQL/MariaDB Port `3306`)
- **Node.js** (v18 atau lebih baru) dan **npm**

### Langkah-langkah Instalasi

1. **Clone Repositori ke Direktori `htdocs` XAMPP**
   Pastikan nama folder proyek di dalam `htdocs` adalah `Sistem_Lab_Inventaris` agar sesuai dengan konfigurasi URL API (`http://localhost/Sistem_Lab_Inventaris/backend/api`):
   ```bash
   cd C:\xampp\htdocs
   git clone <url-repositori-anda> Sistem_Lab_Inventaris
   ```

2. **Jalankan Apache & MySQL di XAMPP**
   Buka **XAMPP Control Panel**, lalu klik **Start** pada modul **Apache** (Port `80`) dan **MySQL** (Port `3306`).

3. **Import Database ke phpMyAdmin**
   - Buka `http://localhost/phpmyadmin` di browser.
   - Masuk ke tab **Import**, pilih berkas `database/db_lab_inventaris.sql` dari folder proyek, lalu klik **Import / Go**.
   - Skrip ini otomatis membuat database `db_lab_inventaris` (`127.0.0.1:3306`), 3 tabel relasional, serta data dummy awal (6 item inventaris dan 2 transaksi contoh).

4. **Konfigurasi & Jalankan Frontend Next.js**
   Masuk ke folder `frontend/`, instal dependensi, dan pastikan berkas `.env.local` tersedia:
   ```bash
   cd C:\xampp\htdocs\Sistem_Lab_Inventaris\frontend
   npm install
   ```
   Buat atau periksa isi berkas `frontend/.env.local`:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost/Sistem_Lab_Inventaris/backend/api
   ```
   Jalankan server pengembangan Next.js:
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000` pada browser.

---

## 5. Panduan Penggunaan — Mode User / Peminjam (Mahasiswa, Asisten, Dosen)

1. **Akses Langsung Tanpa Login:**
   Buka `http://localhost:3000`. Peminjam dapat langsung melihat katalog dan mengajukan peminjaman tanpa perlu membuat akun atau login.
2. **Mencari & Memfilter Katalog:**
   Gunakan kolom pencarian untuk mencari berdasarkan nama barang atau kode barang (misalnya `PRJ-01`, `LAB-F8`), atau pilih tombol filter kategori (`Semua`, `Alat Praktikum`, `Jaringan`, `Multimedia`, `Ruangan`).
3. **Mengajukan Peminjaman:**
   - Klik tombol **Pinjam** pada kartu alat atau ruangan yang diinginkan (tombol akan nonaktif secara otomatis jika item berstatus `Maintenance`).
   - Isi formulir modal meliputi **NPM/NIP/NIK**, **Nama Lengkap**, **No. HP/WhatsApp**, **Kelas/Jabatan/Instansi**, **Waktu Mulai**, **Waktu Kembali**, dan **Keperluan**.
   - Klik **Kirim Pengajuan**. Apabila rentang waktu yang dipilih bertabrakan dengan peminjaman lain yang berstatus `Menunggu` atau `Disetujui` pada item yang sama, sistem akan menolak pengajuan secara otomatis dengan peringatan bentrok jadwal (`409 Conflict`).
4. **Memantau Status & Riwayat:**
   Buka menu **Riwayat Peminjaman** (`http://localhost:3000/riwayat`), gunakan pencarian nama/NPM atau filter status (`Semua`, `Menunggu`, `Disetujui`, `Ditolak`, `Selesai`) untuk memantau persetujuan admin dan catatan kondisi pengembalian.

---

## 6. Panduan Penggunaan — Mode Admin / Laboran (PJ Lab)

1. **Login ke Dashboard Pengelola:**
   Buka menu **Dashboard Admin** di `http://localhost:3000/admin` dan masuk menggunakan akun default berikut:
   - **Username:** `admin`
   - **Password:** `admin123`
2. **Mengelola Pengajuan & Pengembalian (Tab 1 — Kelola Peminjaman & Pengembalian):**
   - **Persetujuan:** Pada pengajuan berstatus `Menunggu`, klik **Setujui** untuk menyetujui peminjaman (status inventaris otomatis berubah menjadi `Dipinjam`) atau **Tolak** untuk menolak pengajuan.
   - **Proses Pengembalian:** Pada peminjaman berstatus `Disetujui`, klik **Proses Pengembalian**, lalu pilih kondisi akhir barang (`Baik`, `Rusak Ringan`, atau `Rusak Berat`) dan isi catatan kondisi. Jika kondisi dipilih `Baik`, status item di katalog otomatis kembali menjadi `Tersedia`; jika `Rusak Ringan` atau `Rusak Berat`, status item otomatis berubah menjadi `Maintenance`.
3. **Mengelola Master Inventaris (Tab 2 — Master Inventaris):**
   - Klik **+ Tambah Inventaris** untuk menambahkan alat atau ruang laboratorium baru.
   - Gunakan tombol **Edit** untuk memperbarui kode barang, nama item, kategori, deskripsi, atau status ketersediaan.
   - Gunakan tombol **Hapus** untuk menghapus item inventaris yang sudah tidak digunakan (item yang masih memiliki peminjaman aktif atau riwayat transaksi akan dilindungi oleh sistem).
