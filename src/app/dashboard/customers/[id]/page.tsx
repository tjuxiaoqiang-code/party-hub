import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { CustomerDetailForm } from '@/components/dashboard/CustomerDetailForm'

export const metadata = { title: 'Customer Information | Vendor Dashboard' }

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function DashboardCustomerDetailPage({ params }: PageProps) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login/vendor?redirect=/dashboard/customers')

  const { id: buyerId } = await params

  const [{ data: profile }, { data: orders }, { count: orderCount }, { data: firstOrder }, { data: notesRow }, { data: contact }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', buyerId).single(),
    supabase
      .from('orders')
      .select('id, order_number, amount, status, created_at')
      .eq('seller_id', user.id)
      .eq('buyer_id', buyerId)
      .order('created_at', { ascending: false })
      .limit(10),
    supabase
      .from('orders')
      .select('*', { count: 'exact', head: true })
      .eq('seller_id', user.id)
      .eq('buyer_id', buyerId),
    supabase
      .from('orders')
      .select('created_at')
      .eq('seller_id', user.id)
      .eq('buyer_id', buyerId)
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('vendor_customer_notes')
      .select('notes, tags')
      .eq('seller_id', user.id)
      .eq('buyer_id', buyerId)
      .maybeSingle(),
    supabase
      .from('customer_contact')
      .select('email, phone, address, apartment, city, country, postal_code')
      .eq('seller_id', user.id)
      .eq('buyer_id', buyerId)
      .maybeSingle(),
  ])

  if (!profile) {
    // Possibly customer_contact id accessed as profile path, try redirect
    const { data: contact } = await supabase
      .from('customer_contact')
      .select('id')
      .eq('id', buyerId)
      .eq('seller_id', user.id)
      .maybeSingle()
    if (contact) redirect(`/dashboard/customers/contact/${buyerId}`)
    notFound()
  }

  const firstOrderAt = (firstOrder as { created_at?: string } | null)?.created_at ?? null
  const p = profile as { address?: string; apartment?: string; city?: string; country?: string; postal_code?: string }
  const useContact = contact && (contact.email ?? contact.phone ?? contact.address ?? contact.apartment ?? contact.city ?? contact.country ?? contact.postal_code)
  const addressParts = useContact
    ? [contact.address, contact.apartment, contact.city, contact.postal_code, contact.country].filter(Boolean)
    : [p.address, p.apartment, p.city, p.postal_code, p.country].filter(Boolean)
  const addressDisplay = addressParts.length > 0 ? addressParts.join('\n') : '-'
  const fullAddress = addressParts.join(', ') || null

  return (
    <CustomerDetailForm
      customer={{
        id: profile.id,
        full_name: profile.full_name ?? 'Unknown',
        avatar_url: profile.avatar_url ?? null,
        location: profile.location ?? null,
        email: useContact ? (contact!.email ?? null) : (profile.email ?? null),
        phone: useContact ? (contact!.phone ?? null) : (profile.phone ?? null),
        address: fullAddress ?? profile.address ?? null,
        addressDisplay,
        orderCount: orderCount ?? 0,
        totalSpent: (orders ?? []).reduce((sum, o) => sum + Number(o.amount), 0),
        firstOrderAt: firstOrderAt ?? '',
        notes: notesRow?.notes ?? null,
        tags: (notesRow?.tags as string[] | null) ?? [],
      }}
      orders={(orders ?? []).map((o) => ({
        id: o.id,
        order_number: o.order_number ?? '',
        amount: Number(o.amount),
        status: o.status,
        created_at: o.created_at,
      }))}
    />
  )
}
