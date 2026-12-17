import { supabase } from '@/lib/supabase';
import { redactSensitiveContext } from './ai-privacy';

export interface EntityLinkRecord {
  id: string;
  owner_id: string;
  source_type: string;
  source_id: string;
  target_type: string;
  target_id: string;
  relationship_type: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

export async function linkEntities(params: {
  ownerId: string;
  sourceType: string;
  sourceId: string;
  targetType: string;
  targetId: string;
  relationshipType?: string;
  metadata?: Record<string, unknown>;
}) {
  if (!supabase) throw new Error('Supabase not configured');
  const { data, error } = await supabase
    .from('m360_entity_links')
    .upsert(
      {
        owner_id: params.ownerId,
        source_type: params.sourceType,
        source_id: params.sourceId,
        target_type: params.targetType,
        target_id: params.targetId,
        relationship_type: params.relationshipType ?? 'related',
        metadata: params.metadata ?? {},
      },
      { onConflict: 'owner_id,source_type,source_id,target_type,target_id,relationship_type' },
    )
    .select()
    .single();
  if (error) throw error;
  return data as EntityLinkRecord;
}

export async function unlinkEntities(ownerId: string, linkId: string) {
  if (!supabase) throw new Error('Supabase not configured');
  const { error } = await supabase
    .from('m360_entity_links')
    .delete()
    .eq('id', linkId)
    .eq('owner_id', ownerId);
  if (error) throw error;
}

export async function fetchEntityLinks(ownerId: string, entityType: string, entityId: string) {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('m360_entity_links')
    .select('*')
    .eq('owner_id', ownerId)
    .or(
      `and(source_type.eq.${entityType},source_id.eq.${entityId}),and(target_type.eq.${entityType},target_id.eq.${entityId})`,
    )
    .order('created_at', { ascending: false });
  if (error) return [];
  return (data ?? []) as EntityLinkRecord[];
}

export async function logGlobalActivity(params: {
  ownerId: string;
  moduleId: string;
  entityType: string;
  entityId?: string;
  action: string;
  summary: string;
  metadata?: Record<string, unknown>;
}) {
  if (!supabase) return;
  await supabase.from('m360_activity_logs').insert({
    owner_id: params.ownerId,
    module_id: params.moduleId,
    entity_type: params.entityType,
    entity_id: params.entityId ?? null,
    action: params.action,
    summary: redactSensitiveContext(params.summary),
    metadata: params.metadata ?? {},
  });
}
