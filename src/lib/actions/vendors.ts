'use server'

import { createClient } from '@/lib/supabase/server'

export type VendorShareVendor = {
  id: string
  name: string
  address: string
  phone: string
  imageUrl: string
  avatarUrl: string
  featured?: boolean
  openNow?: boolean
  rating?: number
}

const DEFAULT_STORE_IMAGE = 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=600&h=400&fit=crop'
const DEFAULT_AVATAR = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face'

/** 从数据库获取 Vendor Share 页面的商家列表 */
export async function getVendors(): Promise<VendorShareVendor[]> {
  const supabase = await createClient()

  const { data: listings, error: listingsError } = await supabase
    .from('listings')
    .select('seller_id, listing_photos(url, sort_order), is_featured')
    .eq('status', 'active')
    .order('created_at', { ascending: false })

  if (listingsError || !listings?.length) return []

  const sellerIds = [...new Set(listings.map((l) => l.seller_id))]
  const { data: profiles, error: profilesError } = await supabase
    .from('profiles')
    .select('id, full_name, avatar_url, location, address, phone, seller_rating')
    .in('id', sellerIds)
    .eq('role', 'vendor')

  if (profilesError || !profiles?.length) return []

  const photoBySeller: Record<string, string> = {}
  for (const l of listings) {
    if (!photoBySeller[l.seller_id]) {
      const photos = ((l.listing_photos as { url: string; sort_order: number }[]) ?? []).sort(
        (a, b) => a.sort_order - b.sort_order
      )
      photoBySeller[l.seller_id] = photos[0]?.url ?? DEFAULT_STORE_IMAGE
    }
  }

  const featuredBySeller: Record<string, boolean> = {}
  for (const l of listings) {
    if (l.is_featured) featuredBySeller[l.seller_id] = true
  }

  return profiles.map((p) => {
    const address = (p.address ?? p.location ?? '').trim()
    return {
      id: p.id,
      name: p.full_name ?? 'Party Store',
      address: address || 'Barcelona, Spain',
      phone: p.phone ?? '',
      imageUrl: photoBySeller[p.id] ?? DEFAULT_STORE_IMAGE,
      avatarUrl: p.avatar_url ?? DEFAULT_AVATAR,
      featured: featuredBySeller[p.id] ?? false,
      openNow: true,
      rating: p.seller_rating != null ? Math.round(Number(p.seller_rating)) : undefined,
    }
  })
}
