// Highlight notes (annotations) attached to a plan.
// Coordinates are stored as fractions of the plan image (0..1),
// so they are zoom- and resolution-independent.

import { supabase, isSupabaseConfigured } from './supabaseClient';

let demoAnnotations = [];

export async function saveAnnotation(annotation) {
  if (!isSupabaseConfigured) {
    const row = {
      ...annotation,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
    };
    demoAnnotations.push(row);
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
    return demoAnnotations.filter((a) => a.plan_id === planId);
  const { data, error } = await supabase
    .from('annotations')
    .select('*')
    .eq('plan_id', planId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data;
}

export async function deleteAnnotation(id) {
  if (!isSupabaseConfigured) {
    demoAnnotations = demoAnnotations.filter((a) => a.id !== id);
    return;
  }
  const { error } = await supabase.from('annotations').delete().eq('id', id);
  if (error) throw error;
}