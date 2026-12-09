-- Migration 004: RLS Policies
-- Run this in Supabase SQL Editor after 003

-- ============================================
-- PROFILES POLICIES
-- ============================================

-- Users can view all profiles (for sharing UI)
CREATE POLICY "profiles_select_all" ON profiles
    FOR SELECT USING (true);

-- Users can update own profile
CREATE POLICY "profiles_update_own" ON profiles
    FOR UPDATE USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Admins can update any profile
CREATE POLICY "profiles_admin_update" ON profiles
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid() AND p.role = 'admin'
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid() AND p.role = 'admin'
        )
    );

-- ============================================
-- CATEGORIES POLICIES
-- ============================================

-- Everyone can view categories
CREATE POLICY "categories_select_all" ON categories
    FOR SELECT USING (true);

-- Only admins can modify categories
CREATE POLICY "categories_admin_modify" ON categories
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid() AND p.role = 'admin'
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid() AND p.role = 'admin'
        )
    );

-- ============================================
-- FOLDERS POLICIES
-- ============================================

-- Users can view own folders
CREATE POLICY "folders_select_own" ON folders
    FOR SELECT USING (owner_id IN (
        SELECT id FROM profiles WHERE user_id = auth.uid()
    ));

-- Users can create folders
CREATE POLICY "folders_insert_own" ON folders
    FOR INSERT WITH CHECK (owner_id IN (
        SELECT id FROM profiles WHERE user_id = auth.uid()
    ));

-- Users can update own folders
CREATE POLICY "folders_update_own" ON folders
    FOR UPDATE USING (owner_id IN (
        SELECT id FROM profiles WHERE user_id = auth.uid()
    ))
    WITH CHECK (owner_id IN (
        SELECT id FROM profiles WHERE user_id = auth.uid()
    ));

-- Users can delete own folders
CREATE POLICY "folders_delete_own" ON folders
    FOR DELETE USING (owner_id IN (
        SELECT id FROM profiles WHERE user_id = auth.uid()
    ));

-- Admins can view all folders
CREATE POLICY "folders_admin_select" ON folders
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid() AND p.role = 'admin'
        )
    );

-- ============================================
-- DOCUMENTS POLICIES
-- ============================================

-- Users can view own documents
CREATE POLICY "documents_select_own" ON documents
    FOR SELECT USING (
        owner_id IN (SELECT id FROM profiles WHERE user_id = auth.uid())
        AND is_deleted = FALSE
    );

-- Users can view documents shared with them (view permission)
CREATE POLICY "documents_select_shared" ON documents
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM document_permissions dp
            WHERE dp.document_id = documents.id
            AND dp.user_id IN (SELECT id FROM profiles WHERE user_id = auth.uid())
            AND dp.permission IN ('view', 'download', 'edit')
            AND (dp.expires_at IS NULL OR dp.expires_at > NOW())
        )
        AND is_deleted = FALSE
    );

-- Users can insert own documents
CREATE POLICY "documents_insert_own" ON documents
    FOR INSERT WITH CHECK (
        owner_id IN (SELECT id FROM profiles WHERE user_id = auth.uid())
    );

-- Users can update own documents
CREATE POLICY "documents_update_own" ON documents
    FOR UPDATE USING (
        owner_id IN (SELECT id FROM profiles WHERE user_id = auth.uid())
    )
    WITH CHECK (
        owner_id IN (SELECT id FROM profiles WHERE user_id = auth.uid())
    );

-- Users can soft delete own documents
CREATE POLICY "documents_delete_own" ON documents
    FOR UPDATE USING (
        owner_id IN (SELECT id FROM profiles WHERE user_id = auth.uid())
    )
    WITH CHECK (
        owner_id IN (SELECT id FROM profiles WHERE user_id = auth.uid())
        AND is_deleted = TRUE
    );

-- Admins can view all documents
CREATE POLICY "documents_admin_select" ON documents
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid() AND p.role = 'admin'
        )
    );

-- Admins can update any document
CREATE POLICY "documents_admin_update" ON documents
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid() AND p.role = 'admin'
        )
    );

-- ============================================
-- DOCUMENT VERSIONS POLICIES
-- ============================================

