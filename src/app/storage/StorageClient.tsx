'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Document } from '@/types';
import { formatFileSize, cn } from '@/lib/utils';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';

interface StoragePageProps {
  initialData?: {
    stats: {
      totalSize: number;
      documentCount: number;
      byFormat: Record<string, { count: number; size: number }>;
      byCategory: Record<string, { count: number; size: number }>;
      uploadHistory: { date: string; count: number; size: number }[];
    };
  };
}

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#6B7280', '#EC4899', '#06B6D4'];

const formatIcons: Record<string, string> = {
  'application/pdf': '📄',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '📝',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '📊',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': '📑',
  'image/jpeg': '🖼️',
  'image/png': '🖼️',
  'text/plain': '📃',
};

const formatLabels: Record<string, string> = {
  'application/pdf': 'PDF',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'DOCX',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'XLSX',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'PPTX',
  'image/jpeg': 'JPG',
  'image/png': 'PNG',
  'text/plain': 'TXT',
};

export function StorageClient({ initialData }: StoragePageProps) {
  const [stats, setStats] = useState(initialData?.stats || {
    totalSize: 0,
    documentCount: 0,
    byFormat: {},
    byCategory: {},
    uploadHistory: [],
  });
  const [loading, setLoading] = useState(false);

  const supabase = createClient();

  const fetchStats = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const { data: profile } = await supabase
        .from('profiles')
        .select('id, role')
        .eq('user_id', user?.id)
        .single();

      if (!profile) return;

      let query = supabase
        .from('documents')
        .select('file_size, mime_type, category_id, created_at, categories(name, color)')
        .eq('is_deleted', false);

      if (profile.role !== 'admin') {
        query = query.eq('owner_id', profile.id);
      }

      const { data: documents } = await query;

      if (documents) {
        const totalSize = documents.reduce((sum, d) => sum + (d.file_size || 0), 0);
        const documentCount = documents.length;

        const byFormat: Record<string, { count: number; size: number }> = {};
        const byCategory: Record<string, { count: number; size: number }> = {};
        const uploadHistoryMap: Record<string, { count: number; size: number }> = {};

        documents.forEach(doc => {
          // By format
          const fmt = doc.mime_type;
          if (!byFormat[fmt]) byFormat[fmt] = { count: 0, size: 0 };
          byFormat[fmt].count++;
          byFormat[fmt].size += doc.file_size || 0;

          // By category
          const catName = doc.categories?.name || 'Lainnya';
          const catColor = doc.categories?.color || '#6B7280';
          if (!byCategory[catName]) byCategory[catName] = { count: 0, size: 0, color: catColor };
          byCategory[catName].count++;
          byCategory[catName].size += doc.file_size || 0;

          // Upload history (last 30 days)
          const date = new Date(doc.created_at).toISOString().split('T')[0];
          if (!uploadHistoryMap[date]) uploadHistoryMap[date] = { count: 0, size: 0 };
          uploadHistoryMap[date].count++;
          uploadHistoryMap[date].size += doc.file_size || 0;
        });

        const uploadHistory = Object.entries(uploadHistoryMap)
          .map(([date, data]) => ({ date, ...data }))
          .sort((a, b) => a.date.localeCompare(b.date))
          .slice(-30);

        setStats({
          totalSize,
          documentCount,
          byFormat,
          byCategory,
          uploadHistory,
        });
      }
    } catch (err) {
      console.error('Error fetching storage stats:', err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const formatData = Object.entries(stats.byFormat).map(([mime, data], i) => ({
    name: formatLabels[mime] || mime,
    count: data.count,
    size: data.size,
    color: COLORS[i % COLORS.length],
    icon: formatIcons[mime] || '📎',
  }));

  const categoryData = Object.entries(stats.byCategory).map(([name, data], i) => ({
    name,
    count: data.count,
    size: data.size,
    color: (data as any).color || COLORS[i % COLORS.length],
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Monitoring Storage</h1>
        <p className="text-gray-600 mt-1">Statistik penggunaan penyimpanan dokumen</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Dokumen</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{stats.documentCount.toLocaleString()}</p>
            </div>
            <div className="p-3 rounded-xl bg-blue-100 text-blue-600">
              <span className="text-2xl">📄</span>
            </div>
          </div>
        </div>
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Storage</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{formatFileSize(stats.totalSize)}</p>
            </div>
            <div className="p-3 rounded-xl bg-green-100 text-green-600">
              <span className="text-2xl">💾</span>
            </div>
          </div>
        </div>
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Format File</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{Object.keys(stats.byFormat).length}</p>
            </div>
            <div className="p-3 rounded-xl bg-yellow-100 text-yellow-600">
              <span className="text-2xl">📋</span>
            </div>
          </div>
        </div>
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Kategori</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{Object.keys(stats.byCategory).length}</p>
            </div>
            <div className="p-3 rounded-xl bg-purple-100 text-purple-600">
              <span className="text-2xl">🏷️</span>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* By Format - Bar Chart */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Dokumen per Format</h2>
          {formatData.length > 0 ? (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={formatData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} vertical={true} />
                  <XAxis type="number" tick={{ fill: '#64748b', fontSize: 12 }} />
                  <YAxis dataKey="name" type="category" tick={{ fill: '#64748b', fontSize: 12 }} width={80} />
                  <Tooltip
                    formatter={(value: number) => [value.toString(), 'Dokumen']}
                    contentStyle={{ backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                  />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                    {formatData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-72 flex items-center justify-center text-gray-500">Belum ada data</div>
          )}
        </div>

        {/* By Category - Pie Chart */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Storage per Kategori</h2>
          {categoryData.length > 0 ? (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="size"
                    nameKey="name"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(1)}%`}
                    labelLine={false}
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => [formatFileSize(value), 'Storage']}
                    contentStyle={{ backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-72 flex items-center justify-center text-gray-500">Belum ada data</div>
          )}
        </div>
      </div>

      {/* Upload History */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Riwayat Unggah (30 Hari Terakhir)</h2>
        {stats.uploadHistory.length > 0 ? (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.uploadHistory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} tickFormatter={(v) => new Date(v).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })} />
                <YAxis tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip
                  formatter={(value: number, name: string) => [
                    name === 'count' ? value.toString() : formatFileSize(value),
                    name === 'count' ? 'Dokumen' : 'Storage'
                  ]}
                  contentStyle={{ backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                />
                <Bar dataKey="count" name="Jumlah Dokumen" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="size" name="Ukuran (Bytes)" fill="#10B981" radius={[4, 4, 0, 0]} yAxisId="right" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-72 flex items-center justify-center text-gray-500">Belum ada data unggah</div>
        )}
      </div>

      {/* Detail Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Format Details */}
        <div className="card">
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Detail per Format</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Format</th>
                  <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Jumlah</th>
                  <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Total Ukuran</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {formatData.map(item => (
                  <tr key={item.name} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-2">
                        <span>{item.icon}</span>
                        <span className="font-medium">{item.name}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-gray-500">{item.count}</td>
                    <td className="px-4 py-3 text-right text-gray-500">{formatFileSize(item.size)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Category Details */}
        <div className="card">
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Detail per Kategori</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Kategori</th>
                  <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Jumlah</th>
                  <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Total Ukuran</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {categoryData.map(item => (
                  <tr key={item.name} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="font-medium">{item.name}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-gray-500">{item.count}</td>
                    <td className="px-4 py-3 text-right text-gray-500">{formatFileSize(item.size)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}