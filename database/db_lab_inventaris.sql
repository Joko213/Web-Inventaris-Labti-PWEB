-- ============================================================================
-- Database: db_lab_inventaris
-- Sistem Peminjaman Inventaris & Ruang Laboratorium
-- Port standar MySQL/MariaDB XAMPP: 3306
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `db_lab_inventaris`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `db_lab_inventaris`;

-- ----------------------------------------------------------------------------
-- 1. Tabel Master Inventaris (Alat Praktikum & Ruangan)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `inventaris` (
  `id_inventaris` INT NOT NULL AUTO_INCREMENT,
  `kode_barang` VARCHAR(20) NOT NULL,
  `nama_item` VARCHAR(100) NOT NULL,
  `kategori` ENUM('Alat Praktikum', 'Jaringan', 'Multimedia', 'Ruangan') NOT NULL,
  `deskripsi` TEXT NULL,
  `status_ketersediaan` ENUM('Tersedia', 'Dipinjam', 'Maintenance') NOT NULL DEFAULT 'Tersedia',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_inventaris`),
  UNIQUE KEY `uk_inventaris_kode_barang` (`kode_barang`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. Tabel Peminjam (Mahasiswa / Asisten / Dosen)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `peminjam` (
  `id_peminjam` INT NOT NULL AUTO_INCREMENT,
  `nomor_identitas` VARCHAR(30) NOT NULL,
  `nama_lengkap` VARCHAR(100) NOT NULL,
  `no_hp` VARCHAR(20) NOT NULL,
  `instansi_kelas` VARCHAR(50) NULL,
  PRIMARY KEY (`id_peminjam`),
  UNIQUE KEY `uk_peminjam_nomor_identitas` (`nomor_identitas`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. Tabel Transaksi Peminjaman & Pengembalian
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `peminjaman` (
  `id_peminjaman` INT NOT NULL AUTO_INCREMENT,
  `id_inventaris` INT NOT NULL,
  `id_peminjam` INT NOT NULL,
  `waktu_mulai` DATETIME NOT NULL,
  `waktu_kembali` DATETIME NOT NULL,
  `waktu_dikembalikan_aktual` DATETIME NULL,
  `keperluan` TEXT NOT NULL,
  `status_peminjaman` ENUM('Menunggu', 'Disetujui', 'Ditolak', 'Selesai') NOT NULL DEFAULT 'Menunggu',
  `kondisi_pengembalian` ENUM('Belum Dikembalikan', 'Baik', 'Rusak Ringan', 'Rusak Berat') NOT NULL DEFAULT 'Belum Dikembalikan',
  `catatan_kondisi` TEXT NULL,
  PRIMARY KEY (`id_peminjaman`),
  KEY `idx_peminjaman_jadwal` (`id_inventaris`, `status_peminjaman`, `waktu_mulai`, `waktu_kembali`),
  CONSTRAINT `fk_peminjaman_inventaris`
    FOREIGN KEY (`id_inventaris`) REFERENCES `inventaris` (`id_inventaris`)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_peminjaman_peminjam`
    FOREIGN KEY (`id_peminjam`) REFERENCES `peminjam` (`id_peminjam`)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- Data Dummy Awal: Master Inventaris (6 item mencakup 4 kategori)
-- ----------------------------------------------------------------------------
INSERT INTO `inventaris` (`id_inventaris`, `kode_barang`, `nama_item`, `kategori`, `deskripsi`, `status_ketersediaan`) VALUES
  (1, 'PRJ-01', 'Proyektor Epson EB-X500', 'Multimedia', 'Proyektor XGA 3600 Lumens lengkap dengan kabel HDMI dan tas.', 'Tersedia'),
  (2, 'RTR-04', 'Router MikroTik RB750Gr3', 'Jaringan', 'RouterBOARD hEX 5-Port Gigabit Ethernet untuk praktikum jaringan.', 'Dipinjam'),
  (3, 'LAB-F8', 'Ruang Lab Pemrograman F8', 'Ruangan', 'Laboratorium komputer kapasitas 40 PC, AC, dan papan tulis.', 'Tersedia'),
  (4, 'ALT-02', 'Oscilloscope Digital Rigol DS1054Z', 'Alat Praktikum', 'Oscilloscope 4-channel 50MHz beserta 4 probe standar.', 'Tersedia'),
  (5, 'JAR-07', 'Switch Manageable Cisco Catalyst 2960', 'Jaringan', 'Switch 24-Port Fast Ethernet + 2 Gigabit uplink.', 'Maintenance'),
  (6, 'ALT-09', 'Kit Mikrokontroler Arduino Mega 2560', 'Alat Praktikum', 'Paket board Arduino Mega, breadboard, kabel jumper, dan sensor.', 'Tersedia');

-- ----------------------------------------------------------------------------
-- Data Dummy Awal: Peminjam
-- ----------------------------------------------------------------------------
INSERT INTO `peminjam` (`id_peminjam`, `nomor_identitas`, `nama_lengkap`, `no_hp`, `instansi_kelas`) VALUES
  (1, '50421001', 'Budi Santoso', '081234567890', '3IA01'),
  (2, '50421002', 'Siti Aminah', '085678901234', 'Asisten LabTI');

-- ----------------------------------------------------------------------------
-- Data Dummy Awal: Transaksi Peminjaman (2 contoh transaksi)
-- ----------------------------------------------------------------------------
INSERT INTO `peminjaman` (
  `id_peminjaman`,
  `id_inventaris`,
  `id_peminjam`,
  `waktu_mulai`,
  `waktu_kembali`,
  `waktu_dikembalikan_aktual`,
  `keperluan`,
  `status_peminjaman`,
  `kondisi_pengembalian`,
  `catatan_kondisi`
) VALUES
  (
    1,
    2,
    1,
    '2026-12-12 09:00:00',
    '2026-12-12 12:00:00',
    NULL,
    'Praktikum Konfigurasi Routing Statis',
    'Disetujui',
    'Belum Dikembalikan',
    NULL
  ),
  (
    2,
    1,
    2,
    '2026-12-10 13:00:00',
    '2026-12-10 15:30:00',
    '2026-12-10 15:20:00',
    'Presentasi Proyek Akhir Praktikum',
    'Selesai',
    'Baik',
    'Proyektor dan kabel HDMI kembali lengkap.'
  );
