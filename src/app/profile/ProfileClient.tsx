'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';

export function ProfileClient() {
  const { user, profile, updateProfile, refreshProfile } = useAuth();
  const [formData, setFormData] = useState({ full_name: '' });
  const [passwordData, setPasswordData] = useState({ current: '', new: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [activeTab, setActiveTab] = useState<'profile' | 'password'>('profile');

  useEffect(() => {
    if (profile) {
      setFormData({ full_name: profile.full_name || '' });
    }
  }, [profile]);

  useEffect(() => {
    if (!profile?.avatar_url) {
      setAvatarUrl(null);
      return;
    }
    if (profile.avatar_url.startsWith('http')) {
      setAvatarUrl(profile.avatar_url);
      return;
    }
    const supabase = createClient();
    supabase.storage
      .from('documents')
      .createSignedUrl(profile.avatar_url, 3600)
      .then(({ data }) => setAvatarUrl(data?.signedUrl ?? null));
  }, [profile?.avatar_url]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !profile) return;
    setMessage(null);

    if (!file.type.startsWith('image/')) {
      setMessage({ type: 'error', text: 'Berkas harus berupa gambar' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setMessage({ type: 'error', text: 'Ukuran gambar maksimal 5MB' });
      return;
    }

    setAvatarUploading(true);
    const supabase = createClient();
    const path = `${profile.id}/avatar/${Date.now()}_${file.name}`;
    const { error: uploadError } = await supabase.storage
      .from('documents')
      .upload(path, file, { upsert: true });
    if (uploadError) {
      setMessage({ type: 'error', text: `Gagal mengunggah foto: ${uploadError.message}` });
      setAvatarUploading(false);
      return;
    }

    const { error } = await updateProfile({ avatar_url: path });
    setAvatarUploading(false);
    if (error) {
      setMessage({ type: 'error', text: error.message });
    } else {
      const { data } = await supabase.storage.from('documents').createSignedUrl(path, 3600);
      setAvatarUrl(data?.signedUrl ?? null);
      setMessage({ type: 'success', text: 'Foto profil berhasil diperbarui' });
    }
    e.target.value = '';
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const { error } = await updateProfile({ full_name: formData.full_name });
    
    if (error) {
      setMessage({ type: 'error', text: error.message });
    } else {
      setMessage({ type: 'success', text: 'Profil berhasil diperbarui' });
      await refreshProfile();
    }
    setLoading(false);
  };

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordLoading(true);
    setMessage(null);

    if (passwordData.new !== passwordData.confirm) {
      setMessage({ type: 'error', text: 'Kata sandi baru dan konfirmasi tidak cocok' });
      setPasswordLoading(false);
      return;
    }

    if (passwordData.new.length < 8) {
      setMessage({ type: 'error', text: 'Kata sandi minimal 8 karakter' });
      setPasswordLoading(false);
      return;
    }

    const supabase = createClient();

    if (user?.email) {
      const { error: verifyError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: passwordData.current,
      });
      if (verifyError) {
        setMessage({ type: 'error', text: 'Kata sandi saat ini salah' });
        setPasswordLoading(false);
        return;
      }
    }
    const { error } = await supabase.auth.updateUser({
      password: passwordData.new,
    });

    if (error) {
      setMessage({ type: 'error', text: error.message });
    } else {
      setMessage({ type: 'success', text: 'Kata sandi berhasil diubah' });
      setPasswordData({ current: '', new: '', confirm: '' });
    }
    setPasswordLoading(false);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Pengaturan Profil</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-stone-600">Kelola informasi akun dan keamanan Anda</p>
      </div>

      {/* Tabs */}
      <div className="border-b border-stone-200">
        <nav className="flex gap-8" aria-label="Tabs">
          <button
            onClick={() => setActiveTab('profile')}
            className={cn(
              'pb-3 px-1 border-b-2 font-medium text-sm transition-colors',
              activeTab === 'profile'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            )}
          >
            Profil
          </button>
          <button
            onClick={() => setActiveTab('password')}
            className={cn(
              'pb-3 px-1 border-b-2 font-medium text-sm transition-colors',
              activeTab === 'password'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            )}
          >
            Keamanan
          </button>
        </nav>
      </div>

      {message && (
        <div className={cn(
          'p-4 rounded-lg text-sm',
          message.type === 'success'
            ? 'bg-green-50 text-green-700 border border-green-200'
            : 'bg-red-50 text-red-700 border border-red-200'
        )}>
          {message.text}
        </div>
      )}

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <form onSubmit={handleProfileUpdate} className="card p-6 space-y-4">
          <div className="flex items-center gap-4">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatarUrl} alt="Foto profil" className="h-20 w-20 rounded-full object-cover ring-2 ring-brass-200" />
            ) : (
              <div className="w-20 h-20 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-2xl">
                {profile?.full_name?.charAt(0).toUpperCase() || 'U'}
              </div>
            )}
            <div>
              <p className="text-lg font-medium text-gray-900">{profile?.full_name || 'User'}</p>
              <p className="text-sm text-gray-500 capitalize">{profile?.role || 'user'}</p>
              <label htmlFor="avatarInput" className="btn-secondary btn-sm mt-2 inline-flex cursor-pointer">
                {avatarUploading ? 'Mengunggah...' : 'Ubah Foto'}
              </label>
              <input suppressHydrationWarning id="avatarInput" type="file" accept="image/*" onChange={handleAvatarUpload} className="sr-only" disabled={avatarUploading} />
            </div>
          </div>

          <div>
            <label htmlFor="fullName" className="label">Nama Lengkap</label>
            <input suppressHydrationWarning
              id="fullName"
              type="text"
              value={formData.full_name}
              onChange={(e) => setFormData(prev => ({ ...prev, full_name: e.target.value }))}
              className="input"
              placeholder="Nama lengkap"
              required
            />
          </div>

          <div>
            <label className="label">Email</label>
            <input suppressHydrationWarning
              type="email"
              value={user?.email || ''}
              className="input bg-gray-50"
              readOnly
            />
            <p className="mt-1 text-sm text-gray-500">Email tidak dapat diubah</p>
          </div>

          <div className="pt-4 border-t border-stone-200 flex justify-end">
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      )}

      {/* Password Tab */}
      {activeTab === 'password' && (
        <form onSubmit={handlePasswordUpdate} className="card p-6 space-y-4">
          <div>
            <label htmlFor="currentPassword" className="label">Kata Sandi Saat Ini</label>
            <input suppressHydrationWarning
              id="currentPassword"
              type="password"
              value={passwordData.current}
              onChange={(e) => setPasswordData(prev => ({ ...prev, current: e.target.value }))}
              className="input"
              placeholder="••••••••"
              required
            />
          </div>

          <div>
            <label htmlFor="newPassword" className="label">Kata Sandi Baru</label>
            <input suppressHydrationWarning
              id="newPassword"
              type="password"
              value={passwordData.new}
              onChange={(e) => setPasswordData(prev => ({ ...prev, new: e.target.value }))}
              className="input"
              placeholder="Minimal 8 karakter"
              required
              minLength={8}
            />
          </div>

          <div>
            <label htmlFor="confirmPassword" className="label">Konfirmasi Kata Sandi Baru</label>
            <input suppressHydrationWarning
              id="confirmPassword"
              type="password"
              value={passwordData.confirm}
              onChange={(e) => setPasswordData(prev => ({ ...prev, confirm: e.target.value }))}
              className="input"
              placeholder="Ulangi kata sandi baru"
              required
            />
          </div>

          <div className="pt-4 border-t border-stone-200 flex justify-end">
            <button type="submit" className="btn-primary" disabled={passwordLoading}>
              {passwordLoading ? 'Mengubah...' : 'Ubah Kata Sandi'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}