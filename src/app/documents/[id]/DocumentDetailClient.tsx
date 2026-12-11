'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Download,
  Share2,
  Upload,
  Check,
  X,
  Sparkles,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  History,
  Eye,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { Document, Category, Folder, Profile } from '@/types';
import { formatFileSize, formatRelativeTime, formatDate, validateFile, generateStoragePath, cn } from '@/lib/utils';
import { FileIcon } from '@/components/ui/FileIcon';

interface DocumentDetailClientProps {
  document: Document;
  previewUrl: string | null;
  categories: Category[];
  folders: Folder[];
  profiles: Profile[];
  isOwner: boolean;
  canEdit: boolean;
  sharedPermission: 'view' | 'download' | 'edit' | null;
}

const classificationLabels: Record<Document['classification_status'], string> = {
  pending: 'Menunggu proses',
  processing: 'Sedang diproses',
  completed: 'Selesai',
  failed: 'Gagal',
  skipped: 'Tidak dapat diekstrak',
};

export function DocumentDetailClient({
  document,
  previewUrl,
  categories,
  folders,
  profiles,
  isOwner,
  canEdit,
  sharedPermission,
}: DocumentDetailClientProps) {
  const supabase = createClient();
  const { profile } = useAuth();

  const [doc, setDoc] = useState<Document>(document);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [title, setTitle] = useState(document.title);
  const [description, setDescription] = useState(document.description ?? '');
  const [categoryId, setCategoryId] = useState(document.category_id);
  const [folderId, setFolderId] = useState(document.folder_id ?? '');
  const [savingMeta, setSavingMeta] = useState(false);

  const [newVersionFile, setNewVersionFile] = useState<File | null>(null);
  const [versionSummary, setVersionSummary] = useState('');
  const [uploadingVersion, setUploadingVersion] = useState(false);

  const [showShare, setShowShare] = useState(false);
  const [shareTargetId, setShareTargetId] = useState('');
  const [sharePermission, setSharePermission] = useState<'view' | 'download' | 'edit'>('view');
  const [shareExpires, setShareExpires] = useState('');
  const [sharing, setSharing] = useState(false);

  const [classifying, setClassifying] = useState(false);

  const shareCandidates = useMemo(
    () => profiles.filter((p) => p.id !== doc.owner_id && p.id !== profile?.id),
    [profiles, doc.owner_id, profile?.id]
  );

  const recommendedCategory = useMemo(() => {
    const recId = doc.classification_result?.recommended_category_id;
    return categories.find((c) => c.id === recId) ?? null;
  }, [categories, doc.classification_result]);

  const showNotice = (type: 'success' | 'error', text: string) => setNotice({ type, text });

  const invokeClassification = async (documentId: string, filePath: string, mimeType: string) => {
    const { error } = await supabase.functions.invoke('document-classification', {
      body: { documentId, filePath, mimeType },
    });
    if (error) {
      await supabase
        .from('documents')
        .update({ classification_status: 'failed' })
        .eq('id', documentId);
      return false;
    }
    return true;
  };

  const refreshClassification = async () => {
    const { data } = await supabase
      .from('documents')
      .select('classification_status, classification_result')
      .eq('id', doc.id)
      .maybeSingle();
    if (data) {
      setDoc((prev) => ({ ...prev, ...data }));
    }
  };

  const handleSaveMetadata = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showNotice('error', 'Judul dokumen tidak boleh kosong');
      return;
    }
    setSavingMeta(true);
    const updates = {
      title: title.trim(),
      description: description.trim() || null,
      category_id: categoryId,
      folder_id: folderId || null,
    };
    const { error } = await supabase.from('documents').update(updates).eq('id', doc.id);
    setSavingMeta(false);
    if (error) {
      showNotice('error', `Gagal menyimpan: ${error.message}`);
      return;
    }

    const renamed = updates.title !== doc.title;
    const cat = categories.find((c) => c.id === categoryId);
    const fol = folders.find((f) => f.id === folderId);

    setDoc((prev) => ({
      ...prev,
      ...updates,
      category: cat ? { ...prev.category!, id: cat.id, name: cat.name, color: cat.color } as Document['category'] : prev.category,
      folder: fol ? ({ id: fol.id, name: fol.name } as Document['folder']) : undefined,
    }));

    if (profile) {
      await supabase.rpc('log_activity', {
        p_user_id: profile.id,
        p_action: renamed ? 'rename' : 'edit',
        p_entity_type: 'document',
        p_entity_id: doc.id,
        p_metadata: { title: updates.title },
      });
    }
    showNotice('success', 'Metadata dokumen berhasil diperbarui');
  };

  const handleUploadVersion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVersionFile) {
      showNotice('error', 'Pilih berkas terlebih dahulu');
      return;
    }
    const validation = validateFile(newVersionFile);
    if (!validation.valid) {
      showNotice('error', validation.error || 'Berkas tidak valid');
      return;
    }
    if (!profile) return;

    setUploadingVersion(true);
    try {
      const { data: latest } = await supabase
        .from('document_versions')
        .select('version_number')
        .eq('document_id', doc.id)
        .order('version_number', { ascending: false })
        .limit(1)
        .maybeSingle();

      const nextVersion = Math.max(doc.current_version, latest?.version_number ?? 0) + 1;
      const mime = newVersionFile.type || doc.mime_type;
      // Path unik (timestamp) agar tidak menimpa berkas versi mana pun.
      const newPath = generateStoragePath(profile.id, doc.folder_id, newVersionFile.name);

      const { error: uploadError } = await supabase.storage
        .from('documents')
        .upload(newPath, newVersionFile, { upsert: false });
      if (uploadError) throw uploadError;

      const { error: insertError } = await supabase.from('document_versions').insert({
        document_id: doc.id,
        version_number: nextVersion,
        file_path: newPath,
        file_size: newVersionFile.size,
        mime_type: mime,
        changed_by: profile.id,
        change_summary: versionSummary.trim() || `Versi ${nextVersion}`,
      });
      if (insertError) {
        // Bersihkan berkas yang sudah terunggah bila pencatatan versi gagal.
        await supabase.storage.from('documents').remove([newPath]);
        throw insertError;
      }

      const ext = newVersionFile.name.split('.').pop() || doc.extension;
      const { error: updateError } = await supabase
        .from('documents')
        .update({
          file_path: newPath,
          file_name: newVersionFile.name,
          file_size: newVersionFile.size,
          mime_type: mime,
          extension: ext,
          current_version: nextVersion,
          classification_status: 'pending',
          classification_result: null,
        })
        .eq('id', doc.id);
      if (updateError) throw updateError;

      await supabase.rpc('log_activity', {
        p_user_id: profile.id,
        p_action: 'edit',
        p_entity_type: 'document',
        p_entity_id: doc.id,
        p_metadata: { new_version: nextVersion, file_name: newVersionFile.name },
      });

      setDoc((prev) => ({
        ...prev,
        file_path: newPath,
        file_name: newVersionFile.name,
        file_size: newVersionFile.size,
        mime_type: mime,
        extension: ext,
        current_version: nextVersion,
        classification_status: 'pending',
        classification_result: null,
      }));
      setNewVersionFile(null);
      setVersionSummary('');

      await invokeClassification(doc.id, newPath, mime);
      await refreshClassification();
      showNotice('success', `Versi ${nextVersion} berhasil diunggah`);
    } catch (err) {
      showNotice('error', `Gagal mengunggah versi baru: ${err instanceof Error ? err.message : 'error tidak diketahui'}`);
    }
    setUploadingVersion(false);
  };

  const handleShare = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !shareTargetId) {
      showNotice('error', 'Pilih pengguna yang akan diberi akses');
      return;
    }
    setSharing(true);
    const expiresAt = shareExpires ? new Date(shareExpires).toISOString() : null;

    const { data: share, error } = await supabase
      .from('shared_documents')
      .insert({
        document_id: doc.id,
        shared_by: profile.id,
        shared_with: shareTargetId,
        permission: sharePermission,
        expires_at: expiresAt,
      })
      .select('id')
      .single();

    if (error) {
      setSharing(false);
      showNotice('error', error.code === '23505' ? 'Dokumen sudah dibagikan ke pengguna ini' : `Gagal membagikan: ${error.message}`);
      return;
    }

    const { error: permError } = await supabase.from('document_permissions').upsert(
      {
        document_id: doc.id,
        user_id: shareTargetId,
        permission: sharePermission,
        granted_by: profile.id,
        expires_at: expiresAt,
      },
      { onConflict: 'document_id,user_id' }
    );

    const { error: fnError } = await supabase.functions.invoke('share-processing', {
      body: {
        shareId: share.id,
        documentId: doc.id,
        targetUserId: shareTargetId,
        permission: sharePermission,
        expiresAt,
      },
    });

    if (fnError || permError) {
      await supabase.rpc('log_activity', {
        p_user_id: profile.id,
        p_action: 'share',
        p_entity_type: 'document',
        p_entity_id: doc.id,
        p_metadata: { shared_with: shareTargetId, permission: sharePermission, expires_at: expiresAt },
      });
    }

    setSharing(false);
    setShowShare(false);
    setShareTargetId('');
    setShareExpires('');
    showNotice('success', 'Dokumen berhasil dibagikan');
  };

  const handleAcceptClassification = async () => {
    if (!recommendedCategory) {
      showNotice('error', 'Rekomendasi kategori tidak valid');
      return;
    }
    const { error } = await supabase
      .from('documents')
      .update({ category_id: recommendedCategory.id })
      .eq('id', doc.id);
    if (error) {
      showNotice('error', `Gagal menerapkan kategori: ${error.message}`);
      return;
    }
    setCategoryId(recommendedCategory.id);
    setDoc((prev) => ({
      ...prev,
      category_id: recommendedCategory.id,
      category: { ...prev.category!, id: recommendedCategory.id, name: recommendedCategory.name, color: recommendedCategory.color } as Document['category'],
    }));
    if (profile) {
      await supabase.rpc('log_activity', {
        p_user_id: profile.id,
        p_action: 'edit',
        p_entity_type: 'document',
        p_entity_id: doc.id,
        p_metadata: { classification_accepted: recommendedCategory.name },
      });
    }
    showNotice('success', `Kategori diubah ke ${recommendedCategory.name}`);
  };

  const handleRejectClassification = async () => {
    const { error } = await supabase
      .from('documents')
      .update({ classification_status: 'skipped', classification_result: null })
      .eq('id', doc.id);
    if (error) {
      showNotice('error', `Gagal menolak rekomendasi: ${error.message}`);
      return;
    }
    setDoc((prev) => ({ ...prev, classification_status: 'skipped', classification_result: null }));
    showNotice('success', 'Rekomendasi klasifikasi ditolak');
  };

  const handleReclassify = async () => {
    setClassifying(true);
    const ok = await invokeClassification(doc.id, doc.file_path, doc.mime_type);
    await refreshClassification();
    setClassifying(false);
    showNotice(ok ? 'success' : 'error', ok ? 'Klasifikasi selesai diproses' : 'Klasifikasi gagal diproses, status diperbarui menjadi gagal');
  };

  useEffect(() => {
    if (!showShare) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !sharing) setShowShare(false);
    };
    window.document.addEventListener('keydown', onKeyDown);
    return () => window.document.removeEventListener('keydown', onKeyDown);
  }, [showShare, sharing]);

  const isPreviewable =
    previewUrl &&
    (doc.mime_type === 'application/pdf' ||
      doc.mime_type === 'text/plain' ||
      doc.mime_type.startsWith('image/'));

  const infoRows: { label: string; value: React.ReactNode }[] = [
    { label: 'Pemilik', value: doc.owner?.full_name || '—' },
    { label: 'Nama berkas', value: doc.file_name },
    { label: 'Ukuran', value: formatFileSize(doc.file_size) },
    { label: 'Tipe', value: doc.mime_type },
    { label: 'Versi saat ini', value: `v${doc.current_version}` },
    {
      label: 'Diunggah',
      value: (
        <span suppressHydrationWarning>
          {formatDate(doc.created_at)} ({formatRelativeTime(doc.created_at)})
        </span>
      ),
    },
    {
      label: 'Terakhir diubah',
      value: <span suppressHydrationWarning>{formatDate(doc.updated_at)}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      {notice && (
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
      )}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-4">
          <FileIcon mimeType={doc.mime_type} size="lg" />
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-semibold text-gray-900">{doc.title}</h1>
            <p className="mt-0.5 truncate text-sm text-gray-500">{doc.file_name}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {doc.category && (
                <span className="badge" style={{ backgroundColor: doc.category.color + '20', color: doc.category.color }}>
                  {doc.category.name}
                </span>
              )}
              <span className="badge bg-stone-100 text-stone-700">Versi {doc.current_version}</span>
              <span className="badge bg-primary-50 text-primary-700">{classificationLabels[doc.classification_status]}</span>
              {!isOwner && sharedPermission && (
                <span className="badge bg-brass-100 text-brass-700 capitalize">Akses: {sharedPermission}</span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/documents" className="btn-secondary">
            <ArrowLeft className="h-4 w-4" /> Kembali
          </Link>
          <Link href="/versions" className="btn-secondary">
            <History className="h-4 w-4" /> Riwayat Versi
          </Link>
          {(isOwner || sharedPermission !== 'view') && (
            <a href={`/api/documents/${doc.id}/download`} className="btn-primary">
              <Download className="h-4 w-4" /> Unduh
            </a>
          )}
          {isOwner && (
            <button onClick={() => setShowShare(true)} className="btn-secondary">
              <Share2 className="h-4 w-4" /> Bagikan
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="card p-4 sm:p-6">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900">
              <Eye className="h-5 w-5 text-primary-600" /> Pratinjau
            </h2>
            {isPreviewable ? (
              doc.mime_type.startsWith('image/') ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={previewUrl!} alt={doc.title} className="max-h-[520px] w-full rounded-xl bg-stone-50 object-contain" />
              ) : (
                <iframe
                  src={previewUrl!}
                  title={`Pratinjau ${doc.title}`}
                  className="h-[520px] w-full rounded-xl border border-stone-200 bg-white"
                />
              )
            ) : (
              <div className="flex h-64 flex-col items-center justify-center gap-3 rounded-xl bg-stone-50 text-center">
                <FileIcon mimeType={doc.mime_type} size="lg" />
                <p className="max-w-sm px-4 text-sm text-gray-500">
                  Format ini tidak mendukung pratinjau di browser. Unduh berkas untuk membukanya di aplikasi yang sesuai.
                </p>
                <a href={`/api/documents/${doc.id}/download`} className="btn-primary">
                  <Download className="h-4 w-4" /> Unduh Berkas
                </a>
              </div>
            )}
          </div>

          {canEdit && (
            <form onSubmit={handleSaveMetadata} className="card space-y-4 p-6">
              <h2 className="text-lg font-semibold text-gray-900">Edit Metadata</h2>
              <div>
                <label htmlFor="docTitle" className="label">Judul</label>
                <input suppressHydrationWarning id="docTitle" type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="input" required />
              </div>
              <div>
                <label htmlFor="docDescription" className="label">Deskripsi</label>
                <textarea suppressHydrationWarning id="docDescription" value={description} onChange={(e) => setDescription(e.target.value)} className="input" rows={3} placeholder="Deskripsi singkat dokumen (opsional)" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="docCategory" className="label">Kategori</label>
                  <select suppressHydrationWarning id="docCategory" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="input">
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="docFolder" className="label">Folder</label>
                  <select suppressHydrationWarning id="docFolder" value={folderId} onChange={(e) => setFolderId(e.target.value)} className="input">
                    <option value="">Root (Tanpa Folder)</option>
                    {folders.map((f) => (
                      <option key={f.id} value={f.id}>{f.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex justify-end">
                <button type="submit" className="btn-primary" disabled={savingMeta}>
                  {savingMeta ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          )}

          {isOwner && (
            <form onSubmit={handleUploadVersion} className="card space-y-4 p-6">
              <h2 className="text-lg font-semibold text-gray-900">Unggah Versi Baru</h2>
              <p className="text-sm text-stone-500">
                Berkas baru disimpan sebagai versi berikutnya. Versi sebelumnya tetap tersedia di riwayat versi.
              </p>
              <div>
                <label htmlFor="newVersionFile" className="label">Berkas</label>
                <input suppressHydrationWarning id="newVersionFile" type="file" onChange={(e) => setNewVersionFile(e.target.files?.[0] ?? null)} className="input" accept=".pdf,.docx,.xlsx,.pptx,.jpg,.jpeg,.png,.txt" disabled={uploadingVersion} />
                {newVersionFile && (
                  <p className="mt-1.5 text-sm text-gray-500">{newVersionFile.name} — {formatFileSize(newVersionFile.size)}</p>
                )}
              </div>
              <div>
                <label htmlFor="versionSummary" className="label">Ringkasan Perubahan</label>
                <input suppressHydrationWarning id="versionSummary" type="text" value={versionSummary} onChange={(e) => setVersionSummary(e.target.value)} className="input" placeholder="cth: Revisi bab 2" disabled={uploadingVersion} />
              </div>
              <div className="flex justify-end">
                <button type="submit" className="btn-primary" disabled={uploadingVersion || !newVersionFile}>
                  <Upload className="h-4 w-4" /> {uploadingVersion ? 'Mengunggah...' : 'Unggah Versi Baru'}
                </button>
              </div>
            </form>
          )}
        </div>

        <div className="space-y-6">
          <div className="card p-6">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">Informasi Dokumen</h2>
            <dl className="space-y-3">
              {infoRows.map((row) => (
                <div key={row.label} className="flex items-start justify-between gap-4 border-b border-stone-100 pb-3 last:border-0 last:pb-0">
                  <dt className="text-sm text-stone-500">{row.label}</dt>
                  <dd className="max-w-[60%] break-words text-right text-sm font-medium text-gray-900">{row.value}</dd>
                </div>
              ))}
            </dl>
            {doc.description && (
              <div className="mt-4 border-t border-stone-100 pt-4">
                <p className="mb-1 text-sm text-stone-500">Deskripsi</p>
                <p className="text-sm text-gray-800">{doc.description}</p>
              </div>
            )}
          </div>

          <div className="card p-6">
            <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-gray-900">
              <Sparkles className="h-5 w-5 text-brass-600" /> Klasifikasi Otomatis
            </h2>
            <p className="text-sm text-stone-500">
              Status: <span className="font-medium text-gray-800">{classificationLabels[doc.classification_status]}</span>
            </p>

            {doc.classification_result && recommendedCategory && (
              <div className="mt-4 space-y-3">
                <div className="rounded-xl bg-gradient-to-br from-brass-100/70 to-primary-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">Kategori yang direkomendasikan</p>
                  <p className="mt-1 font-display text-xl font-semibold text-gray-900">{recommendedCategory.name}</p>
                  <p className="mt-0.5 text-sm text-stone-600" suppressHydrationWarning>
                    Keyakinan {Math.round((doc.classification_result.confidence ?? 0) * 100)}%
                  </p>
                  {doc.classification_result.keywords_matched?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {doc.classification_result.keywords_matched.slice(0, 10).map((kw) => (
                        <span key={kw} className="badge bg-white/80 text-stone-600 ring-1 ring-stone-200">{kw}</span>
                      ))}
                    </div>
                  )}
                </div>
                {canEdit && (
                  <div className="flex gap-2">
                    <button onClick={handleAcceptClassification} className="btn-primary btn-sm flex-1">
                      <Check className="h-4 w-4" /> Terima
                    </button>
                    <button onClick={handleRejectClassification} className="btn-secondary btn-sm flex-1">
                      <X className="h-4 w-4" /> Tolak
                    </button>
                  </div>
                )}
              </div>
            )}

            {doc.classification_status === 'skipped' && (
              <p className="mt-3 text-sm text-stone-500">
                Teks tidak dapat diekstrak dari berkas ini (misalnya hasil pindai/gambar), sehingga klasifikasi otomatis dilewati.
              </p>
            )}

            {canEdit && (
              <button onClick={handleReclassify} className="btn-secondary btn-sm mt-4 w-full" disabled={classifying}>
                <RefreshCw className={cn('h-4 w-4', classifying && 'animate-spin')} />
                {classifying ? 'Memproses...' : 'Proses Ulang Klasifikasi'}
              </button>
            )}
          </div>
        </div>
      </div>

      {showShare && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/60 p-4 backdrop-blur-[2px]">
          <form onSubmit={handleShare} className="card animate-scale-in w-full max-w-md p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Bagikan Dokumen</h2>
              <button type="button" onClick={() => setShowShare(false)} className="icon-btn" aria-label="Tutup">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="shareTarget" className="label">Pengguna</label>
                <select suppressHydrationWarning id="shareTarget" value={shareTargetId} onChange={(e) => setShareTargetId(e.target.value)} className="input" required>
                  <option value="">Pilih pengguna...</option>
                  {shareCandidates.map((p) => (
                    <option key={p.id} value={p.id}>{p.full_name || 'Tanpa nama'}</option>
                  ))}
                </select>
                {shareCandidates.length === 0 && (
                  <p className="mt-1 text-sm text-amber-600">Tidak ada pengguna lain yang tersedia.</p>
                )}
              </div>

              <div>
                <label htmlFor="sharePermission" className="label">Izin Akses</label>
                <select suppressHydrationWarning id="sharePermission" value={sharePermission} onChange={(e) => setSharePermission(e.target.value as 'view' | 'download' | 'edit')} className="input">
                  <option value="view">Lihat saja</option>
                  <option value="download">Lihat &amp; unduh</option>
                  <option value="edit">Lihat, unduh &amp; edit</option>
                </select>
              </div>

              <div>
                <label htmlFor="shareExpires" className="label">Berlaku Sampai (opsional)</label>
                <input suppressHydrationWarning id="shareExpires" type="date" value={shareExpires} onChange={(e) => setShareExpires(e.target.value)} className="input" />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3 border-t border-stone-200 pt-4">
              <button type="button" onClick={() => setShowShare(false)} className="btn-secondary" disabled={sharing}>
                Batal
              </button>
              <button type="submit" className="btn-primary" disabled={sharing || !shareTargetId}>
                <Share2 className="h-4 w-4" /> {sharing ? 'Membagikan...' : 'Bagikan'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
