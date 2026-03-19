require('dotenv').config();

console.log('ENV:', process.env.DB_HOST, process.env.DB_USER, process.env.DB_NAME, process.env.DB_PASSWORD);
const express = require('express');
const cors    = require('cors');
const path    = require('path');
const db      = require('./database');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ──────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname)); // serve index.html, style.css, app.js

// ── ROUTES ──────────────────────────────────────

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

// GET semua catatan (support ?search=)
app.get('/api/notes', async (req, res) => {
  try {
    const { search } = req.query;
    let sql = 'SELECT * FROM notes';
    const params = [];
    if (search) {
      sql += ' WHERE judul LIKE ? OR isi LIKE ?';
      params.push(`%${search}%`, `%${search}%`);
    }
    sql += ' ORDER BY tanggal_dibuat DESC';
    const [rows] = await db.execute(sql, params);
    res.json({ success: true, data: rows, total: rows.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET satu catatan by id
app.get('/api/notes/:id', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM notes WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Catatan tidak ditemukan' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST buat catatan baru
app.post('/api/notes', async (req, res) => {
  try {
    const { judul, isi } = req.body;
    if (!judul || judul.trim() === '') return res.status(400).json({ success: false, message: 'Judul wajib diisi' });
    const [result] = await db.execute('INSERT INTO notes (judul, isi) VALUES (?, ?)', [judul.trim(), isi || '']);
    const [newNote] = await db.execute('SELECT * FROM notes WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, message: 'Catatan berhasil dibuat', data: newNote[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT update catatan
app.put('/api/notes/:id', async (req, res) => {
  try {
    const { judul, isi } = req.body;
    const { id } = req.params;
    if (!judul || judul.trim() === '') return res.status(400).json({ success: false, message: 'Judul wajib diisi' });
    const [check] = await db.execute('SELECT id FROM notes WHERE id = ?', [id]);
    if (check.length === 0) return res.status(404).json({ success: false, message: 'Catatan tidak ditemukan' });
    await db.execute('UPDATE notes SET judul = ?, isi = ? WHERE id = ?', [judul.trim(), isi || '', id]);
    const [updated] = await db.execute('SELECT * FROM notes WHERE id = ?', [id]);
    res.json({ success: true, message: 'Catatan berhasil diperbarui', data: updated[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE hapus catatan
app.delete('/api/notes/:id', async (req, res) => {
  try {
    const [check] = await db.execute('SELECT id FROM notes WHERE id = ?', [req.params.id]);
    if (check.length === 0) return res.status(404).json({ success: false, message: 'Catatan tidak ditemukan' });
    await db.execute('DELETE FROM notes WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Catatan berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── Start Server ────────────────────────────────
app.listen(PORT, async () => {
  console.log(`\n✅ Server jalan di http://localhost:${PORT}\n`);
  try {
    const conn = await db.getConnection();
    console.log('✅ MySQL terhubung!');
    conn.release();
    // Auto-create tabel
    await db.execute(`
      CREATE TABLE IF NOT EXISTS notes (
        id                  INT AUTO_INCREMENT PRIMARY KEY,
        judul               VARCHAR(255) NOT NULL,
        isi                 TEXT,
        tanggal_dibuat      DATETIME DEFAULT CURRENT_TIMESTAMP,
        tanggal_diperbarui  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
    console.log('✅ Tabel notes siap\n');
  } catch (err) {
    console.error('❌ MySQL error:', err.message);
    console.error('   → Cek file .env, pastikan MySQL berjalan\n');
  }
});
