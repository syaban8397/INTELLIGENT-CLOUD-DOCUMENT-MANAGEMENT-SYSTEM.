import Link from 'next/link';
import { FileSearch, ArrowLeft, LayoutDashboard } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="card animate-scale-in w-full max-w-md p-8 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
          <FileSearch className="h-8 w-8" strokeWidth={1.75} />
        </span>
        <p className="mt-5 text-sm font-semibold uppercase tracking-widest text-primary-600">404</p>
        <h1 className="mt-1 text-2xl font-bold text-gray-900">Halaman Tidak Ditemukan</h1>
        <p className="mt-2 text-sm text-gray-600">
          Halaman yang Anda cari tidak tersedia atau sudah dipindahkan.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/dashboard" className="btn-primary">
            <LayoutDashboard className="h-4 w-4" /> Ke Dashboard
          </Link>
          <Link href="/login" className="btn-secondary">
            <ArrowLeft className="h-4 w-4" /> Kembali
          </Link>
        </div>
      </div>
    </div>
  );
}
