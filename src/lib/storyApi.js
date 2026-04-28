import { supabase } from './supabaseClient'

export async function getFeaturedNovel() {
  const { data, error } = await supabase
    .from('novels')
    .select('id, title, slogan, short_intro, full_intro, cover_url, genre, author')
    .order('featured_rank', { ascending: true })
    .limit(1)
    .maybeSingle()

  if (error) {
    throw error
  }

  return data
}

export async function getNovelById(novelId) {
  const { data, error } = await supabase
    .from('novels')
    .select('id, title, slogan, short_intro, full_intro, cover_url, genre, author')
    .eq('id', novelId)
    .single()

  if (error) {
    throw error
  }

  return data
}

export async function getScenesByNovelId(novelId) {
  const { data, error } = await supabase
    .from('story_scenes')
    .select('id, scene_order, title, content')
    .eq('novel_id', novelId)
    .order('scene_order', { ascending: true })

  if (error) {
    throw error
  }

  return data ?? []
}
