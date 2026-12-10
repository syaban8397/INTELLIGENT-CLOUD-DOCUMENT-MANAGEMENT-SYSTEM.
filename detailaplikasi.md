# Detail Aplikasi — Intelligent Cloud Document Management System (DocManager)

Dokumen ini merangkum aplikasi secara lengkap untuk bahan laporan: gambaran umum,
arsitektur, database, fitur per modul, alur bisnis end-to-end, keamanan, UI/UX,
cara menjalankan, skenario demo, status verifikasi, dan keterbatasan yang diketahui.

---

## 1. Ringkasan Eksekutif

DocManager adalah aplikasi manajemen dokumen berbasis cloud yang dibangun dengan
**Next.js + TypeScript + Tailwind CSS** di sisi frontend dan **Supabase**
(PostgreSQL, Storage, Auth, Edge Functions) sebagai backend cloud — tanpa database
lokal (MySQL/XAMPP) dan tanpa simulasi cloud.

Aplikasi menyediakan:

- Autentikasi pengguna dengan peran **Admin** dan **User**.
- Dashboard statistik dengan grafik (Recharts).
- Manajemen dokumen penuh: unggah banyak berkas, pencarian & filter *server-side*,
  pratinjau, unduh aman, edit metadata, hapus lunak (soft delete).
- Folder bersarang (nested) dan kategori.
- Riwayat versi dokumen dengan pemulihan (restore).
- Berbagi dokumen per pengguna dengan izin Lihat/Unduh/Edit dan tanggal kedaluwarsa.
- **Klasifikasi otomatis berbasis kata kunci** (Edge Function) dengan rekomendasi
  kategori yang dapat diterima/ditolak pengguna.
- Log aktivitas (audit trail), manajemen pengguna oleh admin, dan monitoring storage.
- Hak akses ditegakkan oleh **Row-Level Security (RLS)** PostgreSQL dan *signed URL*
  untuk berkas privat.

Status saat dokumen ini ditulis: build produksi berhasil, seluruh migrasi termasuk
`006` telah diterapkan ke Supabase production, dan smoke test halaman utama lolos.

---

## 2. Teknologi yang Digunakan

| Lapisan | Teknologi |
|---|---|
| Frontend | Next.js 15.5 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 3, Lucide icons, font Fraunces (display) + Inter (body) |
| Grafik | Recharts |
| Backend cloud | Supabase (PostgreSQL, Auth, Storage, Edge Functions, CLI) |
| Bahasa Edge Function | TypeScript (Deno runtime) |
| Hosting | Frontend `http://localhost:3000`, backend Supabase Cloud (region Northeast Asia/Seoul) |

Variabel lingkungan (`.env.local`):

```env
NEXT_PUBLIC_SUPABASE_URL=https://xhzbdgnugymyvrvrwnyv.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<publishable/anon key>
```

Kunci `service_role` **tidak** pernah dipakai di frontend; hanya tersedia sebagai
*secret* bawaan runtime Edge Function di sisi Supabase.

---

## 3. Arsitektur Sistem

```
Browser (Next.js App Router)
  |
  |-- Server Components ............ mengambil data awal (initialData) + signed URL
  |-- Client Components ............ interaksi: filter, modal, upload, grafik
  |-- Route Handler /api/documents/[id]/download
  |      -> verifikasi sesi -> catat log download -> redirect signed URL (5 menit)
  |-- Middleware ................... refresh sesi + proteksi rute
  |
Supabase Cloud
  |-- PostgreSQL + RLS ............. profiles, categories, folders, documents,
  |                                  document_versions, document_permissions,
  |                                  shared_documents, activity_logs
  |-- Storage bucket "documents" ... berkas privat (akses hanya via signed URL)
  |-- Auth ......................... email/password + JWT session cookie
  |-- Edge Functions ............... document-classification, metadata-extraction,
                                     share-processing
```

Prinsip desain:

1. **Satu kebenaran di server**: pencarian, filter, dan paginasi dijalankan sebagai
   query PostgreSQL (bukan hanya di browser).
2. **Keamanan berlapis**: RLS di database + kebijakan bucket Storage + signed URL
   berdurasi pendek + guard halaman di middleware/UI.
3. **Immutable audit**: aktivitas dicatat melalui fungsi `log_activity` dan tidak
   dapat diubah pengguna biasa.
