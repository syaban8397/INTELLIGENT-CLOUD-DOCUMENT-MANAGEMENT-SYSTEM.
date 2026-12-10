'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { SharedDocument, Document } from '@/types';
import { Unlink, CheckCircle2, AlertCircle } from 'lucide-react';
import { formatRelativeTime, formatFileSize, cn } from '@/lib/utils';
import { FileIcon } from '@/components/ui/FileIcon';

interface SharedPageProps {
  initialData?: {
    sharedReceived: SharedDocument[];
    sharedSent: SharedDocument[];
  };
}

export function SharedClient({ initialData }: SharedPageProps) {
  const [sharedReceived, setSharedReceived] = useState<SharedDocument[]>(initialData?.sharedReceived || []);
  const [sharedSent, setSharedSent] = useState<SharedDocument[]>(initialData?.sharedSent || []);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'received' | 'sent'>('received');
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const supabase = createClient();

  const fetchShared = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: profile } = await supabase
      .from('profiles')
      .select('id')
      .eq('user_id', user.id)
      .single();

    if (!profile) return;

    const [received, sent] = await Promise.all([
      supabase
        .from('shared_documents')
        .select(`
          *,
          document:documents (
            id, title, file_name, file_size, mime_type, file_path
          ),
          shared_by_profile:profiles!shared_documents_shared_by_fkey (id, full_name),
          shared_with_profile:profiles!shared_documents_shared_with_fkey (id, full_name)
        `)
        .eq('shared_with', profile.id)
        .is('revoked_at', null)
        .order('created_at', { ascending: false }),
      supabase
        .from('shared_documents')
        .select(`
          *,
          document:documents (
            id, title, file_name, file_size, mime_type, file_path
          ),
          shared_by_profile:profiles!shared_documents_shared_by_fkey (id, full_name),
          shared_with_profile:profiles!shared_documents_shared_with_fkey (id, full_name)
        `)
        .eq('shared_by', profile.id)
        .order('created_at', { ascending: false }),
    ]);

    setSharedReceived(received.data || []);
    setSharedSent(sent.data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchShared();
  }, []);

  const handleRevoke = async (share: SharedDocument) => {
    if (!confirm('Cabut akses berbagi ini?')) return;

    try {
      const { error } = await supabase
        .from('shared_documents')
        .update({ revoked_at: new Date().toISOString() })
        .eq('id', share.id);

      if (error) throw error;
      setNotice({ type: 'success', text: 'Akses berbagi berhasil dicabut' });
      fetchShared();
    } catch (err) {
      setNotice({ type: 'error', text: 'Gagal mencabut akses' });
    }
  };

  const renderShareList = (shares: SharedDocument[], type: 'received' | 'sent') => {
    if (shares.length === 0) {
      return (
        <div className="p-8 text-center text-gray-500">
          {type === 'received' ? 'Belum ada dokumen yang dibagikan kepada Anda' : 'Belum ada dokumen yang Anda bagikan'}
        </div>
      );
    }

    return (
      <div className="divide-y divide-gray-100">
        {shares.map(share => (
          <div key={share.id} className="p-4 hover:bg-gray-50 flex items-center gap-4">
            {share.document && (
              <FileIcon mimeType={share.document.mime_type} size="lg" />
            )}
            <div className="flex-1 min-w-0">
              {share.document && (
                <p className="font-medium text-gray-900 truncate">{share.document.title}</p>
              )}
              <p className="text-sm text-gray-500" suppressHydrationWarning>
                {share.document ? `${formatFileSize(share.document.file_size)} • ` : ''}
                Dibagikan oleh <span className="font-medium">{share.shared_by_profile?.full_name || 'User'}</span>
                {type === 'sent' && ` kepada ${share.shared_with_profile?.full_name || 'User'}`}
                • {formatRelativeTime(share.created_at)}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <span className="badge bg-blue-100 text-blue-700">Lihat</span>
                {share.permission === 'download' && <span className="badge bg-green-100 text-green-700">Unduh</span>}
                {share.permission === 'edit' && <span className="badge bg-purple-100 text-purple-700">Edit</span>}
                {share.expires_at && (
                  <span className="badge bg-yellow-100 text-yellow-700" suppressHydrationWarning>
                    Berlaku sampai {new Date(share.expires_at).toLocaleDateString('id-ID')}
                  </span>
                )}
              </div>
            </div>
            {type === 'sent' && !share.revoked_at && (
              <button
                onClick={() => handleRevoke(share)}
                className="btn-ghost btn-sm p-2 text-red-600 hover:bg-red-50"
                title="Cabut akses"
              >
                <Unlink className="h-4 w-4" />
              </button>
            )}
          </div>
        ))}
      </div>
    );
  };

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
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dokumen Dibagikan</h1>
        <p className="text-gray-600 mt-1">Kelola dokumen yang dibagikan kepada Anda dan yang Anda bagikan</p>
      </div>

      <div className="border-b border-gray-200">
        <nav className="flex gap-8" aria-label="Tabs">
          <button
            onClick={() => setActiveTab('received')}
            className={activeTab === 'received' ? 'pb-3 px-1 border-b-2 border-primary-600 font-medium text-sm text-primary-600' : 'pb-3 px-1 border-b-2 border-transparent font-medium text-sm text-gray-500 hover:text-gray-700'}
          >
            Diterima ({sharedReceived.length})
          </button>
          <button
            onClick={() => setActiveTab('sent')}
            className={activeTab === 'sent' ? 'pb-3 px-1 border-b-2 border-primary-600 font-medium text-sm text-primary-600' : 'pb-3 px-1 border-b-2 border-transparent font-medium text-sm text-gray-500 hover:text-gray-700'}
          >
            Dikirim ({sharedSent.length})
          </button>
        </nav>
      </div>

      <div className="card">
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
          </div>
        ) : (
          <div className="p-4">
            {activeTab === 'received' ? renderShareList(sharedReceived, 'received') : renderShareList(sharedSent, 'sent')}
          </div>
        )}
      </div>
    </div>
  );
}