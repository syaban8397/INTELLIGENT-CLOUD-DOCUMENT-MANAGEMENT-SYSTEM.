import { Metadata } from 'next';
import { createServerClient } from '@/lib/supabase/server';
import { UsersClient } from './UsersClient';
import { redirect } from 'next/navigation';
import { MainLayout } from '@/components/layout/MainLayout';

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: 'Manajemen Pengguna - DocManager',
  description: 'Kelola pengguna dan hak akses',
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

  const { data: users, count } = await supabase
    .from('profiles')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(0, pageSize - 1);

  return {
    users: users || [],
    total: count || 0,
    page,
    pageSize,
  };
}

export default async function UsersPage() {
  const data = await getInitialData();
  
  if (!data) {
    redirect('/login');
  }

  return (
    <MainLayout pageTitle="Manajemen Pengguna">
      <UsersClient initialData={data} />
    </MainLayout>
  );
}






