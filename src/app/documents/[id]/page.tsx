import { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { createServerClient } from '@/lib/supabase/server';
import { DocumentDetailClient } from './DocumentDetailClient';
import { MainLayout } from '@/components/layout/MainLayout';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Detail Dokumen - DocManager',
  description: 'Pratinjau, edit, versi, dan berbagi dokumen',
};

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function DocumentDetailPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createServerClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, role')
    .eq('user_id', user.id)
    .maybeSingle();

  if (!profile) {
    redirect('/login');
  }

  const { data: document } = await supabase
    .from('documents')
    .select(`
      *,
      category:categories (id, name, color),
      folder:folders (id, name),
      owner:profiles!documents_owner_id_fkey (id, full_name)
    `)
    .eq('id', id)
    .eq('is_deleted', false)
    .maybeSingle();

  if (!document) {
    notFound();
  }

  const isOwner = document.owner_id === profile.id;

  let sharedPermission: 'view' | 'download' | 'edit' | null = null;
  if (!isOwner) {
    const { data: share } = await supabase
      .from('shared_documents')
      .select('permission')
      .eq('document_id', id)
      .eq('shared_with', profile.id)
      .is('revoked_at', null)
      .maybeSingle();
    sharedPermission = (share?.permission as 'view' | 'download' | 'edit') ?? null;
  }

  const canEdit = isOwner || sharedPermission === 'edit';

  const previewable =
    document.mime_type === 'application/pdf' ||
    document.mime_type === 'text/plain' ||
    document.mime_type.startsWith('image/');

  let previewUrl: string | null = null;
  if (previewable) {
    const { data: signed } = await supabase.storage
      .from('documents')
      .createSignedUrl(document.file_path, 3600);
    previewUrl = signed?.signedUrl ?? null;
  }

  const [{ data: categories }, { data: folders }, { data: profiles }] = await Promise.all([
    supabase
      .from('categories')
      .select('id, name, description, color, created_at, updated_at')
      .order('name'),
    supabase
      .from('folders')
      .select('id, name, parent_id, owner_id, created_at, updated_at')
      .eq('owner_id', profile.id)
      .order('name'),
    supabase
      .from('profiles')
      .select('id, user_id, full_name, avatar_url, role, created_at, updated_at')
      .order('full_name'),
  ]);

  return (
    <MainLayout pageTitle="Detail Dokumen">
      <DocumentDetailClient
      document={document}
      previewUrl={previewUrl}
      categories={categories || []}
      folders={folders || []}
      profiles={profiles || []}
      isOwner={isOwner}
      canEdit={canEdit}
      sharedPermission={sharedPermission}
      />
    </MainLayout>
  );
}
