'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function updateCustomerNotes(
  buyerId: string,
  data: { notes?: string; tags?: string[] }
) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const { error } = await supabase
    .from('vendor_customer_notes')
    .upsert(
      {
        seller_id: user.id,
        buyer_id: buyerId,
        notes: data.notes ?? null,
        tags: data.tags ?? [],
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'seller_id,buyer_id' }
    )

  if (error) throw new Error(error.message)
  revalidatePath('/dashboard/customers')
  revalidatePath(`/dashboard/customers/${buyerId}`)
}

export async function updateProfileContact(
  buyerId: string,
  data: {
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
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const updates: Record<string, unknown> = {}
  if (data.email != null) updates.email = data.email.trim() || null
  if (data.phone != null) updates.phone = data.phone.trim() || null
  if (data.address != null) updates.address = data.address.trim() || null
  if (data.apartment != null) updates.apartment = data.apartment.trim() || null
  if (data.city != null) updates.city = data.city.trim() || null
  if (data.country != null) updates.country = data.country.trim() || null
  if (data.postal_code != null) updates.postal_code = data.postal_code.trim() || null

  const { error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', buyerId)

  if (error) throw new Error(error.message)

  if (data.notes != null) {
    const { data: existing } = await supabase
      .from('vendor_customer_notes')
      .select('tags')
      .eq('seller_id', user.id)
      .eq('buyer_id', buyerId)
      .maybeSingle()
    await supabase
      .from('vendor_customer_notes')
      .upsert(
        {
          seller_id: user.id,
          buyer_id: buyerId,
          notes: data.notes.trim() || null,
          tags: (existing?.tags as string[]) ?? [],
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'seller_id,buyer_id' }
      )
  }

  revalidatePath('/dashboard/customers')
  revalidatePath(`/dashboard/customers/${buyerId}`)
}
