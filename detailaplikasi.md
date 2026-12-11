<!--
  PETUNJUK PENGISIAN (hapus komentar ini sebelum dikumpulkan):
  1. Ganti seluruh teks dalam [kurung siku] dengan data kelompok Anda
     (nama anggota, NIM, program studi, fakultas/universitas, kota, tahun).
  2. Sisipkan tangkapan layar (screenshot) aplikasi pada posisi bertanda
     [Gambar ...] lalu perbarui keterangan gambar di bawahnya.
  3. Salin isi berkas ini ke Microsoft Word / Google Docs bila dosen meminta
     format .docx, atau konversikan langsung ke PDF.
-->

**LAPORAN PROYEK PRAKTIKUM**

**RANCANG BANGUN SISTEM MANAJEMEN DOKUMEN BERBASIS CLOUD**
**DENGAN KLASIFIKASI OTOMATIS BERBASIS KATA KUNCI**

**(INTELLIGENT CLOUD DOCUMENT MANAGEMENT SYSTEM — DocManager)**

Mata Kuliah : Cloud Computing
Dosen Pengampu : [Nama Dosen Pengampu, gelar]

Disusun oleh:

| No | Nama Anggota | NIM |
|---|---|---|
| 1 | [Nama Anggota 1] | [NIM Anggota 1] |
| 2 | [Nama Anggota 2] | [NIM Anggota 2] |
| 3 | [Nama Anggota 3] | [NIM Anggota 3] |
| 4 | [Nama Anggota 4] | [NIM Anggota 4] |
| 5 | [Nama Anggota 5] | [NIM Anggota 5] |

Program Studi [Program Studi]
Fakultas [Fakultas]
[Nama Universitas]
[Kota]
2026

---

## LEMBAR PENGESAHAN

| | |
|---|---|
| Judul | Rancang Bangun Sistem Manajemen Dokumen Berbasis Cloud dengan Klasifikasi Otomatis Berbasis Kata Kunci (Intelligent Cloud Document Management System — DocManager) |
| Mata Kuliah | Cloud Computing |
| Kelompok | [Nomor / Nama Kelompok] |
| Anggota | [Nama Anggota 1], [Nama Anggota 2], [Nama Anggota 3], [dst.] |

[Kota], [Tanggal Bulan Tahun]

Mengetahui,
Dosen Pengampu Mata Kuliah Cloud Computing

&nbsp;

&nbsp;

**[Nama Dosen Pengampu, gelar]**
NIDN. [Nomor Induk Dosen]

---

## KATA PENGANTAR

Puji syukur penulis panjatkan kehadirat Tuhan Yang Maha Esa, karena atas berkat
dan rahmat-Nya laporan proyek praktikum mata kuliah Cloud Computing ini dapat
diselesaikan. Laporan ini disusun untuk memenuhi tugas proyek praktikum yang
berupa rancang bangun aplikasi **Intelligent Cloud Document Management System
(DocManager)**, yaitu sistem manajemen dokumen yang berjalan sepenuhnya di atas
layanan cloud dan dilengkapi fitur klasifikasi otomatis berbasis kata kunci.

Dalam penyusunan laporan ini, penulis memperoleh bimbingan dan arahan dari
[Bapak/Ibu Nama Dosen] selaku dosen pengampu, serta bantuan dari berbagai pihak.
Penulis mengucapkan terima kasih kepada semua pihak yang telah membantu.
Penulis menyadari laporan ini masih jauh dari sempurna, sehingga kritik dan
saran yang bersifat membangun sangat penulis harapkan demi perbaikan di masa
mendatang.

[Kota], [Tanggal Bulan Tahun]

Hormat penulis,

**[Nama Anggota 1]**

---

## DAFTAR ISI

- LEMBAR PENGESAHAN
- KATA PENGANTAR
- DAFTAR ISI
- ABSTRAK
- BAB I PENDAHULUAN
  - 1.1 Latar Belakang
  - 1.2 Rumusan Masalah
  - 1.3 Tujuan Penulisan
  - 1.4 Batasan Masalah
  - 1.5 Manfaat Penulisan
- BAB II LANDASAN TEORI
  - 2.1 Pengertian Cloud Computing
  - 2.2 Karakteristik Esensial Cloud Computing
  - 2.3 Model Layanan Cloud (IaaS, PaaS, SaaS)
  - 2.4 Model Deployment Cloud
  - 2.5 Serverless Computing dan Backend-as-a-Service (BaaS)
  - 2.6 Penyimpanan Objek dan Signed URL
  - 2.7 Basis Data Relasional dan Row-Level Security
  - 2.8 Autentikasi Berbasis Token (JWT)
  - 2.9 Klasifikasi Dokumen Berbasis Kata Kunci
  - 2.10 Teknologi Pendukung
- BAB III ANALISIS DAN PERANCANGAN SISTEM
  - 3.1 Analisis Kebutuhan Fungsional
  - 3.2 Analisis Kebutuhan Non-Fungsional
  - 3.3 Arsitektur Sistem
  - 3.4 Perancangan Basis Data
  - 3.5 Alur Bisnis Sistem
  - 3.6 Perancangan Antarmuka
  - 3.7 Keamanan Sistem
- BAB IV IMPLEMENTASI
  - 4.1 Lingkungan Pengembangan
  - 4.2 Implementasi Layanan Cloud (Supabase)
  - 4.3 Implementasi Edge Functions
  - 4.4 Implementasi Aplikasi Frontend
  - 4.5 Implementasi Klasifikasi Otomatis
  - 4.6 Hasil Antarmuka Pengguna
  - 4.7 Cara Menjalankan Aplikasi
- BAB V PENGUJIAN
  - 5.1 Metode Pengujian
  - 5.2 Hasil Pengujian
  - 5.3 Pemetaan Kebutuhan terhadap Fitur
  - 5.4 Kendala dan Solusi
- BAB VI PENUTUP
  - 6.1 Kesimpulan
  - 6.2 Saran
- DAFTAR PUSTAKA
- LAMPIRAN

---

## ABSTRAK

Pengelolaan dokumen dalam organisasi umumnya masih dilakukan secara manual
maupun pada penyimpanan lokal yang terbatas, sulit diakses dari mana saja,
tidak memiliki kontrol versi, serta tidak menyediakan jejak audit yang jelas.
Laporan ini membahas rancang bangun **DocManager (Intelligent Cloud Document
Management System)**, aplikasi manajemen dokumen yang dibangun menggunakan
paradigma komputasi awan (*cloud computing*). Aplikasi dikembangkan dengan
*framework* Next.js dan TypeScript pada sisi frontend, sedangkan seluruh
backend berjalan di atas layanan cloud Supabase yang menyediakan basis data
PostgreSQL, autentikasi pengguna, penyimpanan objek (*object storage*), dan
*Edge Functions* berbasis serverless. Sistem menyediakan autentikasi berperan
(admin dan pengguna), dashboard statistik, pengelolaan dokumen dengan
pencarian dan filter sisi server, folder bersarang, kategori, riwayat versi
dengan pemulihan, berbagi dokumen per pengguna dengan izin dan masa berlaku,
log aktivitas sebagai audit trail, manajemen pengguna, serta monitoring
penggunaan storage. Keamanan ditegakkan melalui Row-Level Security pada basis
data, bucket penyimpanan privat, dan signed URL berdurasi pendek. Selain itu,
sistem dilengkapi klasifikasi dokumen otomatis berbasis kata kunci yang
dijalankan oleh Edge Function serverless sesaat setelah berkas diunggah,
dengan peninjauan terima/tolak oleh pengguna. Hasil pengujian menunjukkan
build produksi berhasil, seluruh migrasi basis data telah diterapkan pada
layanan cloud produksi, dan smoke test pada seluruh rute utama memperoleh
kode status yang sesuai.

**Kata kunci:** cloud computing, manajemen dokumen, Supabase, PostgreSQL,
Row-Level Security, serverless, klasifikasi dokumen.

---

# BAB I PENDAHULUAN

## 1.1 Latar Belakang

Perkembangan teknologi informasi telah mengubah cara organisasi mengelola
dokumen. Dokumen yang sebelumnya berbentuk kertas kini sebagian besar telah
beralih menjadi berkas digital (PDF, DOCX, XLSX, dan media gambar). Namun,
pengelolaan berkas digital pada komputer lokal tetap menimbulkan berbagai
permasalahan, di antaranya:

1. Berkas hanya dapat diakses dari perangkat tempat penyimpanan, sehingga
   menyulitkan kolaborasi dan pekerjaan jarak jauh.
2. Risiko kehilangan data yang tinggi apabila perangkat rusak, hilang, atau
   terinfeksi malware.
