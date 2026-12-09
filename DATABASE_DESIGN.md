# Database Design - Intelligent Cloud Document Management System

## 1. Entity Relationship Diagram (ERD)

```
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│    profiles     │       │   categories    │       │    folders      │
├─────────────────┤       ├─────────────────┤       ├─────────────────┤
│ id (PK)         │       │ id (PK)         │       │ id (PK)         │
│ user_id (UK)    │       │ name            │       │ name            │
│ full_name       │       │ description     │       │ parent_id (FK)  │
│ avatar_url      │       │ color           │       │ owner_id (FK)   │
│ role            │       │ created_at      │       │ created_at      │
│ created_at      │       │ updated_at      │       │ updated_at      │
│ updated_at      │       └────────┬────────┘       └────────┬────────┘
└─────────────────┘                │                       │
                                   │                       │
                                   │                       │
              ┌────────────────────┼───────────────────────┘
              │                    │
              ▼                    ▼
┌─────────────────────────────────────────────────┐
│              documents                          │
├─────────────────────────────────────────────────┤
│ id (PK)                                         │
│ title                                           │
│ description                                     │
│ file_path                                       │
│ file_name                                       │
│ file_size                                       │
│ mime_type                                       │
│ extension                                       │
│ owner_id (FK) → profiles.id                     │
│ folder_id (FK) → folders.id (nullable)          │
│ category_id (FK) → categories.id                │
│ current_version                                 │
│ is_deleted                                      │
│ deleted_at                                      │
│ classification_status                           │
│ classification_result (JSONB)                   │
│ created_at                                      │
│ updated_at                                      │
└─────────────────────────────────────────────────┘
              │                    │
              │                    │
              ▼                    ▼
┌─────────────────────┐  ┌─────────────────────┐
│ document_versions   │  │ document_permissions│
├─────────────────────┤  ├─────────────────────┤
│ id (PK)             │  │ id (PK)             │
│ document_id (FK)    │  │ document_id (FK)    │
│ version_number      │  │ user_id (FK)        │
│ file_path           │  │ permission (view/   │
│ file_size           │  │  download/edit)     │
│ mime_type           │  │ granted_by (FK)     │
│ changed_by (FK)     │  │ expires_at          │
│ change_summary      │  │ created_at          │
│ created_at          │  └─────────────────────┘
└─────────────────────┘
              │
              │
              ▼
┌─────────────────────┐       ┌─────────────────────┐
│  shared_documents   │       │   activity_logs     │
├─────────────────────┤       ├─────────────────────┤
│ id (PK)             │       │ id (PK)             │
│ document_id (FK)    │       │ user_id (FK)        │
│ shared_by (FK)      │       │ action              │
│ shared_with (FK)    │       │ entity_type         │
│ permission          │       │ entity_id           │
│ expires_at          │       │ metadata (JSONB)    │
│ revoked_at          │       │ ip_address          │
│ created_at          │       │ user_agent          │
└─────────────────────┘       │ created_at          │
                              └─────────────────────┘
```

## 2. Table Definitions

### 2.1 profiles
```sql
CREATE TABLE profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    avatar_url TEXT,
    role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_profiles_user_id ON profiles(user_id);
CREATE INDEX idx_profiles_role ON profiles(role);

-- RLS Policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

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

-- Trigger to auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (user_id, full_name, role)
    VALUES (
        NEW.id,
        NEW.raw_user_meta_data->>'full_name',
        'user'
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

### 2.2 categories
```sql
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    color TEXT NOT NULL DEFAULT '#3B82F6', -- Hex color for UI
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_categories_name ON categories(name);

-- RLS Policies
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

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

-- Default categories seed data
INSERT INTO categories (name, description, color) VALUES
    ('Akademik', 'Dokumen terkait akademik dan pendidikan', '#3B82F6'),
    ('Administrasi', 'Dokumen administrasi umum', '#10B981'),
    ('Keuangan', 'Dokumen keuangan dan anggaran', '#F59E0B'),
    ('Laporan', 'Laporan periodik dan insiden', '#EF4444'),
    ('Surat', 'Surat masuk, keluar, dan internal', '#8B5CF6'),
    ('Lainnya', 'Kategori lainnya', '#6B7280');
```

### 2.3 folders
```sql
CREATE TABLE folders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    parent_id UUID REFERENCES folders(id) ON DELETE CASCADE,
    owner_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (name, parent_id, owner_id)
);

