# Intelligent Cloud Document Management System

Sistem manajemen dokumen berbasis cloud dengan fitur klasifikasi dokumen otomatis, menggunakan Supabase sebagai backend cloud.

## 🚀 Fitur Utama

### 1. Autentikasi & Otorisasi
- Register/Login dengan Supabase Auth
- Role-based access (Administrator & User)
- Session management & protected routes
- Profil pengguna & password reset

### 2. Dashboard
- Total dokumen, kategori, folder, storage usage
- Grafik dokumen per kategori (Recharts)
- Grafik aktivitas real-time
- Dokumen terbaru & aktivitas terbaru

### 3. Manajemen Dokumen
- Upload multi-file (PDF, DOCX, XLSX, PPTX, JPG, PNG, TXT)
- Download & preview dokumen
- Rename, edit metadata, hapus
- Pindah folder/kategori
- Filter, sorting, pagination
- Validasi ukuran (max 50MB) & tipe file

### 4. Manajemen Folder & Kategori
- Folder hierarchy (nested folders)
- CRUD kategori (admin only)
- Kategori default: Akademik, Administrasi, Keuangan, Laporan, Surat, Lainnya

### 5. Pencarian & Filter
- Pencarian berdasarkan nama, kategori, pemilik, format, tanggal
- Server-side search via Supabase query

### 6. Riwayat Versi
- Auto-save versi setiap perubahan
- Download & restore versi sebelumnya
- Tampilan siapa yang mengubah & kapan

### 7. Berbagi Dokumen
- Bagikan ke pengguna tertentu
- Permission: view, download, edit
- Expiration date & revoke access

### 8. Manajemen Pengguna (Admin)
- Lihat semua pengguna
- Ubah peran (admin/user)
- Lihat aktivitas pengguna

### 9. Log Aktivitas
- Catat login, upload, download, edit, delete, share, revoke, restore
- Immutable audit trail

### 10. Klasifikasi Dokumen Otomatis
- Keyword-based classification via Edge Functions
- Rekomendasi kategori otomatis
- Confidence score & matched keywords
- Handle dokumen scan dengan status yang jelas

### 11. Monitoring Storage
- Total penggunaan storage
- Grafik per format & kategori
- Riwayat unggah 30 hari

## 🛠 Teknologi

### Frontend
- **Next.js 15** (App Router)
- **TypeScript** (strict mode)
- **Tailwind CSS**
- **Recharts** untuk grafik

### Backend (Supabase)
- **PostgreSQL** (Cloud Database)
- **Storage** (S3-compatible file storage)
- **Auth** (GoTrue authentication)
- **Edge Functions** (Deno serverless)
- **Realtime** (WebSocket subscriptions)

### Keamanan
- Row Level Security (RLS) pada semua tabel
- Storage policies untuk file access
- Signed URLs untuk private files
- JWT tokens dengan refresh rotation

## 📋 Prasyarat

