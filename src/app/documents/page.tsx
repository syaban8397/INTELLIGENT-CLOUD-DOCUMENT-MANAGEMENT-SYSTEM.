import { Suspense } from 'react';
import { Metadata } from 'next';
import { createServerClient } from '@/lib/supabase/server';
import { DocumentsClient } from './DocumentsClient';
import { redirect } from 'next/navigation';
import { MainLayout } from '@/components/layout/MainLayout';

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: 'Dokumen Saya - DocManager',
  description: 'Kelola dokumen pribadi Anda',
};

async function getInitialData() {
  const supabase = await createServerClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('id')
    .eq('user_id', user.id)
    .maybeSingle();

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
        category:categories (id, name, color),
        folder:folders (id, name),
        profiles!documents_owner_id_fkey (id, full_name)
      `, { count: 'exact' })
      .eq('owner_id', profile.id)
      .eq('is_deleted', false)
      .order('created_at', { ascending: false })
      .range(0, pageSize - 1),
    supabase
      .from('folders')
      .select('id, name, parent_id, owner_id, created_at, updated_at')
      .eq('owner_id', profile.id)
      .order('name'),
    supabase
      .from('categories')
      .select('id, name, description, color, created_at, updated_at')
      .order('name'),
  ]);

  return {
    documents: documents || [],
    folders: folders || [],
    categories: categories || [],
    total: count || 0,
    page,
    pageSize,
    owner_id: profile.id,
  };
}

export default async function DocumentsPage() {
  const data = await getInitialData();
  
  if (!data) {
    redirect('/login');
  }

  return (
    <MainLayout pageTitle="Dokumen Saya">
      <Suspense fallback={<div className="p-8 text-center text-gray-500">Memuat...</div>}>
        <DocumentsClient initialData={data} scope="mine" ownerId={data.owner_id} />
      </Suspense>
    </MainLayout>
  );
}





