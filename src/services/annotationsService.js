// Highlight notes (annotations) attached to a plan.
// Coordinates are stored as fractions of the plan image (0..1),
// so they are zoom- and resolution-independent.

import { supabase, isSupabaseConfigured } from './supabaseClient';

import { localAll, localPut, localDelete, patchCheck } from './localLibrary';

export async function saveAnnotation(annotation) {
  if (!isSupabaseConfigured) {
    const row = {
      ...annotation,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
    };
    await localPut('annotations',row);
    return row;
  }
  let { data, error } = await supabase
    .from('annotations')
    .insert(annotation)
    .select()
    .single();
  // Databases set up before owners were recorded have no proposed_authority
  // column. Save the section anyway (nearby-service owners are inside the
  // `existing` JSON and still saved) and keep the proposed owner for this visit.
  if (error && /proposed_authority/.test(error.message ?? '')) {
    const { proposed_authority, ...rest } = annotation;
    ({ data, error } = await supabase.from('annotations').insert(rest).select().single());
    if (!error) {
      console.warn('Database has no proposed_authority column; run supabase/setup.sql to store it.');
      data = { ...data, proposed_authority };
    }
  }
  if (error) throw error;
  return data;
}

export async function listAnnotations(planId) {
  if (!isSupabaseConfigured)
    return (await localAll('annotations')).filter(a=>a.plan_id===planId).sort((a,b)=>a.created_at.localeCompare(b.created_at));
  const { data, error } = await supabase
    .from('annotations')
    .select('*')
    .eq('plan_id', planId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data;
}

export async function deleteAnnotation(id, planId) {
  if (!isSupabaseConfigured) {
    await localDelete('annotations',id);
    return;
  }
  let query=supabase.from('annotations').delete().eq('id',id);
  if(planId)query=query.eq('plan_id',planId);
  const {data,error}=await query.select('id');
  if(error)throw error;
  if(data?.length!==1)throw new Error('The section could not be deleted. It may have been removed already or database permission may be missing. Refresh the plan.');
}
export const listLocalChecks=()=>isSupabaseConfigured?Promise.resolve([]):localAll('annotations');
export async function saveLocalPlacements(id,placements){if(!isSupabaseConfigured)await patchCheck(id,{local_placements:placements});}

// Update only assessment inputs, never the plan ID, drawing geometry, page,
// section ID or creation date. No delete/reinsert fallback.
export async function updateAnnotation(annotation, fields, placements) {
  const patch = {
    proposed_type:fields.proposed_type, proposed_key:fields.proposed_key,
    proposed_authority:fields.proposed_authority, existing:fields.existing, note:fields.note,
  };
  if (!isSupabaseConfigured) {
    return patchCheck(annotation.id,placements===undefined?patch:{...patch,local_placements:placements});
  }
  const {data,error}=await supabase.from('annotations').update(patch)
    .eq('id',annotation.id).eq('plan_id',annotation.plan_id).select().single();
  if(error) {
    if(error.code==='42501'||error.code==='PGRST116'||/permission|policy|proposed_authority/i.test(error.message??'')){
      throw new Error('Cloud editing is not permitted by the current database configuration. No replacement record was created. Ask the RBG database administrator to enable authorised annotation updates.');
    }
    throw error;
  }
  return data;
}
