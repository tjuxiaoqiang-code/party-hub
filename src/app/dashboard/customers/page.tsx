import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { CustomersTable } from '@/components/dashboard/CustomersTable'
import type { CustomerRow } from '@/components/dashboard/CustomersTable'

export const metadata = { title: 'Customers | Vendor Dashboard' }

const PAGE_SIZE = 10

interface PageProps {
  searchParams: Promise<{ page?: string; q?: string; tab?: string; filter?: string }>
}

const CustomersEmptyIcon = () => (
  <div className="relative inline-block w-24 h-24">
    <svg className="absolute right-0 bottom-0 w-14 h-14 text-slate-300" fill="currentColor" viewBox="0 0 24 24">
      <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
    </svg>
    <svg className="absolute left-0 top-0 w-20 h-20 text-slate-700" fill="currentColor" viewBox="0 0 24 24">
      <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
    </svg>
  </div>
)

export default async function DashboardCustomersPage({ searchParams }: PageProps) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login/vendor?redirect=/dashboard/customers')

  const params = await searchParams
  const page = Math.max(1, parseInt(params.page ?? '1', 10) || 1)
  const q = params.q?.trim() ?? ''
  const tab = params.tab ?? 'all'
  const filter = params.filter ?? 'all'

  const { data: orders } = await supabase
    .from('orders')
    .select('buyer_id, amount, created_at')
    .eq('seller_id', user.id)

  const byBuyer: Record<
    string,
    { orders: number; spent: number; firstOrderAt: string }
  > = {}
  for (const o of orders ?? []) {
    const bid = o.buyer_id
    if (!byBuyer[bid]) {
      byBuyer[bid] = { orders: 0, spent: 0, firstOrderAt: o.created_at }
    }
    byBuyer[bid].orders += 1
    byBuyer[bid].spent += Number(o.amount)
    if (new Date(o.created_at) < new Date(byBuyer[bid].firstOrderAt)) {
      byBuyer[bid].firstOrderAt = o.created_at
    }
  }

  const { data: contacts } = await supabase
    .from('customer_contact')
    .select('id, first_name, last_name, city, country')
    .eq('seller_id', user.id)
    .is('buyer_id', null)

  const buyerIds = Object.keys(byBuyer)
  const contactRows: CustomerRow[] = (contacts ?? []).map((c) => ({
    id: 'vc-' + c.id,
    full_name: `${c.first_name} ${c.last_name}`.trim(),
    avatar_url: null,
    location: [c.city, c.country].filter(Boolean).join(', ') || null,
    orders: 0,
    spent: 0,
  }))

  if (buyerIds.length === 0 && contactRows.length === 0) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">Customers</h1>
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col items-center justify-center py-16 px-6">
          <div className="mb-6">
            <CustomersEmptyIcon />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">Add First Customer</h2>
          <p className="text-slate-500 text-center max-w-md mb-1">
            Having a customer list helps to know your audience better.
          </p>
          <p className="text-slate-500 text-center max-w-md mb-6">
            Manage your customers in one place and target your audience better.
          </p>
          <Link
            href="/dashboard/customers/new"
            className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-700 transition"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            + Add Customer
          </Link>
          <Link href="/dashboard" className="mt-4 text-sm font-medium text-primary-600 hover:text-primary-700">
            Read More
          </Link>
        </div>
      </div>
    )
  }

  const [{ data: profiles }, { data: buyerContacts }] = await Promise.all([
    supabase.from('profiles').select('*').in('id', buyerIds),
    buyerIds.length > 0
      ? supabase
          .from('customer_contact')
          .select('buyer_id, city, country')
          .eq('seller_id', user.id)
          .in('buyer_id', buyerIds)
      : Promise.resolve({ data: null as { buyer_id: string; city: string | null; country: string | null }[] | null }),
  ])

  const profileMap = Object.fromEntries((profiles ?? []).map((p) => [p.id, p]))
  const contactMap = Object.fromEntries(
    (buyerContacts ?? []).map((c) => [
      c.buyer_id,
      [c.city, c.country].filter(Boolean).join(', ') || null,
    ])
  )

  type ProfileForLocation = { location?: string; city?: string; country?: string; address?: string; full_name?: string; avatar_url?: string }
  const getProfileLocation = (id: string, p: ProfileForLocation | undefined) => {
    const contactLoc = contactMap[id]
    if (contactLoc) return contactLoc
    if (!p) return null
    if (p.location?.trim()) return p.location.trim()
    const parts = [p.city, p.country].filter(Boolean)
    if (parts.length) return parts.join(', ')
    if (p.address?.trim()) return p.address.trim()
    return null
  }

  let customers: CustomerRow[] = [
    ...buyerIds.map((id) => {
    const p = profileMap[id] as ProfileForLocation | undefined
    const stats = byBuyer[id]
    return {
      id,
      full_name: p?.full_name ?? 'Unknown',
      avatar_url: p?.avatar_url ?? null,
      location: getProfileLocation(id, p) ?? null,
      orders: stats.orders,
      spent: stats.spent,
      firstOrderAt: stats.firstOrderAt,
    }
  }),
    ...contactRows.map((c) => ({ ...c, firstOrderAt: '' })),
  ]

  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

  if (tab === 'new') {
    customers = customers.filter((c) => {
      const at = (c as { firstOrderAt?: string }).firstOrderAt
      return at ? new Date(at) >= thirtyDaysAgo : false
    })
  } else if (tab === 'returning') {
    customers = customers.filter((c) => c.orders >= 2)
  } else if (tab === 'europe') {
    customers = customers.filter((c) => (c.location ?? '').toLowerCase().includes('europe'))
  }

  if (q) {
    customers = customers.filter((c) =>
      (c.full_name ?? '').toLowerCase().includes(q.toLowerCase())
    )
  }

  if (filter === 'top_spenders') {
    customers.sort((a, b) => b.spent - a.spent)
  } else if (filter === 'most_orders') {
    customers.sort((a, b) => b.orders - a.orders)
  } else {
    customers.sort((a, b) => b.spent - a.spent)
  }

  const totalCount = customers.length
  const totalPages = Math.ceil(totalCount / PAGE_SIZE)
  const from = (page - 1) * PAGE_SIZE
  const pageCustomers = customers.slice(from, from + PAGE_SIZE).map((c) => ({
    id: c.id,
    full_name: c.full_name,
    avatar_url: c.avatar_url,
    location: c.location,
    orders: c.orders,
    spent: c.spent,
  }))

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">Customers</h1>
        <div className="flex gap-3">
          <button
            type="button"
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Export
          </button>
          <Link
            href="/dashboard/customers/new"
            className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
          >
            + Add Customer
          </Link>
        </div>
      </div>

      <CustomersTable
        customers={pageCustomers}
        page={page}
        totalPages={totalPages}
        totalCount={totalCount}
        pageSize={PAGE_SIZE}
      />
    </div>
  )
}
