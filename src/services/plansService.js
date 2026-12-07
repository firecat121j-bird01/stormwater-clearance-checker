// Plan upload + retrieval.
// Supabase mode: file -> Storage bucket "plans"; row -> table "plans".
// Demo mode: kept in memory for the session (object URLs).

import {supabase, isSupabaseConfigured} from './supabaseClient';

const demoPlans = [];

export async function uploadPlan(file) {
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