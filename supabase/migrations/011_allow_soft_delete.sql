-- Migration 011: Izinkan pemilik membaca baris yang sudah di-soft-delete
--
-- Masalah: UPDATE yang mengubah `is_deleted` menjadi TRUE selalu gagal dengan
-- error 42501 ("new row violates row-level security policy"), termasuk dari
-- tombol Hapus pada aplikasi. Penyebabnya: PostgREST menjalankan UPDATE
-- melalui RETURNING di dalam CTE, sehingga versi baris BARU juga harus lulus
-- policy SELECT. Kedua policy SELECT dokumen mensyaratkan `is_deleted = FALSE`,
-- sehingga baris yang baru di-soft-delete tidak dapat "dilihat" oleh pemeriksaan
-- tersebut dan UPDATE ditolak.
--
-- Solusi: tambahkan policy SELECT khusus pemilik untuk baris yang sudah
-- dihapus. Seluruh query aplikasi selalu memfilter `is_deleted = false`
-- (daftar dokumen, dashboard, detail, versi, RPC storage), sehingga dokumen
-- terhapus tetap tidak tampil di UI, tetapi aksi soft-delete dapat berhasil.

CREATE POLICY "documents_select_deleted_own" ON public.documents
    FOR SELECT USING (
        owner_id = public.current_profile_id() AND is_deleted = TRUE
    );

-- Bersihkan tabel diagnostik dari migrasi 010.
DROP TABLE IF EXISTS public.diag_policies;
