// Plan upload + retrieval.
// Supabase mode: file -> Storage bucket "plans"; row -> table "plans".
// Demo mode: stored in the current browser via IndexedDB.

import {supabase, isSupabaseConfigured} from './supabaseClient';

import { localAll, localPut, deleteLocalPlan } from './localLibrary';
const urls=new Map();
function materialize(row){if(!urls.has(row.id))urls.set(row.id,URL.createObjectURL(row._file));return {...row,url:urls.get(row.id)};}

// Thrown when a plan with the same file name already exists. Carries the
// existing plan so the UI can offer to open it instead.
export class DuplicatePlanError extends Error {
  constructor(existing) {
    super(`A plan named "${existing.name}" already exists.`);
    this.name = 'DuplicatePlanError';
    this.existing = existing;
  }
}

const sameName = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

// Existing plan with this file name (case-insensitive), or null.
export async function findPlanByName(name) {
  if (!isSupabaseConfigured) return (await listPlans()).find(p=>sameName(p.name,name))??null;
  // Escape LIKE wildcards so the name is matched literally.
  const pattern = name.trim().replace(/[\\%_]/g, (c) => `\\${c}`);
  const { data, error } = await supabase
    .from('plans')
    .select('*')
    .ilike('name', pattern)
    .order('created_at', { ascending: true })
    .limit(1);
  if (error) throw error;
  return data?.[0] ?? null;
}

// Uploads a plan. Refuses a file whose name matches an existing plan (throws
// DuplicatePlanError), so the same plan is not stored twice.
export async function uploadPlan(file, metadata=null) {
  if(!isSupabaseConfigured){
    const plans=await listPlans(), title=file.name.replace(/\.[^.]+$/,'');
    const projectId=metadata?.projectId||crypto.randomUUID(), drawingId=metadata?.drawingId||crypto.randomUUID();
    const revision=(metadata?.revision||'A').trim(), siblings=plans.filter(p=>p.drawing_id===drawingId);
    if(metadata?.drawingId&&!siblings.length)throw new Error('Drawing no longer exists.');
    if(siblings.some(p=>sameName(p.revision,revision)))throw new Error('Revision label already exists.');
    const existing=!metadata?.drawingId&&plans.find(p=>sameName(p.name,file.name));
    if(existing)throw new DuplicatePlanError(existing);
    const row={id:crypto.randomUUID(),name:file.name,file_type:file.type,created_at:new Date().toISOString(),_file:file,
      project_id:projectId,project_name:metadata?.projectName?.trim()||title,project_number:metadata?.projectNumber?.trim()||'',
      drawing_id:drawingId,drawing_name:metadata?.drawingName?.trim()||title,revision,revision_order:Math.max(0,...siblings.map(p=>p.revision_order||1))+1};
    await localPut('plans',row);return materialize(row);
  }
  const existing=await findPlanByName(file.name);
  if(existing)throw new DuplicatePlanError(existing);
  const path = `${Date.now()}-${file.name.replace(/[^\w.\-]+/g, '_')}`;
  const {error: uploadError} = await supabase.storage
    .from('plans')
    .upload(path, file, { contentType: file.type });
  if (uploadError) throw uploadError;

  const {data: urlData} = supabase.storage.from('plans').getPublicUrl(path);

  const { data, error } = await supabase
    .from('plans')
    .insert({
      name: file.name,
      file_type: file.type,
      storage_path: path,
      url: urlData.publicUrl,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function listPlans() {
  if (!isSupabaseConfigured) return (await localAll('plans')).sort((a,b)=>b.created_at.localeCompare(a.created_at)).map(materialize);
  const { data, error } = await supabase
    .from('plans')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}
// Deletes a plan, its highlight notes and its stored file.
export async function deletePlan(plan) {
  if (!isSupabaseConfigured) {
    await deleteLocalPlan(plan.id);
    if(urls.has(plan.id))URL.revokeObjectURL(urls.get(plan.id));
    urls.delete(plan.id);
    return;
  }
  const { error: notesError } = await supabase.from('annotations').delete().eq('plan_id', plan.id);
  if (notesError) throw notesError;
  const { error } = await supabase.from('plans').delete().eq('id', plan.id);
  if (error) throw error;
  if (plan.storage_path) {
    // The row is gone either way; a leftover file is only wasted storage.
    await supabase.storage.from('plans').remove([plan.storage_path]);
  }
}
