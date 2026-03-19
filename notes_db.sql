-- Jalankan file ini di MySQL untuk setup / migrasi database
CREATE DATABASE IF NOT EXISTS notes_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE notes_db;

CREATE TABLE IF NOT EXISTS notes (
  id                  INT AUTO_INCREMENT PRIMARY KEY,
  judul               VARCHAR(255) NOT NULL,
  isi                 TEXT,
  tanggal_dibuat      DATETIME DEFAULT CURRENT_TIMESTAMP,
  tanggal_diperbarui  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Data contoh
INSERT INTO notes (judul, isi) VALUES
  ('Selamat Datang!', 'Ini catatan pertama Anda. Coba tambah, edit, dan hapus catatan.'),
  ('Belanja Minggu Ini', 'Beras, minyak, telur, sayur bayam, tahu tempe'),
  ('Rencana Belajar Cloud', '1. Setup VM\n2. Install MySQL\n3. Migrasi database lokal ke cloud\n4. Deploy aplikasi');
