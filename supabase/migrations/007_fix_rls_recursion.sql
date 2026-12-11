-- Migration 007: Fix RLS infinite recursion (error 42P17)
--
-- Masalah: policy SELECT pada `documents` membaca `document_permissions`,
-- sementara policy SELECT pada `document_permissions` membaca `documents`.
-- PostgreSQL mengevaluasi RLS untuk subquery tersebut sehingga terjadi
-- rekursi tak berujung ("infinite recursion detected in policy").
--
-- Solusi: fungsi helper SECURITY DEFINER yang berjalan sebagai pemilik skema
-- (melewati RLS) sehingga pemeriksaan kepemilikan/akses tidak memicu rekursi.

-- ============================================
-- HELPER FUNCTIONS (SECURITY DEFINER, bypass RLS)
-- ============================================

CREATE OR REPLACE FUNCTION public.current_profile_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id FROM public.profiles WHERE user_id = auth.uid() LIMIT 1
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE user_id = auth.uid() AND role = 'admin'
  )
$$;

CREATE OR REPLACE FUNCTION public.owns_document(p_document_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.documents
    WHERE id = p_document_id
      AND owner_id = public.current_profile_id()
  )
$$;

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
  )
$$;

GRANT EXECUTE ON FUNCTION public.current_profile_id() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.owns_document(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.has_doc_access(UUID) TO authenticated;

-- ============================================
-- PROFILES (hindari subquery ke tabel sendiri)
-- ============================================

DROP POLICY IF EXISTS "profiles_admin_update" ON public.profiles;
CREATE POLICY "profiles_admin_update" ON public.profiles
    FOR UPDATE USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- ============================================
-- CATEGORIES
-- ============================================

DROP POLICY IF EXISTS "categories_admin_modify" ON public.categories;
CREATE POLICY "categories_admin_modify" ON public.categories
    FOR ALL USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- ============================================
-- FOLDERS
-- ============================================

DROP POLICY IF EXISTS "folders_select_own" ON public.folders;
CREATE POLICY "folders_select_own" ON public.folders
    FOR SELECT USING (owner_id = public.current_profile_id());

DROP POLICY IF EXISTS "folders_insert_own" ON public.folders;
CREATE POLICY "folders_insert_own" ON public.folders
    FOR INSERT WITH CHECK (owner_id = public.current_profile_id());

DROP POLICY IF EXISTS "folders_update_own" ON public.folders;
CREATE POLICY "folders_update_own" ON public.folders
    FOR UPDATE USING (owner_id = public.current_profile_id())
    WITH CHECK (owner_id = public.current_profile_id());

DROP POLICY IF EXISTS "folders_delete_own" ON public.folders;
CREATE POLICY "folders_delete_own" ON public.folders
    FOR DELETE USING (owner_id = public.current_profile_id());

DROP POLICY IF EXISTS "folders_admin_select" ON public.folders;
CREATE POLICY "folders_admin_select" ON public.folders
    FOR SELECT USING (public.is_admin());

-- ============================================
-- DOCUMENTS (putus rekursi lewat helper)
-- ============================================

DROP POLICY IF EXISTS "documents_select_own" ON public.documents;
CREATE POLICY "documents_select_own" ON public.documents
    FOR SELECT USING (
        owner_id = public.current_profile_id() AND is_deleted = FALSE
    );

DROP POLICY IF EXISTS "documents_select_shared" ON public.documents;
CREATE POLICY "documents_select_shared" ON public.documents
    FOR SELECT USING (
        is_deleted = FALSE AND public.has_doc_access(id)
    );

DROP POLICY IF EXISTS "documents_insert_own" ON public.documents;
CREATE POLICY "documents_insert_own" ON public.documents
    FOR INSERT WITH CHECK (owner_id = public.current_profile_id());

DROP POLICY IF EXISTS "documents_update_own" ON public.documents;
CREATE POLICY "documents_update_own" ON public.documents
    FOR UPDATE USING (owner_id = public.current_profile_id())
    WITH CHECK (owner_id = public.current_profile_id());

-- Policy lama "documents_delete_own" duplikatif dengan update-own; diganti
-- agar tidak ada dua policy UPDATE yang saling bertentangan.
DROP POLICY IF EXISTS "documents_delete_own" ON public.documents;

DROP POLICY IF EXISTS "documents_admin_select" ON public.documents;
CREATE POLICY "documents_admin_select" ON public.documents
    FOR SELECT USING (public.is_admin());

DROP POLICY IF EXISTS "documents_admin_update" ON public.documents;
CREATE POLICY "documents_admin_update" ON public.documents
    FOR UPDATE USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- ============================================
-- DOCUMENT VERSIONS
-- ============================================

DROP POLICY IF EXISTS "document_versions_select_access" ON public.document_versions;
CREATE POLICY "document_versions_select_access" ON public.document_versions
    FOR SELECT USING (
        public.has_doc_access(document_id) OR public.is_admin()
    );

DROP POLICY IF EXISTS "document_versions_insert_own" ON public.document_versions;
CREATE POLICY "document_versions_insert_own" ON public.document_versions
    FOR INSERT WITH CHECK (
        public.owns_document(document_id)
        AND changed_by = public.current_profile_id()
    );

-- ============================================
-- DOCUMENT PERMISSIONS
-- ============================================

DROP POLICY IF EXISTS "doc_perms_select_own" ON public.document_permissions;
CREATE POLICY "doc_perms_select_own" ON public.document_permissions
    FOR SELECT USING (
        public.owns_document(document_id)
        OR user_id = public.current_profile_id()
        OR public.is_admin()
    );

DROP POLICY IF EXISTS "doc_perms_select_granted" ON public.document_permissions;

DROP POLICY IF EXISTS "doc_perms_insert_owner" ON public.document_permissions;
CREATE POLICY "doc_perms_insert_owner" ON public.document_permissions
    FOR INSERT WITH CHECK (
        public.owns_document(document_id)
        AND granted_by = public.current_profile_id()
    );

DROP POLICY IF EXISTS "doc_perms_update_owner" ON public.document_permissions;
CREATE POLICY "doc_perms_update_owner" ON public.document_permissions
    FOR UPDATE USING (granted_by = public.current_profile_id())
    WITH CHECK (granted_by = public.current_profile_id());

DROP POLICY IF EXISTS "doc_perms_delete_owner" ON public.document_permissions;
CREATE POLICY "doc_perms_delete_owner" ON public.document_permissions
    FOR DELETE USING (granted_by = public.current_profile_id());

-- ============================================
-- SHARED DOCUMENTS
-- ============================================

DROP POLICY IF EXISTS "shared_select_created" ON public.shared_documents;
CREATE POLICY "shared_select_created" ON public.shared_documents
    FOR SELECT USING (shared_by = public.current_profile_id());

DROP POLICY IF EXISTS "shared_select_received" ON public.shared_documents;
CREATE POLICY "shared_select_received" ON public.shared_documents
    FOR SELECT USING (shared_with = public.current_profile_id());

DROP POLICY IF EXISTS "shared_insert_own" ON public.shared_documents;
CREATE POLICY "shared_insert_own" ON public.shared_documents
    FOR INSERT WITH CHECK (
        public.owns_document(document_id)
        AND shared_by = public.current_profile_id()
    );

DROP POLICY IF EXISTS "shared_update_revoke" ON public.shared_documents;
CREATE POLICY "shared_update_revoke" ON public.shared_documents
    FOR UPDATE USING (shared_by = public.current_profile_id())
    WITH CHECK (shared_by = public.current_profile_id());

-- ============================================
-- ACTIVITY LOGS
-- ============================================

DROP POLICY IF EXISTS "activity_logs_select_own" ON public.activity_logs;
CREATE POLICY "activity_logs_select_own" ON public.activity_logs
    FOR SELECT USING (user_id = public.current_profile_id());

DROP POLICY IF EXISTS "activity_logs_admin_select" ON public.activity_logs;
CREATE POLICY "activity_logs_admin_select" ON public.activity_logs
    FOR SELECT USING (public.is_admin());