-- Indexes
CREATE INDEX idx_folders_parent_id ON folders(parent_id);
CREATE INDEX idx_folders_owner_id ON folders(owner_id);
CREATE INDEX idx_folders_path ON folders(owner_id, parent_id);

-- RLS Policies
ALTER TABLE folders ENABLE ROW LEVEL SECURITY;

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

-- Users can delete own folders (cascades to children)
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
```

### 2.4 documents
```sql
CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    file_path TEXT NOT NULL, -- Storage path
    file_name TEXT NOT NULL,
    file_size BIGINT NOT NULL,
    mime_type TEXT NOT NULL,
    extension TEXT NOT NULL,
    owner_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    folder_id UUID REFERENCES folders(id) ON DELETE SET NULL,
    category_id UUID NOT NULL REFERENCES categories(id),
    current_version INTEGER NOT NULL DEFAULT 1,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    deleted_at TIMESTAMPTZ,
    classification_status TEXT NOT NULL DEFAULT 'pending' 
        CHECK (classification_status IN ('pending', 'processing', 'completed', 'failed', 'skipped')),
    classification_result JSONB, -- { recommended_category_id, confidence, keywords_matched }
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_documents_owner_id ON documents(owner_id);
CREATE INDEX idx_documents_folder_id ON documents(folder_id);
CREATE INDEX idx_documents_category_id ON documents(category_id);
CREATE INDEX idx_documents_is_deleted ON documents(is_deleted);
CREATE INDEX idx_documents_created_at ON documents(created_at DESC);
CREATE INDEX idx_documents_search ON documents USING GIN (
    to_tsvector('indonesian', title || ' ' || COALESCE(description, ''))
);

-- RLS Policies
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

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

-- Users can update own documents (metadata, not file_path directly)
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

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_documents_updated_at
    BEFORE UPDATE ON documents
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

### 2.5 document_versions
```sql
CREATE TABLE document_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    version_number INTEGER NOT NULL,
    file_path TEXT NOT NULL,
    file_size BIGINT NOT NULL,
    mime_type TEXT NOT NULL,
    changed_by UUID NOT NULL REFERENCES profiles(id),
    change_summary TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (document_id, version_number)
);

-- Indexes
CREATE INDEX idx_document_versions_document_id ON document_versions(document_id);
CREATE INDEX idx_document_versions_created_at ON document_versions(created_at DESC);

-- RLS Policies
ALTER TABLE document_versions ENABLE ROW LEVEL SECURITY;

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
```

### 2.6 document_permissions
```sql
CREATE TABLE document_permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    permission TEXT NOT NULL CHECK (permission IN ('view', 'download', 'edit')),
    granted_by UUID NOT NULL REFERENCES profiles(id),
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (document_id, user_id)
);

-- Indexes
CREATE INDEX idx_document_permissions_document_id ON document_permissions(document_id);
CREATE INDEX idx_document_permissions_user_id ON document_permissions(user_id);

-- RLS Policies
ALTER TABLE document_permissions ENABLE ROW LEVEL SECURITY;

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
```

### 2.7 shared_documents
```sql
CREATE TABLE shared_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    shared_by UUID NOT NULL REFERENCES profiles(id),
    shared_with UUID NOT NULL REFERENCES profiles(id),
    permission TEXT NOT NULL CHECK (permission IN ('view', 'download', 'edit')),
    expires_at TIMESTAMPTZ,
    revoked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_shared_documents_document_id ON shared_documents(document_id);
CREATE INDEX idx_shared_documents_shared_with ON shared_documents(shared_with);
CREATE INDEX idx_shared_documents_shared_by ON shared_documents(shared_by);

-- RLS Policies
ALTER TABLE shared_documents ENABLE ROW LEVEL SECURITY;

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
```

