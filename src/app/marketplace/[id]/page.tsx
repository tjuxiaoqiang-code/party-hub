import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { getListingById, isFavorite } from '@/lib/actions/listings'
import { getListingReviews, canAddListingReview } from '@/lib/actions/order-reviews'
import { getListingQuestions } from '@/lib/actions/listing-questions'
import { createClient } from '@/lib/supabase/server'
import { CONDITION_LABELS, CATEGORIES } from '@/types/database'
import { BuyButton } from '@/components/listings/BuyButton'
import { FavoriteButton } from '@/components/listings/FavoriteButton'
import { ChatButton } from '@/components/listings/ChatButton'
import { ProductLocationMap } from '@/components/listings/ProductLocationMap'
import { ProductDetailReviews } from '@/components/listings/ProductDetailReviews'
import { ProductDetailQuestions } from '@/components/listings/ProductDetailQuestions'
import { ListingCard } from '@/components/listings/ListingCard'

interface PageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params
  const listing = await getListingById(id)
  if (!listing) return { title: 'Listing not found' }
  return {
    title: listing.title,
    description: listing.description ?? undefined,
    openGraph: { title: listing.title, description: listing.description ?? undefined },
  }
}

export default async function ListingDetailPage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const [listing, favorited, reviews, questions, canAddReview] = await Promise.all([
    getListingById(id),
    isFavorite(user?.id ?? null, id),
    getListingReviews(id),
    getListingQuestions(id),
    canAddListingReview(user?.id ?? null, id),
  ])
  if (!listing || listing.status !== 'active') notFound()

  const photos = (listing.listing_photos as { url: string; sort_order: number }[] ?? []).sort(
    (a, b) => a.sort_order - b.sort_order
  )
  const category = CATEGORIES.find((c) => c.id === listing.category_id) ?? { name: listing.category_id, slug: listing.category_id, icon: '📦' }
  const seller = listing.seller as { full_name: string | null; location: string | null; email?: string | null; phone?: string | null; address?: string | null; seller_rating: number | null; total_reviews: number } | undefined
  const listingExt = listing as { sku?: string | null; original_price?: number | null; brand?: string | null; tags?: string[] | null; location_lat?: number | null; location_lng?: number | null; inventory?: number | null }
  const discountPercent = listingExt.original_price && listingExt.original_price > 0
    ? Math.round((1 - Number(listing.price) / Number(listingExt.original_price)) * 100)
    : 0

  // More products from vendor
  const { data: vendorListings } = await supabase
    .from('listings')
    .select(`
      *,
      listing_photos(url, sort_order),
      category:categories(id, name, icon)
    `)
    .eq('seller_id', listing.seller_id)
    .eq('status', 'active')
    .neq('id', id)
    .limit(4)

  // Related products (same category)
  const { data: relatedListings } = await supabase
    .from('listings')
    .select(`
      *,
      listing_photos(url, sort_order),
      category:categories(id, name, icon)
    `)
    .eq('category_id', listing.category_id)
    .eq('status', 'active')
    .neq('id', id)
    .neq('seller_id', listing.seller_id)
    .limit(4)

  const vendorListingsTyped = (vendorListings ?? []) as Parameters<typeof ListingCard>[0]['listing'][]
  const relatedListingsTyped = (relatedListings ?? []) as Parameters<typeof ListingCard>[0]['listing'][]

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="text-sm text-slate-500 mb-6">
        <Link href="/" className="hover:text-primary-600">Home</Link>
        <span className="mx-1">/</span>
        <Link href="/marketplace" className="hover:text-primary-600">Shop</Link>
        <span className="mx-1">/</span>
        <span className="text-slate-700">{category.name}</span>
      </nav>

      {/* Product overview */}
      <div className="grid lg:grid-cols-2 gap-8 mb-12">
        {/* Images */}
        <div className="space-y-2">
          <div className="relative aspect-square rounded-xl overflow-hidden bg-slate-100">
            {photos[0] ? (
              <Image
                src={photos[0].url}
                alt={listing.title}
                fill
                className="object-cover"
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-6xl">
                {category.icon ?? '📦'}
              </div>
            )}
          </div>
          {photos.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-2">
              {photos.slice(0, 4).map((p, i) => (
                <button
                  key={i}
                  type="button"
                  className="relative w-20 h-20 shrink-0 rounded-lg overflow-hidden border-2 border-slate-200 hover:border-primary-500"
                >
                  <Image src={p.url} alt="" fill className="object-cover" sizes="80px" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{listing.title}</h1>
          <div className="flex items-center gap-2 mt-2">
            <div className="flex text-amber-400">
              {[1, 2, 3, 4, 5].map((s) => (
                <svg key={s} className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <span className="text-sm text-slate-500">
              ({listing.rating != null ? (listing.votes_count ?? 0) : 0} Review{(listing.votes_count ?? 0) !== 1 ? 's' : ''})
            </span>
          </div>

          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-2xl font-bold text-slate-900">${Number(listing.price).toFixed(2)}</span>
            {listingExt.original_price && Number(listingExt.original_price) > Number(listing.price) && (
              <>
                <span className="text-lg text-slate-400 line-through">${Number(listingExt.original_price).toFixed(2)}</span>
                {discountPercent > 0 && (
                  <span className="rounded bg-emerald-100 px-2 py-0.5 text-sm font-medium text-emerald-700">
                    {discountPercent}% Off
                  </span>
                )}
              </>
            )}
          </div>

          <p className="mt-2 text-sm text-slate-600">
            Availability: {listing.availability ? <span className="text-emerald-600">In Stock</span> : <span className="text-red-600">Out of Stock</span>}
          </p>

          <div className="mt-4 space-y-1 text-sm text-slate-600">
            {listingExt.sku && <p>SKU: {listingExt.sku}</p>}
            <p>Category: {category.name}</p>
            {listingExt.tags && listingExt.tags.length > 0 && (
              <p>Tags: {listingExt.tags.join(', ')}</p>
            )}
            {listingExt.brand && <p>Brand: {listingExt.brand}</p>}
          </div>

          <div className="mt-6 flex items-center gap-2">
            <label className="text-sm font-medium text-slate-700">Quantity:</label>
            <div className="flex border border-slate-200 rounded-lg overflow-hidden">
              <button type="button" className="px-3 py-2 bg-slate-100 hover:bg-slate-200">−</button>
              <input type="number" defaultValue={1} min={1} max={listingExt.inventory ?? 99} className="w-14 text-center border-0 focus:ring-0" />
              <button type="button" className="px-3 py-2 bg-slate-100 hover:bg-slate-200">+</button>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            {user && user.id !== listing.seller_id && listing.availability && (
              <>
                <BuyButton listingId={listing.id} price={Number(listing.price)} />
                <button
                  type="button"
                  className="rounded-lg bg-primary-600 px-6 py-3 font-medium text-white hover:bg-primary-700 transition"
                >
                  Buy Now
                </button>
              </>
            )}
            <FavoriteButton listingId={listing.id} initialFavorited={favorited} />
            {user && user.id !== listing.seller_id && (
              <ChatButton listingId={listing.id} sellerId={listing.seller_id} />
            )}
          </div>
        </div>
      </div>

      {/* Product Description */}
      {listing.description && (
        <section className="mb-12">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Product Description</h2>
          <div className="prose prose-slate max-w-none">
            <p className="text-slate-600 whitespace-pre-wrap">{listing.description}</p>
          </div>
          {photos.length > 1 && (
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {photos.slice(1, 3).map((p, i) => (
                <div key={i} className="relative aspect-[4/3] rounded-lg overflow-hidden bg-slate-100">
                  <Image src={p.url} alt="" fill className="object-cover" sizes="(max-width: 640px) 100vw, 50vw" />
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Reviews */}
      <section className="mb-12">
        <ProductDetailReviews listingId={id} productTitle={listing.title} reviews={reviews} canAddReview={canAddReview} />
      </section>

      {/* Q&A */}
      <section className="mb-12">
        <ProductDetailQuestions listingId={id} questions={questions} />
      </section>

      {/* Product Location */}
      {listingExt.location_lat != null && listingExt.location_lng != null && (
        <section className="mb-12">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Product Location</h2>
          <ProductLocationMap
            lat={Number(listingExt.location_lat)}
            lng={Number(listingExt.location_lng)}
            address={listing.location}
          />
        </section>
      )}

      {/* Vendor Information */}
      <section className="mb-12 p-6 rounded-xl border border-slate-200 bg-slate-50">
        <h2 className="text-xl font-bold text-slate-900 mb-4">Vendor Information</h2>
        <div className="flex flex-wrap gap-6">
          <div>
            <p className="font-semibold text-slate-900">{seller?.full_name ?? 'Unknown'}</p>
            {seller?.address && <p className="text-sm text-slate-600">{seller.address}</p>}
            {listing.location && <p className="text-sm text-slate-600">{listing.location}</p>}
            {seller?.phone && <p className="text-sm text-slate-600">{seller.phone}</p>}
            {seller?.email && <p className="text-sm text-slate-600">{seller.email}</p>}
          </div>
          <Link
            href={`/marketplace?${new URLSearchParams({ seller: listing.seller_id })}`}
            className="self-start rounded-lg bg-primary-500 px-4 py-2 text-sm font-medium text-white hover:bg-primary-600 transition"
          >
            More Products From This Vendor
          </Link>
        </div>
      </section>

      {/* More Products From Vendor */}
      {vendorListingsTyped.length > 0 && (
        <section className="mb-12">
          <h2 className="text-xl font-bold text-slate-900 mb-6">More Products From This Vendor</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {vendorListingsTyped.map((l) => (
              <ListingCard key={l.id} listing={l} />
            ))}
          </div>
        </section>
      )}

      {/* Related Products */}
      {relatedListingsTyped.length > 0 && (
        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-6">Related Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedListingsTyped.map((l) => (
              <ListingCard key={l.id} listing={l} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
