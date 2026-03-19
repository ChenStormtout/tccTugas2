# 📒 Notes App — Panduan Lengkap
**Fullstack: Express.js + MySQL | Migrasi ke Cloud SQL / VM**

---

## 📁 Struktur Proyek

```
notes-app/
├── backend/
│   ├── config/
│   │   └── database.js          ← Koneksi MySQL (pool)
│   ├── controllers/
│   │   └── notesController.js   ← Logic CRUD
│   ├── routes/
│   │   └── notes.js             ← Definisi endpoint
│   ├── .env.example             ← Template konfigurasi
│   ├── package.json
│   └── server.js                ← Entry point Express
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── app.js
└── docs/
    └── notes_db.sql             ← File migrasi database
```

---

## 🗄️ Struktur Tabel Database

```sql
CREATE TABLE notes (
  id                 INT AUTO_INCREMENT PRIMARY KEY,
  judul              VARCHAR(255) NOT NULL,
  isi                TEXT         NULL,
  tanggal_dibuat     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  tanggal_diperbarui DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
                     ON UPDATE CURRENT_TIMESTAMP
);
```

| Field               | Tipe         | Keterangan                        |
|---------------------|--------------|-----------------------------------|
| id                  | INT (PK, AI) | ID unik auto-increment            |
| judul               | VARCHAR(255) | Judul catatan (wajib)             |
| isi                 | TEXT         | Isi/konten catatan (opsional)     |
| tanggal_dibuat      | DATETIME     | Waktu catatan pertama dibuat      |
| tanggal_diperbarui  | DATETIME     | Waktu catatan terakhir diedit     |

---

## 🚀 BAGIAN 1: Menjalankan Aplikasi Secara Lokal

### Prasyarat
- **Node.js** v18+ → https://nodejs.org
- **MySQL** 8.0+ → https://dev.mysql.com/downloads/mysql/
- **Git** (opsional)

---

### Langkah 1: Setup Database MySQL Lokal

Buka MySQL CLI atau MySQL Workbench, lalu jalankan:

```sql
-- Buat database
CREATE DATABASE notes_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Buat user khusus (opsional, lebih aman)
CREATE USER 'notes_user'@'localhost' IDENTIFIED BY 'password_anda';
GRANT ALL PRIVILEGES ON notes_db.* TO 'notes_user'@'localhost';
FLUSH PRIVILEGES;
```

Tabel akan dibuat otomatis saat backend pertama kali dijalankan.

---

### Langkah 2: Setup Backend

```bash
# Masuk ke folder backend
cd notes-app/backend

# Install dependencies
npm install

# Salin file konfigurasi
cp .env.example .env
```

Edit file `.env`:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root          # atau notes_user
DB_PASSWORD=password_anda
DB_NAME=notes_db
PORT=3000
```

Jalankan backend:

```bash
# Mode production
npm start

# Mode development (auto-restart)
npm run dev
```

Output sukses:
```
===========================================
  Notes App Backend berjalan di port 3000
  http://localhost:3000
===========================================
✅ Koneksi MySQL berhasil!
✅ Tabel notes siap digunakan
```

---

### Langkah 3: Buka Frontend

**Cara termudah:** Buka file `frontend/index.html` langsung di browser.

**Atau** akses via backend (karena backend serve static files):
```
http://localhost:3000
```

---

## 🔌 BAGIAN 2: Endpoint API

Base URL: `http://localhost:3000/api`

### GET /notes — Ambil semua catatan
```
GET http://localhost:3000/api/notes
GET http://localhost:3000/api/notes?search=keyword
```

Response:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "judul": "Judul Catatan",
      "isi": "Isi catatan...",
      "tanggal_dibuat": "2024-01-15T10:30:00.000Z",
      "tanggal_diperbarui": "2024-01-15T10:30:00.000Z"
    }
  ],
  "total": 1
}
```

---

### GET /notes/:id — Ambil satu catatan
```
GET http://localhost:3000/api/notes/1
```

---

### POST /notes — Buat catatan baru
```
POST http://localhost:3000/api/notes
Content-Type: application/json

