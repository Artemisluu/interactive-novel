import { supabase } from './supabaseClient';

export interface Novel {
  id: number;
  title: string;
  cover_url: string | null;
  description: string;
  author: string;
}

export interface Scene {
  id: number;
  order_num: number;
  title: string;
  content: string;
}

function requireNovelId(novelId: string | undefined): string {
  if (!novelId) {
    throw new Error('缺少小说 ID。');
  }

  return novelId;
}

export async function getNovels(): Promise<Novel[]> {
  const { data, error } = await supabase
    .from('novels')
    .select('id, title, cover_url, description, author')
    .order('id', { ascending: true });

  if (error) {
    throw error;
  }

  return (data ?? []) as Novel[];
}

export async function getNovelById(novelId: string | undefined): Promise<Novel> {
  const { data, error } = await supabase
    .from('novels')
    .select('id, title, cover_url, description, author')
    .eq('id', requireNovelId(novelId))
    .single();

  if (error) {
    throw error;
  }

  return data as Novel;
}

export async function getScenesByNovelId(novelId: string | undefined): Promise<Scene[]> {
  const { data, error } = await supabase
    .from('scenes')
    .select('id, order_num, title, content')
    .eq('novel_id', requireNovelId(novelId))
    .order('order_num', { ascending: true });

  if (error) {
    throw error;
  }

  return (data ?? []) as Scene[];
}
