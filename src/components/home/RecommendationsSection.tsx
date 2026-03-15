'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ListingCard } from '@/components/listings/ListingCard'

const TABS = [
  { id: 'newest', label: 'Newest Products' },
  { id: 'top_rated', label: 'Top Rated' },
  { id: 'best_selling', label: 'Best Selling' },
  { id: 'featured', label: 'Featured Product' },
] as const

interface RecommendationsSectionProps {
  listingsByTab: Record<string, { id: string; title: string; price: number; location: string; condition: string; category_id: string; listing_photos?: { url: string; sort_order: number }[]; category?: { name: string; icon: string | null } | null; seller?: unknown }[]>
}

export function RecommendationsSection({ listingsByTab }: RecommendationsSectionProps) {
  const [activeTab, setActiveTab] = useState<typeof TABS[number]['id']>('newest')
  const listings = listingsByTab[activeTab] ?? listingsByTab.newest ?? []

  return (
    <section className="py-14 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Recommendations</h2>
          <div className="flex flex-wrap gap-2">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-lg px-4 py-2.5 text-sm font-medium transition ${
                  activeTab === tab.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {listings.slice(0, 8).map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      </div>
    </section>
  )
}
