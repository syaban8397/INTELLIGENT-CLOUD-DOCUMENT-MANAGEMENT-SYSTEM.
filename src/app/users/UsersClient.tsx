'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Profile } from '@/types';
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
  const [users, setUsers] = useState<Profile[]>(initialData?.users || []);
  const [total, setTotal] = useState(initialData?.total || 0);
  const [page, setPage] = useState(initialData?.page || 1);
  const [pageSize] = useState(initialData?.pageSize || 20);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  const supabase = createClient();

  const fetchUsers = async () => {
    setLoading(true);
    setError('');

    let query = supabase
      .from('profiles')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range((page - 1) * pageSize, page * pageSize - 1);

    if (search) {
      query = query.ilike('full_name', `%${search}%`);
    }

    const { data, error, count } = await query;

    if (error) {
      setError(error.message);
    } else {
      setUsers(data || []);
      setTotal(count || 0);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, [page, search]);

  const handleRoleChange = async (user: Profile, newRole: 'admin' | 'user') => {
    if (!confirm(`Ubah peran ${user.full_name || 'user'} menjadi ${newRole}?`)) return;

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
        .single();

      if (currentProfile) {
        await supabase.rpc('log_activity', {
          p_user_id: currentProfile.id,
          p_action: 'role_change',
          p_entity_type: 'user',
          p_entity_id: user.id,
          p_metadata: { old_role: user.role, new_role: newRole },
        });
      }

      fetchUsers();
    } catch (err) {
      setError('Gagal mengubah peran');
    }
  };

  const handleToggleStatus = async (user: Profile) => {
    // This would require a status field in profiles table
    // For now, we'll just show a message
    alert('Fitur nonaktifkan user memerlukan kolom status di tabel profiles');
  };

  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manajemen Pengguna</h1>
          <p className="text-gray-600 mt-1">Kelola pengguna dan hak akses (hanya Administrator)</p>
        </div>
      </div>

      {/* Search */}
      <div className="card p-4">
        <div className="flex gap-4">
          <div className="flex-1 max-w-md">
            <label htmlFor="userSearch" className="label">Cari Pengguna</label>
            <input
              id="userSearch"
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="input"
              placeholder="Cari nama..."
            />
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
          </div>
        ) : users.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            Tidak ada pengguna ditemukan
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pengguna</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Peran</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Terdaftar</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-medium">
                            {user.full_name?.charAt(0).toUpperCase() || 'U'}
                          </div>
                          <span className="font-medium text-gray-900">{user.full_name || 'Tanpa nama'}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-gray-500">{user.user_id}</td>
                      <td className="px-4 py-4">
                        <select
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
                      <td className="px-4 py-4 text-gray-500">{formatRelativeTime(user.created_at)}</td>
                      <td className="px-4 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleToggleStatus(user)}
                            className="btn-ghost btn-sm p-2 text-gray-600 hover:bg-gray-100"
                            title={user.role === 'admin' ? 'Nonaktifkan admin' : 'Nonaktifkan user'}
                          >
                            ⚙️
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
    </div>
  );
}