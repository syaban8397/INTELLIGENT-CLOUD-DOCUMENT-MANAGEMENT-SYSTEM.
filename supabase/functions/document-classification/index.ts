import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ClassificationRequest {
  documentId: string;
  filePath: string;
  mimeType: string;
}

interface CategoryKeyword {
  id: string;
  name: string;
  keywords: string[];
}

const CATEGORY_KEYWORDS: CategoryKeyword[] = [
  {
    id: 'akademik',
    name: 'Akademik',
    keywords: ['skripsi', 'thesis', 'disertasi', 'tugas', 'kuliah', 'universitas', 'kampus', 'mahasiswa', 'dosen', 'penelitian', 'jurnal', 'artikel', 'ilmiah', 'akademik', 'pendidikan', 'sekolah', 'kelas', 'mata kuliah', 'semester', 'sks', 'ipk', 'transkrip', 'ijazah', 'sertifikat', 'wisuda', 'sidang', 'proposal', 'bab', 'daftar pustaka', 'abstrak', 'pendahuluan', 'metodologi', 'hasil', 'pembahasan', 'kesimpulan', 'saran', 'lampiran']
  },
  {
    id: 'administrasi',
    name: 'Administrasi',
    keywords: ['surat', 'memorandum', 'nota dinas', 'surat edaran', 'surat keputusan', 'sk', 'peraturan', 'perundangan', 'kebijakan', 'prosedur', 'standar operasional', 'sop', 'organisasi', 'struktur', 'jabatan', 'pegawai', 'karyawan', 'absensi', 'cuti', 'izin', 'laporan kegiatan', 'rapat', 'notulen', 'agenda', 'undangan', 'pengumuman', 'pemberitahuan', 'administrasi', 'arsip', 'filing', 'dokumen internal']
  },
  {
    id: 'keuangan',
    name: 'Keuangan',
    keywords: ['anggaran', 'budget', 'biaya', 'pengeluaran', 'pemasukan', 'pendapatan', 'laba', 'rugi', 'neraca', 'arus kas', 'cash flow', 'laporan keuangan', 'jurnal', 'buku besar', 'ledger', 'faktur', 'invoice', 'kwitansi', 'receipt', 'pembayaran', 'payment', 'transfer', 'bank', 'rekening', 'saldo', 'mutasi', 'pajak', 'tax', 'ppn', 'pph', 'spt', 'audit', 'auditor', 'keuangan', 'finance', 'accounting', 'akuntansi', 'biaya operasional', 'bop', 'cogs', 'hpp', 'margin', 'profit']
  },
  {
    id: 'laporan',
    name: 'Laporan',
    keywords: ['laporan', 'report', 'bulanan', 'tahunan', 'mingguan', 'harian', 'kinerja', 'performance', 'realisasi', 'target', 'capaian', 'kpi', 'okr', 'evaluasi', 'analisis', 'ringkasan', 'summary', 'executive summary', 'laporan insiden', 'incident report', 'laporan audit', 'audit report', 'laporan keuangan', 'financial report', 'laporan aktivitas', 'activity report', 'progress report', 'status report', 'final report', 'completion report']
  },
  {
    id: 'surat',
    name: 'Surat',
    keywords: ['surat masuk', 'surat keluar', 'surat internal', 'surat resmi', 'surat dinas', 'surat perintah', 'surat tugas', 'surat undangan', 'surat pengantar', 'surat rekomendasi', 'surat keterangan', 'surat izin', 'surat lamaran', 'surat pengunduran diri', 'resign', 'surat kontrak', 'surat perjanjian', 'moa', 'mou', 'kontrak', 'perjanjian', 'notaris', 'legalisir', 'meterai', 'tanda tangan', 'ttd', 'paraf', 'nomor surat', 'tanggal surat', 'perihal', 'lampiran', 'disposisi', 'instruksi', 'arahan']
  },
  {
    id: 'lainnya',
    name: 'Lainnya',
    keywords: []
  }
];