{
  "judul": "Catatan Baru",
  "isi": "Isi catatan di sini..."
}
```

---

### PUT /notes/:id — Update catatan
```
PUT http://localhost:3000/api/notes/1
Content-Type: application/json

{
  "judul": "Judul yang Diupdate",
  "isi": "Isi yang diperbarui"
}
```

---

### DELETE /notes/:id — Hapus catatan
```
DELETE http://localhost:3000/api/notes/1
```

---

### Health Check
```
GET http://localhost:3000/api/health
```

---

## 🧪 BAGIAN 3: Pengujian dengan Postman / REST Client

### Menggunakan Postman

1. Download Postman: https://www.postman.com/downloads/
2. Buat Collection baru bernama "Notes App"
3. Tambahkan requests sesuai endpoint di atas

**Atau impor collection JSON ini:**

Simpan file berikut sebagai `Notes_App.postman_collection.json`:

```json
{
  "info": { "name": "Notes App API", "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json" },
  "item": [
    { "name": "Health Check", "request": { "method": "GET", "url": "http://localhost:3000/api/health" } },
    { "name": "GET Semua Notes", "request": { "method": "GET", "url": "http://localhost:3000/api/notes" } },
    { "name": "GET Cari Notes", "request": { "method": "GET", "url": "http://localhost:3000/api/notes?search=belajar" } },
    { "name": "GET Note by ID", "request": { "method": "GET", "url": "http://localhost:3000/api/notes/1" } },
    { "name": "POST Buat Note", "request": { "method": "POST", "url": "http://localhost:3000/api/notes", "header": [{"key":"Content-Type","value":"application/json"}], "body": {"mode":"raw","raw":"{\"judul\":\"Test dari Postman\",\"isi\":\"Ini catatan test\"}"} } },
    { "name": "PUT Update Note", "request": { "method": "PUT", "url": "http://localhost:3000/api/notes/1", "header": [{"key":"Content-Type","value":"application/json"}], "body": {"mode":"raw","raw":"{\"judul\":\"Judul Diupdate\",\"isi\":\"Isi diperbarui\"}"} } },
    { "name": "DELETE Note", "request": { "method": "DELETE", "url": "http://localhost:3000/api/notes/1" } }
  ]
}
```

### Menggunakan REST Client (VS Code Extension)

Buat file `test.http`:

```http
### Health Check
GET http://localhost:3000/api/health

### Ambil semua catatan
GET http://localhost:3000/api/notes

### Cari catatan
GET http://localhost:3000/api/notes?search=belajar

### Ambil catatan by ID
GET http://localhost:3000/api/notes/1

### Buat catatan baru
POST http://localhost:3000/api/notes
Content-Type: application/json

{
  "judul": "Catatan dari REST Client",
  "isi": "Ini adalah isi catatan pengujian"
}

### Update catatan
PUT http://localhost:3000/api/notes/1
Content-Type: application/json

{
  "judul": "Judul Diperbarui",
  "isi": "Isi yang telah diperbarui"
}

### Hapus catatan
DELETE http://localhost:3000/api/notes/1
```

---

## ☁️ BAGIAN 4: Migrasi Database ke Cloud SQL / VM

### TAHAP A: Export Database Lokal

```bash
# Export database lokal ke file .sql
mysqldump -u root -p notes_db > notes_db_backup.sql

