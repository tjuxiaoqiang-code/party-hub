import { Suspense } from 'react'
import { getListings } from '@/lib/actions/listings'
import { ListingCard } from '@/components/listings/ListingCard'
import { SearchBar } from '@/components/listings/SearchBar'
import { MarketplaceFilters } from '@/components/listings/MarketplaceFilters'

export const metadata = {
  title: 'Marketplace',
  description: 'Browse second-hand party supplies. Filter by category, location, and price.',
}

interface PageProps {
  searchParams: Promise<{ category?: string; location?: string; q?: string; sort?: string; seller?: string }>
}

export default async function MarketplacePage({ searchParams }: PageProps) {
  const params = await searchParams
  const category = params.category ?? undefined
  const location = params.location ?? undefined
  const sort =
    params.sort === 'price_asc'
      ? 'price_asc'
      : params.sort === 'price_desc'
        ? 'price_desc'
        : 'newest'

  const listings = await getListings({
    category,
    location: params.q || location,
    seller: params.seller,
    sort,
    limit: 48,
  })

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" id="guide">
      <h1 className="text-3xl font-bold text-slate-900 mb-2">Marketplace</h1>
      <p className="text-slate-600 mb-6">
        Find second-hand party supplies. Wedding, birthday, balloons, and more.
      </p>

      <div className="mb-6">
        <SearchBar />
      </div>

      <Suspense fallback={null}>
        <MarketplaceFilters currentCategory={category} currentSort={sort} />
      </Suspense>

      <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-stretch">
        {listings.length === 0 ? (
          <p className="col-span-full text-center py-12 text-slate-500">
            No listings found. Try different filters or{' '}
            <a href="/post" className="text-primary-600 hover:underline">
              post your own
            </a>
            .
          </p>
        ) : (
          listings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))
        )}
      </div>
    </div>
  )
}
