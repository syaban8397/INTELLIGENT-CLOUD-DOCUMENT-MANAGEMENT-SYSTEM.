'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Document, Folder, Category } from '@/types';
import { Download, Trash2, Plus, X, Search, Upload } from 'lucide-react';
import { formatFileSize, formatRelativeTime, validateFile, generateStoragePath } from '@/lib/utils';
import { FileIcon } from '@/components/ui/FileIcon';
import { useFeedback } from '@/components/ui/Feedback';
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
  scope?: 'mine' | 'all';
  ownerId?: string;
}

export function DocumentsClient({ initialData, scope = 'all', ownerId }: DocumentsPageProps) {
  const searchParams = useSearchParams();
  const { notify, askConfirm } = useFeedback();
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
  const [filters, setFilters] = useState<{
    query: string;
    category_id: string;
    folder_id: string;
    mime_type: string;
    owner_query: string;
    date_from: string;
    date_to: string;
    sort_by: 'name' | 'title' | 'created_at' | 'updated_at' | 'file_size';
    sort_order: 'asc' | 'desc';
  }>({
    query: searchParams.get('q') ?? '',
    category_id: '',
    folder_id: '',
    mime_type: '',
    owner_query: '',
    date_from: '',
    date_to: '',
    sort_by: 'created_at',
    sort_order: 'desc',
  });
  const [error, setError] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState(filters.query);
  const [debouncedOwnerQuery, setDebouncedOwnerQuery] = useState('');

  const supabase = createClient();

  // Debounce pencarian teks agar tidak mengirim query setiap ketikan.
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQuery(filters.query);
      setDebouncedOwnerQuery(filters.owner_query);
    }, 300);
    return () => clearTimeout(t);
  }, [filters.query, filters.owner_query]);

  const fetchDocuments = useCallback(async () => {
    setLoading(true);
    setError('');

    let query = supabase
      .from('documents')
      .select(`
        *,
        category:categories (id, name, color),
        folder:folders (id, name),
        profiles!documents_owner_id_fkey (id, full_name)
      `, { count: 'exact' })
      .eq('is_deleted', false)
      .order(filters.sort_by, { ascending: filters.sort_order === 'asc' })
      .range((page - 1) * pageSize, page * pageSize - 1);

    if (scope === 'mine' && ownerId) {
      query = query.eq('owner_id', ownerId);
    }
    if (debouncedQuery) {
      query = query.ilike('title', `%${debouncedQuery}%`);
    }
    if (filters.category_id) {
      query = query.eq('category_id', filters.category_id);
    }
    if (filters.folder_id) {
      query = filters.folder_id === 'root'
        ? query.is('folder_id', null)
        : query.eq('folder_id', filters.folder_id);
    }
    if (filters.mime_type) {
      query = query.eq('mime_type', filters.mime_type);
    }
    if (filters.date_from) {
      query = query.gte('created_at', filters.date_from);
    }
    if (filters.date_to) {
      query = query.lte('created_at', `${filters.date_to}T23:59:59`);
    }
    if (debouncedOwnerQuery) {
      const { data: matchedProfiles } = await supabase
        .from('profiles')
        .select('id')
        .ilike('full_name', `%${debouncedOwnerQuery}%`);
      const ownerIds = (matchedProfiles || []).map(p => p.id);
      query = query.in('owner_id', ownerIds.length > 0 ? ownerIds : ['00000000-0000-0000-0000-000000000000']);
    }

    const { data, error, count } = await query;

    if (error) {
      setError(error.message);
    } else {
      setDocuments(data || []);
      setTotal(count || 0);
    }
    setLoading(false);
  }, [filters, page, pageSize, scope, ownerId, supabase, debouncedQuery, debouncedOwnerQuery]);

  const fetchFolders = useCallback(async () => {
    const { data } = await supabase
      .from('folders')
      .select('id, name, parent_id, owner_id, created_at, updated_at')
      .order('name');
    setFolders(data || []);
  }, [supabase]);

  const fetchCategories = useCallback(async () => {
    const { data } = await supabase
      .from('categories')
      .select('id, name, description, color, created_at, updated_at')
      .order('name');
    setCategories(data || []);
  }, [supabase]);

  useEffect(() => {
    fetchDocuments();
    fetchFolders();
    fetchCategories();
  }, [fetchDocuments, fetchFolders, fetchCategories]);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null) {
      setFilters(prev => (prev.query === q ? prev : { ...prev, query: q }));
      setPage(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    if (!showUpload) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !uploading) {
        setShowUpload(false);
        setSelectedFiles([]);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [showUpload, uploading]);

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

    let uploadedCount = 0;
    let failedCount = 0;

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
          .maybeSingle();

        if (!profile) throw new Error('Profile not found');

        // Generate storage path (filter 'root' berarti tanpa folder)
        const uploadFolderId = filters.folder_id && filters.folder_id !== 'root' ? filters.folder_id : null;
        const storagePath = generateStoragePath(profile.id, uploadFolderId, file.name);

        const categoryId = filters.category_id || categories[0]?.id;
        if (!categoryId) throw new Error('Kategori belum tersedia. Muat ulang halaman lalu coba lagi.');

        // Upload to storage
        const { error: uploadError } = await supabase.storage
          .from('documents')
          .upload(storagePath, file, {
            cacheControl: '3600',
            upsert: false,
          });

        if (uploadError) throw uploadError;

        setUploadProgress(prev => ({ ...prev, [file.name]: 100 }));

        // Create document record dan ambil id dalam satu permintaan
        const { data: newDoc, error: docError } = await supabase
          .from('documents')
          .insert({
            title: file.name.replace(/\.[^/.]+$/, ''),
            file_name: file.name,
            file_path: storagePath,
            file_size: file.size,
            mime_type: file.type,
            extension: file.name.split('.').pop() || '',
            owner_id: profile.id,
            folder_id: uploadFolderId,
            category_id: categoryId,
            current_version: 1,
            classification_status: 'pending',
          })
          .select('id')
          .single();

        if (docError || !newDoc) {
          // Hindari berkas yatim di Storage bila pencatatan gagal
          await supabase.storage.from('documents').remove([storagePath]);
          throw docError ?? new Error('Gagal menyimpan dokumen');
        }

        // Create initial version record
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

        // Log activity
        await supabase.rpc('log_activity', {
          p_user_id: profile.id,
          p_action: 'upload',
          p_entity_type: 'document',
          p_entity_id: newDoc.id,
          p_metadata: { file_name: file.name, file_size: file.size },
        });

        uploadedCount++;

        // Picu klasifikasi otomatis berbasis kata kunci (Edge Function)
        const { error: fnError } = await supabase.functions.invoke('document-classification', {
          body: { documentId: newDoc.id, filePath: storagePath, mimeType: file.type },
        });
        if (fnError) {
          await supabase
            .from('documents')
            .update({ classification_status: 'failed' })
            .eq('id', newDoc.id);
        }

      } catch (err) {
        failedCount++;
        setError(`Gagal mengunggah ${file.name}: ${err instanceof Error ? err.message : 'Unknown error'}`);
        setUploadProgress(prev => ({ ...prev, [file.name]: -1 }));
      }
    }

    setSelectedFiles([]);
    setShowUpload(false);
    setUploadProgress({});
    if (uploadedCount > 0) notify(`${uploadedCount} berkas berhasil diunggah`);
    if (failedCount > 0) notify(`${failedCount} berkas gagal diunggah`, 'error');
    fetchDocuments();
    setUploading(false);
  };

  const handleDelete = async (doc: Document) => {
    const ok = await askConfirm({
      title: 'Hapus Dokumen',
      message: `Hapus "${doc.title}"? Dokumen akan dihapus dari daftar Anda.`,
      confirmLabel: 'Hapus',
      danger: true,
    });
    if (!ok) return;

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
        .maybeSingle();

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
      notify('Dokumen berhasil dihapus');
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
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Kelola Dokumen</h1>
          <p className="mt-1.5 text-sm leading-relaxed text-stone-600">Unggah, kelola, dan cari dokumen Anda</p>
        </div>
        <button
          onClick={() => setShowUpload(true)}
          className="btn-primary"
          disabled={uploading}
        >
          <Plus className="h-4 w-4" /> Unggah Dokumen
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label htmlFor="search" className="label">Cari</label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input suppressHydrationWarning
                id="search"
                type="text"
                value={filters.query}
                onChange={(e) => { setFilters(prev => ({ ...prev, query: e.target.value })); setPage(1); }}
                className="input pl-10"
                placeholder="Cari nama dokumen..."
              />
            </div>
          </div>
          <div className="w-full sm:w-48">
            <label htmlFor="category" className="label">Kategori</label>
            <select suppressHydrationWarning
              id="category"
              value={filters.category_id}
              onChange={(e) => { setFilters(prev => ({ ...prev, category_id: e.target.value })); setPage(1); }}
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
            <select suppressHydrationWarning
              id="folder"
              value={filters.folder_id}
              onChange={(e) => { setFilters(prev => ({ ...prev, folder_id: e.target.value })); setPage(1); }}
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
            <select suppressHydrationWarning
              id="sort"
              value={`${filters.sort_by}:${filters.sort_order}`}
              onChange={(e) => {
                const [sort_by, sort_order] = e.target.value.split(':');
                setFilters(prev => ({ ...prev, sort_by: sort_by as typeof prev.sort_by, sort_order: sort_order as typeof prev.sort_order }));
                setPage(1);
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
        <div className="mt-4 flex flex-col gap-4 border-t border-stone-100 pt-4 sm:flex-row">
          <div className="w-full sm:w-48">
            <label htmlFor="formatFilter" className="label">Format</label>
            <select suppressHydrationWarning
              id="formatFilter"
              value={filters.mime_type}
              onChange={(e) => { setFilters(prev => ({ ...prev, mime_type: e.target.value })); setPage(1); }}
              className="input"
            >
              <option value="">Semua Format</option>
              <option value="application/pdf">PDF</option>
              <option value="application/vnd.openxmlformats-officedocument.wordprocessingml.document">DOCX</option>
              <option value="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet">XLSX</option>
              <option value="application/vnd.openxmlformats-officedocument.presentationml.presentation">PPTX</option>
              <option value="image/jpeg">JPG</option>
              <option value="image/png">PNG</option>
              <option value="text/plain">TXT</option>
            </select>
          </div>
          <div className="flex-1">
            <label htmlFor="ownerFilter" className="label">Pemilik</label>
            <input suppressHydrationWarning
              id="ownerFilter"
              type="text"
              value={filters.owner_query}
              onChange={(e) => { setFilters(prev => ({ ...prev, owner_query: e.target.value })); setPage(1); }}
              className="input"
              placeholder="Cari nama pemilik..."
            />
          </div>
          <div className="w-full sm:w-44">
            <label htmlFor="dateFromFilter" className="label">Dari Tanggal</label>
            <input suppressHydrationWarning
              id="dateFromFilter"
              type="date"
              value={filters.date_from}
              onChange={(e) => { setFilters(prev => ({ ...prev, date_from: e.target.value })); setPage(1); }}
              className="input"
            />
          </div>
          <div className="w-full sm:w-44">
            <label htmlFor="dateToFilter" className="label">Sampai Tanggal</label>
            <input suppressHydrationWarning
              id="dateToFilter"
              type="date"
              value={filters.date_to}
              onChange={(e) => { setFilters(prev => ({ ...prev, date_to: e.target.value })); setPage(1); }}
              className="input"
            />
          </div>
        </div>
      </div>

      {/* Documents Table */}
      <div className="card overflow-hidden">
        {loading && documents.length === 0 ? (
          <div className="p-8 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-stone-200 border-t-primary-600"></div>
            <p className="mt-2 text-gray-500">Memuat dokumen...</p>
          </div>
        ) : documents.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-gray-500 mb-4">Belum ada dokumen</p>
            <button onClick={() => setShowUpload(true)} className="btn-primary">
              <Upload className="h-4 w-4" /> Unggah Dokumen Pertama
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-stone-200 bg-stone-50/70">
                  <tr>
                    <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-500">Dokumen</th>
                    <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-500">Kategori</th>
                    <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-500">Folder</th>
                    <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-500">Ukuran</th>
                    <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-500">Diunggah</th>
                    <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-stone-500">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {documents.map((doc) => (
                    <tr key={doc.id} className="hover:bg-stone-50/70">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <FileIcon mimeType={doc.mime_type} />
                          <div>
                            <Link href={`/documents/${doc.id}`} className="font-medium text-gray-900 truncate max-w-xs hover:text-primary-600 transition-colors" title={doc.title}>{doc.title}</Link>
                            <p className="text-sm text-gray-500">{doc.file_name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        {doc.category && (
                          <span className="badge" style={{ backgroundColor: doc.category.color + '20', color: doc.category.color }}>
                            {doc.category.name}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-500">
                        {doc.folder?.name || '—'}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-500">
                        {formatFileSize(doc.file_size)}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-500" suppressHydrationWarning>
                        {formatRelativeTime(doc.created_at)}
                      </td>
                      <td className="px-4 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <a
                            href={`/api/documents/${doc.id}/download`}
                            className="btn-ghost btn-sm p-2"
                            title="Unduh"
                          >
                            <Download className="h-4 w-4" />
                          </a>
                          <button
                            onClick={() => handleDelete(doc)}
                            className="btn-ghost btn-sm p-2 text-red-600 hover:bg-red-50"
                            title="Hapus"
                          >
                            <Trash2 className="h-4 w-4" />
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
              <div className="px-4 py-3 border-t border-stone-200 flex items-center justify-between">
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
            <div className="p-6 border-b border-stone-200 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Unggah Dokumen</h2>
              <button
                onClick={() => { setShowUpload(false); setSelectedFiles([]); }}
                className="icon-btn"
                aria-label="Tutup"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <input suppressHydrationWarning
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
                      <FileIcon mimeType={file.type} size="sm" />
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
                        className="icon-btn hover:bg-red-50 hover:text-red-600"
                        disabled={uploading}
                        aria-label={`Hapus ${file.name} dari daftar`}
                      >
                        <X className="h-4 w-4" />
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

              <div className="flex justify-end gap-3 pt-4 border-t border-stone-200">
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