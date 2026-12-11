-- Migration 009: Izinkan penerima sharing membuat signed URL berkas dokumen
--
-- Migrasi 008 hanya mengizinkan pemilik (berdasarkan folder profil) mengakses
-- objek Storage. Akibatnya penerima dokumen yang dibagikan tidak dapat membuat
-- signed URL untuk pratinjau/unduh karena policy SELECT Storage menolak.
-- Policy berikut mengizinkan akses baca hanya untuk objek yang memang
-- direferensikan oleh dokumen (atau versi dokumen) yang dapat diakses pengguna
-- menurut RLS aplikasi (pemilik atau penerima izin yang masih berlaku).

CREATE POLICY "documents_storage_select_shared" ON storage.objects
    FOR SELECT TO authenticated
    USING (
        bucket_id = 'documents'
        AND (
            EXISTS (
                SELECT 1 FROM public.documents d
                WHERE d.file_path = storage.objects.name
                  AND public.has_doc_access(d.id)
            )
            OR EXISTS (
                SELECT 1 FROM public.document_versions dv
                WHERE dv.file_path = storage.objects.name
                  AND (public.has_doc_access(dv.document_id) OR public.is_admin())
            )
        )
    );
