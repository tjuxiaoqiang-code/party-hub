'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function getListingQuestions(listingId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('listing_questions')
    .select(`
      id, question, answer, answered_at, created_at,
      user:profiles!listing_questions_user_id_fkey(id, full_name)
    `)
    .eq('listing_id', listingId)
    .order('created_at', { ascending: false })
  if (error) return []
  return (data ?? []).map(({ user: u, ...r }) => ({
    ...r,
    user: Array.isArray(u) ? u[0] ?? null : u,
  }))
}

export async function addListingQuestion(listingId: string, question: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('请先登录')

  const { error } = await supabase.from('listing_questions').insert({
    listing_id: listingId,
    user_id: user.id,
    question,
  })
  if (error) throw new Error(error.message)
  revalidatePath(`/marketplace/${listingId}`)
}
