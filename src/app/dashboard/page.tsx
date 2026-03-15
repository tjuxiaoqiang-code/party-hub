import { createClient } from '@/lib/supabase/server'
import { DashboardKpis } from '@/components/dashboard/DashboardKpis'
import { OrdersOverTimeChart } from '@/components/dashboard/OrdersOverTimeChart'
import { SalesChart } from '@/components/dashboard/SalesChart'
import { RecentTransactionsTable } from '@/components/dashboard/RecentTransactionsTable'
import { TopProductsTable } from '@/components/dashboard/TopProductsTable'

export const metadata = {
  title: 'Vendor Dashboard',
  description: 'Manage your party supply listings and orders.',
}

export default async function VendorDashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const [ordersAsSeller, myListings] = await Promise.all([
    supabase
      .from('orders')
      .select('id, amount, status, created_at, buyer_id')
      .eq('seller_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10),
    supabase
      .from('listings')
      .select('id, title, price, listing_photos(url)')
      .eq('seller_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10),
  ])

  const totalRevenue = ordersAsSeller.data?.reduce((sum, o) => sum + Number(o.amount), 0) ?? 0
  const orderCount = ordersAsSeller.data?.length ?? 0

  const orderList = ordersAsSeller.data ?? []
  const buyerIds = Array.from(new Set(orderList.map((o) => o.buyer_id).filter(Boolean))) as string[]
  let buyerMap: Record<string, string> = {}
  if (buyerIds.length > 0) {
    const { data: profiles } = await supabase.from('profiles').select('id, full_name').in('id', buyerIds)
    buyerMap = Object.fromEntries((profiles ?? []).map((p) => [p.id, p.full_name ?? 'Unknown']))
  }

  const recentOrders = orderList.slice(0, 5).map((o) => ({
    id: o.id,
    amount: Number(o.amount),
    status: o.status,
    created_at: o.created_at,
    buyer_id: o.buyer_id,
    buyer_name: buyerMap[o.buyer_id] ?? 'Unknown',
  }))

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>

      <DashboardKpis
        totalRevenue={totalRevenue}
        orderCount={orderCount}
        uniqueVisits={5420}
        newUsers={1650}
        existingUsers={9653}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <OrdersOverTimeChart />
        <SalesChart />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <RecentTransactionsTable orders={recentOrders} />
        <TopProductsTable listings={myListings.data ?? []} />
      </div>
    </div>
  )
}
