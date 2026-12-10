import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ShareRequest {
  shareId: string;
  documentId: string;
  targetUserId: string;
  permission: 'view' | 'download' | 'edit';
  expiresAt?: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { shareId, documentId, targetUserId, permission, expiresAt }: ShareRequest = await req.json();

    if (!shareId || !documentId || !targetUserId || !permission) {
      return new Response(
        JSON.stringify({ error: 'Missing required parameters' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get document owner
    const { data: document, error: docError } = await supabase
      .from('documents')
      .select('owner_id')
      .eq('id', documentId)
      .single();

    if (docError || !document) {
      return new Response(
        JSON.stringify({ error: 'Document not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create document permission
    const { error: permError } = await supabase
      .from('document_permissions')
      .insert({
        document_id: documentId,
        user_id: targetUserId,
        permission,
        granted_by: document.owner_id,
        expires_at: expiresAt || null,
      });

    if (permError) {
      console.error('Permission error:', permError);
      // Check if it's a duplicate
      if (permError.code === '23505') { // unique violation
        // Update existing permission
        const { error: updateError } = await supabase
          .from('document_permissions')
          .update({ permission, expires_at: expiresAt || null })
          .eq('document_id', documentId)
          .eq('user_id', targetUserId);
        
        if (updateError) throw updateError;
      } else {
        throw permError;
      }
    }

    // Log activity
    await supabase.rpc('log_activity', {
      p_user_id: document.owner_id,
      p_action: 'share',
      p_entity_type: 'document',
      p_entity_id: documentId,
      p_metadata: { 
        shared_with: targetUserId, 
        permission,
        expires_at: expiresAt 
      }
    });

    // Get target user profile for notification (future enhancement)
    const { data: targetProfile } = await supabase
      .from('profiles')
      .select('full_name, user_id')
      .eq('id', targetUserId)
      .single();

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Document shared successfully',
        target_user: targetProfile?.full_name 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Share processing error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});