3. Tidak adanya kontrol versi sehingga sulit mengetahui perubahan terakhir
   yang sah dari suatu dokumen.
4. Tidak adanya jejak audit (*audit trail*) mengenai siapa mengunggah,
   mengubah, mengunduh, atau membagikan suatu dokumen.
5. Pembagian berkas dilakukan melalui cara yang tidak terkontrol, misalnya
   tautan publik tanpa batas waktu.
6. Biaya dan kompleksitas pemeliharaan server sendiri bagi organisasi kecil.

*Cloud computing* menawarkan solusi atas permasalahan tersebut. Berdasarkan
definisi National Institute of Standards and Technology (NIST), komputasi awan
adalah model yang memungkinkan akses jaringan di mana-mana (*ubiquitous*),
nyaman (*convenient*), dan *on-demand* terhadap kumpulan sumber daya komputasi
yang dapat dikonfigurasi bersama (jaringan, server, penyimpanan, aplikasi, dan
layanan) yang dapat disediakan dan dilepas dengan cepat dengan usaha manajemen
minimal atau interaksi dengan penyedia layanan (Mell & Grance, 2011). Dengan
model ini, organisasi tidak perlu membangun dan memelihara infrastruktur
fisik sendiri; sumber daya disediakan oleh penyedia layanan cloud dan dibayar
sesuai penggunaan (*measured service*).

Berdasarkan latar belakang tersebut, penulis merancang dan membangun
**DocManager (Intelligent Cloud Document Management System)**, yaitu aplikasi
manajemen dokumen berbasis cloud yang memanfaatkan layanan cloud modern berupa
*Backend-as-a-Service* (BaaS) — Supabase — dengan basis data PostgreSQL,
autentikasi, penyimpanan objek privat, dan fungsi serverless (Edge Functions).
Aplikasi ini juga dilengkapi kecerdasan sederhana berupa klasifikasi dokumen
otomatis berbasis kata kunci untuk membantu pengkategorian dokumen secara
konsisten.

## 1.2 Rumusan Masalah

Berdasarkan latar belakang di atas, permasalahan yang dibahas dalam laporan ini
adalah:

1. Bagaimana merancang sistem manajemen dokumen yang berjalan sepenuhnya di
   atas layanan cloud tanpa membangun server dan basis data lokal?
2. Bagaimana menjamin keamanan dan isolasi data antar pengguna pada layanan
   cloud yang digunakan bersama (*multi-tenant*)?
3. Bagaimana menyediakan fitur manajemen dokumen yang lengkap, meliputi
   pengunggahan, pencarian, pengelolaan folder dan kategori, kontrol versi,
   serta berbagi dokumen yang terkontrol?
4. Bagaimana menerapkan klasifikasi dokumen otomatis pada infrastruktur
   serverless?
5. Bagaimana membuktikan bahwa aplikasi yang dibangun berfungsi dengan benar
   melalui pengujian build dan smoke test?

## 1.3 Tujuan Penulisan

Sesuai dengan rumusan masalah di atas, tujuan penulisan laporan ini adalah:

1. Merancang dan membangun aplikasi manajemen dokumen berbasis cloud
   (DocManager) menggunakan layanan cloud Supabase dan framework Next.js.
2. Menerapkan mekanisme keamanan cloud yang tepat, yaitu Row-Level Security
   pada basis data, bucket penyimpanan privat, dan signed URL berdurasi
   pendek.
3. Mengimplementasikan fitur inti manajemen dokumen: autentikasi berperan,
   dashboard, folder bersarang, kategori, pencarian dan filter sisi server,
   riwayat versi, berbagi dokumen, log aktivitas, manajemen pengguna, dan
   monitoring storage.
4. Mengimplementasikan klasifikasi dokumen otomatis berbasis kata kunci yang
   berjalan sebagai Edge Function serverless.
5. Melakukan pengujian terhadap aplikasi dan mendokumentasikan hasil pengujian
   serta kendala yang dihadapi beserta solusinya.

## 1.4 Batasan Masalah

Agar pembahasan tetap terfokus, laporan ini dibatasi pada hal-hal berikut:

1. Aplikasi dibangun menggunakan satu penyedia layanan cloud, yaitu Supabase
   Cloud (basis data PostgreSQL terkelola, Auth, Storage, dan Edge Functions).
   Frontend dikembangkan dan diuji pada lingkungan lokal, namun siap
   dideploy ke layanan hosting aplikasi modern (misalnya Vercel).
2. Klasifikasi otomatis menggunakan metode pencocokan kata kunci (*keyword
   matching*) terhadap teks yang dapat diekstrak dari berkas; pemindaian OCR
   (*Optical Character Recognition*) untuk dokumen hasil pindai/gambar tidak
   termasuk dalam cakupan.
3. Jenis berkas yang didukung dibatasi pada PDF, DOCX, XLSX, PPTX, JPG, PNG,
   dan TXT dengan ukuran maksimum 50 MB per berkas.
4. Berbagi dokumen hanya dilakukan per pengguna terdaftar; tautan publik
   tidak didukung demi keamanan.
5. Pengujian dilakukan melalui pemeriksaan tipe (TypeScript), build produksi,
   dan smoke test HTTP terhadap rute utama; pengujian beban tidak dilakukan.

## 1.5 Manfaat Penulisan

Penulisan laporan ini diharapkan memberikan manfaat sebagai berikut:

1. **Bagi penulis**: memahami penerapan nyata konsep cloud computing, meliputi
   model layanan SaaS/PaaS, serverless, penyimpanan objek, dan keamanan data
   multi-tenant pada layanan cloud.
2. **Bagi pembaca**: menjadi referensi rancang bangun aplikasi berbasis cloud
   menggunakan pendekatan *Backend-as-a-Service* tanpa mengelola infrastruktur
   sendiri.
3. **Bagi organisasi pengguna**: memperoleh gambaran sistem manajemen dokumen
   yang aman, dapat diakses dari mana saja, memiliki kontrol versi dan jejak
   audit, serta dapat dikembangkan lebih lanjut.

---

# BAB II LANDASAN TEORI

## 2.1 Pengertian Cloud Computing

Cloud computing (komputasi awan) merupakan paradigma penyediaan layanan
komputasi melalui jaringan internet, di mana sumber daya seperti server,
penyimpanan, basis data, jaringan, perangkat lunak, dan analitik disediakan
oleh penyedia layanan (*cloud provider*) dan dapat digunakan oleh pelanggan
secara *on-demand*.

Armbrust et al. (2010) dalam laporan UC Berkeley menjelaskan bahwa cloud
computing mencakup aplikasi yang disediakan sebagai layanan melalui internet
serta perangkat keras dan perangkat lunak pada pusat data yang digunakan untuk
menyediakan layanan tersebut. Keuntungan utama yang ditekankan adalah
menghilangkan kebutuhan investasi awal (*upfront spending*) untuk membangun
infrastruktur sendiri dan menggantinya dengan biaya operasional sesuai
penggunaan, kemampuan skalabilitas seolah tanpa batas (*infinite capacity*),
serta pembayaran sesuai yang digunakan (*pay as you go*).

## 2.2 Karakteristik Esensial Cloud Computing

NIST (Mell & Grance, 2011) mendefinisikan lima karakteristik esensial cloud
computing. Tabel 2.1 memetakan kelima karakteristik tersebut terhadap
penerapannya pada aplikasi yang dibangun.

**Tabel 2.1 Pemetaan Karakteristik Cloud Computing pada Aplikasi**

| Karakteristik (NIST) | Pengertian Singkat | Penerapan pada DocManager |
|---|---|---|
| *On-demand self-service* | Pengguna dapat menyediakan sumber daya secara mandiri tanpa interaksi manusia dengan penyedia layanan | Pengguna mendaftar dan memperoleh ruang penyimpanan dokumen secara mandiri; sumber daya basis data, storage, dan fungsi serverless disediakan otomatis oleh Supabase |
| *Broad network access* | Akses melalui jaringan menggunakan antarmuka standar (browser) | Aplikasi diakses melalui browser dari perangkat apa pun selama terhubung ke internet |
| *Resource pooling* | Sumber daya penyedia digabung dan melayani banyak pelanggan (multi-tenant) dengan isolasi | Satu proyek PostgreSQL dan satu bucket storage melayani seluruh pengguna, diisolasi oleh Row-Level Security dan kebijakan bucket |
| *Rapid elasticity* | Kapasitas dapat diperluas/menciut secara cepat dan elastis | Infrastruktur Supabase Cloud dapat diskalakan mengikuti pertumbuhan data; halaman Monitoring Storage memperlihatkan pemakaian aktual |
| *Measured service* | Pemakaian sumber daya diukur dan dapat dimonitor | Halaman Monitoring Storage menampilkan total dokumen, total bytes terpakai, serta rincian per format dan kategori |

