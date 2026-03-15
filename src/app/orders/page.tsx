import { redirect } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/server'
import { getOrdersByUser } from '@/lib/actions/orders'
import { ORDER_STATUS_LABELS, type OrderStatus } from '@/types/database'

export const metadata = {
  title: 'Order history',
  description: 'View your buy and sell orders.',
}

export default async function OrdersPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login?redirect=/orders')

  const orders = await getOrdersByUser(user.id, 'buyer')

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-slate-900 mb-2">Order history</h1>
      <p className="text-slate-600 mb-8">
        Orders you&apos;ve placed as a buyer.
      </p>

      {orders.length === 0 ? (
        <p className="text-slate-500">
          No orders yet. <Link href="/marketplace" className="text-primary-600 hover:underline">Browse marketplace</Link>.
        </p>
      ) : (
        <ul className="space-y-4">
          {orders.map((order: {
            id: string
            amount: number
            status: string
            created_at: string
            listings: {
              id: string
              title: string
              price: number
              listing_photos: { url: string }[]
            } | null
          }) => (
            <li key={order.id} className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center gap-4">
              <Link href={`/marketplace/${order.listings?.id}`} className="flex items-center gap-4 flex-1 min-w-0">
                {order.listings?.listing_photos?.[0]?.url ? (
                  <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0">
                    <Image
                      src={order.listings.listing_photos[0].url}
                      alt=""
                      fill
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-16 h-16 rounded-lg bg-slate-100 flex-shrink-0" />
                )}
                <div className="min-w-0">
                  <p className="font-medium text-slate-900 truncate">{order.listings?.title}</p>
                  <p className="text-sm text-slate-500">
                    ${Number(order.amount).toFixed(2)} · {ORDER_STATUS_LABELS[order.status as OrderStatus] ?? order.status}
                  </p>
                </div>
              </Link>
              <p className="text-sm text-slate-500">
                {new Date(order.created_at).toLocaleDateString()}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