function classifyDocument(text: string): { categoryId: string; confidence: number; matchedKeywords: string[] } {
  const lowerText = text.toLowerCase();
  let bestMatch = { categoryId: 'lainnya', confidence: 0, matchedKeywords: [] as string[] };

  for (const category of CATEGORY_KEYWORDS) {
    if (category.id === 'lainnya') continue;
    
    const matchedKeywords = category.keywords.filter(keyword => 
      lowerText.includes(keyword.toLowerCase())
    );
    
    const confidence = matchedKeywords.length / category.keywords.length;
    
    if (confidence > bestMatch.confidence) {
      bestMatch = {
        categoryId: category.id,
        confidence: Math.min(confidence * 2, 1), // Boost confidence
        matchedKeywords
      };
    }
  }

  // If no keywords matched, default to 'lainnya'
  if (bestMatch.matchedKeywords.length === 0) {
    bestMatch.categoryId = 'lainnya';
    bestMatch.confidence = 0.1;
  }

  return bestMatch;
}

function extractTextFromBuffer(buffer: Uint8Array, mimeType: string): string {
  // Simple text extraction for supported formats
  // In production, use proper libraries like pdf-parse, mammoth, etc.
  try {
    const decoder = new TextDecoder('utf-8');
    const text = decoder.decode(buffer);
    
    // For PDF, we'd need a proper parser - this is a simplified version
    if (mimeType === 'application/pdf') {
      // Extract readable text from PDF (very basic)
      return text.replace(/[^\x20-\x7E\n\r\t]/g, ' ').substring(0, 10000);
    }
    
    // For text files
    if (mimeType === 'text/plain') {
      return text.substring(0, 10000);
    }
    
    // For Office documents, we'd need proper parsers
    // This is a placeholder - in production use appropriate libraries
    return text.substring(0, 5000);
  } catch {
    return '';
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { documentId, filePath, mimeType }: ClassificationRequest = await req.json();

    if (!documentId || !filePath || !mimeType) {
      return new Response(
        JSON.stringify({ error: 'Missing required parameters' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Download file from storage
    const { data: fileData, error: downloadError } = await supabase.storage
      .from('documents')
      .download(filePath);

    if (downloadError || !fileData) {
      console.error('Download error:', downloadError);
      await supabase
        .from('documents')
        .update({ classification_status: 'failed' })
        .eq('id', documentId);
      
      return new Response(
        JSON.stringify({ error: 'Failed to download file' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Update status to processing
    await supabase
      .from('documents')
      .update({ classification_status: 'processing' })
      .eq('id', documentId);

    // Extract text
    const buffer = await fileData.arrayBuffer();
    const uint8Array = new Uint8Array(buffer);
    const extractedText = extractTextFromBuffer(uint8Array, mimeType);

    let classificationResult;
    
    if (!extractedText || extractedText.trim().length < 10) {
      // Cannot extract meaningful text
      classificationResult = {
        recommended_category_id: 'lainnya',
        confidence: 0,
        keywords_matched: [],
        note: 'Teks tidak dapat diekstrak dari dokumen (mungkin file scan/gambar)'
      };
      
      await supabase
        .from('documents')
        .update({ 
          classification_status: 'skipped',
          classification_result: classificationResult
        })
        .eq('id', documentId);
    } else {
      // Classify
      const result = classifyDocument(extractedText);
      
      // Get category UUID from name
      const { data: category } = await supabase
        .from('categories')
        .select('id')
        .eq('name', result.categoryId === 'lainnya' ? 'Lainnya' : 
          CATEGORY_KEYWORDS.find(c => c.id === result.categoryId)?.name || 'Lainnya')
        .single();

      classificationResult = {
        recommended_category_id: category?.id || '',
        confidence: result.confidence,
        keywords_matched: result.matchedKeywords
      };

      await supabase
        .from('documents')
        .update({ 
          classification_status: 'completed',
          classification_result: classificationResult
        })
        .eq('id', documentId);
    }

    // Log activity
    await supabase.rpc('log_activity', {
      p_user_id: (await supabase.from('documents').select('owner_id').eq('id', documentId).single()).data?.owner_id,
      p_action: 'classify',
      p_entity_type: 'document',
      p_entity_id: documentId,
      p_metadata: { classification_result: classificationResult }
    });

    return new Response(
      JSON.stringify({ success: true, classification: classificationResult }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Classification error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});