4. **Konsisten versi**: nomor versi selalu naik monoton; restore membuat versi baru,
   bukan menimpa sejarah.

---

## 4. Struktur Folder Proyek

```
src/
  app/
    layout.tsx                font, AuthProvider, suppressHydrationWarning global
    globals.css               design system (paper/ink/brass, .card-3d, animasi)
    page.tsx                  redirect / -> /dashboard atau /login
    not-found.tsx             halaman 404 kustom
    login/ register/ reset-password/   autentikasi
    dashboard/                statistik + grafik + dokumen/aktivitas terbaru
    documents/                daftar, filter, upload (DocumentsClient)
    documents/all/            semua dokumen yang dapat diakses (scope all)
    documents/[id]/           detail: preview, edit, versi baru, klasifikasi, share
    api/documents/[id]/download/route.ts  unduhan aman + log aktivitas
    folders/ categories/ shared/ versions/ activity/ users/ storage/
    profile/ settings/
    components/layout/        Sidebar (gelap), Header (glass + search), MainLayout
    components/ui/FileIcon.tsx ikon berkas Lucide per tipe MIME
    context/AuthContext.tsx   sesi, profil, signIn/signUp/signOut, update profil
    lib/supabase/             client.ts (browser), server.ts (server, async cookies)
    lib/utils.ts              format ukuran/tanggal, validasi berkas, cn()
    middleware.ts             proteksi rute + refresh sesi
    types/index.ts            kontrak tipe data
supabase/
  migrations/ 001..006         skema, seed, trigger/fungsi, RLS, storage, status user
  functions/ document-classification, metadata-extraction, share-processing
```

---

## 5. Database (PostgreSQL via Supabase)

### 5.1 Tabel utama

| Tabel | Fungsi | Kolom penting |
|---|---|---|
| `profiles` | Profil pengguna (1 baris per user Auth) | `user_id` unik, `full_name`, `avatar_url`, `role` (admin/user), `is_active` |
| `categories` | Kategori dokumen | `name`, `description`, `color` |
| `folders` | Folder milik pengguna, bersarang via `parent_id` | `owner_id`, `name` |
| `documents` | Metadata dokumen | `file_path` (Storage), `file_name`, `file_size`, `mime_type`, `extension`, `owner_id`, `folder_id`, `category_id`, `current_version`, `is_deleted` (soft delete), `classification_status`, `classification_result` (jsonb) |
| `document_versions` | Setiap versi berkas | `version_number`, `file_path`, `file_size`, `mime_type`, `changed_by`, `change_summary` |
| `document_permissions` | Izin akses per pengguna per dokumen | `permission` (view/download/edit), `expires_at` |
| `shared_documents` | Riwayat berbagi + pencabutan | `shared_by`, `shared_with`, `permission`, `expires_at`, `revoked_at` |
| `activity_logs` | Audit trail | `user_id`, `action`, `entity_type`, `entity_id`, `metadata`, IP & user agent |

### 5.2 Migrasi (terdaftar & terpasang di production)

1. `001_initial_schema.sql` — tabel, foreign key, indeks, soft delete.
2. `002_seed_categories.sql` — kategori bawaan: Akademik, Administrasi, Keuangan,
   Laporan, Surat, `Lainnya`.
3. `003_triggers_functions.sql` — `handle_new_user` (buat profil otomatis saat
   registrasi), `update_updated_at_column`, `log_activity`, dan fungsi statistik
   (`get_activity_timeline`, `get_document_stats_by_category`, `get_storage_stats`).
4. `004_rls_policies.sql` — kebijakan RLS semua tabel (pemilik, penerima sharing,
   dan admin sesuai perannya).
5. `005_storage_policies.sql` — kebijakan bucket privat `documents`.
6. `006_add_profile_status.sql` — kolom `profiles.is_active` (aktif/nonaktif).

### 5.3 Storage

- Satu bucket privat bernama `documents`.
- Path berkas berbentuk `{profileId}/{timestamp}_{namaFile}`; salinan versi memakai
  sufiks `_v{n}` sebelum ekstensi.
- Berkas hanya dapat diakses melalui **signed URL** berumur pendek.

---

## 6. Edge Functions

