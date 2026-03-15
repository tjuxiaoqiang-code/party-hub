import { redirect } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/server'

export const metadata = { title: 'Categories | Vendor Dashboard' }

const CategoriesEmptyIcon = () => (
  <div className="relative inline-block">
    <svg className="w-20 h-20 text-slate-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
    </svg>
    <span className="absolute -top-2 -right-2 w-10 h-10 flex items-center justify-center text-primary-500 -rotate-12">
      <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
      </svg>
    </span>
  </div>
)

export default async function DashboardCategoriesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login/vendor?redirect=/dashboard/categories')

  const { data: categories } = await supabase
    .from('categories')
    .select('id, name, slug, icon, image_url')
    .order('name')

  const categoryIds = (categories ?? []).map((c) => c.id)
  const { data: counts } = categoryIds.length
    ? await supabase
        .from('listings')
        .select('category_id')
        .eq('status', 'active')
    : { data: [] }

  const countMap: Record<string, number> = {}
  for (const c of counts ?? []) {
    countMap[c.category_id] = (countMap[c.category_id] ?? 0) + 1
  }

  const showEmptyState = (categories ?? []).length === 0

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">Categories</h1>
        {!showEmptyState && (
          <Link
            href="/dashboard/categories/new"
            className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition"
          >
            + Add Category
          </Link>
        )}
      </div>

      {showEmptyState ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col items-center justify-center py-16 px-6">
          <div className="mb-6">
            <CategoriesEmptyIcon />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">Create First Category</h2>
          <p className="text-slate-500 text-center max-w-md mb-1">
            Organize all your items in stock by creating and adding them to categories.
          </p>
          <p className="text-slate-500 text-center max-w-md mb-6">
            Categories helps to find items faster for your customers.
          </p>
          <Link
            href="/dashboard/categories/new"
            className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-700 transition"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            + Add Category
          </Link>
          <Link href="/dashboard" className="mt-4 text-sm font-medium text-primary-600 hover:text-primary-700">
            Read More
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {(categories ?? []).map((cat) => (
            <Link
              key={cat.id}
              href={`/dashboard/categories/${cat.id}`}
              className="group bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition"
            >
              <div className="relative aspect-[4/3] bg-slate-100">
                {cat.image_url ? (
                  <Image
                    src={cat.image_url}
                    alt={cat.name}
                    fill
                    className="object-cover group-hover:scale-105 transition"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-5xl">{cat.icon ?? '📁'}</div>
                )}
                <div className="absolute inset-0 bg-primary-900/0 group-hover:bg-primary-900/40 transition flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <span className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-slate-900">Edit</span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-slate-900">{cat.name}</h3>
                <p className="text-sm text-slate-500 mt-1">{countMap[cat.id] ?? 0} items</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
