import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { OrderDetailForm } from '@/components/dashboard/OrderDetailForm'

export const metadata = { title: 'Order Detail | Vendor Dashboard' }

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function OrderDetailPage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login/vendor?redirect=/dashboard/orders')

  const { data: order, error } = await supabase
    .from('orders')
    .select('id, order_number, amount, status, fulfillment_status, notes, created_at, buyer_id')
    .eq('id', id)
    .eq('seller_id', user.id)
    .single()

  if (error || !order) notFound()

  const { data: buyer } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', order.buyer_id)
    .single()

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Order Detail</h1>
      <OrderDetailForm
        order={{
          id: order.id,
          order_number: order.order_number ?? '',
          amount: Number(order.amount),
          status: order.status,
          fulfillment_status: order.fulfillment_status ?? 'ready',
          notes: order.notes ?? '',
          created_at: order.created_at,
          customer: buyer?.full_name ?? 'Unknown',
        }}
      />
    </div>
  )
}
