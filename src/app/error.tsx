'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, LayoutDashboard, RefreshCw } from 'lucide-react';

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error('Application error:', error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-10">
      <div className="card w-full max-w-md p-8 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <AlertTriangle className="h-7 w-7" strokeWidth={1.75} />
        </span>
        <h1 className="mt-5 text-2xl font-semibold text-gray-900">Terjadi Kesalahan</h1>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          Halaman tidak dapat dimuat karena gangguan tak terduga. Silakan coba lagi —
          bila berlanjut, hubungi administrator sistem.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" onClick={reset} className="btn-primary">
            <RefreshCw className="h-4 w-4" /> Coba Lagi
          </button>
          <Link href="/dashboard" className="btn-secondary">
            <LayoutDashboard className="h-4 w-4" /> Ke Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
