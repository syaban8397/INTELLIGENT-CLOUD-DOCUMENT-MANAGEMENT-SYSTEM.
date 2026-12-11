import { Metadata } from 'next';
import { createServerClient } from '@/lib/supabase/server';
import { SettingsClient } from './SettingsClient';
import { redirect } from 'next/navigation';
import { MainLayout } from '@/components/layout/MainLayout';

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: 'Pengaturan - DocManager',
  description: 'Kelola preferensi aplikasi',
};

async function getProfile() {
  const supabase = await createServerClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle();

  return profile;
}

export default async function SettingsPage() {
  const profile = await getProfile();
  
  if (!profile) {
    redirect('/login');
  }

  return (
    <MainLayout pageTitle="Pengaturan">
      <SettingsClient />
    </MainLayout>
  );
}