| Fungsi | Peran |
|---|---|
| `document-classification` | Mengunduh berkas, mengekstrak teks sederhana, mencocokkan kata kunci ke 6 kategori, menyimpan `classification_status` + `classification_result` (kategori rekomendasi, keyakinan/confidence, kata kunci yang cocok), lalu mencatat log `classify`. Bila teks tidak dapat diekstrak (mis. pindai/gambar), status menjadi `skipped` dengan catatan penjelasan. |
| `metadata-extraction` | Ekstraksi metadata berkas (pendukung alur klasifikasi/metadata). |
| `share-processing` | Membuat/memperbarui baris `document_permissions` saat dokumen dibagikan dan mencatat log `share`. Menangani pelanggaran unik dengan memperbarui izin yang ada. |

Klasifikasi dipicu oleh aplikasi setiap selesai unggah berkas baru/versi baru
(`supabase.functions.invoke`), bukan oleh trigger database.

---

## 7. Fitur per Modul

### 7.1 Autentikasi & Otorisasi

- Registrasi email/password + nama lengkap; profil dibuat otomatis oleh trigger
  `handle_new_user`; pengguna baru selalu berperan `user`.
- Login email/password dengan sesi JWT (cookie); halaman terproteksi diarahkan
  middleware ke `/login?redirect=...` bila belum masuk, dan pengguna yang sudah
  masuk diarahkan keluar dari `/login` & `/register`.
- Logout membersihkan sesi dan mengarahkan ke `/login`.
- Lupa/reset kata sandi: tautan email mengarah ke `/reset-password` (meminta email,
  lalu mengatur kata sandi baru pada sesi recovery).
- Peran `admin` hanya dapat diberikan melalui halaman Manajemen User.
- Pengaman akun sendiri: admin tidak dapat mengubah peran atau menonaktifkan
  akunnya sendiri dari halaman user.
- Akun nonaktif (`is_active = false`) langsung dikeluarkan saat sesi dimuat.

### 7.2 Dashboard

- Kartu statistik: total dokumen, kategori, folder, storage terpakai, dan total
  user (khusus admin).
- Grafik dokumen per kategori (pie) dan aktivitas 7 hari terakhir (area chart).
  Bila belum ada aktivitas, halaman menampilkan keadaan kosong yang jujur
  (tidak ada data acak palsu).
- Daftar dokumen terbaru (klik menuju halaman detail) dan aktivitas terbaru.

### 7.3 Dokumen

- **Unggah** satu atau banyak berkas (PDF, DOCX, XLSX, PPTX, JPG, PNG, TXT;
  maks. 50MB per berkas) dengan indikator progres per berkas.
- Setelah unggah: berkas masuk Storage, tercatat sebagai dokumen + versi awal,
  aktivitas `upload` dicatat, lalu klasifikasi otomatis dipicu.
- **Pencarian & filter server-side**: kata kunci judul, kategori, folder
  (termasuk "Root"), format (MIME), nama pemilik, dan rentang tanggal unggah.
  Urutkan berdasarkan nama/tanggal/ukuran dan paginasi 20 baris.
- **Detail dokumen** (`/documents/[id]`):
  - Pratinjau PDF/teks (iframe) dan gambar; format lain menampilkan pesan + unduh.
  - Unduh melalui Route Handler: verifikasi sesi, cek dokumen (RLS), buat signed
    URL 5 menit, catat log `download`, lalu redirect.
  - Edit metadata: judul (rename), deskripsi, kategori, dan folder — perubahan
    judul dicatat sebagai aktivitas `rename`, lainnya `edit`.
  - Unggah versi baru: berkas disimpan sebagai versi berikutnya, versi lama tetap
    ada, klasifikasi dijalankan ulang, aktivitas `edit` dicatat.
  - Panel hasil klasifikasi (rekomendasi kategori, confidence %, kata kunci cocok)
    dengan tombol **Terima/Tolak** dan **Proses Ulang Klasifikasi**.
  - Berbagi ke pengguna lain (izin + kedaluwarsa) — lihat 7.6.
  - Tautan ke Riwayat Versi.
- **Hapus** bersifat lunak (`is_deleted = true`, `deleted_at` terisi) dan dicatat.

Dua tampilan daftar:

- **Dokumen Saya** (`/documents`): hanya milik pengguna (scope `mine` ditegakkan
  juga saat refetch di client).
- **Semua Dokumen** (`/documents/all`): semua yang dapat diakses sesuai RLS
  (milik sendiri + yang dibagikan kepadanya).

### 7.4 Folder

