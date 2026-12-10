'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff, FileText, ShieldCheck, Sparkles, History } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

function BrandPanel() {
  return (
    <aside className="relative hidden flex-col justify-between overflow-hidden bg-ink-950 p-10 text-white lg:flex xl:p-14">
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[radial-gradient(circle,rgba(198,161,91,0.22),transparent_65%)]" />
      <div className="pointer-events-none absolute -bottom-40 -left-24 h-[28rem] w-[28rem] rounded-full border border-white/5" />
      <div className="pointer-events-none absolute -bottom-24 -left-4 h-72 w-72 rounded-full border border-white/5" />

      <Link href="/" className="relative flex items-center gap-2.5">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brass-300 to-brass-600 text-ink-950 shadow-[0_8px_20px_-8px_rgba(198,161,91,0.8)]">
          <FileText className="h-5 w-5" strokeWidth={2} />
        </span>
        <span className="font-display text-xl font-semibold tracking-tight">
          Doc<span className="text-brass-400">Manager</span>
        </span>
      </Link>

      <div className="relative max-w-lg">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-brass-300">
          Intelligent Document Management
        </p>
        <h2 className="mt-4 font-display text-4xl font-medium leading-[1.15] tracking-tight xl:text-5xl">
          Arsip digital yang tertata,{' '}
          <em className="text-brass-300">tanpa ribut.</em>
        </h2>
        <p className="mt-5 leading-relaxed text-slate-400">
          Satu tempat aman untuk menyimpan, menemukan, dan membagikan dokumen
          tim — dengan klasifikasi otomatis dan jejak versi di setiap berkas.
        </p>

        <ul className="mt-9 space-y-4">
          {[
            { icon: Sparkles, title: 'Klasifikasi otomatis', desc: 'Kategori dikenali dari kata kunci isi dokumen.' },
            { icon: ShieldCheck, title: 'Akses terproteksi', desc: 'Row-level security dan tautan unduhan berdurasi terbatas.' },
            { icon: History, title: 'Versi & audit', desc: 'Setiap perubahan tercatat dan dapat dipulihkan.' },
          ].map((f) => (
            <li key={f.title} className="flex items-start gap-3.5">
              <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-white/5 text-brass-300 ring-1 ring-white/10">
                <f.icon className="h-[18px] w-[18px]" />
              </span>
              <span>
                <span className="block text-sm font-semibold text-white">{f.title}</span>
                <span className="block text-sm text-slate-400">{f.desc}</span>
              </span>
            </li>
          ))}
        </ul>

        <div className="perspective-1000 relative mt-12 hidden h-44 xl:block" aria-hidden="true">
          <div className="preserve-3d absolute inset-0 [transform:rotateX(14deg)_rotateY(-18deg)]">
            <div className="absolute inset-x-10 top-8 h-36 rounded-2xl bg-white/5 ring-1 ring-white/10 [transform:translateZ(-44px)]" />
            <div className="absolute inset-x-5 top-4 h-36 rounded-2xl bg-white/10 ring-1 ring-white/15 [transform:translateZ(-22px)]" />
            <div className="absolute inset-x-0 top-0 h-36 rounded-2xl bg-gradient-to-br from-white/15 to-white/5 p-5 ring-1 ring-white/20 backdrop-blur-sm [transform:translateZ(0px)]">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brass-400/20 text-brass-300 ring-1 ring-brass-300/30">
                  <FileText className="h-[18px] w-[18px]" />
                </span>
                <div className="h-2.5 w-28 rounded-full bg-white/30" />
              </div>
              <div className="mt-5 space-y-2.5">
                <div className="h-2 w-3/4 rounded-full bg-white/15" />
                <div className="h-2 w-1/2 rounded-full bg-white/15" />
                <div className="h-2 w-2/3 rounded-full bg-brass-300/40" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <p className="relative text-xs tracking-wide text-slate-500">
        PDF &middot; DOCX &middot; XLSX &middot; PPTX &middot; JPG &middot; PNG &middot; TXT
      </p>
    </aside>
  );
}

export default function RegisterPage() {
  const router = useRouter();
  const { signUp, loading: authLoading } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Kata sandi dan konfirmasi kata sandi tidak cocok');
      return;
    }

    if (password.length < 8) {
      setError('Kata sandi minimal 8 karakter');
      return;
    }

    setLoading(true);

    const { error } = await signUp(email, password, fullName);
    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      router.push('/login?registered=true');
      router.refresh();
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <BrandPanel />

      <main className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center lg:text-left">
            <Link href="/" className="inline-flex items-center gap-2.5 text-2xl font-bold text-gray-900 lg:hidden">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brass-300 to-brass-600 text-ink-950">
                <FileText className="h-5 w-5" />
              </span>
              <span>Doc<span className="text-primary-600">Manager</span></span>
            </Link>
            <h1 className="mt-2 text-3xl font-semibold text-gray-900 lg:mt-0">Buat Akun Baru</h1>
            <p className="mt-2 text-stone-500">Daftar untuk mulai mengelola dokumen</p>
          </div>

          <div className="card-3d p-6 sm:p-8">
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="fullName" className="label">Nama Lengkap</label>
                <input suppressHydrationWarning
                  id="fullName"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="input"
                  placeholder="Nama lengkap Anda"
                  required
                  autoComplete="name"
                  disabled={loading || authLoading}
                />
              </div>

              <div>
                <label htmlFor="email" className="label">Email</label>
                <input suppressHydrationWarning
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input"
                  placeholder="nama@contoh.com"
                  required
                  autoComplete="email"
                  disabled={loading || authLoading}
                />
              </div>

              <div>
                <label htmlFor="password" className="label">Kata Sandi</label>
                <div className="relative">
                  <input suppressHydrationWarning
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="input pr-11"
                    placeholder="Minimal 8 karakter"
                    required
                    autoComplete="new-password"
                    disabled={loading || authLoading}
                    minLength={8}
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
                <label htmlFor="confirmPassword" className="label">Konfirmasi Kata Sandi</label>
                <div className="relative">
                  <input suppressHydrationWarning
                    id="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="input pr-11"
                    placeholder="Ulangi kata sandi"
                    required
                    autoComplete="new-password"
                    disabled={loading || authLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(prev => !prev)}
                    className="icon-btn absolute right-1 top-1/2 -translate-y-1/2"
                    aria-label={showConfirmPassword ? 'Sembunyikan konfirmasi kata sandi' : 'Tampilkan konfirmasi kata sandi'}
                    aria-pressed={showConfirmPassword}
                    tabIndex={-1}
                  >
                    {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn-primary w-full"
                disabled={loading || authLoading}
              >
                {loading ? 'Mendaftar...' : 'Daftar'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-stone-500">
              Sudah punya akun?{' '}
              <Link href="/login" className="text-primary-600 hover:text-primary-500 font-medium">
                Masuk di sini
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
