'use client';

import './globals.css';

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ reset }: GlobalErrorProps) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <div className="flex min-h-screen items-center justify-center px-4 py-10">
          <div className="card max-w-md p-8 text-center">
            <h1 className="text-2xl font-semibold text-gray-900">Terjadi Kesalahan</h1>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              Aplikasi gagal dimuat. Silakan muat ulang halaman atau coba beberapa saat lagi.
            </p>
            <button type="button" onClick={reset} className="btn-primary mt-6">
              Muat Ulang
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
