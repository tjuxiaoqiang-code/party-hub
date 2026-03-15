'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { CATEGORIES } from '@/types/database'

interface MarketplaceFiltersProps {
  currentCategory?: string
  currentSort?: string
}

export function MarketplaceFilters({ currentCategory, currentSort }: MarketplaceFiltersProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams.toString())
    if (value) next.set(key, value)
    else next.delete(key)
    router.push(`/marketplace?${next.toString()}`)
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <span className="text-sm font-medium text-slate-500">Category:</span>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setParam('category', '')}
          className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
            !currentCategory
              ? 'bg-primary-600 text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          All
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setParam('category', cat.id)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              currentCategory === cat.id
                ? 'bg-primary-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {cat.icon} {cat.name}
          </button>
        ))}
      </div>
      <span className="text-sm font-medium text-slate-500 ml-4">Sort:</span>
      <select
        value={currentSort ?? 'newest'}
        onChange={(e) => setParam('sort', e.target.value)}
        className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
      >
        <option value="newest">Newest</option>
        <option value="price_asc">Price: low to high</option>
        <option value="price_desc">Price: high to low</option>
      </select>
    </div>
  )
}
