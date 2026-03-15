'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

/** 获取某 listing 下的所有评价（通过 orders 关联 order_reviews） */
export async function getListingReviews(listingId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('order_reviews')
    .select(`
      id, rating, comment, created_at,
      user:profiles!order_reviews_user_id_fkey(id, full_name, avatar_url),
      orders!inner(listing_id)
    `)
    .eq('orders.listing_id', listingId)
    .order('created_at', { ascending: false })
  if (error) return []
  return (data ?? []).map(({ orders: _o, user: u, ...r }) => ({
    ...r,
    user: Array.isArray(u) ? u[0] ?? null : u,
  }))
}

/** 检查用户是否有该 listing 的未评价订单（paid/completed） */
export async function canAddListingReview(userId: string | null, listingId: string): Promise<boolean> {
  if (!userId) return false
  const supabase = await createClient()
  const { data: orders } = await supabase
    .from('orders')
    .select('id')
    .eq('buyer_id', userId)
    .eq('listing_id', listingId)
    .in('status', ['paid', 'completed'])
  if (!orders || orders.length === 0) return false
  const orderIds = orders.map((o) => o.id)
  const { data: existing } = await supabase
    .from('order_reviews')
    .select('order_id')
    .in('order_id', orderIds)
    .limit(1)
  return !existing || existing.length === 0
}

/** 添加订单评价（按 listing 查找用户未评价的订单，每个 order 只能评价一次） */
export async function addListingReview(listingId: string, rating: number, comment: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('请先登录')

  const canAdd = await canAddListingReview(user.id, listingId)
  if (!canAdd) throw new Error('仅购买过该商品的用户可添加评论')

  const { data: orders } = await supabase
    .from('orders')
    .select('id')
    .eq('buyer_id', user.id)
    .eq('listing_id', listingId)
    .in('status', ['paid', 'completed'])
  if (!orders || orders.length === 0) throw new Error('未找到可评价的订单')

  const { data: existing } = await supabase
    .from('order_reviews')
    .select('order_id')
    .in('order_id', orders.map((o) => o.id))
  const reviewedIds = new Set((existing ?? []).map((r) => r.order_id))
  const orderToReview = orders.find((o) => !reviewedIds.has(o.id))
  if (!orderToReview) throw new Error('该订单已评价')

  const { error } = await supabase.from('order_reviews').insert({
    order_id: orderToReview.id,
    user_id: user.id,
    rating,
    comment: comment || null,
  })
  if (error) throw new Error(error.message)
  revalidatePath(`/marketplace/${listingId}`)
}
