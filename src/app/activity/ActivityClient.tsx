'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { ActivityLog } from '@/types';
import { FileText, Folder, Tags, User, Link2, History, Package, type LucideIcon } from 'lucide-react';
import { formatRelativeTime } from '@/lib/utils';

interface ActivityPageProps {
  initialData?: {
    logs: ActivityLog[];
    total: number;
    page: number;
    pageSize: number;
  };
}

export function ActivityClient({ initialData }: ActivityPageProps) {
  const [logs, setLogs] = useState<ActivityLog[]>(initialData?.logs || []);
  const [total, setTotal] = useState(initialData?.total || 0);
  const [page, setPage] = useState(initialData?.page || 1);
  const [pageSize] = useState(initialData?.pageSize || 20);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    action: '',
    entity_type: '',
    date_from: '',
    date_to: '',
  });
  const [error, setError] = useState('');

  const supabase = createClient();

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError('');

    let query = supabase
      .from('activity_logs')
      .select(`
        *,
        profiles (id, full_name, avatar_url)
      `, { count: 'exact' })
      .order('created_at', { ascending: false })
      .range((page - 1) * pageSize, page * pageSize - 1);

    if (filters.action) {
      query = query.eq('action', filters.action);
    }
    if (filters.entity_type) {
      query = query.eq('entity_type', filters.entity_type);
    }
    if (filters.date_from) {
      query = query.gte('created_at', filters.date_from);
    }
    if (filters.date_to) {
      query = query.lte('created_at', filters.date_to + 'T23:59:59');
    }

    const { data, error, count } = await query;

    if (error) {
      setError(error.message);
    } else {
      setLogs(data || []);
      setTotal(count || 0);
    }
    setLoading(false);
  }, [filters, page, pageSize, supabase]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const totalPages = Math.ceil(total / pageSize);

  const getActionLabel = (action: string) => {
    const labels: Record<string, { label: string; color: string }> = {
      'login': { label: 'Masuk', color: 'bg-blue-100 text-blue-700' },
      'upload': { label: 'Unggah', color: 'bg-green-100 text-green-700' },
      'download': { label: 'Unduh', color: 'bg-purple-100 text-purple-700' },
      'edit': { label: 'Edit', color: 'bg-yellow-100 text-yellow-700' },
      'delete': { label: 'Hapus', color: 'bg-red-100 text-red-700' },
      'rename': { label: 'Ganti Nama', color: 'bg-gray-100 text-gray-700' },
      'share': { label: 'Bagikan', color: 'bg-indigo-100 text-indigo-700' },
      'revoke': { label: 'Cabut Akses', color: 'bg-orange-100 text-orange-700' },
      'restore_version': { label: 'Pulihkan Versi', color: 'bg-teal-100 text-teal-700' },
      'role_change': { label: 'Ubah Peran', color: 'bg-pink-100 text-pink-700' },
      'create_folder': { label: 'Buat Folder', color: 'bg-cyan-100 text-cyan-700' },
      'delete_folder': { label: 'Hapus Folder', color: 'bg-rose-100 text-rose-700' },
    };
    return labels[action] || { label: action, color: 'bg-gray-100 text-gray-700' };
  };

  const getEntityIcon = (type: string) => {
    const icons: Record<string, LucideIcon> = {
      'document': FileText,
      'folder': Folder,
      'category': Tags,
      'user': User,
      'share': Link2,
      'version': History,
    };
    const Icon = icons[type] || Package;
    return <Icon className="h-4 w-4 flex-shrink-0 text-gray-400" />;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Log Aktivitas</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-stone-600">Riwayat aktivitas sistem dan pengguna</p>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="w-full sm:w-48">
            <label htmlFor="actionFilter" className="label">Aksi</label>
            <select suppressHydrationWarning
              id="actionFilter"
              value={filters.action}
              onChange={(e) => { setFilters(prev => ({ ...prev, action: e.target.value })); setPage(1); }}
              className="input"
            >
              <option value="">Semua Aksi</option>
              <option value="login">Masuk</option>
              <option value="upload">Unggah</option>
              <option value="download">Unduh</option>
              <option value="edit">Edit</option>
              <option value="delete">Hapus</option>
              <option value="rename">Ganti Nama</option>
              <option value="share">Bagikan</option>
              <option value="revoke">Cabut Akses</option>
              <option value="restore_version">Pulihkan Versi</option>
              <option value="role_change">Ubah Peran</option>
              <option value="create_folder">Buat Folder</option>
              <option value="delete_folder">Hapus Folder</option>
            </select>
          </div>
          <div className="w-full sm:w-48">
            <label htmlFor="entityFilter" className="label">Entitas</label>
            <select suppressHydrationWarning
              id="entityFilter"
              value={filters.entity_type}
              onChange={(e) => { setFilters(prev => ({ ...prev, entity_type: e.target.value })); setPage(1); }}
              className="input"
            >
              <option value="">Semua Entitas</option>
              <option value="document">Dokumen</option>
              <option value="folder">Folder</option>
              <option value="category">Kategori</option>
              <option value="user">User</option>
              <option value="share">Berbagi</option>
              <option value="version">Versi</option>
            </select>
          </div>
          <div className="w-full sm:w-48">
            <label htmlFor="dateFrom" className="label">Dari Tanggal</label>
            <input suppressHydrationWarning
              id="dateFrom"
              type="date"
              value={filters.date_from}
              onChange={(e) => { setFilters(prev => ({ ...prev, date_from: e.target.value })); setPage(1); }}
              className="input"
            />
          </div>
          <div className="w-full sm:w-48">
            <label htmlFor="dateTo" className="label">Sampai Tanggal</label>
            <input suppressHydrationWarning
              id="dateTo"
              type="date"
              value={filters.date_to}
              onChange={(e) => { setFilters(prev => ({ ...prev, date_to: e.target.value })); setPage(1); }}
              className="input"
            />
          </div>
        </div>
      </div>

      {/* Logs Table */}
      <div className="card overflow-hidden">
          {loading && logs.length === 0 ? (
          <div className="p-8 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-stone-200 border-t-primary-600"></div>
          </div>
        ) : logs.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            Tidak ada log aktivitas
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-stone-200 bg-stone-50/70">
                  <tr>
                    <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-500">Waktu</th>
                    <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-500">Pengguna</th>
                    <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-500">Aksi</th>
                    <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-500">Entitas</th>
                    <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-500">Detail</th>
                    <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-500">IP / User Agent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-stone-50/70">
                      <td className="px-4 py-4 text-sm text-gray-500 whitespace-nowrap" suppressHydrationWarning>{formatRelativeTime(log.created_at)}</td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-stone-100 flex items-center justify-center text-xs font-medium text-gray-600">
                            {log.profiles?.full_name?.charAt(0).toUpperCase() || 'U'}
                          </div>
                          <span className="font-medium text-gray-900">{log.profiles?.full_name || 'System'}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        {(() => {
                          const actionInfo = getActionLabel(log.action);
                          return <span className={`badge ${actionInfo.color}`}>{actionInfo.label}</span>;
                        })()}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          {getEntityIcon(log.entity_type)} {log.entity_type}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-500 max-w-xs truncate">
                        {log.metadata && Object.keys(log.metadata).length > 0 ? (
                          JSON.stringify(log.metadata)
                        ) : '—'}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-500 max-w-xs truncate">
                        {log.ip_address || '—'} / {log.user_agent?.substring(0, 30) || '—'}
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