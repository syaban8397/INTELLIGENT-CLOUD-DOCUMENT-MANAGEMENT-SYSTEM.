'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { DocumentVersion, Document } from '@/types';
import { Download, RotateCcw, ArrowLeft, ChevronRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { useFeedback } from '@/components/ui/Feedback';
import { formatRelativeTime, formatFileSize, generateStoragePath, cn } from '@/lib/utils';
import { FileIcon } from '@/components/ui/FileIcon';

interface VersionsPageProps {
  initialData?: {
    documents: Document[];
  };
}

export function VersionsClient({ initialData }: VersionsPageProps) {
  const { askConfirm } = useFeedback();
  const [documents, setDocuments] = useState<Document[]>(initialData?.documents || []);
  const [loading, setLoading] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null);
  const [versions, setVersions] = useState<DocumentVersion[]>([]);
  const [versionsLoading, setVersionsLoading] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const noticeBanner = notice ? (
    <div
      role={notice.type === 'error' ? 'alert' : 'status'}
      className={cn(
        'animate-fade-in flex items-center gap-2 rounded-lg border px-4 py-3 text-sm',
        notice.type === 'success'
          ? 'border-green-200 bg-green-50 text-green-700'
          : 'border-red-200 bg-red-50 text-red-700'
      )}
    >
      {notice.type === 'success' ? <CheckCircle2 className="h-4 w-4 flex-shrink-0" /> : <AlertCircle className="h-4 w-4 flex-shrink-0" />}
      {notice.text}
    </div>
  ) : null;

  const supabase = createClient();

  const fetchDocuments = useCallback(async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    const { data: profile } = await supabase
      .from('profiles')
      .select('id')
      .eq('user_id', user?.id)
      .maybeSingle();

    if (profile) {
      const { data } = await supabase
        .from('documents')
        .select('id, title, description, file_path, file_name, file_size, mime_type, extension, owner_id, folder_id, category_id, current_version, is_deleted, deleted_at, classification_status, classification_result, created_at, updated_at')
        .eq('owner_id', profile.id)
        .eq('is_deleted', false)
        .order('updated_at', { ascending: false });
      setDocuments(data || []);
    }
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const fetchVersions = async (docId: string) => {
    setVersionsLoading(true);
    const { data } = await supabase
      .from('document_versions')
      .select(`
        *,
        changed_by_profile:profiles!document_versions_changed_by_fkey (id, full_name)
      `)
      .eq('document_id', docId)
      .order('version_number', { ascending: false });
    setVersions(data || []);
    setVersionsLoading(false);
  };

  const handleSelectDoc = (doc: Document) => {
    setSelectedDoc(doc);
    fetchVersions(doc.id);
  };

  const handleRestore = async (version: DocumentVersion) => {
    const okRestore = await askConfirm({
      title: 'Pulihkan Versi',
      message: `Pulihkan ke versi ${version.version_number}? Pemulihan akan dibuat sebagai versi baru, versi saat ini tetap tersimpan di riwayat.`,
      confirmLabel: 'Pulihkan',
    });
    if (!okRestore) return;

    let uploadedPath: string | null = null;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      const { data: profile } = await supabase
        .from('profiles')
        .select('id')
        .eq('user_id', user?.id)
        .maybeSingle();

      if (!profile || !selectedDoc) return;

      const nextVersion = Math.max(selectedDoc.current_version, versions[0]?.version_number ?? 0) + 1;

      // Unduh berkas versi yang akan dipulihkan, lalu simpan sebagai salinan
      // versi baru agar nomor versi selalu naik dan tidak menimpa berkas lama.
      const { data: restoredFile, error: downloadError } = await supabase.storage
        .from('documents')
        .download(version.file_path);

      if (downloadError || !restoredFile) {
        throw downloadError ?? new Error('Gagal mengunduh berkas versi');
      }

      const restoredExt = version.file_path.split('.').pop() || 'bin';
      const newPath = generateStoragePath(profile.id, null, `versi-${nextVersion}.${restoredExt}`);
      uploadedPath = newPath;

      const { error: uploadError } = await supabase.storage
        .from('documents')
        .upload(newPath, restoredFile, { upsert: false });

      if (uploadError) throw uploadError;

      const { error: insertError } = await supabase
        .from('document_versions')
        .insert({
          document_id: selectedDoc.id,
          version_number: nextVersion,
          file_path: newPath,
          file_size: version.file_size,
          mime_type: version.mime_type,
          changed_by: profile.id,
          change_summary: `Dipulihkan dari versi ${version.version_number}`,
        });

      if (insertError) throw insertError;

      const { error: updateError } = await supabase
        .from('documents')
        .update({
          file_path: newPath,
          file_name: `${selectedDoc.title}.${restoredExt}`,
          file_size: version.file_size,
          mime_type: version.mime_type,
          extension: restoredExt,
          current_version: nextVersion,
        })
        .eq('id', selectedDoc.id);

      if (updateError) {
        // Hapus baris versi yang baru dibuat agar riwayat konsisten.
        await supabase
          .from('document_versions')
          .delete()
          .eq('document_id', selectedDoc.id)
          .eq('version_number', nextVersion);
        throw updateError;
      }

      await supabase.rpc('log_activity', {
        p_user_id: profile.id,
        p_action: 'restore_version',
        p_entity_type: 'document',
        p_entity_id: selectedDoc.id,
        p_metadata: { restored_version: version.version_number, new_version: nextVersion },
      });

      setSelectedDoc(prev => prev ? {
        ...prev,
        file_path: newPath,
        file_size: version.file_size,
        mime_type: version.mime_type,
        current_version: nextVersion,
      } : prev);
      fetchVersions(selectedDoc.id);
      fetchDocuments();
      setNotice({ type: 'success', text: `Versi ${version.version_number} berhasil dipulihkan sebagai versi ${nextVersion}` });
    } catch (err) {
      if (uploadedPath) {
        await supabase.storage.from('documents').remove([uploadedPath]);
      }
      setNotice({ type: 'error', text: 'Gagal memulihkan versi' });
    }
  };

  const handleDownloadVersion = async (version: DocumentVersion) => {
    const { data, error } = await supabase.storage
      .from('documents')
      .createSignedUrl(version.file_path, 60);

    if (!error && data?.signedUrl) {
      window.open(data.signedUrl, '_blank');
    }
  };

  if (!selectedDoc) {
    return (
      <div className="space-y-6">
        {noticeBanner}
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Riwayat Versi Dokumen</h1>
          <p className="mt-1.5 text-sm leading-relaxed text-stone-600">Lihat dan pulihkan versi sebelumnya dari dokumen Anda</p>
        </div>

        <div className="card">
          {loading ? (
            <div className="p-8 text-center">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-stone-200 border-t-primary-600"></div>
            </div>
          ) : documents.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              Belum ada dokumen
            </div>
          ) : (
            <div className="p-4">
              <p className="text-gray-500 mb-4">Pilih dokumen untuk melihat riwayat versinya</p>
              <div className="space-y-2">
                {documents.map(doc => (
                  <button
                    key={doc.id}
                    onClick={() => handleSelectDoc(doc)}
                    className="w-full text-left p-4 hover:bg-stone-50/70 rounded-lg border border-gray-200 transition-colors flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <FileIcon mimeType={doc.mime_type} />
                      <div>
                        <p className="font-medium text-gray-900">{doc.title}</p>
                        <p className="text-sm text-gray-500">{doc.file_name} • Versi {doc.current_version}</p>
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 flex-shrink-0 text-gray-400" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {noticeBanner}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Riwayat Versi</h1>
          <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{selectedDoc.title} • Versi saat ini: {selectedDoc.current_version}</p>
        </div>
        <button
          onClick={() => setSelectedDoc(null)}
          className="btn-secondary"
        >
          <ArrowLeft className="h-4 w-4" /> Kembali ke Daftar
        </button>
      </div>

      <div className="card">
        {versionsLoading ? (
          <div className="p-8 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-stone-200 border-t-primary-600"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-stone-200 bg-stone-50/70">
                <tr>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-500">Versi</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-500">Diubah Oleh</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-500">Waktu</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-500">Ukuran</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-500">Ringkasan</th>
                  <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-stone-500">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {versions.map((version, index) => (
                  <tr key={version.id} className={cn('hover:bg-stone-50/70', version.version_number === selectedDoc.current_version && 'bg-primary-50')}>
                    <td className="px-4 py-4">
                      <span className={cn('font-medium', version.version_number === selectedDoc.current_version && 'text-primary-600')}>
                        v{version.version_number}
                        {version.version_number === selectedDoc.current_version && ' (Saat ini)'}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-gray-900">{version.changed_by_profile?.full_name || 'User'}</td>
                    <td className="px-4 py-4 text-gray-500" suppressHydrationWarning>{formatRelativeTime(version.created_at)}</td>
                    <td className="px-4 py-4 text-gray-500">{formatFileSize(version.file_size)}</td>
                    <td className="px-4 py-4 text-gray-500">{version.change_summary || '—'}</td>
                    <td className="px-4 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleDownloadVersion(version)}
                          className="btn-ghost btn-sm p-2"
                          title="Unduh versi ini"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                        {version.version_number !== selectedDoc.current_version && (
                          <button
                            onClick={() => handleRestore(version)}
                            className="btn-ghost btn-sm p-2 text-green-600 hover:bg-green-50"
                            title="Pulihkan versi ini"
                          >
                            <RotateCcw className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}