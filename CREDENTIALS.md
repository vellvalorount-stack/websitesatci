# SATCI — Credentials & Environment Variables

> ⚠️ **PERINGATAN KEAMANAN**: File ini sengaja TIDAK di-ignore oleh git (sesuai permintaan).
> Jika repository ini di-push ke GitHub PUBLIC, kredensial di bawah akan **bisa dilihat siapa saja**.
> Untuk deploy production, **GANTI semua nilai di bawah** dengan kredensial yang aman dan
> sebaiknya gunakan secret manager (Vercel/Railway env vars, AWS Secrets Manager, dll).

---

## 1. Backend Environment (`/app/backend/.env`)

```bash
MONGO_URL="mongodb://localhost:27017"
DB_NAME="test_database"
CORS_ORIGINS="*"
ADMIN_PASSWORD="satci-admin-2026"
```

### Penjelasan
| Variable | Nilai | Keterangan |
|----------|-------|------------|
| `MONGO_URL` | `mongodb://localhost:27017` | Koneksi MongoDB. Ganti dengan URL MongoDB Atlas saat produksi. |
| `DB_NAME` | `test_database` | Nama database. Ganti misal `satci_prod`. |
| `CORS_ORIGINS` | `*` | Domain frontend yang diizinkan. Ganti dengan domain spesifik di produksi: `https://satci.id,https://www.satci.id` |
| `ADMIN_PASSWORD` | `satci-admin-2026` | Password admin panel. **WAJIB DIGANTI** ke string kuat & acak untuk produksi. |

---

## 2. Frontend Environment (`/app/frontend/.env`)

```bash
REACT_APP_BACKEND_URL=https://satci-cases.preview.emergentagent.com
WDS_SOCKET_PORT=443
ENABLE_HEALTH_CHECK=false
```

### Penjelasan
| Variable | Nilai | Keterangan |
|----------|-------|------------|
| `REACT_APP_BACKEND_URL` | `https://satci-cases.preview.emergentagent.com` | URL backend production. Saat self-host, ganti ke URL backend Anda sendiri. |
| `WDS_SOCKET_PORT` | `443` | WebSocket port untuk hot reload. Bisa diabaikan saat production build. |
| `ENABLE_HEALTH_CHECK` | `false` | Disable health check probe. |

---

## 3. Login Admin Panel

| Field | Value |
|-------|-------|
| URL | `/admin/login` (mis. https://your-domain.com/admin/login) |
| Password | `satci-admin-2026` |

> Password ini sama dengan `ADMIN_PASSWORD` di backend `.env`. Mengganti satu artinya ganti keduanya juga.

---

## 4. Customer Guest Checkout

Customer **tidak perlu login** (guest checkout). Data sample untuk pengujian form checkout:

```
Nama:        Budi Santoso
Email:       budi@example.com
No. Telepon: 081234567890
Alamat:      Jl. Sudirman No. 123
Kota:        Jakarta
Kode Pos:    12190
```

---

## 5. Setup Saat Self-Deploy

### Backend
1. Salin `/app/backend/.env` ke server Anda.
2. Ganti `MONGO_URL` dengan koneksi MongoDB Anda (Atlas / VPS).
3. Ganti `ADMIN_PASSWORD` dengan string kuat (min. 24 karakter acak).
4. Ganti `CORS_ORIGINS` ke domain spesifik frontend Anda.

### Frontend
1. Salin `/app/frontend/.env`.
2. Ganti `REACT_APP_BACKEND_URL` ke URL backend production Anda.
3. Build: `yarn build` → upload folder `build/` ke hosting statis (Vercel, Netlify, Nginx, dll).

---

## 6. Integrasi Yang Belum Aktif (Untuk Ditambah Nanti)

Saat Anda siap, tambahkan env berikut ke `/app/backend/.env`:

```bash
# Midtrans (untuk pembayaran asli)
MIDTRANS_SERVER_KEY="<dari dashboard Midtrans>"
MIDTRANS_CLIENT_KEY="<dari dashboard Midtrans>"
MIDTRANS_IS_PRODUCTION="false"

# Atau Xendit
XENDIT_API_KEY="<dari dashboard Xendit>"
XENDIT_WEBHOOK_TOKEN="<callback verification token>"

# Email notification (Resend / SendGrid)
RESEND_API_KEY="re_xxxxxxxxxxxxx"
SENDGRID_API_KEY="SG.xxxxxxxxxxxxx"
```

---

## 7. Catatan Keamanan

❗ **Setelah push ke GitHub public**, jika Anda berubah pikiran:
1. Ganti SEMUA kredensial (anggap kompromi).
2. Tambahkan ulang `.env` ke `.gitignore`.
3. Gunakan `git filter-branch` atau BFG Repo-Cleaner untuk menghapus history kredensial dari git history.

✅ **Best practice ke depan**: gunakan repo private + secret manager dari hosting provider (Vercel, Railway, Heroku, dll punya secret env vars built-in yang tidak terlihat di repo).
