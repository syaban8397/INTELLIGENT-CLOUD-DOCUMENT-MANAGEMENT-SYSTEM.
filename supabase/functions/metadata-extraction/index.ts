import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface MetadataRequest {
  documentId: string;
  filePath: string;
  mimeType: string;
}

function extractMetadata(buffer: Uint8Array, mimeType: string): Record<string, any> {
  const metadata: Record<string, any> = {
    extracted_at: new Date().toISOString(),
    file_size: buffer.length,
    mime_type: mimeType,
  };

  try {
    const decoder = new TextDecoder('utf-8');
    const text = decoder.decode(buffer);
    
    // Basic metadata extraction
    metadata.text_length = text.length;
    metadata.line_count = text.split('\n').length;
    
    // For PDF - very basic extraction
    if (mimeType === 'application/pdf') {
      // Look for PDF metadata patterns
      const titleMatch = text.match(/<Title>([^<]+)<\/Title>/);
      if (titleMatch) metadata.pdf_title = titleMatch[1];
      
      const authorMatch = text.match(/<Author>([^<]+)<\/Author>/);
      if (authorMatch) metadata.pdf_author = authorMatch[1];
      
      const creatorMatch = text.match(/<Creator>([^<]+)<\/Creator>/);
      if (creatorMatch) metadata.pdf_creator = creatorMatch[1];
      
      const producerMatch = text.match(/<Producer>([^<]+)<\/Producer>/);
      if (producerMatch) metadata.pdf_producer = producerMatch[1];
      
      const creationDateMatch = text.match(/<CreationDate>([^<]+)<\/CreationDate>/);
      if (creationDateMatch) metadata.pdf_creation_date = creationDateMatch[1];
      
      // Estimate page count (very rough)
      const pageMatches = text.match(/\/Type\s*\/Page/g);
      if (pageMatches) metadata.estimated_pages = pageMatches.length;
    }
    
    // For text files
    if (mimeType === 'text/plain') {
      metadata.encoding = 'utf-8';
      metadata.word_count = text.split(/\s+/).filter(w => w.length > 0).length;
    }
    
    // For Office documents - placeholder
    // In production, use libraries like mammoth (docx), xlsx (xlsx), etc.
    if (mimeType.includes('wordprocessingml')) {
      metadata.document_type = 'word';
    } else if (mimeType.includes('spreadsheetml')) {
      metadata.document_type = 'spreadsheet';
    } else if (mimeType.includes('presentationml')) {
      metadata.document_type = 'presentation';
    }
    
  } catch (error) {
    metadata.extraction_error = error.message;
  }

  return metadata;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { documentId, filePath, mimeType }: MetadataRequest = await req.json();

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
      return new Response(
        JSON.stringify({ error: 'Failed to download file' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Extract metadata
    const buffer = await fileData.arrayBuffer();
    const uint8Array = new Uint8Array(buffer);
    const metadata = extractMetadata(uint8Array, mimeType);

    // Update document with metadata
    const { error: updateError } = await supabase
      .from('documents')
      .update({ 
        description: metadata.pdf_title || metadata.extraction_error ? undefined : 'Metadata extracted',
        // Store metadata in classification_result or a new column
      })
      .eq('id', documentId);

    if (updateError) {
      console.error('Update error:', updateError);
    }

    return new Response(
      JSON.stringify({ success: true, metadata }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Metadata extraction error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});