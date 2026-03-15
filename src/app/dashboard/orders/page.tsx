import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { OrdersTable } from '@/components/dashboard/OrdersTable'
import { OrdersToolbar } from '@/components/dashboard/OrdersToolbar'

export const metadata = { title: 'Orders | Vendor Dashboard' }

const PAGE_SIZE = 15

interface PageProps {
  searchParams: Promise<{ page?: string; q?: string; filter?: string }>
}

const OrdersEmptyIcon = () => (
  <svg className="w-14 h-14 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
  </svg>
)

export default async function DashboardOrdersPage({ searchParams }: PageProps) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login/vendor?redirect=/dashboard/orders')

  const params = await searchParams
  const page = Math.max(1, parseInt(params.page ?? '1', 10) || 1)
  const q = params.q?.trim() ?? ''
  const filter = params.filter ?? 'all'

  // Use base fields to avoid join failures; fetch buyer name separately
  let query = supabase
    .from('orders')
    .select('id, order_number, amount, status, fulfillment_status, created_at, buyer_id', { count: 'exact' })
    .eq('seller_id', user.id)
    .order('created_at', { ascending: false })

  if (q) {
    query = query.ilike('order_number', `%${q}%`)
  }
  if (filter === 'paid') {
    query = query.in('status', ['paid', 'completed'])
  } else if (filter === 'pending') {
    query = query.eq('status', 'pending')
  } else if (filter === 'ready') {
    query = query.eq('fulfillment_status', 'ready')
  } else if (filter === 'shipped') {
    query = query.eq('fulfillment_status', 'shipped')
  } else if (filter === 'received') {
    query = query.eq('fulfillment_status', 'received')
  }

  const from = (page - 1) * PAGE_SIZE
  const { data: orders, error, count } = await query.range(from, from + PAGE_SIZE - 1)

  if (error) {
    console.error('Orders fetch error:', error)
  }

  const orderList = orders ?? []
  const buyerIds = Array.from(new Set(orderList.map((o) => o.buyer_id).filter(Boolean))) as string[]
  let buyerMap: Record<string, string> = {}
  if (buyerIds.length > 0) {
    const { data: profiles } = await supabase.from('profiles').select('id, full_name').in('id', buyerIds)
    buyerMap = Object.fromEntries((profiles ?? []).map((p) => [p.id, p.full_name ?? 'Unknown']))
  }

  const totalCount = count ?? 0
  const totalPages = Math.ceil(totalCount / PAGE_SIZE)
  const showEmptyState = totalCount === 0 && !q && filter === 'all'

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">Orders</h1>
        {!showEmptyState && <OrdersToolbar />}
      </div>

      {showEmptyState ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col items-center justify-center py-16 px-6">
          <div className="w-24 h-24 rounded-full bg-slate-800 flex items-center justify-center mb-6">
            <OrdersEmptyIcon />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">No Orders Yet</h2>
          <p className="text-slate-500 text-center max-w-md mb-1">
            All the upcoming orders from your store will be visible in this page.
          </p>
          <p className="text-slate-500 text-center max-w-md mb-6">
            You can add orders by yourself if you sell offline.
          </p>
          <Link
            href="/post"
            className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-700 transition"
          >
            + Add Order
          </Link>
          <Link href="/dashboard" className="mt-4 text-sm font-medium text-primary-600 hover:text-primary-700">
            Read More
          </Link>
        </div>
      ) : (
        <OrdersTable
          orders={orderList.map((o) => ({
            id: o.id,
            order_number: o.order_number ?? '#' + o.id.slice(0, 6).toUpperCase(),
            amount: Number(o.amount),
            payment_status: o.status === 'pending' ? 'pending' : 'paid',
            order_status: (o.fulfillment_status as 'ready' | 'shipped' | 'received') ?? 'ready',
            created_at: o.created_at,
            customer: buyerMap[o.buyer_id] ?? 'Unknown',
          }))}
          page={page}
          totalPages={totalPages}
          totalCount={totalCount}
          pageSize={PAGE_SIZE}
        />
      )}
    </div>
  )
}
