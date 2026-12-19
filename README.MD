# Sistem Peminjaman Inventaris & Ruang Laboratorium

Aplikasi web untuk mendigitalisasi peminjaman alat praktikum dan ruang laboratorium dengan deteksi bentrok jadwal otomatis (*anti-double booking*).

## Tech Stack
- **Frontend:** Next.js (App Router, JavaScript ES6+, Vanilla CSS)
- **Backend:** Native PHP 8.x REST API (`mysqli` Prepared Statements)
- **Database:** MySQL / MariaDB (Default Port `3306`, Database `db_lab_inventaris`)

## Struktur Direktori
- `docs/` — Dokumen PRD & Software Design Document (SDD)
- `database/` — Skrip DDL & data awal (`db_lab_inventaris.sql`)
- `backend/` — Layanan REST API PHP (`koneksi.php`, `helper.php`, `api/*.php`)
- `frontend/` — Aplikasi Antarmuka Next.js

## Cara Menjalankan Proyek (Lokal)
1. **Database:** Import `database/db_lab_inventaris.sql` ke phpMyAdmin (`127.0.0.1` port `3306`).
2. **Backend:** Salin folder `backend/` ke `C:\xampp\htdocs\Sistem_Lab_Inventaris\backend\` dan jalankan Apache XAMPP.
3. **Frontend:** Masuk ke folder `frontend/`, jalankan `npm install` lalu `npm run dev`, dan buka `http://localhost:3000`.