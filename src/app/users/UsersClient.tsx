'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Profile } from '@/types';
import { Search, Info, Power } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useFeedback } from '@/components/ui/Feedback';
import { cn, formatRelativeTime } from '@/lib/utils';

interface UsersPageProps {
  initialData?: {
    users: Profile[];
    total: number;
    page: number;
    pageSize: number;
  };
}

export function UsersClient({ initialData }: UsersPageProps) {
  const { profile: currentProfile } = useAuth();
  const { notify, askConfirm } = useFeedback();
  const [users, setUsers] = useState<Profile[]>(initialData?.users || []);
  const [total, setTotal] = useState(initialData?.total || 0);
  const [page, setPage] = useState(initialData?.page || 1);
  const [pageSize] = useState(initialData?.pageSize || 20);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [error, setError] = useState('');

  const supabase = createClient();

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');

    let query = supabase
      .from('profiles')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range((page - 1) * pageSize, page * pageSize - 1);

    if (debouncedSearch) {
      query = query.ilike('full_name', `%${debouncedSearch}%`);
    }

    const { data, error, count } = await query;

    if (error) {
      setError(error.message);
    } else {
      setUsers(data || []);
      setTotal(count || 0);
    }
    setLoading(false);
  }, [page, pageSize, debouncedSearch, supabase]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleRoleChange = async (user: Profile, newRole: 'admin' | 'user') => {
    if (currentProfile && user.id === currentProfile.id) {
      setError('Anda tidak dapat mengubah peran akun sendiri');
      return;
    }
    const ok = await askConfirm({
      title: 'Ubah Peran Pengguna',
      message: `Ubah peran ${user.full_name || 'user'} menjadi ${newRole === 'admin' ? 'Administrator' : 'Pengguna'}?`,
      confirmLabel: 'Ubah Peran',
    });
    if (!ok) return;

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('id', user.id);

      if (error) throw error;

      // Log activity
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      const { data: currentProfile } = await supabase
        .from('profiles')
        .select('id')
        .eq('user_id', currentUser?.id)
        .maybeSingle();

      if (currentProfile) {
        await supabase.rpc('log_activity', {
          p_user_id: currentProfile.id,
          p_action: 'role_change',
          p_entity_type: 'user',
          p_entity_id: user.id,
          p_metadata: { old_role: user.role, new_role: newRole },
        });
      }

      notify('Peran pengguna berhasil diubah');
      fetchUsers();
    } catch (err) {
      setError('Gagal mengubah peran');
    }
  };

  const handleToggleStatus = async (user: Profile) => {
    if (currentProfile && user.id === currentProfile.id) {
      setError('Anda tidak dapat menonaktifkan akun sendiri');
      return;
    }

    const nextActive = user.is_active === false;
    const ok = await askConfirm({
      title: nextActive ? 'Aktifkan Pengguna' : 'Nonaktifkan Pengguna',
      message: `${nextActive ? 'Aktifkan' : 'Nonaktifkan'} pengguna ${user.full_name || 'ini'}?${nextActive ? '' : ' Pengguna tidak akan dapat masuk selama nonaktif.'}`,
      confirmLabel: nextActive ? 'Aktifkan' : 'Nonaktifkan',
      danger: !nextActive,
    });
    if (!ok) return;

    const { error } = await supabase
      .from('profiles')
      .update({ is_active: nextActive })
      .eq('id', user.id);

    if (error) {
      setError(error.code === '42703'
        ? 'Kolom status belum tersedia. Jalankan migrasi 006 terlebih dahulu di Supabase.'
        : `Gagal mengubah status pengguna: ${error.message}`);
      return;
    }

    notify(`Pengguna berhasil ${nextActive ? 'diaktifkan' : 'dinonaktifkan'}`);
    fetchUsers();
  };

  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="space-y-6">
      {error && (
        <div role="alert" className="animate-fade-in flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <Info className="h-4 w-4 flex-shrink-0" />
          {error}
        </div>
      )}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Manajemen Pengguna</h1>
          <p className="mt-1.5 text-sm leading-relaxed text-stone-600">Kelola pengguna dan hak akses (hanya Administrator)</p>
        </div>
      </div>

      {/* Search */}
      <div className="card p-4">
        <div className="flex gap-4">
          <div className="flex-1 max-w-md">
            <label htmlFor="userSearch" className="label">Cari Pengguna</label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input suppressHydrationWarning
                id="userSearch"
                type="text"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="input pl-10"
                placeholder="Cari nama..."
              />
            </div>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="card overflow-hidden">
        {loading && users.length === 0 ? (
          <div className="p-8 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-stone-200 border-t-primary-600"></div>
          </div>
        ) : users.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            Tidak ada pengguna ditemukan
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-stone-200 bg-stone-50/70">
                  <tr>
                    <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-500">Pengguna</th>
                    <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-500">Email</th>
                    <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-500">Peran</th>
                    <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-500">Terdaftar</th>
                    <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-stone-500">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-stone-50/70">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-medium">
                            {user.full_name?.charAt(0).toUpperCase() || 'U'}
                          </div>
                          <span className="font-medium text-gray-900">{user.full_name || 'Tanpa nama'}</span>
                          <span className={cn('badge', user.is_active === false ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700')}>
                            {user.is_active === false ? 'Nonaktif' : 'Aktif'}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-gray-500">{user.user_id}</td>
                      <td className="px-4 py-4">
                        <select suppressHydrationWarning
                          value={user.role}
                          onChange={(e) => handleRoleChange(user, e.target.value as 'admin' | 'user')}
                          className={cn(
                            'px-2 py-1 rounded-lg text-sm font-medium border',
                            user.role === 'admin'
                              ? 'bg-red-50 text-red-700 border-red-200'
                              : 'bg-blue-50 text-blue-700 border-blue-200'
                          )}
                        >
                          <option value="user">User</option>
                          <option value="admin">Administrator</option>
                        </select>
                      </td>
                      <td className="px-4 py-4 text-gray-500" suppressHydrationWarning>{formatRelativeTime(user.created_at)}</td>
                      <td className="px-4 py-4 text-right">
                        <button
                          onClick={() => handleToggleStatus(user)}
                          disabled={currentProfile?.id === user.id}
                          className={cn(
                            'btn-ghost btn-sm p-2',
                            user.is_active === false ? 'text-green-600 hover:bg-green-50' : 'text-red-600 hover:bg-red-50'
                          )}
                          title={user.is_active === false ? 'Aktifkan pengguna' : 'Nonaktifkan pengguna'}
                          aria-label={`${user.is_active === false ? 'Aktifkan' : 'Nonaktifkan'} ${user.full_name || 'pengguna'}`}
                        >
                          <Power className="h-4 w-4" />
                        </button>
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
    </div>
  );
}