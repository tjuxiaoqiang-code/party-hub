import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getListings } from '@/lib/actions/listings'
import { ListingCard } from '@/components/listings/ListingCard'
import { VendorLocationMap } from '@/components/vendorshare/VendorLocationMap'

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

async function resolveSellerId(vendorId: string): Promise<string | null> {
  if (UUID_REGEX.test(vendorId)) {
    return vendorId
  }
  // Mock vendor IDs (1, 2, ...): use first vendor with listings
  const supabase = await createClient()
  const { data } = await supabase
    .from('listings')
    .select('seller_id')
    .eq('status', 'active')
    .limit(1)
    .maybeSingle()
  return data?.seller_id ?? null
}

interface PageProps {
  params: Promise<{ vendorId: string }>
}

export default async function VendorProductListPage({ params }: PageProps) {
  const { vendorId } = await params
  const sellerId = await resolveSellerId(vendorId)
  if (!sellerId) notFound()

  const supabase = await createClient()
  const [{ data: profile }, { data: listingWithCoords }] = await Promise.all([
    supabase.from('profiles').select('full_name, avatar_url, location, address').eq('id', sellerId).single(),
    supabase
      .from('listings')
      .select('location, location_lat, location_lng')
      .eq('seller_id', sellerId)
      .eq('status', 'active')
      .not('location_lat', 'is', null)
      .not('location_lng', 'is', null)
      .limit(1)
      .maybeSingle(),
  ])

  const listings = await getListings({ seller: sellerId, limit: 48 })

  // 商家位置：优先用 listing 经纬度+地址，否则用 profile 地址
  const vendorLat = listingWithCoords?.location_lat ?? null
  const vendorLng = listingWithCoords?.location_lng ?? null
  const vendorAddress =
    listingWithCoords?.location ?? profile?.address ?? profile?.location ?? ''

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Vendor info header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-8">
          <div className="w-16 h-16 rounded-full overflow-hidden bg-slate-200 shrink-0">
            {profile?.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={profile.full_name ?? 'Vendor'}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-2xl text-slate-400">
                🏪
              </div>
            )}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {profile?.full_name ?? 'Party Store'}
            </h1>
            {vendorAddress && (
              <p className="text-slate-600 mt-0.5">{vendorAddress}</p>
            )}
            <p className="text-sm text-slate-500 mt-1">
              {listings.length} {listings.length === 1 ? 'product' : 'products'}
            </p>
          </div>
        </div>

        {/* Vendor location map - 始终显示，用地址或默认位置 */}
        <section className="mb-8">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Store Location</h2>
          <VendorLocationMap address={vendorAddress || 'Barcelona, Spain'} lat={vendorLat} lng={vendorLng} compact />
        </section>

        {/* Product grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {listings.length === 0 ? (
            <p className="col-span-full text-center py-12 text-slate-500">
              No products yet. Check back later.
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