# Verifikasi file berhasil dibuat
ls -lh notes_db_backup.sql
```

> Atau gunakan file `docs/notes_db.sql` yang sudah disediakan.

---

### TAHAP B: Migrasi ke Google Cloud SQL

#### 1. Buat Instance Cloud SQL
1. Buka: https://console.cloud.google.com/sql
2. Klik **Create Instance** → pilih **MySQL**
3. Konfigurasi:
   - Instance ID: `notes-mysql`
   - Password root: (buat password kuat)
   - Region: `asia-southeast2` (Jakarta)
   - Database version: `MySQL 8.0`
4. Klik **Create**
5. Tunggu hingga status **Running** (±5 menit)

#### 2. Konfigurasi Koneksi
Di halaman instance Cloud SQL:
1. Tab **Connections** → **Networking**
2. Tambahkan **Authorized Network**: IP publik Anda
   - Cek IP Anda: `curl ifconfig.me`
   - Tambahkan: `YOUR_IP/32`
3. Catat **Public IP** instance

#### 3. Import Database

**Cara 1: Via Cloud Console (direkomendasikan)**
1. Upload `notes_db.sql` ke Google Cloud Storage (GCS)
2. Di Cloud SQL → **Import** → pilih file dari GCS

**Cara 2: Via MySQL CLI lokal**
```bash
# Koneksi ke Cloud SQL dari lokal
mysql -u root -p -h CLOUD_SQL_IP

# Atau import langsung
mysql -u root -p -h CLOUD_SQL_IP notes_db < notes_db_backup.sql
```

#### 4. Update Konfigurasi Backend

Edit file `.env`:
```env
DB_HOST=34.xxx.xxx.xxx   ← IP publik Cloud SQL
DB_PORT=3306
DB_USER=root
DB_PASSWORD=password_cloud_sql
DB_NAME=notes_db
```

Restart backend:
```bash
npm start
```

---

### TAHAP C: Migrasi ke MySQL di VM

#### 1. Buat VM di Google Cloud

```bash
# Via gcloud CLI
gcloud compute instances create notes-vm \
  --zone=asia-southeast2-a \
  --machine-type=e2-micro \
  --image-family=ubuntu-2204-lts \
  --image-project=ubuntu-os-cloud \
  --tags=http-server,https-server
```

Atau buat via Console: https://console.cloud.google.com/compute

#### 2. Konfigurasi Firewall

```bash
# Buka port 3306 (MySQL) dan 3000 (Node.js)
gcloud compute firewall-rules create allow-mysql \
  --allow tcp:3306 --target-tags=http-server

gcloud compute firewall-rules create allow-nodejs \
  --allow tcp:3000 --target-tags=http-server
```

#### 3. SSH ke VM dan Install MySQL

```bash
# SSH ke VM
gcloud compute ssh notes-vm --zone=asia-southeast2-a

# Update system
sudo apt update && sudo apt upgrade -y

# Install MySQL Server
sudo apt install -y mysql-server

# Amankan instalasi MySQL
sudo mysql_secure_installation
```

#### 4. Setup MySQL di VM

```bash
# Login MySQL
sudo mysql -u root -p

# Buat database dan user
CREATE DATABASE notes_db CHARACTER SET utf8mb4;
CREATE USER 'notes_user'@'%' IDENTIFIED BY 'password_vm_anda';
GRANT ALL PRIVILEGES ON notes_db.* TO 'notes_user'@'%';
FLUSH PRIVILEGES;
EXIT;

# Izinkan koneksi dari luar (bind-address)
sudo nano /etc/mysql/mysql.conf.d/mysqld.cnf
# Ubah: bind-address = 0.0.0.0
# Simpan dengan CTRL+X, Y, Enter

sudo systemctl restart mysql
```

#### 5. Transfer dan Import Database ke VM

```bash
# Dari mesin lokal Anda:
# Kirim file SQL ke VM
gcloud compute scp docs/notes_db.sql notes-vm:~ --zone=asia-southeast2-a

# SSH kembali ke VM
gcloud compute ssh notes-vm --zone=asia-southeast2-a

# Import database
mysql -u root -p notes_db < notes_db.sql

