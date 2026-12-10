'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, AreaChart, Area
} from 'recharts';
import { FileText, Tags, Folder, HardDrive, Users, Plus, type LucideIcon } from 'lucide-react';
import { formatFileSize, formatRelativeTime, cn } from '@/lib/utils';
import { FileIcon } from '@/components/ui/FileIcon';
import { DashboardStats } from '@/types';

interface DashboardClientProps {
  initialData: {
    profile: any;
    isAdmin: boolean;
    stats: DashboardStats;
    recentDocuments: any[];
    recentActivity: any[];
    categoryStats: any[];
    activityTimeline: any[];
  };
}

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#6B7280', '#EC4899', '#06B6D4'];

export function DashboardClient({ initialData }: DashboardClientProps) {
  const { profile, isAdmin, stats, recentDocuments, recentActivity, categoryStats, activityTimeline } = initialData;

  const categoryChartData = categoryStats
    .filter(c => (c.documents?.[0]?.count || 0) > 0)
    .map((c, i) => ({
      name: c.name,
      count: c.documents?.[0]?.count || 0,
      color: c.color || COLORS[i % COLORS.length],
    }));

  const activityChartData = activityTimeline.map((d: any) => ({ date: d.date, count: d.count }));

  const statCards: { label: string; value: string; icon: LucideIcon; color: string }[] = [
    { label: 'Total Dokumen', value: stats.total_documents.toLocaleString(), icon: FileText, color: 'bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-sm' },
    { label: 'Total Kategori', value: stats.total_categories.toLocaleString(), icon: Tags, color: 'bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-sm' },
    { label: 'Total Folder', value: stats.total_folders.toLocaleString(), icon: Folder, color: 'bg-gradient-to-br from-amber-500 to-amber-700 text-white shadow-sm' },
    { label: 'Storage Digunakan', value: formatFileSize(stats.total_storage), icon: HardDrive, color: 'bg-gradient-to-br from-violet-500 to-violet-700 text-white shadow-sm' },
    ...(isAdmin ? [{ label: 'Total User', value: stats.total_users.toLocaleString(), icon: Users, color: 'bg-gradient-to-br from-rose-500 to-rose-700 text-white shadow-sm' }] : []),
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Selamat datang, {profile?.full_name || 'User'}</h1>
          <p className="text-gray-600 mt-1">Ringkasan aktivitas dan statistik dokumen Anda</p>
        </div>
        <div className="flex gap-3">
          <Link href="/documents" className="btn-primary">
            <Plus className="h-4 w-4" /> Unggah Dokumen
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {statCards.map((stat, i) => (
          <div key={i} className="card-3d p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-400">{stat.label}</p>
                <p className="mt-1.5 font-display text-[28px] font-semibold leading-none text-gray-900">{stat.value}</p>
              </div>
              <div className={cn('rounded-xl p-3 [transform:translateZ(28px)]', stat.color)}>
                <stat.icon className="h-6 w-6" strokeWidth={1.75} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Documents by Category */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Dokumen per Kategori</h2>
          {categoryChartData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryChartData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} vertical={true} />
                  <XAxis type="number" tick={{ fill: '#64748b', fontSize: 12 }} />
                  <YAxis dataKey="name" type="category" tick={{ fill: '#64748b', fontSize: 12 }} width={100} />
                  <Tooltip
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    formatter={(value: any) => [String(value ?? 0), 'Dokumen']}
                    contentStyle={{ backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                  />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                    {categoryChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-500">
              Belum ada data kategori
            </div>
          )}
        </div>

        {/* Activity Timeline */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Aktivitas 7 Hari Terakhir</h2>
          {activityChartData.length > 0 ? (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activityChartData}>
                <defs>
                  <linearGradient id="colorActivity" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 12 }} tickFormatter={(v) => new Date(v).toLocaleDateString('id-ID', { weekday: 'short' })} />
                <YAxis tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  formatter={(value: any) => [String(value ?? 0), 'Aktivitas']}
                  contentStyle={{ backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorActivity)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-500">
              Belum ada aktivitas dalam 7 hari terakhir
            </div>
          )}
        </div>
      </div>

      {/* Recent Documents & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Documents */}
        <div className="card">
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Dokumen Terbaru</h2>
            <Link href="/documents" className="text-sm text-primary-600 hover:text-primary-500">Lihat semua</Link>
          </div>
          <div className="divide-y divide-gray-100">
            {recentDocuments.length > 0 ? (
              recentDocuments.map((doc) => (
                <Link
                  key={doc.id}
                  href={`/documents/${doc.id}`}
                  className="block p-4 hover:bg-gray-50 transition-colors flex items-center gap-4"
                >
                  <FileIcon mimeType={doc.mime_type} size="lg" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{doc.title}</p>
                    <p className="text-sm text-gray-500">{doc.file_name} • {formatFileSize(doc.file_size)}</p>
                  </div>
                  <span className="text-xs text-gray-400" suppressHydrationWarning>{formatRelativeTime(doc.created_at)}</span>
                </Link>
              ))
            ) : (
              <div className="p-8 text-center text-gray-500">
                Belum ada dokumen. <Link href="/documents" className="text-primary-600 hover:underline">Unggah sekarang</Link>
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card">
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Aktivitas Terbaru</h2>
            <Link href="/activity" className="text-sm text-primary-600 hover:text-primary-500">Lihat semua</Link>
          </div>
          <div className="divide-y divide-gray-100">
            {recentActivity.length > 0 ? (
              recentActivity.map((log) => (
                <div key={log.id} className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm font-medium text-gray-600 flex-shrink-0">
                      {log.profiles?.full_name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-900">
                        <span className="font-medium">{log.profiles?.full_name || 'User'}</span>{' '}
                        {getActionText(log.action)}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5" suppressHydrationWarning>{formatRelativeTime(log.created_at)}</p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-gray-500">Belum ada aktivitas</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function getActionText(action: string): string {
  const actions: Record<string, string> = {
    'login': 'telah masuk',
    'upload': 'mengunggah dokumen',
    'download': 'mengunduh dokumen',
    'edit': 'mengedit dokumen',
    'delete': 'menghapus dokumen',
    'rename': 'mengganti nama dokumen',
    'share': 'membagikan dokumen',
    'revoke': 'mencabut akses berbagi',
    'restore_version': 'memulihkan versi dokumen',
    'role_change': 'mengubah peran pengguna',
    'create_folder': 'membuat folder',
    'delete_folder': 'menghapus folder',
  };
  return actions[action] || action;
}

// Cell component for Recharts
import { Cell } from 'recharts';