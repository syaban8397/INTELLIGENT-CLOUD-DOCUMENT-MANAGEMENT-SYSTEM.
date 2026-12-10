'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Folder } from '@/types';
import { Folder as FolderIcon, Pencil, Trash2, Plus, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FoldersPageProps {
  initialData?: {
    folders: Folder[];
  };
}

export function FoldersClient({ initialData }: FoldersPageProps) {
  const [folders, setFolders] = useState<Folder[]>(initialData?.folders || []);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingFolder, setEditingFolder] = useState<Folder | null>(null);
  const [formData, setFormData] = useState({ name: '', parent_id: '' });
  const [error, setError] = useState('');

  const supabase = createClient();

  const fetchFolders = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('folders')
      .select(`
        *,
        owner:profiles!folders_owner_id_fkey (id, full_name),
        children:folders!folders_parent_id_fkey (id, name),
        documents(count)
      `)
      .order('name');
    setFolders(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchFolders();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const targetParentId = editingFolder ? editingFolder.parent_id : (formData.parent_id || null);
    const duplicate = folders.some(f =>
      f.id !== editingFolder?.id &&
      (f.parent_id || null) === (targetParentId || null) &&
      f.name.trim().toLowerCase() === formData.name.trim().toLowerCase()
    );
    if (duplicate) {
      setError('Nama folder sudah digunakan pada lokasi yang sama');
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      const { data: profile } = await supabase
        .from('profiles')
        .select('id')
        .eq('user_id', user?.id)
        .single();

      if (!profile) throw new Error('Profile not found');

      if (editingFolder) {
        const { error } = await supabase
          .from('folders')
          .update({ name: formData.name })
          .eq('id', editingFolder.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('folders')
          .insert({
            name: formData.name,
            parent_id: formData.parent_id || null,
            owner_id: profile.id,
          });

        if (error) throw error;
      }

      setShowModal(false);
      setEditingFolder(null);
      setFormData({ name: '', parent_id: '' });
      fetchFolders();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan folder');
    }
  };

  const handleEdit = (folder: Folder) => {
    setEditingFolder(folder);
    setFormData({ name: folder.name, parent_id: folder.parent_id || '' });
    setShowModal(true);
  };

  const handleDelete = async (folder: Folder) => {
    if (!confirm(`Hapus folder "${folder.name}"? Dokumen di dalamnya akan dipindahkan ke root.`)) return;

    try {
      // Pindahkan submenu ke parent folder ini dan dokumen ke root terlebih dahulu
      const { error: reparentError } = await supabase
        .from('folders')
        .update({ parent_id: folder.parent_id })
        .eq('parent_id', folder.id);
      if (reparentError) throw reparentError;

      const { error: moveError } = await supabase
        .from('documents')
        .update({ folder_id: null })
        .eq('folder_id', folder.id);
      if (moveError) throw moveError;

      const { error } = await supabase
        .from('folders')
        .delete()
        .eq('id', folder.id);

      if (error) throw error;
      fetchFolders();
    } catch (err) {
      setError('Gagal menghapus folder');
    }
  };

  const openCreateModal = () => {
    setEditingFolder(null);
    setFormData({ name: '', parent_id: '' });
    setShowModal(true);
  };

  const getRootFolders = () => folders.filter(f => !f.parent_id);
  const getChildFolders = (parentId: string) => folders.filter(f => f.parent_id === parentId);

  const renderFolderTree = (foldersToRender: Folder[], level = 0) => (
    <div className={cn('space-y-1', level > 0 && 'ml-6 border-l border-stone-200 pl-4')}>
      {foldersToRender.map(folder => (
        <div key={folder.id}>
          <div className="flex items-center gap-2 p-2 hover:bg-stone-50 rounded-lg">
            <FolderIcon className="h-5 w-5 flex-shrink-0 text-amber-500" strokeWidth={1.75} />
            <span className="font-medium text-gray-900 flex-1">{folder.name}</span>
            <span className="text-sm text-gray-400">
              {folder.children?.length || 0} subfolder, {folder.documents?.[0]?.count ?? folder.document_count ?? 0} dokumen
            </span>
            <button
              onClick={() => handleEdit(folder)}
              className="icon-btn p-1.5 hover:text-primary-600"
              title="Edit"
              aria-label={`Edit folder ${folder.name}`}
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              onClick={() => handleDelete(folder)}
              className="icon-btn p-1.5 hover:bg-red-50 hover:text-red-600"
              title="Hapus"
              aria-label={`Hapus folder ${folder.name}`}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
          {renderFolderTree(getChildFolders(folder.id), level + 1)}
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manajemen Folder</h1>
          <p className="text-gray-600 mt-1">Kelola struktur folder dokumen Anda</p>
        </div>
        <button onClick={openCreateModal} className="btn-primary">
          <Plus className="h-4 w-4" /> Buat Folder
        </button>
      </div>

      <div className="card">
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
          </div>
        ) : folders.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-gray-500 mb-4">Belum ada folder</p>
            <button onClick={openCreateModal} className="btn-primary">
              Buat Folder Pertama
            </button>
          </div>
        ) : (
          <div className="p-4">
            {renderFolderTree(getRootFolders())}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">
                {editingFolder ? 'Edit Folder' : 'Buat Folder Baru'}
              </h2>
              <button
                onClick={() => { setShowModal(false); setEditingFolder(null); setFormData({ name: '', parent_id: '' }); }}
                className="icon-btn"
                aria-label="Tutup"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  {error}
                </div>
              )}
              <div>
                <label htmlFor="folderName" className="label">Nama Folder</label>
                <input suppressHydrationWarning
                  id="folderName"
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="input"
                  placeholder="Nama folder"
                  required
                  autoFocus
                />
              </div>
              <div>
                <label htmlFor="parentFolder" className="label">Folder Induk (Opsional)</label>
                <select suppressHydrationWarning
                  id="parentFolder"
                  value={formData.parent_id}
                  onChange={(e) => setFormData(prev => ({ ...prev, parent_id: e.target.value }))}
                  className="input"
                >
                  <option value="">Root (Tidak ada folder induk)</option>
                  {getRootFolders().map(f => (
                    <option key={f.id} value={f.id}>{f.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => { setShowModal(false); setEditingFolder(null); setFormData({ name: '', parent_id: '' }); }}
                  className="btn-secondary"
                >
                  Batal
                </button>
                <button type="submit" className="btn-primary" disabled={loading}>
                  {editingFolder ? 'Simpan Perubahan' : 'Buat Folder'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}