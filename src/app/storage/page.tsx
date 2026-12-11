import { Metadata } from 'next';
import { createServerClient } from '@/lib/supabase/server';
import { StorageClient } from './StorageClient';
import { redirect } from 'next/navigation';
import { MainLayout } from '@/components/layout/MainLayout';

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: 'Monitoring Storage - DocManager',
  description: 'Statistik penggunaan penyimpanan',
};

async function getInitialData() {
  const supabase = await createServerClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, role')
    .eq('user_id', user.id)
    .maybeSingle();

  if (!profile || profile.role !== 'admin') {
    redirect('/dashboard');
  }

  const { data: documents } = await supabase
    .from('documents')
    .select('file_size, mime_type, category_id, created_at, category:categories(name, color)')
    .eq('is_deleted', false);

  if (!documents) {
    return { stats: { totalSize: 0, documentCount: 0, byFormat: {}, byCategory: {}, uploadHistory: [] } };
  }

  const totalSize = documents.reduce((sum, d) => sum + (d.file_size || 0), 0);
  const documentCount = documents.length;

  const byFormat: Record<string, { count: number; size: number }> = {};
  const byCategory: Record<string, { count: number; size: number; color: string }> = {};
  const uploadHistoryMap: Record<string, { count: number; size: number }> = {};

  documents.forEach(doc => {
    const fmt = doc.mime_type;
    if (!byFormat[fmt]) byFormat[fmt] = { count: 0, size: 0 };
    byFormat[fmt].count++;
    byFormat[fmt].size += doc.file_size || 0;

    // Type assertion for category relation
    const category = (doc as any).category as { name: string; color: string } | null;
    const catName = category?.name || 'Lainnya';
    const catColor = category?.color || '#6B7280';
    if (!byCategory[catName]) byCategory[catName] = { count: 0, size: 0, color: catColor };
    byCategory[catName].count++;
    byCategory[catName].size += doc.file_size || 0;

    const date = new Date(doc.created_at).toISOString().split('T')[0];
    if (!uploadHistoryMap[date]) uploadHistoryMap[date] = { count: 0, size: 0 };
    uploadHistoryMap[date].count++;
    uploadHistoryMap[date].size += doc.file_size || 0;
  });

  const uploadHistory = Object.entries(uploadHistoryMap)
    .map(([date, data]) => ({ date, ...data }))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-30);

  return {
    stats: {
      totalSize,
      documentCount,
      byFormat,
      byCategory,
      uploadHistory,
    },
  };
}

export default async function StoragePage() {
  const data = await getInitialData();
  
  if (!data) {
    redirect('/login');
  }

  return (
    <MainLayout pageTitle="Monitoring Storage">
      <StorageClient initialData={data} />
    </MainLayout>
  );
}