## 2.3 Model Layanan Cloud (IaaS, PaaS, SaaS)

Cloud computing umumnya dikategorikan ke dalam tiga model layanan:

1. **IaaS (*Infrastructure as a Service*)** — penyedia menyediakan infrastruktur
   virtual (mesin virtual, jaringan, storage blok). Pengguna mengelola sistem
   operasi hingga aplikasi.
2. **PaaS (*Platform as a Service*)** — penyedia menyediakan platform lengkap
   (runtime, basis data, middleware) sehingga pengguna cukup mengembangkan dan
   menjalankan aplikasi.
3. **SaaS (*Software as a Service*)** — aplikasi jadi yang digunakan langsung
   oleh pengguna akhir melalui browser.

Aplikasi DocManager merupakan **SaaS** bagi penggunanya. Untuk
membangunkannya, penulis memanfaatkan layanan yang setara **PaaS/BaaS** dari
Supabase, yaitu platform backend terkelola (PostgreSQL, autentikasi,
penyimpanan objek, dan fungsi serverless) sehingga penulis tidak perlu
mengelola server maupun memasang basis data sendiri. Peta model layanan ini
dirangkum pada Tabel 2.2.

**Tabel 2.2 Model Layanan yang Digunakan**

| Lapisan | Model | Contoh pada Proyek |
|---|---|---|
| Aplikasi DocManager | SaaS | Digunakan oleh admin dan pengguna organisasi melalui browser |
| Backend Supabase | PaaS/BaaS | PostgreSQL terkelola, Auth, Storage, Edge Functions |
| Infrastruktur fisik | IaaS (di balik layar) | Dikelola sepenuhnya oleh penyedia cloud |

## 2.4 Model Deployment Cloud

Berdasarkan kepemilikan dan aksesnya, cloud dibagi menjadi cloud publik,
cloud privat, dan cloud komunitas/hibrida. DocManager menggunakan model
**cloud publik** karena berjalan pada layanan Supabase Cloud yang tersedia
untuk publik dengan sumber daya yang dipakai bersama pelanggan lain namun
terisolasi secara logis. Model ini dipilih karena biaya awal yang rendah,
kemudahan provisioning, dan kesesuaian dengan kebutuhan proyek praktikum.

## 2.5 Serverless Computing dan Backend-as-a-Service (BaaS)

*Serverless computing* adalah model di mana penyedia cloud mengelola
penyediaan dan penskalaan server secara otomatis; pengembang hanya menuliskan
potongan kode (fungsi) yang dijalankan sebagai peristiwa (*event-driven*) dan
hanya membayar durasi eksekusi. Keuntungannya meliputi tidak adanya server
yang perlu dikelola, penskalaan otomatis, dan biaya awal nol saat tidak ada
permintaan.

Supabase Edge Functions merupakan implementasi serverless berbasis runtime
Deno. Pada proyek ini Edge Functions digunakan untuk klasifikasi dokumen,
ekstraksi metadata, dan pemrosesan berbagi dokumen (lihat subbab 4.3).
Sementara itu, pendekatan *Backend-as-a-Service* (BaaS) menyediakan layanan
backend siap pakai — basis data, autentikasi, penyimpanan berkas, dan API —
sehingga pengembang frontend berfokus pada logika aplikasi.

## 2.6 Penyimpanan Objek dan Signed URL

Penyimpanan objek (*object storage*) menyimpan data sebagai objek dalam
bucket, bukan sebagai berkas pada sistem berkas hierarkis konvensional.
Layanan ini dirancang untuk data tidak terstruktur seperti berkas dokumen dan
gambar. Karena bucket dapat bersifat privat, akses berkas dikendalikan melalui
URL bertanda tangan (*signed URL*) yang diterbitkan oleh server untuk jangka
waktu terbatas. Penerapan ini memastikan berkas tidak dapat diakses tanpa
autentikasi dan hanya melalui tautan berumur pendek.

Pada DocManager, seluruh berkas disimpan pada satu bucket privat bernama
`documents`. Berkas hanya dapat dipratinjau atau diunduh melalui signed URL
(1 jam untuk pratinjau detail, 5 menit untuk unduhan, 60 detik untuk versi
lama).

## 2.7 Basis Data Relasional dan Row-Level Security

PostgreSQL adalah sistem basis data relasional objek-objek yang andal dan
mendukung fitur-fitur modern seperti tipe JSONB, indeks, trigger, dan fungsi
tersimpan yang digunakan pada proyek ini. Salah satu fitur keamanan penting
PostgreSQL adalah *Row-Level Security* (RLS), yaitu mekanisme di mana
kebijakan (policy) menentukan baris mana saja yang dapat dibaca, diubah, atau
dihapus oleh suatu peran/koneksi. RLS sangat sesuai untuk aplikasi
multi-tenant berbasis cloud karena isolasi data ditegakkan langsung oleh
basis data, bukan hanya oleh kode aplikasi.

Pada DocManager, RLS diterapkan pada seluruh tabel sehingga pengguna hanya
dapat mengakses dokumen miliknya sendiri dan dokumen yang dibagikan kepadanya,
sedangkan admin dapat mengakses seluruh data untuk keperluan pengelolaan.

## 2.8 Autentikasi Berbasis Token (JWT)

Autentikasi modern pada aplikasi web umumnya menggunakan token bertanda
tangan, misalnya JSON Web Token (JWT). Setelah pengguna masuk, server
menerbitkan token akses yang disertakan pada setiap permintaan berikutnya;
sisi server memverifikasi tanda tangan token untuk memastikan keaslian
pengguna. Supabase Auth mengelola proses ini: kredensial diverifikasi,
kata sandi disimpan dalam bentuk hash oleh layanan, dan sesi pengguna
disimpan pada cookie oleh aplikasi.

## 2.9 Klasifikasi Dokumen Berbasis Kata Kunci

Klasifikasi dokumen adalah proses menetapkan kategori pada suatu dokumen
berdasarkan isinya. Metode paling sederhana adalah pencocokan kata kunci
(*keyword matching*): setiap kategori didefinisikan dengan sekumpulan kata
kunci; teks dokumen dicocokkan dengan kata kunci tersebut, kategori dengan
kecocokan terbanyak direkomendasikan beserta tingkat keyakinan (*confidence*).
Metode ini tidak memerlukan pelatihan model, dapat dijelaskan (*explainable*)
karena kata kunci yang cocok dapat ditampilkan kepada pengguna, dan cocok
sebagai tahap awal menuju teknik NLP/lanjutan seperti OCR dan pembelajaran
mesin.

## 2.10 Teknologi Pendukung

Teknologi pendukung yang digunakan dalam pembangunan aplikasi adalah sebagai
berikut:

1. **Next.js (App Router) dan React** — framework pengembangan web dengan
   *Server Components* untuk pengambilan data awal di server dan *Client
   Components* untuk interaktivitas.
2. **TypeScript** — bahasa dengan pengetikan statis untuk mengurangi kesalahan
   pada tahap kompilasi.
3. **Tailwind CSS** — kerangka CSS berbasis utilitas untuk membangun antarmuka
   yang konsisten dan responsif.
4. **Recharts** — pustaka grafik untuk dashboard dan monitoring storage.
5. **Supabase (PostgreSQL, Auth, Storage, Edge Functions, CLI)** — layanan
   cloud backend yang digunakan sebagai platform.
6. **Lucide** — pustaka ikon vektor untuk antarmuka.

---

# BAB III ANALISIS DAN PERANCANGAN SISTEM

## 3.1 Analisis Kebutuhan Fungsional

Kebutuhan fungsional sistem dirumuskan berdasarkan problematika pada subbab
1.1. Kebutuhan utama meliputi:

**Tabel 3.1 Kebutuhan Fungsional**

| Kode | Kebutuhan | Keterangan |
|---|---|---|
| FR-AUTH | Registrasi, login, logout, dan reset kata sandi | Peran: admin dan pengguna |
| FR-DASH | Dashboard statistik | Total dokumen, kategori, folder, storage, grafik kategori dan aktivitas |
| FR-DOC | Pengelolaan dokumen | Unggah banyak berkas, pratinjau, unduh aman, edit metadata, hapus lunak |
| FR-SRCH | Pencarian dan filter sisi server | Kata kunci, kategori, folder, format, pemilik, rentang tanggal; urut dan paginasi |
| FR-FOL | Folder bersarang | Buat, ubah nama, subfolder, hitung dokumen, hapus aman |
| FR-CAT | Kategori | 6 kategori bawaan; kelola oleh admin; semua pengguna dapat melihat |
| FR-VER | Riwayat versi | Versi otomatis saat unggah baru, unduh versi lama, restore menjadi versi baru |
| FR-SHR | Berbagi dokumen | Per pengguna dengan izin lihat/unduh/edit, masa berlaku, pencabutan |
| FR-USR | Manajemen pengguna (admin) | Ubah peran, aktif/nonaktifkan akun |
| FR-LOG | Log aktivitas | Audit trail seluruh aksi penting |
| FR-CLS | Klasifikasi otomatis | Rekomendasi kategori dari kata kunci isi dokumen, tinjau terima/tolak |
| FR-STO | Monitoring storage | Agregat per format, kategori, dan riwayat unggah |

