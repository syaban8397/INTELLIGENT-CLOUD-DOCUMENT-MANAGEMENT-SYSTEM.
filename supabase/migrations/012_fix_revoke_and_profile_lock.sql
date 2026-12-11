-- Migration 012: Perbaikan keamanan & revoke sharing
--
-- Temuan audit:
-- 1. Trigger update_shared_documents_updated_at (003) mereferensikan
--    NEW.updated_at, padahal tabel shared_documents tidak memiliki kolom
--    updated_at (001). Akibatnya SETIAP UPDATE pada shared_documents gagal
--    dengan error 42703 "record \"new\" has no field \"updated_at\"",
--    termasuk pencabutan akses (revoked_at) dari halaman Shared.
-- 2. Policy profiles_update_own hanya memeriksa kepemilikan baris, sehingga
--    pengguna biasa dapat meng-eskalasi dirinya menjadi admin dengan
--    PATCH role='admin' pada profilnya sendiri (terbukti via REST).
-- 3. has_doc_access() hanya memeriksa document_permissions. Pencabutan
--    sharing yang hanya menandai shared_documents.revoked_at tidak
--    memutus akses RLS bila baris permission masih ada.

-- ============================================
-- 1. Kolom updated_at untuk shared_documents
-- ============================================

ALTER TABLE public.shared_documents
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

DROP TRIGGER IF EXISTS update_shared_documents_updated_at ON public.shared_documents;
CREATE TRIGGER update_shared_documents_updated_at
    BEFORE UPDATE ON public.shared_documents
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================
-- 2. has_doc_access(): hormati status revoke/kedaluwarsa share terakhir
-- ============================================
-- Akses hanya diberikan bila baris permission berlaku DAN (tidak ada
-- riwayat shared_documents untuk pasangan yang sama ATAU share terbaru
-- untuk pasangan itu tidak dicabut dan belum kedaluwarsa). Re-share
-- menciptakan baris shared_documents baru yang menjadi yang terbaru,
-- sehingga akses dapat diberikan kembali secara benar.

CREATE OR REPLACE FUNCTION public.has_doc_access(p_document_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.documents d
    WHERE d.id = p_document_id
      AND d.owner_id = public.current_profile_id()
  ) OR EXISTS (
    SELECT 1 FROM public.document_permissions dp
    WHERE dp.document_id = p_document_id
      AND dp.user_id = public.current_profile_id()
      AND dp.permission IN ('view', 'download', 'edit')
      AND (dp.expires_at IS NULL OR dp.expires_at > NOW())
      AND COALESCE(
        (
          SELECT sd.revoked_at IS NULL
             AND (sd.expires_at IS NULL OR sd.expires_at > NOW())
          FROM public.shared_documents sd
          WHERE sd.document_id = dp.document_id
            AND sd.shared_with = dp.user_id
            AND sd.shared_by = dp.granted_by
          ORDER BY sd.created_at DESC
          LIMIT 1
        ),
        TRUE
      )
  )
$$;

GRANT EXECUTE ON FUNCTION public.has_doc_access(UUID) TO authenticated;

-- ============================================
-- 3. Kunci kolom sensitif profiles untuk self-update
-- ============================================

CREATE OR REPLACE FUNCTION public.current_profile_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE user_id = auth.uid() LIMIT 1
$$;

CREATE OR REPLACE FUNCTION public.current_profile_is_active()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT is_active FROM public.profiles WHERE user_id = auth.uid() LIMIT 1
$$;

GRANT EXECUTE ON FUNCTION public.current_profile_role() TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_profile_is_active() TO authenticated;

-- Self-update: role/is_active baris baru harus sama dengan nilai tersimpan,
-- sehingga pengguna biasa tidak dapat mengubahnya pada profil sendiri.
-- Policy admin (profiles_admin_update, permissive) tetap berlaku terpisah.
DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
    FOR UPDATE USING (user_id = auth.uid())
    WITH CHECK (
        user_id = auth.uid()
        AND role = public.current_profile_role()
        AND is_active = public.current_profile_is_active()
    );

-- Trigger penjaga (defense in depth): menolak perubahan role/is_active oleh
-- non-admin dan perubahan identitas baris (id/user_id) oleh siapa pun yang
-- terautentikasi, apa pun jalur policy yang dilalui. Konteks tepercaya
-- (auth.uid() NULL: service role / SQL langsung) dilewati.
CREATE OR REPLACE FUNCTION public.prevent_profile_privilege_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF auth.uid() IS NULL THEN
        RETURN NEW;
    END IF;

    IF NEW.id IS DISTINCT FROM OLD.id OR NEW.user_id IS DISTINCT FROM OLD.user_id THEN
        RAISE EXCEPTION 'Identitas profil tidak dapat diubah'
            USING ERRCODE = '42501';
    END IF;

    IF NOT public.is_admin()
       AND (NEW.role IS DISTINCT FROM OLD.role
            OR NEW.is_active IS DISTINCT FROM OLD.is_active) THEN
        RAISE EXCEPTION 'Hanya admin yang dapat mengubah role atau status aktif pengguna'
            USING ERRCODE = '42501';
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS prevent_profile_privilege_escalation ON public.profiles;
CREATE TRIGGER prevent_profile_privilege_escalation
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.prevent_profile_privilege_escalation();