- Buat folder di root atau sebagai subfolder, ganti nama, jumlah subfolder dan
  dokumen per folder ditampilkan dari relasi nyata.
- Pohon folder dirender rekursif dengan indentasi.
- Nama duplikat pada lokasi yang sama ditolak (tidak peka huruf besar/kecil).
- Hapus folder: subfolder dipindahkan ke parent folder tersebut dan dokumennya
  dipindahkan ke root sebelum folder dihapus.

### 7.5 Kategori

- Lihat daftar kategori dengan warna dan jumlah dokumen per kategori.
- Tambah/ubah/hapus (tombol ditujukan untuk admin; penghapusan ditolak bila
  kategori masih memiliki dokumen).
- Enam kategori bawaan tersedia otomatis (seed migrasi 002).

### 7.6 Berbagi (Sharing)

- Pemilik membagikan dokumen ke pengguna terdaftar dengan izin
  **Lihat / Lihat & Unduh / Lihat, Unduh & Edit** dan opsional tanggal kedaluwarsa.
- Pembuatan mencatat `shared_documents` + `document_permissions` (via Edge
  Function `share-processing`, dengan penulisan langsung sebagai cadangan) dan
  log aktivitas `share`.
- Penerima melihat dokumen pada halaman **Dibagikan** (tab Diterima/Dikirim)
  dengan label izin dan masa berlaku.
- Pengirim dapat **mencabut** akses (`revoked_at`); aktivitas `revoke` tercatat.
- Tidak ada tautan publik permanen — akses selalu per pengguna terdaftar.

### 7.7 Riwayat Versi

- Setiap unggahan awal, versi baru, dan hasil restore tercatat sebagai baris
  `document_versions` dengan penomoran naik monoton.
- Daftar versi dengan waktu, ukuran, tipe, dan pengguna yang mengubah.
- **Unduh versi lama** melalui signed URL (60 detik).
- **Restore**: berkas versi lama disalin menjadi versi baru bernomor berikutnya,
  pointer dokumen diarahkan ke salinan tersebut, dan aktivitas `restore_version`
  dicatat. Salinan yang terunggah dibersihkan bila langkah berikutnya gagal,
  sehingga tidak ada berkas/file yatim yang tertinggal di tengah jalan.

### 7.8 Klasifikasi Cerdas (Keyword-based)

- Enam kategori target dengan daftar kata kunci Bahasa Indonesia/Inggris.
- Skor keyakinan dari proporsi kata kunci yang cocok (dinaikkan terukur, maks 1.0).
- Hasil disimpan sebagai `classification_result`:
  `{ recommended_category_id, confidence, keywords_matched[] }`.
- Pengguna meninjau: **Terima** (kategori dokumen langsung berubah),
  **Tolak** (hasil dihapus, status `skipped`), atau **Proses Ulang**.
- Berkas yang teksnya tidak dapat diekstrak ditandai `skipped` secara anggun,
  bukan gagal total.
- Desain modular: ekstraktor teks dan pencocok kata kunci terpisah sehingga dapat
  diganti ML/NLP kemudian tanpa mengubah kontrak data.

### 7.9 Log Aktivitas

- Mencatat masuk, unggah, unduh, edit, rename, hapus, buat/hapus folder, share,
  revoke, restore versi, klasifikasi, dan perubahan peran.
- Halaman Aktivitas mendukung filter aksi/entitas/rentang tanggal + paginasi.
- Log bersifat *append-only* bagi pengguna biasa (tidak ada UI ubah/hapus log).

### 7.10 Monitoring Storage

- Total dokumen, total storage, jumlah format, dan jumlah kategori.
- Grafik dokumen per format, storage per kategori, riwayat unggah 30 hari
  (sumbu ganda jumlah & ukuran), serta tabel detail per format/kategori.
- Admin melihat agregat seluruh sistem; pengguna biasa hanya miliknya.

### 7.11 Manajemen User (Admin)

- Cari pengguna berdasarkan nama, lihat peran dan tanggal terdaftar, status
  Aktif/Nonaktif.
- Ubah peran (`user` ⇄ `admin`) dengan konfirmasi dan log `role_change`.
- Aktifkan/nonaktifkan akun (pengaman: tidak dapat mengubah akun sendiri).

### 7.12 Profil & Pengaturan