# Verifikasi
mysql -u root -p notes_db -e "SELECT COUNT(*) FROM notes;"
```

#### 6. Update Konfigurasi Backend (lokal → VM)

```env
DB_HOST=34.xxx.xxx.xxx   ← IP eksternal VM
DB_PORT=3306
DB_USER=notes_user
DB_PASSWORD=password_vm_anda
DB_NAME=notes_db
```

---

## 🌐 BAGIAN 5: Deploy Frontend ke VM (BONUS)

### 1. Install Node.js di VM

```bash
# SSH ke VM
gcloud compute ssh notes-vm --zone=asia-southeast2-a

# Install Node.js v20 LTS
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verifikasi
node --version
npm --version
```

### 2. Transfer Aplikasi ke VM

```bash
# Dari mesin lokal, kirim semua file
gcloud compute scp --recurse notes-app/ notes-vm:~/notes-app --zone=asia-southeast2-a
```

### 3. Setup dan Jalankan Backend di VM

```bash
# SSH ke VM
gcloud compute ssh notes-vm --zone=asia-southeast2-a

# Masuk ke backend
cd ~/notes-app/backend

# Install dependencies
npm install

# Buat file .env untuk production
cat > .env << 'EOF'
DB_HOST=localhost
DB_PORT=3306
DB_USER=notes_user
DB_PASSWORD=password_vm_anda
DB_NAME=notes_db
PORT=3000
EOF

# Jalankan dengan PM2 (process manager) agar tetap berjalan
sudo npm install -g pm2
pm2 start server.js --name notes-app
pm2 startup
pm2 save
```

### 4. Setup Nginx sebagai Reverse Proxy

```bash
# Install Nginx
sudo apt install -y nginx

# Konfigurasi
sudo nano /etc/nginx/sites-available/notes-app
```

Isi konfigurasi:
```nginx
server {
    listen 80;
    server_name _;

    # Serve frontend files
    location / {
        root /home/your_username/notes-app/frontend;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    # Proxy API ke backend
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

```bash
# Aktifkan konfigurasi
sudo ln -s /etc/nginx/sites-available/notes-app /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx

# Buka firewall port 80
sudo ufw allow 80
```

### 5. Update API Base URL di Frontend

Edit `frontend/app.js` baris pertama:
```javascript
// Ganti ini:
const API_BASE = 'http://localhost:3000/api';

// Menjadi (jika pakai Nginx):
const API_BASE = '/api';

// Atau jika akses langsung tanpa Nginx:
const API_BASE = 'http://IP_PUBLIK_VM:3000/api';
```

### 6. Akses Aplikasi

```
http://IP_PUBLIK_VM
```

Cek IP publik VM di Google Cloud Console → Compute Engine → VM Instances.

---

## ✅ Checklist Dokumentasi

- [ ] Screenshot aplikasi berjalan di lokal
- [ ] Screenshot MySQL Workbench / CLI menampilkan tabel notes
- [ ] Screenshot sebelum dan sesudah import di Cloud SQL / VM
- [ ] Screenshot Postman berhasil hit setiap endpoint
- [ ] (Bonus) Screenshot frontend diakses via IP publik VM

---

## 🛠️ Troubleshooting

| Masalah | Solusi |
|---|---|
| `ECONNREFUSED` saat start | Pastikan MySQL berjalan: `sudo systemctl start mysql` |
| `Access denied for user` | Periksa password di `.env`, pastikan user memiliki hak akses |
| Frontend tidak bisa hit API | Tambahkan CORS di backend (sudah dikonfigurasi), periksa URL API |
| Port 3306 tidak bisa diakses dari luar | Periksa firewall rules di Cloud Console |
| `npm install` error | Pastikan Node.js v18+ terinstall |
| PM2 tidak ditemukan | `sudo npm install -g pm2` |

---

## 📦 Dependensi Backend

| Package  | Versi  | Kegunaan                       |
|----------|--------|--------------------------------|
| express  | ^4.18  | Web framework                  |
| mysql2   | ^3.9   | MySQL client dengan Promise     |
| cors     | ^2.8   | Cross-Origin Resource Sharing  |
| dotenv   | ^16.4  | Load variabel dari file .env   |
| nodemon  | ^3.1   | Auto-restart saat development  |
