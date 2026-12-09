-- Migration 002: Seed Default Categories
-- Run this in Supabase SQL Editor after 001

INSERT INTO categories (name, description, color) VALUES
    ('Akademik', 'Dokumen terkait akademik dan pendidikan', '#3B82F6'),
    ('Administrasi', 'Dokumen administrasi umum', '#10B981'),
    ('Keuangan', 'Dokumen keuangan dan anggaran', '#F59E0B'),
    ('Laporan', 'Laporan periodik dan insiden', '#EF4444'),
    ('Surat', 'Surat masuk, keluar, dan internal', '#8B5CF6'),
    ('Lainnya', 'Kategori lainnya', '#6B7280')
ON CONFLICT (name) DO NOTHING;