- Profil: ubah nama lengkap; foto avatar dapat diunggah (gambar ≤ 5MB, disimpan
  di Storage dan ditampilkan via signed URL 1 jam); email tampil dari sesi auth;
  ubah kata sandi wajib memverifikasi kata sandi saat ini terlebih dahulu.
- Pengaturan: preferensi umum/notifikasi/tampilan disimpan per pengguna di
  penyimpanan lokal perangkat (`localStorage`) dan benar-benar termuat kembali.

---

## 8. Alur Bisnis End-to-End

**A. Registrasi sampai menjadi admin**

1. Pengguna mendaftar di `/register` → Supabase Auth membuat user → trigger
   `handle_new_user` membuat baris `profiles` berperan `user`.
2. Masuk di `/login` → middleware mengarahkan ke `/dashboard`.
3. Orang pertama menjadi admin dengan mengubah `profiles.role = 'admin'` miliknya
   sekali melalui Supabase Dashboard (SQL Editor), lalu ia dapat mengelola peran
   pengguna lain dari halaman Manajemen User.

**B. Unggah sampai terklasifikasi**

1. Di Dokumen → Unggah, berkas divalidasi (tipe + 50MB), diunggah ke Storage
   bucket `documents` pada path `{profileId}/{timestamp}_{nama}`.
2. Baris `documents` dibuat (status klasifikasi `pending`) + baris versi 1 +
   log aktivitas `upload`.
3. Aplikasi memanggil Edge Function `document-classification`:
   unduh berkas → ekstrak teks → cocokkan kata kunci → simpan hasil
   (`completed`/`skipped`/`failed`) → log `classify`.
4. Pemilik membuka detail dokumen, meninjau rekomendasi, lalu **Terima** atau
   **Tolak**, atau **Proses Ulang** bila perlu.

**C. Berbagi sampai dicabut**

1. Pemilik membuka detail dokumen → Bagikan → pilih pengguna, izin, masa berlaku.
2. `shared_documents` dan `document_permissions` tercatat; log `share` dibuat.
3. Penerima masuk → halaman Dibagikan/Dokumen Saya (sesuai RLS) → membuka detail,
   pratinjau sesuai izinnya (tanpa izin unduh, tombol unduh disembunyikan).
4. Pemilik mencabut akses di halaman Dibagikan (tab Dikirim) → `revoked_at` terisi
   dan log `revoke` tercatat; akses penerima berakhir.

**D. Edit, versi baru, dan restore**

1. Edit metadata di detail (judul/kategori/folder/deskripsi) → log `rename`/`edit`.
2. Unggah versi baru → berkas menjadi `_v{n+1}`, tercatat sebagai versi berikutnya,
   klasifikasi diulang.
3. Di Riwayat Versi, restore versi lama → disalin menjadi versi bernomor berikutnya
   dan pointer dokumen diperbarui; nomor versi tidak pernah mundur/bertabrakan.

**E. Pengawasan admin**

1. Dashboard & Monitoring Storage menunjukkan agregat sistem.
2. Log Aktivitas menjadi bukti audit semua aksi di atas.
3. Manajemen User mengubah peran / menonaktifkan akun bermasalah.

---

## 9. Keamanan

- RLS aktif pada seluruh tabel; bucket Storage privat.
- Berkas hanya keluar melalui signed URL berumur pendek (detail 1 jam,
  unduhan 5 menit, versi lama 60 detik).
- Route Handler unduhan memverifikasi sesi, menghormati RLS (dokumen yang tidak
  dapat dibaca pengguna menghasilkan 404), dan mencatat log `download`.
- `service_role` tidak ada di frontend (.env hanya berisi URL + anon key).
- Proteksi rute terpusat di middleware; proteksi peran juga ditegakkan pada query
  dan UI (mis. tombol unduh disembunyikan untuk izin `view`).
- Semua aksi sensitif masuk audit log.

---

## 10. UI/UX & Efek 3D

### Sistem desain ("arsip editorial premium", bukan template generik)

- Palet: **ink** (biru tinta sangat gelap) untuk sidebar/panel brand,
  **brass** (kuning keemasan lembut) sebagai aksen, **paper** (krem hangat)
  sebagai latar konten, dan biru primer yang konsisten untuk aksi.
- Tipografi: **Fraunces** (serif display) untuk judul & angka statistik,
  **Inter** untuk teks isi.