## 3.2 Analisis Kebutuhan Non-Fungsional

1. **Keamanan**: isolasi data per pengguna (RLS), bucket privat, signed URL
   berumur pendek, tidak ada kunci `service_role` pada frontend, dan audit log.
2. **Ketersediaan akses**: aplikasi dapat diakses melalui browser dari
   perangkat mana pun selama terhubung ke internet (karakteristik *broad
   network access*).
3. **Skalabilitas**: pencarian, filter, dan paginasi dilakukan di sisi server
   (PostgreSQL) agar tetap efisien seiring bertambahnya dokumen.
4. **Kemudahan penggunaan**: antarmuka responsif (desktop dan mobile),
   konsisten, dengan umpan balik visual (toast dan dialog konfirmasi).
5. **Konsistensi data**: nomor versi selalu naik monoton; penghapusan dokumen
   bersifat lunak (*soft delete*) agar data tidak hilang secara permanen
   tanpa jejak.

## 3.3 Arsitektur Sistem

Arsitektur DocManager mengikuti pola aplikasi web modern yang berjalan di atas
backend cloud terkelola. Gambar 3.1 menunjukkan arsitektur sistem.

```
Browser (Next.js App Router)
  |
  |-- Server Components ............ mengambil data awal (initialData) + signed URL
  |-- Client Components ............ interaksi: filter, modal, upload, grafik
  |-- Route Handler /api/documents/[id]/download
  |      -> verifikasi sesi -> catat log download -> redirect signed URL (5 menit)
  |-- Middleware ................... refresh sesi + proteksi rute
  |
Supabase Cloud (PaaS/BaaS)
  |-- PostgreSQL + RLS ............. profiles, categories, folders, documents,
  |                                  document_versions, document_permissions,
  |                                  shared_documents, activity_logs
  |-- Storage bucket "documents" ... berkas privat (akses hanya via signed URL)
  |-- Auth ......................... email/password + JWT session cookie
  |-- Edge Functions (serverless) .. document-classification, metadata-extraction,
  |                                  share-processing
```

**Gambar 3.1 Arsitektur Sistem DocManager**

Prinsip perancangan yang diterapkan:

1. **Satu kebenaran di server**: pencarian, filter, dan paginasi dijalankan
   sebagai query PostgreSQL, bukan hanya penyaringan di browser.
2. **Keamanan berlapis**: RLS pada basis data + kebijakan bucket Storage +
   signed URL berdurasi pendek + guard halaman pada middleware dan antarmuka.
3. **Audit bersifat append-only**: aktivitas dicatat melalui fungsi
   `log_activity` dan tidak dapat diubah oleh pengguna biasa.
4. **Konsistensi versi**: nomor versi selalu naik monoton; restore membuat
   versi baru, bukan menimpa sejarah.

## 3.4 Perancangan Basis Data

Basis data menggunakan PostgreSQL terkelola Supabase dengan delapan tabel
utama. Tabel 3.2 merangkum perancangan tabel beserta kolom pentingnya.

**Tabel 3.2 Rancangan Tabel Basis Data**

| Tabel | Fungsi | Kolom Penting |
|---|---|---|
| `profiles` | Profil pengguna (1 baris per user Auth) | `user_id` unik, `full_name`, `avatar_url`, `role` (admin/user), `is_active` |
| `categories` | Kategori dokumen | `name`, `description`, `color` |
| `folders` | Folder milik pengguna, bersarang via `parent_id` | `owner_id`, `name` |
| `documents` | Metadata dokumen | `file_path` (Storage), `file_name`, `file_size`, `mime_type`, `extension`, `owner_id`, `folder_id`, `category_id`, `current_version`, `is_deleted` (soft delete), `classification_status`, `classification_result` (jsonb) |
| `document_versions` | Setiap versi berkas | `version_number`, `file_path`, `file_size`, `mime_type`, `changed_by`, `change_summary` |
| `document_permissions` | Izin akses per pengguna per dokumen | `permission` (view/download/edit), `expires_at` |
| `shared_documents` | Riwayat berbagi + pencabutan | `shared_by`, `shared_with`, `permission`, `expires_at`, `revoked_at` |
| `activity_logs` | Audit trail | `user_id`, `action`, `entity_type`, `entity_id`, `metadata`, IP & user agent |

Relasi antar tabel: `profiles` memiliki banyak `folders` dan `documents`;
`documents` merujuk ke satu `category` dan satu `folder` (opsional), memiliki
banyak `document_versions`, `document_permissions`, dan `shared_documents`;
seluruh aktivitas tercatat pada `activity_logs`.

Skema dibuat melalui dua belas berkas migrasi SQL yang dikelola dengan Supabase CLI
dan diterapkan ke cloud production:

1. `001_initial_schema.sql` — tabel, foreign key, indeks, soft delete.
2. `002_seed_categories.sql` — kategori bawaan: Akademik, Administrasi,
   Keuangan, Laporan, Surat, dan Lainnya.
3. `003_triggers_functions.sql` — trigger pembuatan profil otomatis,
   pembaruan `updated_at`, fungsi `log_activity`, dan fungsi statistik
   (`get_activity_timeline`, `get_document_stats_by_category`,
   `get_storage_stats`).
4. `004_rls_policies.sql` — kebijakan RLS seluruh tabel.
5. `005_storage_policies.sql` — kebijakan bucket privat `documents`.
6. `006_add_profile_status.sql` — kolom `profiles.is_active`.
7. `007_fix_rls_recursion.sql` — perbaikan rekursi tak berujung (42P17) pada
   policy `documents`/`document_permissions` melalui fungsi helper
   SECURITY DEFINER (`current_profile_id()`, `is_admin()`,
   `owns_document()`, `has_doc_access()`).
8. `008_fix_storage_policies.sql` — penyelarasan policy Storage dengan path
   aplikasi (`{profiles.id}/...`).
9. `009_shared_storage_access.sql` — akses baca Storage untuk penerima
   sharing agar dapat membuat signed URL.
10. `011_allow_soft_delete.sql` — mengizinkan pemilik membaca baris yang
    sudah di-soft-delete agar aksi hapus (UPDATE `is_deleted`) lolos
    pemeriksaan RLS. (Nomor 010 adalah migrasi diagnostik sementara yang
    langsung dibersihkan oleh 011.)
11. `012_fix_revoke_and_profile_lock.sql` — perbaikan keamanan hasil audit:
    kolom `updated_at` pada `shared_documents` (trigger 003 sebelumnya
    membuat setiap UPDATE, termasuk pencabutan akses, gagal 42703);
    penguncian kolom `role`/`is_active` agar pengguna biasa tidak dapat
    meng-eskalasi dirinya menjadi admin lewat self-update profil; serta
    `has_doc_access()` yang kini menghormati status pencabutan/kedaluwarsa
    share terbaru.

## 3.5 Alur Bisnis Sistem

Alur bisnis utama sistem adalah sebagai berikut.

**A. Registrasi sampai menjadi admin.** Pengguna mendaftar; Supabase Auth
membuat user dan trigger `handle_new_user` membuat baris `profiles` berperan
`user`. Orang pertama menjadi admin dengan mengubah `profiles.role = 'admin'`
sekali melalui Supabase Dashboard (SQL Editor) — disengaja agar registrasi
publik tidak dapat mengambil alih peran admin — lalu ia dapat mengelola peran
pengguna lain dari halaman Manajemen User.

**B. Unggah sampai terklasifikasi.** Berkas divalidasi (tipe dan batas 50 MB),
diunggah ke Storage, lalu dibuat baris `documents` (status klasifikasi
`pending`), baris versi 1, dan log aktivitas `upload`. Aplikasi kemudian
memanggil Edge Function `document-classification` yang mengunduh berkas,
mengekstrak teks, mencocokkan kata kunci, dan menyimpan hasil
(`completed`/`skipped`/`failed`). Pemilik meninjau rekomendasi pada halaman
detail dan memilih **Terima** atau **Tolak**, atau **Proses Ulang**.

