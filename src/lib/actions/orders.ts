'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function getOrdersByUser(userId: string, role: 'buyer' | 'seller') {
  const supabase = await createClient()
  const col = role === 'buyer' ? 'buyer_id' : 'seller_id'
  const { data } = await supabase
    .from('orders')
    .select(`
      *,
      listings(id, title, price, location, listing_photos(url, sort_order))
    `)
    .eq(col, userId)
    .order('created_at', { ascending: false })
  return data ?? []
}

export async function updateOrder(
  orderId: string,
  updates: { amount?: number; status?: string; fulfillment_status?: string; notes?: string }
) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('orders')
    .update({
      ...(updates.amount != null && { amount: updates.amount }),
      ...(updates.status != null && { status: updates.status }),
      ...(updates.fulfillment_status != null && { fulfillment_status: updates.fulfillment_status }),
      ...(updates.notes !== undefined && { notes: updates.notes }),
    })
    .eq('id', orderId)
    .eq('seller_id', user.id)

  if (error) return { error: error.message }
  revalidatePath('/dashboard/orders')
  revalidatePath(`/dashboard/orders/${orderId}`)
  return { success: true }
}

export async function deleteOrders(orderIds: string[]) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || orderIds.length === 0) return { error: 'Unauthorized or no orders selected' }

  const { error } = await supabase
    .from('orders')
    .delete()
    .eq('seller_id', user.id)
    .in('id', orderIds)

  if (error) return { error: error.message }
  revalidatePath('/dashboard/orders')
  revalidatePath('/dashboard')
  return { success: true }
}