- Komponen: kartu rounded-2xl dengan shadow berlapis (`shadow-soft/lift/panel`),
  tombol primer gradien, input rounded-xl, badge, skeleton & animasi
  fade/slide/scale yang halus.

### Efek 3D yang konsisten

Satu sistem 3D dipakai di seluruh aplikasi, didefinisikan di `globals.css`:

- `.card-3d` — kartu dengan `perspective(1100px) rotateX(1.5deg)`, bayangan
  berlapis, dan transisi `cubic-bezier(0.22,1,0.36,1)`; saat hover kartu
  "terangkat" datar (rotateX 0, translateY -3px) dengan shadow lebih dalam.
- Anak kartu dapat naik ke lapisan Z (`[transform:translateZ(28px)]` pada ikon
  statistik dashboard) karena induk memakai `preserve-3d`.
- Panel brand login/register menampilkan tumpukan kartu dokumen 3D
  (`rotateX(14deg) rotateY(-18deg)` dengan lapisan `translateZ` negatif).
- `prefers-reduced-motion: reduce` menonaktifkan transform 3D demi aksesibilitas.
- Halaman auth memakai split-screen: panel brand gelap (desktop) + formulir
  di atas kartu 3D; versi mobile menampilkan logo + formulir terpusat.

### Keandalan render (perbaikan hydration)

Error *tree hydrated* yang sebelumnya muncul disebabkan atribut `fdprocessedid`
yang disuntikkan ekstensi password-manager ke `<input>` sebelum React melakukan
hydration. Perbaikannya di kode:

- `suppressHydrationWarning` pada `<html>` dan `<body>`.
- `suppressHydrationWarning` pada **seluruh** form control (52 elemen:
  input/select/textarea di semua halaman).
- `suppressHydrationWarning` pada elemen yang menampilkan waktu relatif
  (teks "x menit lalu" bergantung waktu & lokal).
- Tidak ada `Math.random`/`Date.now()` yang dipakai saat render (satu-satunya
  `Date.now()` berada di handler pembuatan path unggahan).

Catatan: bila di mesin demo masih muncul peringatan serupa akibat ekstensi lain
yang menyuntikkan atribut ke elemen non-formulir, solusinya menonaktifkan/
mengizinkan-pengecualian ekstensi tersebut untuk `localhost` — itu perilaku
ekstensi, bukan aplikasi. Hard refresh `Ctrl+F5` setelah memperbarui kode juga
disarankan saat pengembangan.

---

## 11. Cara Menjalankan

```bash
# 1) Dependensi
npm install

# 2) Pengembangan
npm run dev            # http://localhost:3000

# 3) Build produksi
npm run build
```

Prasyarat Supabase (satu kali):

```bash
npx supabase login
npx supabase link --project-ref <project-ref>
npx supabase db push --remote        # migrasi 001..006
npx supabase functions deploy        # document-classification, metadata-extraction, share-processing
```

Pengaturan di Supabase Dashboard:

- Authentication → URL Configuration: Site URL `http://localhost:3000`,
  Redirect URL `http://localhost:3000/**` (diperlukan untuk tautan reset password).
- Storage → bucket `documents` bersifat privat (kebijakan diatur migrasi 005).
- Jadikan admin pertama: Authentication → Users (buat user), lalu SQL Editor:
  `update public.profiles set role = 'admin' where ...` pada baris miliknya.

---

## 12. Skenario Demo yang Disarankan (untuk laporan/praktik)

1. **Registrasi & login** dua akun (A dan B); akun A dijadikan admin (langkah 11).
2. **Unggah** berkas `.txt` berisi kata kunci anggaran/laporan keuangan sebagai A.
3. Buka **detail dokumen**: tunjukkan pratinjau, panel klasifikasi (kategori
   Keuangan, confidence, kata kunci) → klik **Terima**.
4. **Bagikan** dokumen ke B dengan izin "Lihat & unduh" + masa berlaku.
5. Masuk sebagai B: dokumen muncul, pratinjau terlihat, unduh tercatat di
   **Log Aktivitas**; cabut akses dari sisi A lalu muat ulang sebagai B.
6. Sebagai A: **unggah versi baru**, buka **Riwayat Versi**, unduh versi lama,
   lalu **restore** versi 1 dan tunjukkan nomor versi menjadi berikutnya.
7. **Folder & kategori**: buat subfolder, pindahkan dokumen, tunjukkan jumlah
   dokumen per folder/kategori.