- Node.js 18+
- npm atau yarn
- Akun Supabase (https://supabase.com)

## 🔧 Instalasi

### 1. Clone Repository
```bash
git clone <repository-url>
cd Aplikasi-CC
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup Supabase

#### a. Buat Project Supabase
1. Kunjungi https://supabase.com/dashboard
2. Klik "New Project"
3. Isi nama project & password
4. Tunggu project dibuat (~2 menit)

#### b. Jalankan Migrations
1. Buka Supabase Dashboard > SQL Editor
2. Jalankan file-file berikut secara berurutan:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_seed_categories.sql`
   - `supabase/migrations/003_triggers_functions.sql`
   - `supabase/migrations/004_rls_policies.sql`
   - `supabase/migrations/005_storage_policies.sql`

#### c. Buat Storage Bucket
1. Buka Supabase Dashboard > Storage
2. Klik "New bucket"
3. Nama: `documents`
4. Public: **OFF** (private bucket)
5. Klik "Create bucket"

#### d. Deploy Edge Functions
```bash
# Install Supabase CLI
npm install -g supabase

# Login ke Supabase
supabase login

# Link project (ganti dengan project ref Anda)
supabase link --project-ref your-project-ref

# Deploy functions
supabase functions deploy document-classification
supabase functions deploy metadata-extraction
supabase functions deploy share-processing
```

#### e. Konfigurasi Authentication
1. Buka Supabase Dashboard > Authentication > Providers
2. Email provider: **Enabled**
3. Confirm email: **OFF** (untuk development)
4. URL Configuration:
   - Site URL: `http://localhost:3000`
   - Redirect URLs: `http://localhost:3000/**`

### 4. Environment Variables

Buat file `.env.local` di root project:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
```

Dapatkan nilai dari: Supabase Dashboard > Settings > API

### 5. Jalankan Aplikasi
```bash
npm run dev
```

Akses aplikasi di http://localhost:3000

### 6. Buat Admin User

Setelah register pertama, ubah role menjadi admin:

1. Buka Supabase Dashboard > Table Editor > profiles
2. Edit user pertama Anda
3. Ubah kolom `role` dari `user` menjadi `admin`

## 🏗️ Struktur Project

```
├── src/
│   ├── app/                 # Next.js App Router pages
│   │   ├── dashboard/       # Dashboard dengan charts
│   │   ├── documents/       # Document management
│   │   ├── folders/         # Folder management
│   │   ├── categories/      # Category management (admin)
│   │   ├── shared/          # Shared documents
│   │   ├── versions/        # Version history
│   │   ├── activity/        # Activity logs (admin)
│   │   ├── users/           # User management (admin)
│   │   ├── storage/         # Storage monitoring (admin)
│   │   ├── profile/         # User profile
│   │   ├── settings/        # App settings
│   │   ├── login/           # Login page
│   │   └── register/        # Register page
│   ├── components/          # Reusable UI components
│   │   └── layout/          # Layout components (Sidebar, Header)
│   ├── context/             # React context (Auth)
│   ├── hooks/               # Custom hooks
│   ├── lib/                 # Utilities & Supabase clients
│   │   └── supabase/        # Supabase client configs
│   └── types/               # TypeScript types
├── supabase/
│   ├── migrations/          # SQL migration files
│   └── functions/           # Edge Functions (Deno)
│       ├── document-classification/
│       ├── metadata-extraction/
│       └── share-processing/
├── public/                  # Static assets
└── .env.local              # Environment variables
```

## 🗄️ Database Schema

### Tables
- **profiles**: User profiles & roles
- **categories**: Document categories
- **folders**: Folder structure
- **documents**: Document metadata
- **document_versions**: Version history
- **document_permissions**: Sharing permissions
- **shared_documents**: Share records
- **activity_logs**: Audit trail

Lihat `DATABASE_DESIGN.md` untuk ERD lengkap dan detail schema.

## 🔐 Security

- **Row Level Security**: Semua tabel dilindungi RLS
- **Storage Policies**: File hanya bisa diakses owner/admin/shared users
- **Signed URLs**: Private files diakses via signed URLs dengan expiry
- **Service Role Key**: Hanya digunakan di Edge Functions (server-side)
- **JWT Tokens**: Short expiry dengan refresh rotation

## 🧪 Testing

### Manual Testing Checklist

**Authentication:**
- [ ] Register user baru
- [ ] Login dengan kredensial valid/invalid
- [ ] Logout
- [ ] Akses halaman terproteksi tanpa login (redirect ke login)

**Documents:**
- [ ]Upload dokumen (semua format)
- [ ] Download dokumen
- [ ] Preview PDF/image
- [ ] Rename dokumen
- [ ] Edit metadata
- [ ] Hapus dokumen
- [ ] Pindah folder/kategori
- [ ] Search & filter

**Folders:**
- [ ] Buat folder (nested)
- [ ] Rename folder
- [ ] Hapus folder (dokumen tidak hilang)

**Categories (Admin):**
- [ ] Tambah/edit/hapus kategori
- [ ] Lihat jumlah dokumen per kategori

**Sharing:**
- [ ] Bagikan dokumen ke user lain
- [ ] User menerima akses
- [ ] Cabut akses

**Versions:**
- [ ] Lihat riwayat versi
- [ ] Download versi lama
- [ ] Restore versi

**Classification:**
- [ ] Upload dokumen dengan kata kunci tertentu
- [ ] Cek rekomendasi kategori
- [ ] Approve/ganti kategori

**User Management (Admin):**
- [ ] Lihat daftar user
- [ ] Ubah role user
- [ ] Lihat log aktivitas

## 📊 Build & Deploy

### Production Build
```bash
npm run build
npm start
```

### Deploy to Vercel
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

## 🐛 Troubleshooting

### "Invalid API key"
- Pastikan NEXT_PUBLIC_SUPABASE_URL dan ANON_KEY benar di .env.local
- Restart dev server setelah mengubah env vars

### "RLS policy violation"
- Pastikan user sudah login
- Cek apakah user memiliki permission yang cukup
- Verifikasi policies di Supabase Dashboard

### "Storage upload failed"
- Pastikan bucket `documents` sudah dibuat
- Cek storage policies
- Verifikasi bucket bersifat private

### Edge Functions tidak berjalan
- Deploy ulang: `supabase functions deploy <function-name>`
- Cek logs: Supabase Dashboard > Edge Functions > Logs

## 📚 Dokumentasi

- `REQUIREMENTS_ANALYSIS.md` - Analisis kebutuhan lengkap
- `ARCHITECTURE.md` - Arsitektur sistem & teknologi
- `DATABASE_DESIGN.md` - Schema database & ERD
- `PROJECT_PROGRESS.md` - Progress pengembangan

## 🤝 Contributing

1. Fork repository
2. Buat feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push ke branch (`git push origin feature/amazing-feature`)
5. Buat Pull Request

## 📝 License

MIT License - lihat file LICENSE untuk detail.

## 👥 Tim

Dikembangkan sebagai tugas kelompok Cloud Computing.

## 🔗 Links

- Supabase Documentation: https://supabase.com/docs
- Next.js Documentation: https://nextjs.org/docs
- Tailwind CSS: https://tailwindcss.com/docs