# Cara Setup File .env di Local / Server

File `.env` (yang diawali titik) sering tidak terbawa saat download/sync ke Windows karena dianggap "hidden file".
Karena itu saya sediakan salinan dalam bentuk `env.txt` yang pasti terbawa.

## Langkah-langkah Setup di Komputer Anda

### 1. Backend (`/app/backend/`)

Anda akan melihat file `env.txt` di dalam folder `backend`. Buka file ini, isinya:

```
MONGO_URL="mongodb://localhost:27017"
DB_NAME="test_database"
CORS_ORIGINS="*"
ADMIN_PASSWORD="satci-admin-2026"
```

**Cara aktivasi:**
- **Windows**: rename `env.txt` menjadi `.env` (titik di depan). Windows Explorer mungkin akan protes "file akan jadi tidak punya nama", klik OK saja.
- **Mac/Linux**: di terminal jalankan `mv env.txt .env`

### 2. Frontend (`/app/frontend/`)

File `env.txt` di folder `frontend` berisi:

```
REACT_APP_BACKEND_URL=https://satci-cases.preview.emergentagent.com
WDS_SOCKET_PORT=443
ENABLE_HEALTH_CHECK=false
```

Rename juga `env.txt` → `.env` di folder ini.

### 3. Tips Windows: Tampilkan Ekstensi File

Agar bisa rename dengan benar:
- Buka File Explorer
- Tab **View** → centang **File name extensions**
- Sekarang Anda bisa hapus `.txt` dan ubah jadi `.env`

### 4. Setup Untuk Production (Self-Deploy)

Saat deploy ke server production, **WAJIB ganti nilai berikut**:

#### Backend `.env`:
```bash
MONGO_URL="mongodb+srv://USER:PASS@cluster.mongodb.net/satci"   # MongoDB Atlas
DB_NAME="satci_prod"
CORS_ORIGINS="https://satci.id,https://www.satci.id"            # domain spesifik
ADMIN_PASSWORD="<password kuat minimal 24 karakter acak>"
```

#### Frontend `.env`:
```bash
REACT_APP_BACKEND_URL=https://api.satci.id    # URL backend Anda
```

### 5. Hosting Production yang Direkomendasikan

| Service | Untuk |
|---------|-------|
| MongoDB Atlas | Database (free tier 512MB) |
| Railway / Render | Backend FastAPI |
| Vercel / Netlify | Frontend React (auto build) |

Di service hosting tersebut, biasanya ada menu **"Environment Variables"** — masukkan nilai env di situ, lebih aman daripada commit file `.env`.

---

## Login Admin
- URL: `/admin/login`
- Password: `satci-admin-2026`

Lihat detail lengkap di `/app/CREDENTIALS.md`.