8. **Admin**: buka Manajemen User (ubah peran B), Monitoring Storage, dan
   Log Aktivitas (filter aksi `download`/`share`/`restore_version`).

---

## 13. Status Verifikasi (terakhir dijalankan)

- `npm run build` — **berhasil** (Next.js 15.5.29); rute yang terdaftar mencakup
  `/login`, `/register`, `/reset-password`, `/dashboard`, `/documents`,
  `/documents/all`, `/documents/[id]`, `/api/documents/[id]/download`
  (401 saat anonim, sesuai harapan), `/folders`, `/categories`, `/shared`,
  `/versions`, `/activity`, `/users`, `/storage`, `/profile`, `/settings`,
  dan `/_not-found`.
- Smoke test dev server: `/login`, `/register`, `/reset-password` → HTTP 200,
  kelas 3D (`card-3d`) ter-render; API unduhan tanpa sesi → HTTP 401.
- Migrasi `006_add_profile_status.sql` — **terpasang di production**
  (`supabase db push --remote --yes` setelah persetujuan pengguna).
- Seluruh form control terverifikasi memiliki `suppressHydrationWarning`
  (52 kontrol), dan tidak ada pemicu hydration lain di kode render.

Catatan kejujuran verifikasi: pengujian di atas adalah build + smoke test HTTP.
Pengujian end-to-end dengan data asli (unggah→klasifikasi→share→restore sebagai
pengguna nyata) tetap disarankan dilakukan sekali sebelum demo, karena bergantung
pada sesi Supabase dan akun yang dibuat manual.

---

## 14. Keterbatasan yang Diketahui

1. **Klasifikasi**: ekstraksi teks masih sederhana. PDF hasil pindai/gambar akan
   berstatus `skipped`; DOCX/XLSX/PPTX memakai ekstraksi teks kasar (belum parser
   khusus seperti pdf-parse/mammoth). Cukup untuk klasifikasi kata kunci, bukan OCR.
2. **Avatar**: foto profil ditampilkan dengan signed URL 1 jam (di halaman profil);
   sidebar/header tetap menampilkan inisial bermonogram.
3. **Tema pada Pengaturan**: preferensi tema tersimpan per perangkat; mode gelap
   global penuh belum diimplementasikan (aplikasi memang dirancang terang di atas
   paper dengan sidebar gelap yang konsisten).
4. **Pencarian pemilik** bergantung pada kebijakan RLS pembacaan `profiles`;
   bila kebijakan hanya mengizinkan profil sendiri, filter pemilik pada pengguna
   biasa dapat menghasilkan daftar kosong.
5. **Admin pertama** harus dibuat manual satu kali melalui SQL Editor (disengaja,
   agar registrasi publik tidak dapat mengambil alih peran admin).
6. Pagination memakai offset (range); benar dan stabil untuk skala laporan ini,
   dapat ditingkatkan ke cursor-based bila data membesar.

---

## 15. Pemetaan Kebutuhan (ringkas)

| Area kebutuhan | Status di aplikasi |
|---|---|
| Autentikasi, sesi JWT, rute terproteksi, peran | Terpenuhi (termasuk reset password & anti-ubah-peran-sendiri) |
| Dashboard statistik & grafik | Terpenuhi |
| Dokumen: unggah, unduh aman, pratinjau, rename/edit, soft delete, pindah folder, ganti kategori | Terpenuhi |
| Filter kategori/folder/format/pemilik/tanggal, urut, paginasi, validasi tipe & 50MB | Terpenuhi, server-side |
| Folder bersarang, tree, anti duplikat, hapus aman | Terpenuhi |
| Kategori + 6 bawaan + hitung dokumen | Terpenuhi |
| Versi: simpan otomatis saat update berkas, daftar, unduh lama, restore | Terpenuhi |
| Sharing per pengguna, izin view/download/edit, kedaluwarsa, revoke, tanpa tautan publik | Terpenuhi |
| Manajemen user admin: peran, aktif/nonaktif, log | Terpenuhi |
| Log aktivitas lengkap & immutable | Terpenuhi |
| Klasifikasi kata kunci + simpan hasil + tinjau terima/tolak + tangani non-extractable | Terpenuhi (ekstraksi sederhana) |
| Monitoring storage per format/kategori/riwayat | Terpenuhi |
| NFR keamanan (RLS, Storage policy, signed URL, audit) | Terpenuhi |
