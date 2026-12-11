import { Metadata } from 'next';
import { createServerClient } from '@/lib/supabase/server';
import { ActivityClient } from './ActivityClient';
import { redirect } from 'next/navigation';
import { MainLayout } from '@/components/layout/MainLayout';

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: 'Log Aktivitas - DocManager',
  description: 'Lihat riwayat aktivitas sistem',
};

async function getInitialData() {
  const supabase = await createServerClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('user_id', user.id)
    .maybeSingle();

  if (!profile || profile.role !== 'admin') {
    redirect('/dashboard');
  }

  const page = 1;
  const pageSize = 20;

  const { data: logs, count } = await supabase
    .from('activity_logs')
    .select(`
      *,
      profiles (id, full_name, avatar_url)
    `, { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(0, pageSize - 1);

  return {
    logs: logs || [],
    total: count || 0,
    page,
    pageSize,
  };
}

export default async function ActivityPage() {
  const data = await getInitialData();
  
  if (!data) {
    redirect('/login');
  }

  return (
    <MainLayout pageTitle="Log Aktivitas">
      <ActivityClient initialData={data} />
    </MainLayout>
  );
}





