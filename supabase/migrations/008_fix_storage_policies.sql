-- Migration 008: Selaraskan policy Storage dengan struktur path aplikasi
--
-- Aplikasi menyimpan berkas pada path `{profiles.id}/{timestamp}_{nama}` (lihat
-- generateStoragePath di src/lib/utils.ts), tetapi policy pada migrasi 005
-- membandingkan segmen pertama dengan `auth.uid()`. Karena `profiles.id`
-- berbeda dari `auth.uid()`, unggahan/unduhan langsung ke Storage akan ditolak
-- oleh RLS Storage. Migrasi ini membangun ulang policy agar memakai
-- `public.current_profile_id()` (didefinisikan pada migrasi 007) sehingga
-- konsisten dengan path aplikasi. Berkas yang dibagikan tetap diakses melalui
-- signed URL yang dibuat oleh pemiliknya.

DROP POLICY IF EXISTS "Users can upload own documents" ON storage.objects;
DROP POLICY IF EXISTS "Users can view own documents" ON storage.objects;
DROP POLICY IF EXISTS "Users can update own documents" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own documents" ON storage.objects;
DROP POLICY IF EXISTS "Admins can access all documents" ON storage.objects;

CREATE POLICY "documents_storage_select" ON storage.objects
    FOR SELECT TO authenticated
    USING (
        bucket_id = 'documents'
        AND (storage.foldername(name))[1] = public.current_profile_id()::text
    );

CREATE POLICY "documents_storage_insert" ON storage.objects
    FOR INSERT TO authenticated
    WITH CHECK (
        bucket_id = 'documents'
        AND (storage.foldername(name))[1] = public.current_profile_id()::text
    );

CREATE POLICY "documents_storage_update" ON storage.objects
    FOR UPDATE TO authenticated
    USING (
        bucket_id = 'documents'
        AND (storage.foldername(name))[1] = public.current_profile_id()::text
    )
    WITH CHECK (
        bucket_id = 'documents'
        AND (storage.foldername(name))[1] = public.current_profile_id()::text
    );

CREATE POLICY "documents_storage_delete" ON storage.objects
    FOR DELETE TO authenticated
    USING (
        bucket_id = 'documents'
        AND (storage.foldername(name))[1] = public.current_profile_id()::text
    );

CREATE POLICY "documents_storage_admin_all" ON storage.objects
    FOR ALL TO authenticated
    USING (bucket_id = 'documents' AND public.is_admin())
    WITH CHECK (bucket_id = 'documents' AND public.is_admin());
