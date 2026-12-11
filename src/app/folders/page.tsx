import { Metadata } from 'next';
import { createServerClient } from '@/lib/supabase/server';
import { FoldersClient } from './FoldersClient';
import { redirect } from 'next/navigation';
import { MainLayout } from '@/components/layout/MainLayout';

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: 'Folder - DocManager',
  description: 'Kelola struktur folder dokumen',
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

  const { data: folders } = await supabase
    .from('folders')
    .select(`
      *,
      owner:profiles!folders_owner_id_fkey (id, full_name),
      children:folders!folders_parent_id_fkey (id, name),
      documents(count)
    `)
    .eq('owner_id', profile.id)
    .order('name');

  return { folders: folders || [] };
}

export default async function FoldersPage() {
  const data = await getInitialData();
  
  if (!data) {
    redirect('/login');
  }

  return (
    <MainLayout pageTitle="Folder">
      <FoldersClient initialData={data} />
    </MainLayout>
  );
}






