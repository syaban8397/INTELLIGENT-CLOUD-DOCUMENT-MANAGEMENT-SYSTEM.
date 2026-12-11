import { Metadata } from 'next';
import { createServerClient } from '@/lib/supabase/server';
import { ProfileClient } from './ProfileClient';
import { redirect } from 'next/navigation';
import { MainLayout } from '@/components/layout/MainLayout';

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: 'Profil - DocManager',
  description: 'Kelola profil dan keamanan akun',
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

export default async function ProfilePage() {
  const profile = await getProfile();
  
  if (!profile) {
    redirect('/login');
  }

  return (
    <MainLayout pageTitle="Profil">
      <ProfileClient />
    </MainLayout>
  );
}






