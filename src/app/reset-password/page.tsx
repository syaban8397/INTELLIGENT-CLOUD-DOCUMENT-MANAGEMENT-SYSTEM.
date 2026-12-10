'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff, FileText, KeyRound, Mail, AlertCircle, CheckCircle2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export default function ResetPasswordPage() {
  const router = useRouter();
  const supabase = createClient();

  const [hasRecoverySession, setHasRecoverySession] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) setHasRecoverySession(true);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' && session) {
        setHasRecoverySession(true);
      }
    });

    return () => subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setLoading(true);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    setLoading(false);
    if (error) {
      setNotice({ type: 'error', text: error.message });
    } else {
      setNotice({ type: 'success', text: 'Tautan reset kata sandi telah dikirim ke email Anda. Buka tautan tersebut untuk melanjutkan.' });
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);

    if (password.length < 8) {
      setNotice({ type: 'error', text: 'Kata sandi minimal 8 karakter' });
      return;
    }
    if (password !== confirmPassword) {
      setNotice({ type: 'error', text: 'Kata sandi dan konfirmasi tidak cocok' });
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (error) {
      setNotice({ type: 'error', text: error.message });
    } else {
      setNotice({ type: 'success', text: 'Kata sandi berhasil diubah. Mengalihkan ke dashboard...' });
      router.push('/dashboard');
      router.refresh();
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center gap-2.5 text-2xl font-bold text-gray-900">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brass-300 to-brass-600 text-ink-950">
              <FileText className="h-5 w-5" />
            </span>
            <span>Doc<span className="text-primary-600">Manager</span></span>
          </Link>
          <h1 className="mt-6 text-3xl font-semibold text-gray-900">
            {hasRecoverySession ? 'Atur Kata Sandi Baru' : 'Lupa Kata Sandi'}
          </h1>
          <p className="mt-2 text-stone-500">
            {hasRecoverySession
              ? 'Masukkan kata sandi baru untuk akun Anda'
              : 'Kami akan mengirimkan tautan reset ke email Anda'}
          </p>
        </div>

        <div className="card-3d p-6 sm:p-8">
          {notice && (
            <div
              role={notice.type === 'error' ? 'alert' : 'status'}
              className={`mb-4 flex items-start gap-2 rounded-lg border p-3 text-sm ${
                notice.type === 'success'
                  ? 'border-green-200 bg-green-50 text-green-700'
                  : 'border-red-200 bg-red-50 text-red-700'
              }`}
            >
              {notice.type === 'success' ? <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0" /> : <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />}
              {notice.text}
            </div>
          )}

          {!hasRecoverySession ? (
            <form onSubmit={handleRequestReset} className="space-y-4">
              <div>
                <label htmlFor="resetEmail" className="label">Email</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <input suppressHydrationWarning
                    id="resetEmail"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input pl-10"
                    placeholder="nama@contoh.com"
                    required
                    autoComplete="email"
                    disabled={loading}
                  />
                </div>
              </div>
              <button type="submit" className="btn-primary w-full" disabled={loading}>
                <KeyRound className="h-4 w-4" /> {loading ? 'Mengirim...' : 'Kirim Tautan Reset'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <div>
                <label htmlFor="newPassword" className="label">Kata Sandi Baru</label>
                <div className="relative">
                  <input suppressHydrationWarning
                    id="newPassword"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="input pr-11"
                    placeholder="Minimal 8 karakter"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(prev => !prev)}
                    className="icon-btn absolute right-1 top-1/2 -translate-y-1/2"
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    aria-pressed={showPassword}
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>
              <div>
                <label htmlFor="confirmNewPassword" className="label">Konfirmasi Kata Sandi Baru</label>
                <input suppressHydrationWarning
                  id="confirmNewPassword"
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="input"
                  placeholder="Ulangi kata sandi baru"
                  required
                  autoComplete="new-password"
                  disabled={loading}
                />
              </div>
              <button type="submit" className="btn-primary w-full" disabled={loading}>
                {loading ? 'Menyimpan...' : 'Simpan Kata Sandi Baru'}
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-stone-500">
            Ingat kata sandi Anda?{' '}
            <Link href="/login" className="font-medium text-primary-600 hover:text-primary-500">
              Masuk di sini
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
