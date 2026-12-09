'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Document, Folder, Category } from '@/types';
import { formatFileSize, formatRelativeTime, getFileIcon, validateFile, generateStoragePath } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface DocumentsPageProps {
  initialData?: {
    documents: Document[];
    folders: Folder[];
    categories: Category[];
    total: number;
    page: number;
    pageSize: number;
  };
}

export function DocumentsClient({ initialData }: DocumentsPageProps) {
  const [documents, setDocuments] = useState<Document[]>(initialData?.documents || []);
  const [folders, setFolders] = useState<Folder[]>(initialData?.folders || []);
  const [categories, setCategories] = useState<Category[]>(initialData?.categories || []);
  const [total, setTotal] = useState(initialData?.total || 0);
  const [page, setPage] = useState(initialData?.page || 1);
  const [pageSize] = useState(initialData?.pageSize || 20);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const [filters, setFilters] = useState({
    query: '',
    category_id: '',
    folder_id: '',
    sort_by: 'created_at' as const,
    sort_order: 'desc' as const,
  });
  const [error, setError] = useState('');

  const supabase = createClient();

  const fetchDocuments = async () => {
    setLoading(true);
    setError('');

    let query = supabase
      .from('documents')
      .select(`
        *,
        categories (id, name, color),
        folders (id, name),
        profiles!documents_owner_id_fkey (id, full_name)
      `, { count: 'exact' })
      .eq('is_deleted', false)
      .order(filters.sort_by, { ascending: filters.sort_order === 'asc' })
      .range((page - 1) * pageSize, page * pageSize - 1);

    if (filters.query) {
      query = query.ilike('title', `%${filters.query}%`);
    }
    if (filters.category_id) {
      query = query.eq('category_id', filters.category_id);
    }
    if (filters.folder_id) {
      query = query.eq('folder_id', filters.folder_id);
    }

    const { data, error, count } = await query;

    if (error) {
      setError(error.message);
    } else {
      setDocuments(data || []);
      setTotal(count || 0);
    }
    setLoading(false);
  };

  const fetchFolders = async () => {
    const { data } = await supabase
      .from('folders')
      .select('id, name, parent_id')
      .order('name');
    setFolders(data || []);
  };

  const fetchCategories = async () => {
    const { data } = await supabase
      .from('categories')
      .select('id, name, color')
      .order('name');
    setCategories(data || []);
  };

  useEffect(() => {
    fetchDocuments();
    fetchFolders();
    fetchCategories();
  }, [page, filters]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validFiles: File[] = [];
    
    files.forEach(file => {
      const validation = validateFile(file);
      if (validation.valid) {
        validFiles.push(file);
      } else {
        setError(validation.error || 'File tidak valid');
      }
    });
    
    setSelectedFiles(prev => [...prev, ...validFiles]);
    e.target.value = '';
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const uploadFiles = async () => {
    if (selectedFiles.length === 0) return;
    
    setUploading(true);
    setError('');

    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i];
      setUploadProgress(prev => ({ ...prev, [file.name]: 0 }));

      try {
        // Get current user profile
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('User not authenticated');

        const { data: profile } = await supabase
          .from('profiles')
          .select('id')
          .eq('user_id', user.id)
          .single();

        if (!profile) throw new Error('Profile not found');

        // Generate storage path
        const storagePath = generateStoragePath(profile.id, filters.folder_id || null, file.name);

        // Upload to storage
        const { error: uploadError } = await supabase.storage
          .from('documents')
          .upload(storagePath, file, {
            cacheControl: '3600',
            upsert: false,
          });

        if (uploadError) throw uploadError;

        setUploadProgress(prev => ({ ...prev, [file.name]: 100 }));

        // Create document record
        const { error: docError } = await supabase
          .from('documents')
          .insert({
            title: file.name.replace(/\.[^/.]+$/, ''),
            file_name: file.name,
            file_path: storagePath,
            file_size: file.size,
            mime_type: file.type,
            extension: file.name.split('.').pop() || '',
            owner_id: profile.id,
            folder_id: filters.folder_id || null,
            category_id: filters.category_id || categories[0]?.id,
            current_version: 1,
            classification_status: 'pending',
          });

        if (docError) throw docError;

        // Create initial version record
        const { data: newDoc } = await supabase
          .from('documents')
          .select('id')
          .eq('file_path', storagePath)
          .single();

        if (newDoc) {
          await supabase
            .from('document_versions')
            .insert({
              document_id: newDoc.id,
              version_number: 1,
              file_path: storagePath,
              file_size: file.size,
              mime_type: file.type,
              changed_by: profile.id,
              change_summary: 'Versi awal',
            });
        }

        // Log activity
        await supabase.rpc('log_activity', {
          p_user_id: profile.id,
          p_action: 'upload',
          p_entity_type: 'document',
          p_entity_id: newDoc?.id,
          p_metadata: { file_name: file.name, file_size: file.size },
        });

      } catch (err) {
        setError(`Gagal mengunggah ${file.name}: ${err instanceof Error ? err.message : 'Unknown error'}`);
        setUploadProgress(prev => ({ ...prev, [file.name]: -1 }));
      }
    }

    setSelectedFiles([]);
    setShowUpload(false);
    setUploadProgress({});
    fetchDocuments();
    setUploading(false);
  };

  const handleDelete = async (doc: Document) => {
    if (!confirm(`Hapus "${doc.title}"?`)) return;

    try {
      const { error } = await supabase
        .from('documents')
        .update({ is_deleted: true, deleted_at: new Date().toISOString() })
        .eq('id', doc.id);

      if (error) throw error;

      // Log activity
      const { data: { user } } = await supabase.auth.getUser();
      const { data: profile } = await supabase
        .from('profiles')
        .select('id')
        .eq('user_id', user?.id)
        .single();

      if (profile) {
        await supabase.rpc('log_activity', {
          p_user_id: profile.id,
          p_action: 'delete',
          p_entity_type: 'document',
          p_entity_id: doc.id,
          p_metadata: { title: doc.title },
        });
      }

      fetchDocuments();
    } catch (err) {
      setError('Gagal menghapus dokumen');
    }
  };

  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Kelola Dokumen</h1>
          <p className="text-gray-600 mt-1">Unggah, kelola, dan cari dokumen Anda</p>
        </div>
        <button
          onClick={() => setShowUpload(true)}
          className="btn-primary"
          disabled={uploading}
        >
          + Unggah Dokumen
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label htmlFor="search" className="label">Cari</label>
            <input
              id="search"
              type="text"
              value={filters.query}
              onChange={(e) => setFilters(prev => ({ ...prev, query: e.target.value, page: 1 }))}
              className="input"
              placeholder="Cari nama dokumen..."
            />
          </div>
          <div className="w-full sm:w-48">
            <label htmlFor="category" className="label">Kategori</label>
            <select
              id="category"
              value={filters.category_id}
              onChange={(e) => setFilters(prev => ({ ...prev, category_id: e.target.value, page: 1 }))}
              className="input"
            >
              <option value="">Semua Kategori</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="w-full sm:w-48">
            <label htmlFor="folder" className="label">Folder</label>
            <select
              id="folder"
              value={filters.folder_id}
              onChange={(e) => setFilters(prev => ({ ...prev, folder_id: e.target.value, page: 1 }))}
              className="input"
            >
              <option value="">Semua Folder</option>
              <option value="root">Root (Tanpa Folder)</option>
              {folders.map(f => (
                <option key={f.id} value={f.id}>{f.name}</option>
              ))}
            </select>
          </div>
          <div className="w-full sm:w-48">
            <label htmlFor="sort" className="label">Urutkan</label>
            <select
              id="sort"
              value={`${filters.sort_by}:${filters.sort_order}`}
              onChange={(e) => {
                const [sort_by, sort_order] = e.target.value.split(':');
                setFilters(prev => ({ ...prev, sort_by: sort_by as any, sort_order: sort_order as any }));
              }}
              className="input"
            >
              <option value="created_at:desc">Terbaru</option>
              <option value="created_at:asc">Terlama</option>
              <option value="title:asc">Nama (A-Z)</option>
              <option value="title:desc">Nama (Z-A)</option>
              <option value="file_size:desc">Ukuran (Besar-Kecil)</option>
              <option value="file_size:asc">Ukuran (Kecil-Besar)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Documents Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-2 text-gray-500">Memuat dokumen...</p>
          </div>
        ) : documents.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-gray-500 mb-4">Belum ada dokumen</p>
            <button onClick={() => setShowUpload(true)} className="btn-primary">
              Unggah Dokumen Pertama
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dokumen</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kategori</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Folder</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ukuran</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Diunggah</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {documents.map((doc) => (
                    <tr key={doc.id} className="hover:bg-gray-50">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-lg">
                            {getFileIcon(doc.mime_type)}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 truncate max-w-xs">{doc.title}</p>
                            <p className="text-sm text-gray-500">{doc.file_name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        {doc.categories && (
                          <span className="badge" style={{ backgroundColor: doc.categories.color + '20', color: doc.categories.color }}>
                            {doc.categories.name}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-500">
                        {doc.folders?.name || '—'}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-500">
                        {formatFileSize(doc.file_size)}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-500">
                        {formatRelativeTime(doc.created_at)}
                      </td>
                      <td className="px-4 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <a
                            href={`/api/documents/${doc.id}/download`}
                            className="btn-ghost btn-sm p-2"
                            title="Unduh"
                          >
                            📥
                          </a>
                          <button
                            onClick={() => handleDelete(doc)}
                            className="btn-ghost btn-sm p-2 text-red-600 hover:bg-red-50"
                            title="Hapus"
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="px-4 py-3 border-t border-gray-200 flex items-center justify-between">
                <p className="text-sm text-gray-500">
                  Menampilkan {(page - 1) * pageSize + 1} - {Math.min(page * pageSize, total)} dari {total}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="btn-secondary btn-sm"
                  >
                    Sebelumnya
                  </button>
                  <button
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="btn-secondary btn-sm"
                  >
                    Selanjutnya
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Upload Modal */}
      {showUpload && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Unggah Dokumen</h2>
              <button
                onClick={() => { setShowUpload(false); setSelectedFiles([]); }}
                className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
              >
                ×
              </button>
            </div>
            <div className="p-6 space-y-4">
              <input
                type="file"
                multiple
                onChange={handleFileSelect}
                accept=".pdf,.docx,.xlsx,.pptx,.jpg,.jpeg,.png,.txt"
                className="input"
                disabled={uploading}
              />

              {selectedFiles.length > 0 && (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {selectedFiles.map((file, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <span className="text-2xl">{getFileIcon(file.type)}</span>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 truncate">{file.name}</p>
                        <p className="text-sm text-gray-500">{formatFileSize(file.size)}</p>
                        {uploadProgress[file.name] !== undefined && (
                          <div className="mt-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary-600 transition-all"
                              style={{
                                width: `${uploadProgress[file.name] >= 0 ? uploadProgress[file.name] : 0}%`,
                                backgroundColor: uploadProgress[file.name] === -1 ? '#ef4444' : '#3b82f6'
                              }}
                            />
                          </div>
                        )}
                      </div>
                      <button
                        onClick={() => removeFile(index)}
                        className="text-gray-400 hover:text-red-600"
                        disabled={uploading}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  {error}
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                <button
                  onClick={() => { setShowUpload(false); setSelectedFiles([]); }}
                  className="btn-secondary"
                  disabled={uploading}
                >
                  Batal
                </button>
                <button
                  onClick={uploadFiles}
                  className="btn-primary"
                  disabled={uploading || selectedFiles.length === 0}
                >
                  {uploading ? 'Mengunggah...' : 'Unggah'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}