### 2.8 activity_logs
```sql
CREATE TABLE activity_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL, -- 'document', 'folder', 'category', 'user', 'share', 'version'
    entity_id UUID,
    metadata JSONB DEFAULT '{}',
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_activity_logs_user_id ON activity_logs(user_id);
CREATE INDEX idx_activity_logs_entity ON activity_logs(entity_type, entity_id);
CREATE INDEX idx_activity_logs_created_at ON activity_logs(created_at DESC);
CREATE INDEX idx_activity_logs_action ON activity_logs(action);

-- RLS Policies
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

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

-- System can insert activity logs (via Edge Functions or triggers)
CREATE POLICY "activity_logs_insert_system" ON activity_logs
    FOR INSERT WITH CHECK (true); -- Controlled by server-side code

-- Function to log activity (called from Edge Functions)
CREATE OR REPLACE FUNCTION log_activity(
    p_user_id UUID,
    p_action TEXT,
    p_entity_type TEXT,
    p_entity_id UUID DEFAULT NULL,
    p_metadata JSONB DEFAULT '{}',
    p_ip_address INET DEFAULT NULL,
    p_user_agent TEXT DEFAULT NULL
) RETURNS VOID AS $$
BEGIN
    INSERT INTO activity_logs (user_id, action, entity_type, entity_id, metadata, ip_address, user_agent)
    VALUES (p_user_id, p_action, p_entity_type, p_entity_id, p_metadata, p_ip_address, p_user_agent);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

## 3. Additional Database Objects

### 3.1 Updated At Trigger (Reusable)
```sql
-- Already defined above as update_updated_at_column()
-- Apply to all tables with updated_at:
CREATE TRIGGER update_categories_updated_at
    BEFORE UPDATE ON categories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_folders_updated_at
    BEFORE UPDATE ON folders
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_shared_documents_updated_at
    BEFORE UPDATE ON shared_documents
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

### 3.2 Document Count View (for Dashboard)
```sql
CREATE VIEW document_stats AS
SELECT
    c.id as category_id,
    c.name as category_name,
    c.color as category_color,
    COUNT(d.id) as document_count
FROM categories c
LEFT JOIN documents d ON d.category_id = c.id AND d.is_deleted = FALSE
GROUP BY c.id, c.name, c.color;

-- Grant select to authenticated users
GRANT SELECT ON document_stats TO authenticated;
```

### 3.3 Storage Bucket Setup
```sql
-- Run in Supabase Dashboard > Storage > Create bucket
-- Bucket name: documents
-- Public: false

-- Storage Policies (run in Supabase Dashboard > Storage > Policies)

-- Policy: Users can upload to their own folder
CREATE POLICY "Users can upload own documents" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'documents'
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

-- Policy: Users can view own documents
CREATE POLICY "Users can view own documents" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'documents'
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

-- Policy: Users can update own documents
CREATE POLICY "Users can update own documents" ON storage.objects
    FOR UPDATE USING (
        bucket_id = 'documents'
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

-- Policy: Users can delete own documents
CREATE POLICY "Users can delete own documents" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'documents'
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

-- Policy: Admins can access all
CREATE POLICY "Admins can access all documents" ON storage.objects
    FOR ALL USING (
        bucket_id = 'documents'
        AND EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid() AND p.role = 'admin'
        )
    );
```

## 4. Migration Files Structure

```
/supabase
  /migrations
    001_initial_schema.sql          -- All tables, indexes, RLS
    002_seed_categories.sql         -- Default categories
    003_storage_policies.sql        -- Storage bucket policies
    004_triggers_functions.sql      -- Triggers, helper functions
    005_views.sql                   -- Materialized views for stats
```

## 5. Relationship Summary

| Parent Table | Child Table | Relationship | On Delete |
|--------------|-------------|--------------|-----------|
| auth.users | profiles | 1:1 | CASCADE |
| profiles | folders | 1:N | CASCADE |
| folders | folders | 1:N (self) | CASCADE |
| profiles | documents | 1:N | CASCADE |
| folders | documents | 1:N | SET NULL |
| categories | documents | 1:N | RESTRICT |
| documents | document_versions | 1:N | CASCADE |
| documents | document_permissions | 1:N | CASCADE |
| profiles | document_permissions | 1:N (granted_by) | CASCADE |
| profiles | document_permissions | 1:N (user_id) | CASCADE |
| documents | shared_documents | 1:N | CASCADE |
| profiles | shared_documents | 1:N (shared_by) | CASCADE |
| profiles | shared_documents | 1:N (shared_with) | CASCADE |
| profiles | activity_logs | 1:N | CASCADE |

## 6. Key Design Decisions

1. **UUID Primary Keys**: All tables use UUID for distributed-friendly IDs
2. **Soft Deletes**: Documents use `is_deleted` flag instead of hard delete
3. **Profile Separation**: Profiles separate from auth.users for flexibility
4. **RLS Everywhere**: Every table has Row Level Security enabled
5. **Version Storage**: Each version stores full file path in Storage
6. **Classification Metadata**: JSONB for flexible classification results
7. **Activity Logging**: Comprehensive audit trail with JSONB metadata
8. **Permission Granularity**: Separate view/download/edit permissions
9. **Expiration Support**: Time-based access control on shares/permissions
10. **Admin Bypass**: Admins have elevated access via policies