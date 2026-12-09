-- Migration 003: Triggers and Functions
-- Run this in Supabase SQL Editor after 002

-- Function to update updated_at column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to all tables
CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_categories_updated_at
    BEFORE UPDATE ON categories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_folders_updated_at
    BEFORE UPDATE ON folders
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_documents_updated_at
    BEFORE UPDATE ON documents
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_shared_documents_updated_at
    BEFORE UPDATE ON shared_documents
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to auto-create profile on user signup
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

-- Function to log activity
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

-- Function to get activity timeline (for dashboard charts)
CREATE OR REPLACE FUNCTION get_activity_timeline(days INTEGER DEFAULT 7)
RETURNS TABLE(date DATE, count BIGINT) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        gs.date::DATE,
        COALESCE(COUNT(al.id), 0)::BIGINT
    FROM generate_series(
        CURRENT_DATE - (days - 1) * INTERVAL '1 day',
        CURRENT_DATE,
        INTERVAL '1 day'
    ) gs(date)
    LEFT JOIN activity_logs al ON al.created_at::DATE = gs.date::DATE
    GROUP BY gs.date
    ORDER BY gs.date;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get document stats by category
CREATE OR REPLACE FUNCTION get_document_stats_by_category()
RETURNS TABLE(category_id UUID, category_name TEXT, category_color TEXT, document_count BIGINT) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        c.id,
        c.name,
        c.color,
        COUNT(d.id)::BIGINT
    FROM categories c
    LEFT JOIN documents d ON d.category_id = c.id AND d.is_deleted = FALSE
    GROUP BY c.id, c.name, c.color
    ORDER BY COUNT(d.id) DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get storage stats
CREATE OR REPLACE FUNCTION get_storage_stats(p_user_id UUID DEFAULT NULL, p_is_admin BOOLEAN DEFAULT FALSE)
RETURNS TABLE(
    total_size BIGINT,
    document_count BIGINT,
    by_format JSONB,
    by_category JSONB
) AS $$
BEGIN
    RETURN QUERY
    WITH docs AS (
        SELECT 
            file_size,
            mime_type,
            category_id,
            c.name as category_name,
            c.color as category_color
        FROM documents d
        LEFT JOIN categories c ON d.category_id = c.id
        WHERE d.is_deleted = FALSE
        AND (p_is_admin OR d.owner_id = p_user_id)
    )
    SELECT 
        COALESCE(SUM(file_size), 0)::BIGINT as total_size,
        COUNT(*)::BIGINT as document_count,
        COALESCE(jsonb_object_agg(mime_type, jsonb_build_object('count', cnt, 'size', sz)), '{}'::jsonb) as by_format,
        COALESCE(jsonb_object_agg(category_name, jsonb_build_object('count', cnt, 'size', sz, 'color', category_color)), '{}'::jsonb) as by_category
    FROM (
        SELECT mime_type, COUNT(*) as cnt, SUM(file_size) as sz FROM docs GROUP BY mime_type
    ) fmt
    CROSS JOIN (
        SELECT category_name, category_color, COUNT(*) as cnt, SUM(file_size) as sz FROM docs GROUP BY category_name, category_color
    ) cat;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;