-- Users can view versions of documents they own or have access to
CREATE POLICY "document_versions_select_access" ON document_versions
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM documents d
            WHERE d.id = document_versions.document_id
            AND (
                d.owner_id IN (SELECT id FROM profiles WHERE user_id = auth.uid())
                OR EXISTS (
                    SELECT 1 FROM document_permissions dp
                    WHERE dp.document_id = d.id
                    AND dp.user_id IN (SELECT id FROM profiles WHERE user_id = auth.uid())
                    AND dp.permission IN ('view', 'download', 'edit')
                    AND (dp.expires_at IS NULL OR dp.expires_at > NOW())
                )
            )
        )
    );

-- Users can insert versions for own documents
CREATE POLICY "document_versions_insert_own" ON document_versions
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM documents d
            WHERE d.id = document_versions.document_id
            AND d.owner_id IN (SELECT id FROM profiles WHERE user_id = auth.uid())
        )
        AND changed_by IN (SELECT id FROM profiles WHERE user_id = auth.uid())
    );

-- ============================================
-- DOCUMENT PERMISSIONS POLICIES
-- ============================================

-- Users can view permissions for documents they own
CREATE POLICY "doc_perms_select_own" ON document_permissions
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM documents d
            WHERE d.id = document_permissions.document_id
            AND d.owner_id IN (SELECT id FROM profiles WHERE user_id = auth.uid())
        )
    );

-- Users can view permissions granted to them
CREATE POLICY "doc_perms_select_granted" ON document_permissions
    FOR SELECT USING (
        user_id IN (SELECT id FROM profiles WHERE user_id = auth.uid())
    );

-- Document owners can grant permissions
CREATE POLICY "doc_perms_insert_owner" ON document_permissions
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM documents d
            WHERE d.id = document_permissions.document_id
            AND d.owner_id IN (SELECT id FROM profiles WHERE user_id = auth.uid())
        )
        AND granted_by IN (SELECT id FROM profiles WHERE user_id = auth.uid())
    );

-- Document owners can update permissions they granted
CREATE POLICY "doc_perms_update_owner" ON document_permissions
    FOR UPDATE USING (
        granted_by IN (SELECT id FROM profiles WHERE user_id = auth.uid())
    )
    WITH CHECK (
        granted_by IN (SELECT id FROM profiles WHERE user_id = auth.uid())
    );

-- Document owners can revoke permissions
CREATE POLICY "doc_perms_delete_owner" ON document_permissions
    FOR DELETE USING (
        granted_by IN (SELECT id FROM profiles WHERE user_id = auth.uid())
    );

-- ============================================
-- SHARED DOCUMENTS POLICIES
-- ============================================

-- Users can view shares they created
CREATE POLICY "shared_select_created" ON shared_documents
    FOR SELECT USING (
        shared_by IN (SELECT id FROM profiles WHERE user_id = auth.uid())
    );

-- Users can view shares they received
CREATE POLICY "shared_select_received" ON shared_documents
    FOR SELECT USING (
        shared_with IN (SELECT id FROM profiles WHERE user_id = auth.uid())
    );

-- Users can create shares for own documents
CREATE POLICY "shared_insert_own" ON shared_documents
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM documents d
            WHERE d.id = shared_documents.document_id
            AND d.owner_id IN (SELECT id FROM profiles WHERE user_id = auth.uid())
        )
        AND shared_by IN (SELECT id FROM profiles WHERE user_id = auth.uid())
    );

-- Users can revoke shares they created
CREATE POLICY "shared_update_revoke" ON shared_documents
    FOR UPDATE USING (
        shared_by IN (SELECT id FROM profiles WHERE user_id = auth.uid())
    )
    WITH CHECK (
        shared_by IN (SELECT id FROM profiles WHERE user_id = auth.uid())
    );

-- ============================================
-- ACTIVITY LOGS POLICIES
-- ============================================

-- Users can view own activity logs
CREATE POLICY "activity_logs_select_own" ON activity_logs
    FOR SELECT USING (
        user_id IN (SELECT id FROM profiles WHERE user_id = auth.uid())
    );

-- Admins can view all activity logs
CREATE POLICY "activity_logs_admin_select" ON activity_logs
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid() AND p.role = 'admin'
        )
    );

-- System can insert activity logs
CREATE POLICY "activity_logs_insert_system" ON activity_logs
    FOR INSERT WITH CHECK (true);