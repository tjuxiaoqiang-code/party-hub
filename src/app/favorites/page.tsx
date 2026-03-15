import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getUserFavorites } from '@/lib/actions/listings'
import { ListingCard } from '@/components/listings/ListingCard'

export const metadata = {
  title: 'Favorites',
  description: 'Your saved party supply listings.',
}

export default async function FavoritesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login?redirect=/favorites')

  const favorites = await getUserFavorites(user.id)
  const listings = favorites
    .map((f: { listings: unknown }) => f.listings)
    .filter(Boolean) as Parameters<typeof ListingCard>[0]['listing'][]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-slate-900 mb-2">Favorites</h1>
      <p className="text-slate-600 mb-8">
        Listings you&apos;ve saved.
      </p>

      {listings.length === 0 ? (
        <p className="text-slate-500">
          No favorites yet. <a href="/marketplace" className="text-primary-600 hover:underline">Browse marketplace</a> and click Save on listings you like.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {listings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      )}
    </div>
  )
}
