export default function Loading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4" role="status" aria-live="polite">
      <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-stone-200 border-t-primary-600" />
      <p className="text-sm text-stone-500">Memuat halaman…</p>
    </div>
  );
}
