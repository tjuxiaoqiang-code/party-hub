import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { ProductsTable } from '@/components/dashboard/ProductsTable'
import type { ProductRow } from '@/components/dashboard/ProductsTable'

export const metadata = { title: 'Products | Vendor Dashboard' }

const PAGE_SIZE = 10

interface PageProps {
  searchParams: Promise<{ page?: string; q?: string; filter?: string }>
}

const ProductsEmptyIcon = () => (
  <div className="relative inline-block">
    <svg className="w-20 h-20 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
    </svg>
    <span className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-primary-500 flex items-center justify-center">
      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
      </svg>
    </span>
  </div>
)

export default async function DashboardProductsPage({ searchParams }: PageProps) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login/vendor?redirect=/dashboard/products')

  const params = await searchParams
  const page = Math.max(1, parseInt(params.page ?? '1', 10) || 1)
  const q = params.q?.trim() ?? ''
  const filter = params.filter ?? 'all'

  let query = supabase
    .from('listings')
    .select(`
      id, title, product_type, price, inventory, color, rating, votes_count,
      listing_photos(url, sort_order)
    `, { count: 'exact' })
    .eq('seller_id', user.id)
    .order('created_at', { ascending: false })

  if (q) {
    query = query.or(`title.ilike.%${q}%,product_type.ilike.%${q}%`)
  }
  if (filter === 'in_stock') {
    query = query.gt('inventory', 0)
  } else if (filter === 'out_of_stock') {
    query = query.eq('inventory', 0)
  }

  const from = (page - 1) * PAGE_SIZE
  const { data: listings, error, count } = await query.range(from, from + PAGE_SIZE - 1)

  if (error) {
    console.error('Products fetch error:', error)
  }

  const products: ProductRow[] = (listings ?? []).map((l) => {
    const photos = (l.listing_photos as { url: string; sort_order: number }[] | null) ?? []
    const firstPhoto = photos.sort((a, b) => a.sort_order - b.sort_order)[0]
    return {
      id: l.id,
      title: l.title,
      product_type: l.product_type ?? 'Product',
      image_url: firstPhoto?.url ?? null,
      inventory: l.inventory ?? 0,
      color: l.color ?? null,
      price: Number(l.price),
      rating: l.rating != null ? Number(l.rating) : null,
      votes_count: l.votes_count ?? 0,
    }
  })

  const totalCount = count ?? 0
  const totalPages = Math.ceil(totalCount / PAGE_SIZE)
  const showEmptyState = totalCount === 0 && !q && filter === 'all'

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">Products</h1>
        {!showEmptyState && (
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
            >
              Export
            </button>
            <Link
              href="/post"
              className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition"
            >
              + Add Product
            </Link>
          </div>
        )}
      </div>

      {showEmptyState ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col items-center justify-center py-16 px-6">
          <div className="mb-6">
            <ProductsEmptyIcon />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">Add Products</h2>
          <p className="text-slate-500 text-center max-w-md mb-1">
            Start making sales by adding your products.
          </p>
          <p className="text-slate-500 text-center max-w-md mb-6">
            You can import and manage your products at any time.
          </p>
          <Link
            href="/post"
            className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-700 transition"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            + Add Product
          </Link>
          <Link href="/dashboard" className="mt-4 text-sm font-medium text-primary-600 hover:text-primary-700">
            Read More
          </Link>
        </div>
      ) : (
        <ProductsTable
          products={products}
          page={page}
          totalPages={totalPages}
          totalCount={totalCount}
          pageSize={PAGE_SIZE}
        />
      )}
    </div>
  )
}
