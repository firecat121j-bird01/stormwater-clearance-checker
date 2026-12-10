// Plan upload + retrieval.
// Supabase mode: file -> Storage bucket "plans"; row -> table "plans".
// Demo mode: kept in memory for the session (object URLs).

import {supabase, isSupabaseConfigured} from './supabaseClient';

const demoPlans = [];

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
  if (!isSupabaseConfigured) return demoPlans.find((p) => sameName(p.name, name)) ?? null;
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
export async function uploadPlan(file) {
  const existing = await findPlanByName(file.name);
  if (existing) throw new DuplicatePlanError(existing);

  if (!isSupabaseConfigured) {
    const plan = {
      id: crypto.randomUUID(),
      name: file.name,
      file_type: file.type,
      url: URL.createObjectURL(file),
      created_at: new Date().toISOString(),
      _file: file, // kept for PDF rendering in demo mode
    };
    demoPlans.unshift(plan);
    return plan;
  }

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
  if (!isSupabaseConfigured) return [...demoPlans];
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
    const i = demoPlans.findIndex((p) => p.id === plan.id);
    if (i >= 0) demoPlans.splice(i, 1);
    if (plan.url?.startsWith('blob:')) URL.revokeObjectURL(plan.url);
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
