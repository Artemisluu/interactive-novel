import { supabase } from './supabaseClient';

export async function getNovels() {
  const { data, error } = await supabase
    .from('novels')
    .select('id, title, cover_url, description, author')
    .order('id', { ascending: true });

  if (error) {
    throw error;
  }

  return data ?? [];
}

export async function getNovelById(novelId) {
  const { data, error } = await supabase
    .from('novels')
    .select('id, title, cover_url, description, author')
    .eq('id', novelId)
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function getScenesByNovelId(novelId) {
  const { data, error } = await supabase
    .from('scenes')
    .select('id, order_num, title, content')
    .eq('novel_id', novelId)
    .order('order_num', { ascending: true });

  if (error) {
    throw error;
  }

  return data ?? [];
}
