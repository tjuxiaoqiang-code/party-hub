'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

/** Ensure current user is vendor, return vendor's profile id (i.e. seller_id) */
async function ensureVendorSellerId(supabase: Awaited<ReturnType<typeof createClient>>) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'vendor' && profile?.role !== 'admin') throw new Error('Vendor access required')
  return user.id
}

export async function createCustomerContact(formData: {
  first_name: string
  last_name: string
  email?: string
  phone?: string
  address?: string
  apartment?: string
  city?: string
  country?: string
  postal_code?: string
  notes?: string
}) {
  const supabase = await createClient()
  const sellerId = await ensureVendorSellerId(supabase)

  const { data, error } = await supabase
    .from('customer_contact')
    .insert({
      seller_id: sellerId,
      first_name: formData.first_name.trim(),
      last_name: formData.last_name.trim(),
      email: formData.email?.trim() || null,
      phone: formData.phone?.trim() || null,
      address: formData.address?.trim() || null,
      apartment: formData.apartment?.trim() || null,
      city: formData.city?.trim() || null,
      country: formData.country?.trim() || null,
      postal_code: formData.postal_code?.trim() || null,
      notes: formData.notes?.trim() || null,
    })
    .select('id')
    .single()

  if (error) throw new Error(error.message)
  revalidatePath('/dashboard/customers')
  return data?.id
}

export async function updateCustomerContact(
  id: string,
  formData: {
    first_name?: string
    last_name?: string
    email?: string
    phone?: string
    address?: string
    apartment?: string
    city?: string
    country?: string
    postal_code?: string
    notes?: string
  }
) {
  const supabase = await createClient()
  const sellerId = await ensureVendorSellerId(supabase)

  const updates: Record<string, unknown> = {}
  if (formData.first_name != null) updates.first_name = formData.first_name.trim()
  if (formData.last_name != null) updates.last_name = formData.last_name.trim()
  if (formData.email != null) updates.email = formData.email.trim() || null
  if (formData.phone != null) updates.phone = formData.phone.trim() || null
  if (formData.address != null) updates.address = formData.address.trim() || null
  if (formData.apartment != null) updates.apartment = formData.apartment.trim() || null
  if (formData.city != null) updates.city = formData.city.trim() || null
  if (formData.country != null) updates.country = formData.country.trim() || null
  if (formData.postal_code != null) updates.postal_code = formData.postal_code.trim() || null
  if (formData.notes != null) updates.notes = formData.notes.trim() || null

  const { error } = await supabase
    .from('customer_contact')
    .update(updates)
    .eq('id', id)
    .eq('seller_id', sellerId)

  if (error) throw new Error(error.message)
  revalidatePath('/dashboard/customers')
  revalidatePath(`/dashboard/customers/contact/${id}`)
  const { data: contact } = await supabase.from('customer_contact').select('buyer_id').eq('id', id).single()
  if (contact?.buyer_id) revalidatePath(`/dashboard/customers/${contact.buyer_id}`)
}

/** buyerId must be a profiles id with role='user' (the buyer in the order) */
export async function getOrCreateContactForBuyer(buyerId: string) {
  const supabase = await createClient()
  const sellerId = await ensureVendorSellerId(supabase)

  const { data: existing, error: existingError } = await supabase
    .from('customer_contact')
    .select('id')
    .eq('seller_id', sellerId)
    .eq('buyer_id', buyerId)
    .maybeSingle()

  if (!existingError && existing) return existing.id

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', buyerId)
    .single()

  if (profileError || !profile) throw new Error('Profile not found')
  if ((profile as { role?: string }).role !== 'user') throw new Error('Buyer must be a user role')

  const p = profile as { full_name?: string; email?: string; phone?: string; address?: string; apartment?: string; city?: string; country?: string; postal_code?: string }
  const parts = (p.full_name ?? '').trim().split(/\s+/)
  const first_name = parts[0] || 'Unknown'
  const last_name = parts.slice(1).join(' ') || ''

  const { data: created, error } = await supabase
    .from('customer_contact')
    .insert({
      seller_id: sellerId,
      buyer_id: buyerId,
      first_name,
      last_name,
      email: p.email ?? null,
      phone: p.phone ?? null,
      address: p.address ?? null,
      apartment: p.apartment ?? null,
      city: p.city ?? null,
      country: p.country ?? null,
      postal_code: p.postal_code ?? null,
    })
    .select('id')
    .single()

  if (error) throw new Error(error.message)
  revalidatePath('/dashboard/customers')
  revalidatePath(`/dashboard/customers/${buyerId}`)
  return created?.id
}
