import { redirect } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/server'
import {
  CustomerGrowthChart,
  SalesGoalChart,
  ConversionRateChart,
  AverageOrderValueChart,
  CustomerDemographicsChart,
  VisitsByDeviceChart,
  OnlineSessionsCard,
  StoreFunnelChart,
  AgeDistributionChart,
} from '@/components/dashboard/ReportsCharts'

export const metadata = { title: 'Reports | Vendor Dashboard' }

export default async function DashboardReportsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login/vendor?redirect=/dashboard/reports')

  const { data: orders } = await supabase
    .from('orders')
    .select('buyer_id, amount, listing_id')
    .eq('seller_id', user.id)
    .in('status', ['paid', 'completed'])

  const byBuyer: Record<string, { orders: number; spent: number }> = {}
  const byListing: Record<string, { amount: number; units: number }> = {}
  for (const o of orders ?? []) {
    const bid = o.buyer_id
    if (!byBuyer[bid]) byBuyer[bid] = { orders: 0, spent: 0 }
    byBuyer[bid].orders += 1
    byBuyer[bid].spent += Number(o.amount)
    const lid = o.listing_id
    if (!byListing[lid]) byListing[lid] = { amount: 0, units: 0 }
    byListing[lid].amount += Number(o.amount)
    byListing[lid].units += 1
  }

  const buyerIds = Object.entries(byBuyer)
    .sort((a, b) => b[1].spent - a[1].spent)
    .slice(0, 5)
    .map(([id]) => id)
  const listingIds = Object.entries(byListing)
    .sort((a, b) => b[1].units - a[1].units)
    .slice(0, 5)
    .map(([id]) => id)

  const [{ data: profiles }, { data: listings }] = await Promise.all([
    buyerIds.length > 0 ? supabase.from('profiles').select('id, full_name').in('id', buyerIds) : { data: [] },
    listingIds.length > 0
      ? supabase
          .from('listings')
          .select('id, title, listing_photos(url)')
          .in('id', listingIds)
      : { data: [] },
  ])

  const profileMap = Object.fromEntries((profiles ?? []).map((p) => [p.id, p]))
  const listingMap = Object.fromEntries((listings ?? []).map((l) => [l.id, l]))

  const topCustomers = buyerIds.map((id) => {
    const p = profileMap[id]
    const stats = byBuyer[id]
    return {
      id,
      full_name: p?.full_name ?? 'Unknown',
      orders: stats.orders,
      spent: stats.spent,
    }
  })

  const topProducts = listingIds.map((id) => {
    const l = listingMap[id]
    const stats = byListing[id]
    const photos = (l as { listing_photos?: { url: string }[] })?.listing_photos ?? []
    const url = photos[0]?.url ?? null
    return {
      id,
      title: (l as { title?: string })?.title ?? 'Unknown',
      image_url: url,
      clicks: Math.floor(Math.random() * 5000) + 5000,
      units: stats.units,
    }
  })

  const initial = (name: string) => (name?.trim().charAt(0) || '?').toUpperCase()
  const avatarColors = ['bg-primary-100 text-primary-600', 'bg-amber-100 text-amber-700', 'bg-violet-100 text-violet-700', 'bg-purple-100 text-purple-700', 'bg-pink-100 text-pink-700']

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Reports</h1>
        <button
          type="button"
          className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          Export
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <CustomerGrowthChart />
        </div>
        <div className="space-y-6">
          <SalesGoalChart />
          <ConversionRateChart />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <AverageOrderValueChart />
        </div>
        <div>
          <OnlineSessionsCard />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <CustomerDemographicsChart />
        </div>
        <div>
          <VisitsByDeviceChart />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Top Customers</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-500 font-medium">
                  <th className="pb-3 pr-4">Name</th>
                  <th className="pb-3 pr-4">Orders</th>
                  <th className="pb-3">Spent</th>
                </tr>
              </thead>
              <tbody>
                {topCustomers.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-6 text-center text-slate-500">
                      No customer data yet
                    </td>
                  </tr>
                ) : (
                  topCustomers.map((c, i) => (
                    <tr key={c.id} className="border-b border-slate-100 last:border-0">
                      <td className="py-3 pr-4">
                        <Link
                          href={`/dashboard/customers/${c.id}`}
                          className="flex items-center gap-3 hover:text-primary-600"
                        >
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${avatarColors[i % avatarColors.length]}`}
                          >
                            {initial(c.full_name)}
                          </div>
                          <span className="font-medium text-slate-900">{c.full_name}</span>
                        </Link>
                      </td>
                      <td className="py-3 pr-4 text-slate-600">{c.orders}</td>
                      <td className="py-3 font-medium text-slate-900">${c.spent.toFixed(2)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Top Products</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-500 font-medium">
                  <th className="pb-3 pr-4">Name</th>
                  <th className="pb-3 pr-4">Clicks</th>
                  <th className="pb-3">Units Sold</th>
                </tr>
              </thead>
              <tbody>
                {topProducts.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-6 text-center text-slate-500">
                      No product data yet
                    </td>
                  </tr>
                ) : (
                  topProducts.map((p) => (
                    <tr key={p.id} className="border-b border-slate-100 last:border-0">
                      <td className="py-3 pr-4">
                        <Link
                          href={`/dashboard/products/${p.id}`}
                          className="flex items-center gap-3 hover:text-primary-600"
                        >
                          <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 shrink-0 overflow-hidden">
                            {p.image_url ? (
                              <Image src={p.image_url} alt="" width={40} height={40} className="w-full h-full object-cover" />
                            ) : (
                              <span className="text-xs">📦</span>
                            )}
                          </div>
                          <span className="font-medium text-slate-900">{p.title}</span>
                        </Link>
                      </td>
                      <td className="py-3 pr-4 text-slate-600">{p.clicks.toLocaleString()}</td>
                      <td className="py-3 font-medium text-slate-900">{p.units}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <StoreFunnelChart />
        <AgeDistributionChart />
      </div>
    </div>
  )
}
