import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createServerClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('id')
    .eq('user_id', user.id)
    .maybeSingle();

  const { data: doc, error } = await supabase
    .from('documents')
    .select('id, file_path, file_name, is_deleted')
    .eq('id', id)
    .maybeSingle();

  if (error || !doc || doc.is_deleted) {
    return NextResponse.json({ error: 'Dokumen tidak ditemukan' }, { status: 404 });
  }

  const { data: signed, error: signError } = await supabase.storage
    .from('documents')
    .createSignedUrl(doc.file_path, 300, { download: doc.file_name });

  if (signError || !signed?.signedUrl) {
    return NextResponse.json({ error: 'Gagal membuat tautan unduhan' }, { status: 500 });
  }

  if (profile) {
    await supabase.rpc('log_activity', {
      p_user_id: profile.id,
      p_action: 'download',
      p_entity_type: 'document',
      p_entity_id: doc.id,
      p_metadata: { file_name: doc.file_name },
    });
  }

  return NextResponse.redirect(signed.signedUrl);
}
