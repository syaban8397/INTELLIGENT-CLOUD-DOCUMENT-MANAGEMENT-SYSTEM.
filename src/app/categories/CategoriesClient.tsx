'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Category } from '@/types';
import { Pencil, Trash2, Plus, X, Check } from 'lucide-react';
import { useFeedback } from '@/components/ui/Feedback';
import { cn } from '@/lib/utils';

interface CategoriesPageProps {
  initialData?: {
    categories: Category[];
  };
  isAdmin?: boolean;
}

export function CategoriesClient({ initialData, isAdmin = false }: CategoriesPageProps) {
  const { notify, askConfirm } = useFeedback();
  const [categories, setCategories] = useState<Category[]>(initialData?.categories || []);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({ name: '', description: '', color: '#3B82F6' });
  const [error, setError] = useState('');

  const supabase = createClient();
  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#6B7280', '#EC4899', '#06B6D4'];

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from('categories')
      .select(`
        *,
        documents(count)
      `)
      .order('name');
    setCategories(data || []);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      if (editingCategory) {
        const { error } = await supabase
          .from('categories')
          .update({ name: formData.name, description: formData.description, color: formData.color })
          .eq('id', editingCategory.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('categories')
          .insert({ name: formData.name, description: formData.description, color: formData.color });

        if (error) throw error;
      }

      notify(editingCategory ? 'Kategori berhasil diperbarui' : 'Kategori berhasil dibuat');
      setShowModal(false);
      setEditingCategory(null);
      setFormData({ name: '', description: '', color: '#3B82F6' });
      fetchCategories();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan kategori');
    }
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({ name: category.name, description: category.description || '', color: category.color });
    setShowModal(true);
  };

  const handleDelete = async (category: Category) => {
    if ((category.documents?.[0]?.count ?? 0) > 0) {
      setError('Tidak dapat menghapus kategori yang masih memiliki dokumen');
      return;
    }
    const ok = await askConfirm({
      title: 'Hapus Kategori',
      message: `Hapus kategori "${category.name}"? Tindakan ini tidak dapat dibatalkan.`,
      confirmLabel: 'Hapus',
      danger: true,
    });
    if (!ok) return;

    try {
      const { error } = await supabase
        .from('categories')
        .delete()
        .eq('id', category.id);

      if (error) throw error;
      notify('Kategori berhasil dihapus');
      fetchCategories();
    } catch (err) {
      setError('Gagal menghapus kategori');
    }
  };

  useEffect(() => {
    if (!showModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowModal(false);
        setEditingCategory(null);
        setFormData({ name: '', description: '', color: '#3B82F6' });
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [showModal]);

  const openCreateModal = () => {
    setEditingCategory(null);
    setFormData({ name: '', description: '', color: '#3B82F6' });
    setShowModal(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Manajemen Kategori</h1>
          <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
            {isAdmin ? 'Kelola kategori dokumen (hanya Administrator)' : 'Daftar kategori dokumen — pengelolaan hanya untuk Administrator'}
          </p>
        </div>
        {isAdmin && (
          <button onClick={openCreateModal} className="btn-primary">
            <Plus className="h-4 w-4" /> Tambah Kategori
          </button>
        )}
      </div>

      <div className="card">
        {loading ? (
          <div className="p-8 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-stone-200 border-t-primary-600"></div>
          </div>
        ) : categories.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-gray-500 mb-4">Belum ada kategori</p>
            {isAdmin && (
              <button onClick={openCreateModal} className="btn-primary">
                Tambah Kategori Pertama
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-stone-200 bg-stone-50/70">
                <tr>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-500">Warna</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-500">Nama</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-500">Deskripsi</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-500">Jumlah Dokumen</th>
                  {isAdmin && <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-stone-500">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {categories.map((category) => (
                  <tr key={category.id} className="hover:bg-stone-50/70">
                    <td className="px-4 py-4">
                      <div className="w-6 h-6 rounded-full border border-gray-300" style={{ backgroundColor: category.color }} />
                    </td>
                    <td className="px-4 py-4 font-medium text-gray-900">{category.name}</td>
                    <td className="px-4 py-4 text-gray-500">{category.description || '—'}</td>
                    <td className="px-4 py-4 text-gray-500">{(category.documents?.[0]?.count ?? 0)}</td>
                    {isAdmin && (
                    <td className="px-4 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleEdit(category)}
                          className="btn-ghost btn-sm p-2"
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(category)}
                          className="btn-ghost btn-sm p-2 text-red-600 hover:bg-red-50"
                          title="Hapus"
                          disabled={(category.documents?.[0]?.count ?? 0) > 0}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="p-6 border-b border-stone-200 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">
                {editingCategory ? 'Edit Kategori' : 'Tambah Kategori Baru'}
              </h2>
              <button
                onClick={() => { setShowModal(false); setEditingCategory(null); setFormData({ name: '', description: '', color: '#3B82F6' }); }}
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
                <label htmlFor="catName" className="label">Nama Kategori</label>
                <input suppressHydrationWarning
                  id="catName"
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="input"
                  placeholder="Nama kategori"
                  required
                  autoFocus
                />
              </div>
              <div>
                <label htmlFor="catDesc" className="label">Deskripsi</label>
                <textarea suppressHydrationWarning
                  id="catDesc"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  className="input"
                  placeholder="Deskripsi kategori"
                  rows={3}
                />
              </div>
              <div>
                <label className="label">Warna</label>
                <div className="flex flex-wrap gap-2">
                  {COLORS.map(color => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, color }))}
                      className={cn(
                        'flex h-8 w-8 items-center justify-center rounded-full border-2 text-white transition-transform',
                        formData.color === color ? 'scale-110 border-gray-900' : 'border-transparent hover:border-gray-300'
                      )}
                      style={{ backgroundColor: color }}
                      aria-label={`Pilih warna ${color}`}
                      aria-pressed={formData.color === color}
                    >
                      {formData.color === color && <Check className="h-4 w-4" />}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-stone-200">
                <button
                  type="button"
                  onClick={() => { setShowModal(false); setEditingCategory(null); setFormData({ name: '', description: '', color: '#3B82F6' }); }}
                  className="btn-secondary"
                >
                  Batal
                </button>
                <button type="submit" className="btn-primary" disabled={loading}>
                  {editingCategory ? 'Simpan Perubahan' : 'Tambah Kategori'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}