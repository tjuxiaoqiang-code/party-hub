'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import type { Listing, ListingStatus } from '@/types/database'

export async function getListings(options?: {
  category?: string
  location?: string
  seller?: string
  sort?: 'newest' | 'price_asc' | 'price_desc'
  featured?: boolean
  limit?: number
}) {
  const supabase = await createClient()
  let query = supabase
    .from('listings')
    .select(`
      *,
      seller:profiles!listings_seller_id_fkey(id, full_name, avatar_url, location, seller_rating, total_reviews),
      listing_photos(url, sort_order),
      category:categories(id, name, slug, icon)
    `)
    .eq('status', 'active')
    .eq('availability', true)

  if (options?.category) {
    query = query.eq('category_id', options.category)
  }
  if (options?.location) {
    query = query.ilike('location', `%${options.location}%`)
  }
  if (options?.seller) {
    query = query.eq('seller_id', options.seller)
  }
  if (options?.featured) {
    query = query.eq('is_featured', true)
  }

  switch (options?.sort) {
    case 'price_asc':
      query = query.order('price', { ascending: true })
      break
    case 'price_desc':
      query = query.order('price', { ascending: false })
      break
    default:
      query = query.order('created_at', { ascending: false })
  }

  const limit = options?.limit ?? 50
  const { data, error } = await query.limit(limit)
  if (error) throw error
  return data as (Listing & { seller: unknown; listing_photos: unknown[]; category: unknown })[]
}

export async function getListingById(id: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('listings')
    .select(`
      *,
      seller:profiles!listings_seller_id_fkey(id, full_name, avatar_url, location, seller_rating, total_reviews, created_at),
      listing_photos(id, url, sort_order),
      category:categories(id, name, slug, icon)
    `)
    .eq('id', id)
    .single()
  if (error) return null
  return data
}

export async function createListing(formData: {
  title: string
  description: string
  price: number
  category_id: string
  location: string
  condition: 'new' | 'used'
  photoUrls?: string[]
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const { data: listing, error } = await supabase
    .from('listings')
    .insert({
      seller_id: user.id,
      title: formData.title,
      description: formData.description || null,
      price: formData.price,
      category_id: formData.category_id,
      location: formData.location,
      condition: formData.condition,
    })
    .select('id')
    .single()

  if (error) throw new Error(error.message)
  if (!listing?.id) throw new Error('Failed to create listing')

  if (formData.photoUrls?.length) {
    await supabase.from('listing_photos').insert(
      formData.photoUrls.map((url, i) => ({ listing_id: listing.id, url, sort_order: i }))
    )
  }

  revalidatePath('/marketplace')
  revalidatePath('/dashboard/products')
  return listing.id
}

export async function updateListing(
  id: string,
  formData: {
    title: string
    description?: string
    price: number
    category_id: string
    location: string
    condition: 'new' | 'used'
    inventory?: number
    color?: string
    product_type?: string
    sizes?: string
    photoUrls?: string[]
  }
) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const { error } = await supabase
    .from('listings')
    .update({
      title: formData.title,
      description: formData.description || null,
      price: formData.price,
      category_id: formData.category_id,
      location: formData.location,
      condition: formData.condition,
    inventory: formData.inventory ?? 0,
    color: formData.color || null,
    product_type: formData.product_type || null,
    sizes: formData.sizes || null,
    updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .eq('seller_id', user.id)

  if (error) throw new Error(error.message)

  if (formData.photoUrls && formData.photoUrls.length > 0) {
    await supabase.from('listing_photos').delete().eq('listing_id', id)
    await supabase.from('listing_photos').insert(
      formData.photoUrls.map((url, i) => ({ listing_id: id, url, sort_order: i }))
    )
  }

  revalidatePath('/marketplace')
  revalidatePath('/dashboard/products')
  revalidatePath(`/dashboard/products/${id}`)
}

export async function toggleFavorite(listingId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { data: existing } = await supabase
    .from('favorites')
    .select('user_id')
    .eq('user_id', user.id)
    .eq('listing_id', listingId)
    .single()

  if (existing) {
    await supabase.from('favorites').delete().eq('user_id', user.id).eq('listing_id', listingId)
    revalidatePath('/favorites')
    return { favorited: false }
  } else {
    await supabase.from('favorites').insert({ user_id: user.id, listing_id: listingId })
    revalidatePath('/favorites')
    return { favorited: true }
  }
}

export async function isFavorite(userId: string | null, listingId: string) {
  if (!userId) return false
  const supabase = await createClient()
  const { data } = await supabase
    .from('favorites')
    .select('user_id')
    .eq('user_id', userId)
    .eq('listing_id', listingId)
    .single()
  return !!data
}

export async function getUserFavorites(userId: string) {
  const supabase = await createClient()
  const { data } = await supabase
    .from('favorites')
    .select(`
      listings(
        id, title, description, price, category_id, location, condition, availability, status,
        listing_photos(url, sort_order),
        category:categories(id, name, slug, icon)
      )
    `)
    .eq('user_id', userId)
  return (data ?? []).filter((f) => f.listings != null)
}

export async function deleteListings(listingIds: string[]) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || listingIds.length === 0) return { error: 'Unauthorized or no products selected' }

  const { error } = await supabase
    .from('listings')
    .delete()
    .eq('seller_id', user.id)
    .in('id', listingIds)

  if (error) return { error: error.message }
  revalidatePath('/dashboard/products')
  revalidatePath('/dashboard')
  return { success: true }
}