**C. Berbagi sampai dicabut.** Pemilik membagikan dokumen kepada pengguna
terdaftar dengan izin dan masa berlaku; sistem mencatat `shared_documents`,
`document_permissions`, dan log `share`. Penerima melihat dokumen sesuai
izinnya (tanpa izin unduh, tombol unduh disembunyikan). Pemilik dapat
mencabut akses; `revoked_at` terisi, log `revoke` tercatat, dan akses penerima
berakhir. Tidak terdapat tautan publik permanen.

**D. Edit, versi baru, dan restore.** Edit metadata dicatat sebagai `rename`/
`edit`. Unggah versi baru menyimpan berkas sebagai versi berikutnya dan
menjalankan ulang klasifikasi. Restore menyalin berkas versi lama menjadi
versi bernomor berikutnya — nomor versi tidak pernah mundur atau bertabrakan —
dengan pembersihan berkas salinan apabila langkah berikutnya gagal.

**E. Pengawasan admin.** Dashboard dan Monitoring Storage menampilkan agregat
sistem; Log Aktivitas menjadi bukti audit seluruh aksi di atas; Manajemen User
mengubah peran atau menonaktifkan akun bermasalah.

## 3.6 Perancangan Antarmuka

Antarmuka dirancang dengan sistem desain yang konsisten ("arsip editorial
premium"): palet warna **ink** (biru tinta gelap) untuk sidebar dan panel
brand, aksen **brass** (keemasan lembut), latar **paper** (krem hangat), tipografi
**Fraunces** (serif display) untuk judul dan angka statistik, serta **Inter**
untuk teks isi. Komponen menggunakan kartu rounded-2xl dengan bayangan
berlapis, gradien tombol primer, dan animasi halus. Seluruh permukaan kartu
bersifat datar (tanpa efek tiga dimensi) agar tampilan tetap bersih, profesional,
dan nyaman dibaca pada penggunaan jangka panjang; kedalaman visual hanya
ditimbulkan oleh bayangan berlapis yang lembut.

Struktur navigasi aplikasi terdiri atas sidebar (dengan mode ciut dan drawer
mobile), header kaca (*glass*) dengan pencarian global, dan area konten yang
dibungkus `MainLayout` pada seluruh halaman terproteksi. Umpan balik interaksi
menggunakan sistem toast dan dialog konfirmasi terpadu, bukan dialog bawaan
browser.

## 3.7 Keamanan Sistem

Rancangan keamanan sistem meliputi:

1. RLS aktif pada seluruh tabel; bucket Storage bersifat privat.
2. Berkas hanya keluar melalui signed URL berumur pendek (detail 1 jam,
   unduhan 5 menit, versi lama 60 detik, avatar 1 jam).
3. Route Handler unduhan memverifikasi sesi, menghormati RLS (dokumen yang
   tidak dapat dibaca pengguna menghasilkan 404), dan mencatat log `download`.
4. Kunci `service_role` tidak pernah ditempatkan pada frontend; variabel
   lingkungan frontend hanya berisi URL proyek dan kunci publishable/anon.
5. Pembaruan profil oleh pengguna dibatasi whitelist (`full_name`,
   `avatar_url`) sehingga pengguna tidak dapat mengubah perannya sendiri.
6. Akun yang dinonaktifkan admin (`is_active = false`) dikeluarkan dari sesi
   yang berjalan.
7. Seluruh aksi sensitif masuk ke audit log.

---

# BAB IV IMPLEMENTASI

## 4.1 Lingkungan Pengembangan

**Tabel 4.1 Lingkungan dan Teknologi Implementasi**

| Lapisan | Teknologi |
|---|---|
| Frontend | Next.js 15.5.29 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 3, Lucide icons, font Fraunces + Inter |
| Grafik | Recharts |
| Backend cloud | Supabase Cloud — PostgreSQL, Auth, Storage, Edge Functions (region Northeast Asia/Seoul) |
| Bahasa Edge Function | TypeScript (runtime Deno) |
| Alat | Node.js v24, Supabase CLI 3.x, Git |

Variabel lingkungan frontend (`.env.local`):

```env
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<publishable/anon key>
```

Kunci `service_role` tidak pernah dipakai di frontend; Edge Functions
memperolehnya secara otomatis dari runtime Supabase.

## 4.2 Implementasi Layanan Cloud (Supabase)

Seluruh layanan backend diimplementasikan pada satu proyek Supabase Cloud:

1. **PostgreSQL** — delapan tabel pada subbab 3.4, dilengkapi trigger
   `updated_at`, trigger pembuatan profil otomatis, dan fungsi statistik.
2. **Row-Level Security** — kebijakan per tabel yang membatasi akses berdasarkan
   pemilik, penerima sharing (termasuk masa berlaku), dan peran admin.
3. **Auth** — registrasi dan autentikasi email/password dengan sesi JWT;
   halaman reset kata sandi (`/reset-password`) menerima tautan email recovery.
4. **Storage** — satu bucket privat `documents`. Path berkas berbentuk
   `{profileId}/{timestamp}_{namaFile}`; salinan versi memakai sufiks `_v{n}`.
   Berkas hanya diakses melalui signed URL.
5. **Migrasi** — kedua belas migrasi (001–012) diterapkan ke production dengan
   perintah `supabase db push --remote` dan terverifikasi melalui
   `supabase migration list` (seluruhnya berstatus applied).

## 4.3 Implementasi Edge Functions

Tiga Edge Function serverless diimplementasikan dan dideploy:

**Tabel 4.2 Edge Functions**

| Fungsi | Peran |
|---|---|
| `document-classification` | Mengunduh berkas, mengekstrak teks sederhana, mencocokkan kata kunci ke 6 kategori, menyimpan `classification_status` dan `classification_result` (kategori rekomendasi, confidence, kata kunci yang cocok), lalu mencatat log `classify`. Bila teks tidak dapat diekstrak, status menjadi `skipped` dengan penjelasan. |
| `metadata-extraction` | Ekstraksi metadata berkas sebagai pendukung alur klasifikasi/metadata. |
| `share-processing` | Membuat/memperbarui baris `document_permissions` saat dokumen dibagikan dan mencatat log `share`; pelanggaran unik ditangani dengan memperbarui izin yang ada. |

Klasifikasi dipicu oleh aplikasi setiap selesai unggah berkas baru atau versi
baru melalui `supabase.functions.invoke('document-classification', ...)`; bila
pemanggilan gagal, status dokumen ditandai `failed`. Pendekatan ini dipilih
karena pada skema awal tidak terdapat trigger basis data yang memanggil fungsi
HTTP, sehingga tanpa pemicu eksplisit dokumen akan selamanya berstatus
`pending`.

## 4.4 Implementasi Aplikasi Frontend

Frontend diimplementasikan dengan pola *Server Components* (pengambilan data
awal di server, termasuk penerbitan signed URL) ditambah *Client Components*
untuk interaktivitas. Modul-modul utama yang diimplementasikan adalah sebagai
berikut.

### 4.4.1 Autentikasi dan Otorisasi

Registrasi email/password dengan nama lengkap; profil dibuat otomatis oleh
trigger basis data dan pengguna baru selalu berperan `user`. Middleware
melindungi seluruh rute terproteksi dan mengarahkan pengguna yang belum masuk
ke `/login?redirect=...`. Pengguna yang sudah masuk diarahkan keluar dari
halaman login/register. Logout membersihkan sesi dan mengarahkan ke `/login`.
Peran `admin` hanya dapat diberikan melalui halaman Manajemen User; admin
tidak dapat mengubah peran atau menonaktifkan akunnya sendiri, dan akun
nonaktif dikeluarkan dari sesi yang berjalan.

### 4.4.2 Dashboard

Kartu statistik (total dokumen, kategori, folder, storage terpakai, dan total
pengguna khusus admin), grafik dokumen per kategori (pie) dan aktivitas 7 hari
terakhir (area chart) menggunakan Recharts. Apabila belum ada aktivitas,
halaman menampilkan keadaan kosong yang jujur — tidak ada data buatan acak —
beserta daftar dokumen terbaru yang tertaut ke halaman detail.

### 4.4.3 Dokumen

Unggah satu atau banyak berkas (PDF, DOCX, XLSX, PPTX, JPG, PNG, TXT; maks.
50 MB per berkas) dengan indikator progres per berkas. Pencarian dan filter
dilakukan di sisi server: kata kunci judul, kategori, folder (termasuk
"Root"/tanpa folder), format (MIME), nama pemilik, dan rentang tanggal unggah;
urutkan berdasarkan nama/tanggal/ukuran; paginasi 20 baris. Pencarian dari
header global diteruskan melalui parameter `?q=`.

Halaman detail dokumen (`/documents/[id]`) menyediakan pratinjau PDF/teks
(iframe) dan gambar; unduhan melalui Route Handler aman `/api/documents/[id]/
download` (verifikasi sesi, signed URL 5 menit, log `download`); edit metadata
(judul, deskripsi, kategori, folder) dengan pencatatan `rename`/`edit`; unggah
versi baru; panel hasil klasifikasi dengan tombol Terima/Tolak/Proses Ulang;
dan modal berbagi. Penghapusan bersifat lunak (`is_deleted = true`) dan dicatat
di log. Terdapat dua tampilan daftar: **Dokumen Saya** (scope `mine` ditegakkan
di server dan saat refetch di client) dan **Semua Dokumen** (seluruh dokumen
yang dapat diakses sesuai RLS).

### 4.4.4 Folder dan Kategori

Folder dapat dibuat di root atau sebagai subfolder, diganti nama, dan
ditampilkan sebagai pohon rekursif dengan jumlah subfolder dan dokumen dari
relasi nyata (`documents(count)`). Nama duplikat pada lokasi yang sama ditolak
tanpa membedakan huruf besar/kecil. Penghapusan folder memindahkan subfolder
ke parent-nya dan dokumennya ke root sebelum folder dihapus. Kategori (6 bawaan
dari seed) dapat dilihat seluruh pengguna; tambah/ubah/hapus hanya oleh admin,
dan penghapusan ditolak bila kategori masih memiliki dokumen — penjaga
menggunakan hitungan relasi nyata.

### 4.4.5 Berbagi Dokumen, Riwayat Versi, dan Log Aktivitas

Berbagi dilakukan per pengguna terdaftar dengan izin Lihat / Lihat & Unduh /
Lihat, Unduh & Edit dan tanggal kedaluwarsa opsional; sistem menulis
`shared_documents` dan `document_permissions` (via Edge Function
`share-processing` dengan penulisan langsung sebagai cadangan) serta log
`share`. Penerima melihat dokumen pada halaman Dibagikan (tab Diterima/
Dikirim); pengirim dapat mencabut akses (`revoked_at`, log `revoke`). Setiap
unggahan awal, versi baru, dan hasil restore tercatat pada
`document_versions` dengan penomoran monoton; unduh versi lama memakai signed
URL 60 detik; restore menyalin berkas versi lama menjadi versi baru bernomor
berikutnya dan membersihkan salinan apabila langkah berikutnya gagal. Log
Aktivitas mencatat masuk, unggah, unduh, edit, rename, hapus, folder, share,
revoke, restore, klasifikasi, dan perubahan peran, dengan filter aksi/entitas/
tanggal; log bersifat *append-only* bagi pengguna biasa.

### 4.4.6 Monitoring Storage, Manajemen User, Profil, dan Pengaturan

Monitoring Storage menampilkan total dokumen dan storage, jumlah format dan
kategori, grafik per format, storage per kategori, riwayat unggah 30 hari
(sumbu ganda jumlah dan ukuran), serta tabel detail; admin melihat agregat
sistem dan pengguna biasa hanya miliknya. Manajemen User (khusus admin)
menampilkan pengguna dengan peran dan status Aktif/Nonaktif, dengan aksi ubah
peran (konfirmasi, log `role_change`) dan aktifkan/nonaktifkan akun melalui
kolom `is_active`. Halaman Profil menyediakan ubah nama, unggah avatar (gambar
≤ 5 MB, signed URL 1 jam), email dari sesi auth, dan perubahan kata sandi yang
memverifikasi kata sandi saat ini. Pengaturan menyimpan preferensi umum/
notifikasi/tampilan per pengguna di `localStorage` perangkat.

### 4.4.7 Sistem Umpan Balik dan Ketahanan Halaman

Seluruh konfirmasi aksi penting menggunakan dialog konfirmasi terpadu
(`askConfirm`) dengan varian bahaya untuk aksi destruktif, dan seluruh
keberhasilan/kegagalan aksi dilaporkan melalui toast (`notify`) — menggantikan
dialog `confirm()`/`alert()` bawaan browser. Modal dapat ditutup dengan tombol
Escape. Aplikasi menyediakan halaman 404 kustom, error boundary
(`error.tsx`/`global-error.tsx`) dengan tombol coba lagi, dan favicon SVG.

## 4.5 Implementasi Klasifikasi Otomatis

Klasifikasi diimplementasikan sebagai Edge Function (subbab 4.3) dengan
langkah: (1) berkas diunduh dari Storage; (2) teks diekstrak secara sederhana
sesuai tipe berkas; (3) teks dicocokkan dengan daftar kata kunci tiap kategori
(bahasa Indonesia/Inggris); (4) kategori dengan skor tertinggi direkomendasikan
dengan nilai *confidence* dari proporsi kata kunci yang cocok; (5) hasil
disimpan sebagai `classification_result` berformat
`{ recommended_category_id, confidence, keywords_matched[] }` beserta statusnya.
Pada halaman detail, pengguna meninjau hasil tersebut: **Terima** memasang
kategori rekomendasi, **Tolak** mengosongkan hasil dan menandai status
`skipped`, dan **Proses Ulang** memanggil ulang Edge Function. Berkas yang
teksnya tidak dapat diekstrak (misalnya hasil pindai) ditandai `skipped` secara
anggun, bukan gagal total. Desain ekstraktor dan pencocok kata kunci dipisah
secara modular agar dapat diganti teknik ML/NLP kemudian tanpa mengubah
kontrak data.

## 4.6 Hasil Antarmuka Pengguna

Tangkapan layar berikut menunjukkan hasil implementasi antarmuka. *(Sisipkan
tangkapan layar aplikasi Anda pada posisi-posisi berikut.)*

[Gambar 4.1 Halaman Login dengan Panel Brand]

*Gambar 4.1 Halaman login: panel brand gelap dengan daftar fitur dan formulir
masuk pada kartu putih.*

[Gambar 4.2 Dashboard]

*Gambar 4.2 Dashboard: kartu statistik dan grafik Recharts.*

[Gambar 4.3 Daftar Dokumen dan Filter]

*Gambar 4.3 Daftar dokumen dengan pencarian/filter sisi server.*

[Gambar 4.4 Detail Dokumen]

*Gambar 4.4 Detail dokumen: pratinjau, panel klasifikasi, dan berbagi.*

[Gambar 4.5 Monitoring Storage]

*Gambar 4.5 Monitoring storage oleh admin.*

## 4.7 Cara Menjalankan Aplikasi

```bash
# 1) Dependensi
npm install

# 2) Pengembangan
npm run dev            # http://localhost:3000

# 3) Build produksi
npm run build
npm run start
```

Prasyarat Supabase (satu kali):

```bash
npx supabase login
npx supabase link --project-ref <project-ref>
npx supabase db push --remote   # migrasi 001..012
npx supabase functions deploy   # document-classification, metadata-extraction, share-processing
```

Pengaturan pada Supabase Dashboard: Authentication → URL Configuration dengan
Site URL `http://localhost:3000` dan Redirect URL `http://localhost:3000/**`
(diperlukan untuk tautan reset password). Bucket `documents` bersifat privat
(kebijakan diatur migrasi 005). Admin pertama dibuat manual satu kali:
Authentication → Users (buat user), kemudian SQL Editor:
`update public.profiles set role = 'admin' where ...` pada baris miliknya.

Catatan build pada mesin Windows pengembangan: folder `.next` terkunci oleh
proses pemeta berkas eksternal saat build, sehingga `distDir` dialihkan
melalui konfigurasi `next.config.mjs` (dapat ditimpa dengan variabel
`NEXT_DIST_DIR`): build production memakai `.next-build`, sedangkan mode
pengembangan memakai `.next-dev` agar artefak keduanya tidak saling
menimpa. Perintah `npm run build` dan `npm start` berfungsi normal dengan
konfigurasi ini. Untuk demonstrasi presentasi **selalu gunakan build
production** (`npm run build` lalu `npm start`): mode `npm run dev`
mengompilasi tiap rute saat pertama dibuka sehingga terasa lambat pada
mesin Windows, sedangkan build production menyajikan seluruh bundle yang
telah terkompilasi (TTFB terukur puluhan milidetik dengan skeleton
`loading.tsx` tampil segera).

---

# BAB V PENGUJIAN

## 5.1 Metode Pengujian

Pengujian dilakukan dengan metode berikut:

1. **Pemeriksaan tipe statis**: `npx tsc --noEmit` untuk memastikan tidak ada
   kesalahan tipe pada seluruh kode TypeScript.
2. **Build produksi**: `npm run build` untuk memverifikasi seluruh rute dapat
   dikompilasi dan halaman dapat dirender.
3. **Smoke test HTTP**: menjalankan server produksi (`next start`) dan
   melakukan permintaan HTTP ke rute utama untuk memeriksa kode status.
4. **Verifikasi migrasi cloud**: `supabase migration list` untuk memastikan
   seluruh migrasi berstatus applied pada proyek Supabase production.
5. **Pemeriksaan linters/search di kode**: memastikan tidak ada pemanggilan
   `confirm()`/`alert()` native yang tersisa dan tidak ada data acak palsu
   pada kode render.

## 5.2 Hasil Pengujian

Hasil pengujian adalah sebagai berikut:

**Tabel 5.1 Hasil Smoke Test HTTP (server produksi)**

| Rute | Hasil | Keterangan |
|---|---|---|
| `/login` | 200 | Formulir ter-render penuh di server (termasuk tautan lupa kata sandi) |
| `/register` | 200 | Formulir registrasi |
| `/reset-password` | 200 | Halaman reset kata sandi |
| `/icon.svg` | 200 | Favicon |
| `/dashboard`, `/documents`, `/folders`, `/categories`, `/users`, `/storage` | 307 | Diarahkan ke `/login` saat belum masuk (middleware) |
| `/api/documents/[id]/download` | 401 | Tanpa sesi ditolak |
| Rute tidak terdaftar | 404 | Halaman 404 kustom |

Selain itu:

- `npx tsc --noEmit` — bersih, tanpa kesalahan.
- `npm run build` — berhasil; rute yang terdaftar mencakup `/`, `/login`,
  `/register`, `/reset-password`, `/icon.svg`, seluruh halaman terproteksi,
  `/documents/[id]`, dan `/api/documents/[id]/download`.
- `supabase migration list --remote` — migrasi 001 sampai 012 seluruhnya
  berstatus applied pada proyek production.
- **Pengujian end-to-end REST dengan akun demo nyata** — seluruh alur
  terverifikasi terhadap API production: eskalasi privilege
  (`PATCH role='admin'` oleh pengguna biasa) ditolak 403 dan peran tetap
  `user`; berbagi dokumen → penerima membaca + signed URL berhasil →
  **pencabutan akses** membuat dokumen tak terlihat dan signed URL ditolak
  tanpa menghapus baris permission secara manual → berbagi ulang
  memulihkan akses; ketiga Edge Function (`document-classification`,
  `metadata-extraction`, `share-processing`) mengembalikan 200; reject
  klasifikasi (`skipped`) lalu reclassify (`completed`); restore versi
  melalui alur aplikasi; serta unggah avatar + signed URL. Data uji
  dibersihkan (soft-delete dan hapus objek Storage) setelah pengujian.

Pengujian tambahan yang disarankan sebelum demo presentasi adalah
mengulang skenario Lampiran B satu kali melalui antarmuka pengguna
(registrasi akun browser, unggah berkas, berbagi, dan cabut akses), karena
pengujian end-to-end di atas dilakukan melalui REST terhadap akun demo.

## 5.3 Pemetaan Kebutuhan terhadap Fitur

**Tabel 5.2 Pemetaan Kebutuhan Fungsional**

| Area kebutuhan | Status di aplikasi |
|---|---|
| Autentikasi, sesi JWT, rute terproteksi, peran | Terpenuhi (termasuk reset password dan anti-ubah-peran-sendiri) |
| Dashboard statistik dan grafik | Terpenuhi |
| Dokumen: unggah, unduh aman, pratinjau, rename/edit, soft delete, pindah folder, ganti kategori | Terpenuhi |
| Filter kategori/folder/format/pemilik/tanggal, urut, paginasi, validasi tipe dan 50 MB | Terpenuhi, server-side |
| Folder bersarang, tree, anti duplikat, hapus aman | Terpenuhi |
| Kategori + 6 bawaan + hitung dokumen | Terpenuhi |
| Versi: simpan otomatis saat update berkas, daftar, unduh lama, restore | Terpenuhi |
| Sharing per pengguna, izin view/download/edit, kedaluwarsa, revoke, tanpa tautan publik | Terpenuhi |
| Manajemen user admin: peran, aktif/nonaktif, log | Terpenuhi |
| Log aktivitas lengkap dan immutable | Terpenuhi |
| Klasifikasi kata kunci + simpan hasil + tinjau terima/tolak + tangani non-extractable | Terpenuhi (ekstraksi sederhana) |
| Monitoring storage per format/kategori/riwayat | Terpenuhi |
| NFR keamanan (RLS, Storage policy, signed URL, audit) | Terpenuhi |

## 5.4 Kendala dan Solusi

Selama pengembangan dan pengujian ditemukan beberapa kendala beserta
penyelesaiannya:

1. **Klasifikasi tidak pernah berjalan.** Pada rancangan awal tidak ada
   pemicu klasifikasi, sehingga dokumen selamanya berstatus `pending`.
   Solusi: aplikasi memanggil Edge Function secara eksplisit setelah setiap
   unggahan berkas/versi baru; kegagalan pemanggilan menandai status `failed`.
2. **Tautan unduh mengarah ke rute yang tidak ada (404).** Solusi: dibuat
   Route Handler `/api/documents/[id]/download` yang memverifikasi sesi,
   menerbitkan signed URL 5 menit, dan mencatat log unduhan.
3. **Semantik restore versi yang keliru.** Versi lama sempat dijadikan pointer
   langsung sehingga nomor versi dapat mundur/bertabrakan. Solusi: berkas
   versi lama disalin menjadi versi baru bernomor monoton berikutnya
   (`_v{n}`), dengan pembersihan berkas salinan bila gagal.
4. **Halaman tampil tanpa navigasi.** Beberapa halaman (Dashboard, Dokumen,
   Folder, Kategori) belum dibungkus layout utama. Solusi: seluruh halaman
   terproteksi dibungkus `MainLayout` secara konsisten.
5. **Kesalahan hydration akibat ekstensi browser.** Atribut `fdprocessedid`
   yang disuntikkan ekstensi password-manager ke elemen `<input>` sebelum
   React melakukan hydration menimbulkan peringatan. Solusi:
   `suppressHydrationWarning` pada `<html>`/`<body>`, seluruh kontrol
   formulir, dan elemen waktu relatif; tidak ada nilai acak/waktu yang
   dipakai saat render.
6. **Build Windows gagal pada folder `.next`.** Penulisan
   `.next/server/pages-manifest.json` gagal (`UNKNOWN`) karena berkas
   dipetakan proses eksternal. Solusi: `distDir` dialihkan ke `.next-build`.
7. **Halaman login bailout ke spinner.** Penggunaan `useSearchParams` pada
   halaman statis menyebabkan Next.js melakukan client-side rendering
   untuk seluruh halaman. Solusi: parameter `redirect` dibaca
   melalui efek klien sehingga formulir ter-render penuh di server.


8. **Rekursi tak berujung pada RLS (error 42P17).** Pengujian REST anonim
   menunjukkan `infinite recursion detected in policy for relation
   "documents"` — policy SELECT dokumen membaca `document_permissions`,
   sedangkan policy-nya membaca balik `documents`. Seluruh query dokumen
   dan versi akan gagal total. Solusi: fungsi helper SECURITY DEFINER
   (`current_profile_id`, `is_admin`, `owns_document`, `has_doc_access`)
   yang melewati RLS, diterapkan melalui migrasi 007.

9. **Hapus dokumen (soft-delete) selalu ditolak (error 42501).** Update
   `is_deleted = TRUE` gagal karena PostgREST menjalankan UPDATE melalui
   RETURNING, sehingga baris baru harus lulus policy SELECT yang
   mensyaratkan `is_deleted = FALSE`. Solusi: policy SELECT tambahan khusus
   pemilik untuk baris terhapus (migrasi 011); seluruh query aplikasi tetap
   memfilter `is_deleted = false` sehingga dokumen terhapus tidak tampil.

10. **Policy Storage tidak selaras dengan path aplikasi dan konfigurasi
    Auth.** (a) Policy Storage membandingkan segmen folder dengan
    `auth.uid()`, sedangkan aplikasi menyimpan berkas pada
    `{profiles.id}/...` — unggahan akan ditolak (diperbaiki migrasi 008,
    ditambah akses penerima sharing pada 009). (b) Konfirmasi email aktif
    tanpa SMTP membuat pendaftaran gagal/batasi laju (429) dan URL redirect
    kosong membuat reset kata sandi gagal — keduanya diperbaiki melalui
    `supabase config push` (konfirmasi email dimatikan untuk proyek tanpa SMTP
    kustom; redirect URL `http://localhost:3000/**` didaftarkan).

11. **Pencabutan sharing tidak berjalan dan eskalasi privilege profil.**
    Audit REST menemukan dua cacat keamanan: (a) trigger `updated_at`
    (migrasi 003) menunjuk kolom yang tidak ada pada `shared_documents`,
    sehingga setiap UPDATE — termasuk pencabutan akses — gagal 42703, dan
    pencabutan hanya menandai `revoked_at` tanpa menghapus
    `document_permissions` yang menjadi dasar akses RLS; (b) policy
    self-update profil hanya memeriksa kepemilikan baris, sehingga pengguna
    biasa dapat mengubah `role`-nya sendiri menjadi `admin`. Solusi
    (migrasi 012): kolom `updated_at` ditambahkan, `has_doc_access()`
    menghormati share terbaru yang dicabut/kedaluwarsa, kolom `role` dan
    `is_active` dikunci pada self-update (policy + trigger penjaga), dan
    alur cabut akses aplikasi kini turut menghapus baris permission.

12. **Halaman terproteksi terasa sangat lambat dan blank putih pada mode
    pengembangan.** Penyebab utamanya adalah mode `next dev`: setiap rute
    pertama kali dibuka dikompilasi webpack secara on-demand (diperberat
    Recharts dan pemindaian antivirus Windows), tanpa adanya kerangka
    pemuatan sehingga peramban menampilkan halaman kosong selama kompilasi.
    Solusi: (a) demonstrasi selalu memakai build production
    (`npm run build` + `npm start`) yang telah terkompilasi penuh;
    (b) `loading.tsx` (global dan dashboard) membuat skeleton tampil segera
    (TTFB terukur ±30–90 ms dengan streaming); (c) middleware dan dashboard
    membaca sesi dari cookie secara lokal (`getSession`) alih-alih
    memanggil server Auth pada setiap request (data tetap dilindungi RLS);
    (d) Recharts dimuat malas (`next/dynamic`) sehingga bundle halaman
    storage turun dari 341 kB menjadi 200 kB; (e) folder artefak dev
    (`.next-dev`) dipisahkan dari build production (`.next-build`) agar
    keduanya tidak saling menimpa.

---

# BAB VI PENUTUP

## 6.1 Kesimpulan

Berdasarkan hasil perancangan, implementasi, dan pengujian yang telah
dilakukan, dapat ditarik kesimpulan sebagai berikut:

1. Aplikasi Intelligent Cloud Document Management System (DocManager)
   berhasil dibangun sepenuhnya di atas layanan cloud Supabase — PostgreSQL
   terkelola, Auth, Storage privat, dan Edge Functions serverless — tanpa
   membangun server dan basis data lokal, sesuai karakteristik cloud computing
   NIST.
2. Keamanan multi-tenant ditegakkan secara berlapis melalui Row-Level
   Security pada basis data, bucket penyimpanan privat, signed URL berdurasi
   pendek, whitelist pembaruan profil, dan audit trail yang mencatat seluruh
   aksi penting.
3. Seluruh kebutuhan fungsional inti terpenuhi: autentikasi berperan,
   dashboard, pengelolaan dokumen dengan pencarian/filter sisi server, folder
   bersarang, kategori, riwayat versi dengan restore yang aman, berbagi
   dokumen per pengguna dengan izin dan masa berlaku, log aktivitas,
   manajemen pengguna, dan monitoring storage.
4. Klasifikasi dokumen otomatis berbasis kata kunci berjalan sebagai Edge
   Function serverless sesaat setelah pengunggahan, dengan peninjauan
   terima/tolak oleh pengguna dan penanganan anggun untuk berkas yang teksnya
   tidak dapat diekstrak.
5. Pengujian melalui pemeriksaan tipe, build produksi, smoke test HTTP, dan
   verifikasi migrasi cloud menunjukkan aplikasi berfungsi sesuai spesifikasi,
   dengan seluruh kode status rute sesuai harapan.

## 6.2 Saran

Untuk pengembangan selanjutnya, penulis menyarankan:

1. **Ekstraksi teks yang lebih baik** menggunakan parser khusus
   (pdf-parse/mammoth) dan **OCR** untuk dokumen hasil pindai/gambar agar
   klasifikasi mencakup semua jenis berkas.
2. **Klasifikasi berbasis ML/NLP** (misalnya TF-IDF atau embedding/model
   terlatih) untuk akurasi yang lebih tinggi, tetap mempertahankan antarmuka
   peninjauan terima/tolak.
3. **Paginasi berbasis kursor** menggantikan offset apabila data membesar
   secara signifikan.
4. **Deployment produksi** frontend ke layanan hosting (misalnya Vercel)
   dengan domain khusus, serta pembatasan ukuran unggahan pada tingkat
   proxy.
5. **Mode gelap global** penuh pada halaman Pengaturan dan **notifikasi
   real-time** untuk peristiwa berbagi dokumen.
6. **Pengujian lanjutan**, meliputi pengujian end-to-end otomatis dan
   pengujian beban, sebelum digunakan pada skala perusahaan.

---

# DAFTAR PUSTAKA

Armbrust, M., Fox, A., Griffith, R., Joseph, A. D., Katz, R. H., Konwinski, A.,
Lee, G., Patterson, D. A., Rabkin, A., Stoica, I., & Zaharia, M. (2010).
*Above the Clouds: A Berkeley View of Cloud Computing*. EECS Department,
University of California, Berkeley.

Mell, P., & Grance, T. (2011). *The NIST Definition of Cloud Computing*.
National Institute of Standards and Technology, U.S. Department of Commerce.
https://doi.org/10.6028/NIST.SP.800-145

Next.js Documentation. https://nextjs.org/docs

PostgreSQL Documentation — Row Security Policies.
https://www.postgresql.org/docs/current/ddl-rowsecurity.html

Recharts Documentation. https://recharts.org

Supabase Documentation — Auth, Storage, Edge Functions, Row-Level Security.
https://supabase.com/docs

Tailwind CSS Documentation. https://tailwindcss.com/docs

Vercel — Next.js Deployment. https://vercel.com/docs

---

# LAMPIRAN

## Lampiran A — Struktur Folder Proyek

```
src/
  app/
    layout.tsx                font, AuthProvider, suppressHydrationWarning global
    globals.css               design system (paper/ink/brass, animasi)
    page.tsx                  redirect / -> /dashboard atau /login
    not-found.tsx             halaman 404 kustom
    error.tsx / global-error.tsx  error boundary
    icon.svg                  favicon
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
    components/ui/Feedback.tsx toast + dialog konfirmasi terpadu
    context/AuthContext.tsx   sesi, profil, signIn/signUp/signOut, update profil
    lib/supabase/             client.ts (browser), server.ts (server, async cookies)
    lib/utils.ts              format ukuran/tanggal, validasi berkas, cn()
    middleware.ts             proteksi rute + refresh sesi
    types/index.ts            kontrak tipe data
supabase/
  migrations/ 001..012        skema, seed, trigger/fungsi, RLS, storage, status user, perbaikan RLS/storage/keamanan
  functions/ document-classification, metadata-extraction, share-processing
```

## Lampiran B — Skenario Demo

1. **Registrasi dan login** dua akun (A dan B); akun A dijadikan admin
   (langkah pada subbab 4.7).
2. **Unggah** berkas `.txt` berisi kata kunci anggaran/laporan keuangan
   sebagai A.
3. Buka **detail dokumen**: tunjukkan pratinjau dan panel klasifikasi
   (kategori Keuangan, confidence, kata kunci) → klik **Terima**.
4. **Bagikan** dokumen ke B dengan izin "Lihat & unduh" dan masa berlaku.
5. Masuk sebagai B: dokumen muncul, pratinjau terlihat, unduh tercatat di
   **Log Aktivitas**; cabut akses dari sisi A lalu muat ulang sebagai B.
6. Sebagai A: **unggah versi baru**, buka **Riwayat Versi**, unduh versi lama,
   lalu **restore** versi 1 dan tunjukkan nomor versi menjadi berikutnya.
7. **Folder dan kategori**: buat subfolder, pindahkan dokumen, tunjukkan
   jumlah dokumen per folder/kategori.
8. **Admin**: buka Manajemen User (ubah peran B), Monitoring Storage, dan Log
   Aktivitas (filter aksi `download`/`share`/`restore_version`).

## Lampiran C — Pengaturan Supabase yang Diperlukan

1. Buat proyek pada Supabase Cloud; catat *Project URL* dan *anon/publishable
   key* ke dalam `.env.local` (lihat `.env.example`).
2. Jalankan seluruh migrasi: `npx supabase db push --remote` (001–012).
3. Deploy Edge Functions: `npx supabase functions deploy`.
4. Authentication → URL Configuration: Site URL `http://localhost:3000`,
   Redirect URL `http://localhost:3000/**`.
5. Verifikasi bucket `documents` bersifat privat.
6. Buat user pertama, kemudian jadikan admin melalui SQL Editor:
   `update public.profiles set role = 'admin' where ...`.
