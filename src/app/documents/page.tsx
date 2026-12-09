import { Metadata } from 'next';
import { createServerClient } from '@/lib/supabase/server';
import { DocumentsClient } from './DocumentsClient';
import { redirect } from 'next/navigation';

export const metadata: Metadata = {
  title: 'Dokumen Saya - DocManager',
  description: 'Kelola dokumen pribadi Anda',
};

async function getInitialData() {
  const supabase = createServerClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('id')
    .eq('user_id', user.id)
    .single();

  if (!profile) return null;

  const page = 1;
  const pageSize = 20;

  const [
    { data: documents, count },
    { data: folders },
    { data: categories },
  ] = await Promise.all([
    supabase
      .from('documents')
      .select(`
        *,
        categories (id, name, color),
        folders (id, name),
        profiles!documents_owner_id_fkey (id, full_name)
      `, { count: 'exact' })
      .eq('owner_id', profile.id)
      .eq('is_deleted', false)
      .order('created_at', { ascending: false })
      .range(0, pageSize - 1),
    supabase
      .from('folders')
      .select('id, name, parent_id')
      .eq('owner_id', profile.id)
      .order('name'),
    supabase
      .from('categories')
      .select('id, name, color')
      .order('name'),
  ]);

  return {
    documents: documents || [],
    folders: folders || [],
    categories: categories || [],
    total: count || 0,
    page,
    pageSize,
  };
}

export default async function DocumentsPage() {
  const data = await getInitialData();
  
  if (!data) {
    redirect('/login');
  }

  return <DocumentsClient initialData={data} />;
}