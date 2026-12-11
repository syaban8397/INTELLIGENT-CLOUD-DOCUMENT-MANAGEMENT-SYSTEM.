import { Metadata } from 'next';
import { createServerClient } from '@/lib/supabase/server';
import { VersionsClient } from './VersionsClient';
import { redirect } from 'next/navigation';
import { MainLayout } from '@/components/layout/MainLayout';

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: 'Riwayat Versi - DocManager',
  description: 'Lihat dan pulihkan versi dokumen',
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

  const { data: documents } = await supabase
    .from('documents')
    .select('id, title, description, file_path, file_name, file_size, mime_type, extension, owner_id, folder_id, category_id, current_version, is_deleted, deleted_at, classification_status, classification_result, created_at, updated_at')
    .eq('owner_id', profile.id)
    .eq('is_deleted', false)
    .order('updated_at', { ascending: false });

  return { documents: documents || [] };
}

export default async function VersionsPage() {
  const data = await getInitialData();
  
  if (!data) {
    redirect('/login');
  }

  return (
    <MainLayout pageTitle="Riwayat Versi">
      <VersionsClient initialData={data} />
    </MainLayout>
  );
}






