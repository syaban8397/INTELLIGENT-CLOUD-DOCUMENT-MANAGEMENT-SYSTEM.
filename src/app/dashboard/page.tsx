import { Metadata } from 'next';
import { createServerClient } from '@/lib/supabase/server';
import { DashboardClient } from './DashboardClient';
import { redirect } from 'next/navigation';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#6B7280', '#EC4899', '#06B6D4'];

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: 'Dashboard - DocManager',
  description: 'Ringkasan sistem manajemen dokumen',
};

async function getDashboardData() {
  const supabase = await createServerClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  // Get profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', user.id)
    .single();

  if (!profile) return null;

  const isAdmin = profile.role === 'admin';

  // Get stats
  const [
    { count: totalDocuments },
    { count: totalCategories },
    { count: totalFolders },
    { data: recentDocuments },
    { data: recentActivity },
    { data: categoryStats },
    activityTimelineResult,
  ] = await Promise.all([
    supabase.from('documents').select('*', { count: 'exact', head: true }).eq('is_deleted', false),
    supabase.from('categories').select('*', { count: 'exact', head: true }),
    supabase.from('folders').select('*', { count: 'exact', head: true }).eq('owner_id', profile.id),
    supabase
      .from('documents')
      .select('id, title, file_name, file_size, mime_type, created_at, category_id, categories(name, color)')
      .eq('is_deleted', false)
      .order('created_at', { ascending: false })
      .limit(5),
    supabase
      .from('activity_logs')
      .select('id, action, entity_type, entity_id, metadata, created_at, profiles(full_name)')
      .order('created_at', { ascending: false })
      .limit(10),
    supabase
      .from('categories')
      .select('id, name, color, documents(count)')
      .eq('documents.is_deleted', false),
    // Activity timeline for last 7 days
    (async () => {
      try {
        return await supabase.rpc('get_activity_timeline', { days: 7 });
      } catch {
        return { data: null };
      }
    })(),
  ]);

  const activityTimeline = activityTimelineResult.data || [];

  // Get total users and storage for admin
  let totalUsers = 0;
  let totalStorage = 0;

  if (isAdmin) {
    const [{ count: usersCount }, { data: storageData }] = await Promise.all([
      supabase.from('profiles').select('*', { count: 'exact', head: true }),
      supabase.from('documents').select('file_size').eq('is_deleted', false),
    ]);
    totalUsers = usersCount || 0;
    totalStorage = storageData?.reduce((sum, d) => sum + (d.file_size || 0), 0) || 0;
  } else {
    const { data: userStorage } = await supabase
      .from('documents')
      .select('file_size')
      .eq('owner_id', profile.id)
      .eq('is_deleted', false);
    totalStorage = userStorage?.reduce((sum, d) => sum + (d.file_size || 0), 0) || 0;
  }

  return {
    profile,
    isAdmin,
    stats: {
      total_documents: totalDocuments || 0,
      total_users: totalUsers,
      total_categories: totalCategories || 0,
      total_folders: totalFolders || 0,
      total_storage: totalStorage,
      documents_by_category: (categoryStats || [])
        .filter((c: any) => (c.documents?.[0]?.count || 0) > 0)
        .map((c: any, i: number) => ({
          category_name: c.name,
          count: c.documents?.[0]?.count || 0,
          color: c.color || COLORS[i % COLORS.length],
        })),
      activity_timeline: activityTimeline || [],
    },
    recentDocuments: recentDocuments || [],
    recentActivity: recentActivity || [],
    categoryStats: categoryStats || [],
    activityTimeline: activityTimeline || [],
  };
}

export default async function DashboardPage() {
  const data = await getDashboardData();
  
  if (!data) {
    redirect('/login');
  }

  return <DashboardClient initialData={data} />;
}





