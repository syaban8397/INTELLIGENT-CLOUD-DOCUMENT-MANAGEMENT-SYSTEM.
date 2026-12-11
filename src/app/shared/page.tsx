import { Metadata } from 'next';
import { createServerClient } from '@/lib/supabase/server';
import { SharedClient } from './SharedClient';
import { redirect } from 'next/navigation';
import { MainLayout } from '@/components/layout/MainLayout';

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: 'Dokumen Dibagikan - DocManager',
  description: 'Kelola dokumen yang dibagikan',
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

  const [received, sent] = await Promise.all([
    supabase
      .from('shared_documents')
      .select(`
        *,
        document:documents (
          id, title, file_name, file_size, mime_type, file_path
        ),
        shared_by_profile:profiles!shared_documents_shared_by_fkey (id, full_name),
        shared_with_profile:profiles!shared_documents_shared_with_fkey (id, full_name)
      `)
      .eq('shared_with', profile.id)
      .is('revoked_at', null)
      .order('created_at', { ascending: false }),
    supabase
      .from('shared_documents')
      .select(`
        *,
        document:documents (
          id, title, file_name, file_size, mime_type, file_path
        ),
        shared_by_profile:profiles!shared_documents_shared_by_fkey (id, full_name),
        shared_with_profile:profiles!shared_documents_shared_with_fkey (id, full_name)
      `)
      .eq('shared_by', profile.id)
      .order('created_at', { ascending: false }),
  ]);

  return {
    sharedReceived: received.data || [],
    sharedSent: sent.data || [],
  };
}

export default async function SharedPage() {
  const data = await getInitialData();
  
  if (!data) {
    redirect('/login');
  }

  return (
    <MainLayout pageTitle="Dokumen Dibagikan">
      <SharedClient initialData={data} />
    </MainLayout>
  );
}






