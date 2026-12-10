import { Metadata } from 'next';
import { createServerClient } from '@/lib/supabase/server';
import { CategoriesClient } from './CategoriesClient';
import { redirect } from 'next/navigation';

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: 'Kategori - DocManager',
  description: 'Kelola kategori dokumen',
};

async function getInitialData() {
  const supabase = await createServerClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('user_id', user.id)
    .single();

  if (!profile || profile.role !== 'admin') {
    redirect('/dashboard');
  }

  const { data: categories } = await supabase
    .from('categories')
    .select(`
      *,
      documents(count)
    `)
    .order('name');

  return { categories: categories || [] };
}

export default async function CategoriesPage() {
  const data = await getInitialData();
  
  if (!data) {
    redirect('/login');
  }

  return <CategoriesClient initialData={data} />;
}





