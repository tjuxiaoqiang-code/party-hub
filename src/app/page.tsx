import Link from 'next/link'
import { ListingCard, type ListingCardListing } from '@/components/listings/ListingCard'
import { getListings } from '@/lib/actions/listings'
import { CATEGORIES } from '@/types/database'
import { sampleListings } from '@/data/sampleListings'
import { HeroCarousel } from '@/components/home/HeroCarousel'
import { FeaturedCards } from '@/components/home/FeaturedCards'
import { RecommendationsSection } from '@/components/home/RecommendationsSection'
import { ProductSectionHeader } from '@/components/home/ProductSectionHeader'
import { PromoBanner } from '@/components/home/PromoBanner'
import { VendorNewsBlogs } from '@/components/home/VendorNewsBlogs'
import { EmailInboxSection } from '@/components/home/EmailInboxSection'

export default async function HomePage() {
  const [
    featuredListings,
    allListings,
    newestListings,
    priceAscListings,
    bestSellingListings,
  ] = await Promise.all([
    getListings({ featured: true, limit: 6 }),
    getListings({ limit: 12 }),
    getListings({ sort: 'newest', limit: 8 }),
    getListings({ sort: 'price_asc', limit: 8 }),
    getListings({ sort: 'price_desc', limit: 8 }),
  ])

  const hasData = allListings.length > 0
  const displayListings = hasData
    ? (featuredListings.length >= 4 ? featuredListings : allListings.slice(0, 4))
    : sampleListings.slice(0, 4)
  const cardListings = hasData
    ? (featuredListings.length >= 3 ? featuredListings.slice(0, 3) : allListings.slice(0, 3))
    : sampleListings.slice(0, 3)

  const listingsByTab = {
    newest: newestListings.length ? newestListings : sampleListings,
    top_rated: newestListings.length ? newestListings : sampleListings,
    best_selling: bestSellingListings.length ? bestSellingListings : [...sampleListings].reverse(),
    featured: featuredListings.length ? featuredListings : sampleListings.slice(0, 8),
  }

  const topPartyListings = hasData
    ? (featuredListings.length ? featuredListings.slice(0, 4) : allListings.slice(0, 4))
    : sampleListings.slice(0, 4)
  const bestSellingDisplay = hasData ? priceAscListings.slice(0, 4) : sampleListings.slice(1, 5)
  const flashSalesListings = hasData ? allListings.slice(0, 8) : sampleListings.slice(0, 8)

  return (
    <div>
      {/* Vendor CTA Banner */}
      <section className="bg-primary-500 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-center sm:text-left font-medium text-sm sm:text-base">
            START EARNING TODAY! BECOME A VENDOR & TURN YOUR SKILLS INTO CASH FLOW
          </p>
          <Link
            href="/post"
            className="shrink-0 rounded-lg bg-white text-primary-600 px-5 py-2.5 font-semibold hover:bg-primary-50 transition"
          >
            Become a Vendor
          </Link>
        </div>
      </section>

      {/* Hero Carousel */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4">
        <HeroCarousel />
      </section>

      {/* Featured cards (3 columns) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <FeaturedCards listings={cardListings} />
      </section>

      {/* 1. Recommendations - first from end */}
      <RecommendationsSection listingsByTab={listingsByTab} />

      {/* 2. Best Selling Products */}
      <section className="py-14 border-t border-slate-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ProductSectionHeader title="Best Selling Products" />
          <p className="text-slate-600 mb-6 max-w-2xl">Most popular party supplies right now. Balloons, decor, lighting and more.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bestSellingDisplay.map((listing) => (
              <ListingCard key={listing.id} listing={listing as ListingCardListing} />
            ))}
          </div>
        </div>
      </section>

      {/* 3. Promotional Banner */}
      <PromoBanner />

      {/* 4. Top Party Products */}
      <section className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ProductSectionHeader title="Top Party Products" />
          <p className="text-slate-600 mb-6 max-w-2xl">Curated picks for weddings, birthdays and events. Quality second-hand items.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {topPartyListings.map((listing) => (
              <ListingCard key={listing.id} listing={listing as ListingCardListing} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. Vendor News & Blogs */}
      <VendorNewsBlogs />

      {/* 6. Flash Sales Product */}
      <section className="py-14 border-t border-slate-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">Flash Sales Product</h2>
          <p className="text-slate-600 mb-8 max-w-2xl">Limited-time deals on party supplies. Check back often for new listings.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {flashSalesListings.map((listing) => (
              <ListingCard key={listing.id} listing={listing as ListingCardListing} />
            ))}
          </div>
        </div>
      </section>

      {/* Popular categories */}
      <section className="py-14 border-t border-slate-100 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Popular categories</h2>
          <p className="text-slate-600 mb-8 max-w-2xl">Browse party supplies by type. Wedding, birthday, balloons, lighting and more.</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                href={`/marketplace?category=${cat.id}`}
                className="flex flex-col items-center p-4 rounded-xl border border-slate-200 bg-white hover:border-primary-300 hover:shadow-md transition"
              >
                <span className="text-3xl mb-2">{cat.icon}</span>
                <span className="text-sm font-medium text-slate-700 text-center line-clamp-2">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured listings grid */}
      <section className="py-14 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Featured listings</h2>
              <p className="text-slate-600 text-sm mt-1">Hand-picked party supplies from our community.</p>
            </div>
            <Link href="/marketplace" className="text-primary-600 font-medium hover:underline shrink-0">
              View all
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {displayListings.map((listing) => (
              <ListingCard key={listing.id} listing={listing as ListingCardListing} />
            ))}
          </div>
        </div>
      </section>

      {/* Email Inbox */}
      <EmailInboxSection />

      {/* How it works */}
      <section className="py-14 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-2 text-center">How it works</h2>
          <p className="text-slate-600 text-center mb-10 max-w-xl mx-auto">Buy or sell second-hand party supplies in three simple steps.</p>
          <div className="grid md:grid-cols-3 gap-10">
            <div className="text-center">
              <div className="w-14 h-14 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-bold text-xl mx-auto mb-4">1</div>
              <h3 className="font-semibold text-slate-900">Browse or post</h3>
              <p className="mt-2 text-slate-600 text-sm">
                Search by category and location, or list your used party supplies in minutes.
              </p>
            </div>
            <div className="text-center">
              <div className="w-14 h-14 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-bold text-xl mx-auto mb-4">2</div>
              <h3 className="font-semibold text-slate-900">Chat & pay</h3>
              <p className="mt-2 text-slate-600 text-sm">
                Message the seller in real time and pay securely with Stripe.
              </p>
            </div>
            <div className="text-center">
              <div className="w-14 h-14 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-bold text-xl mx-auto mb-4">3</div>
              <h3 className="font-semibold text-slate-900">Meet & collect</h3>
              <p className="mt-2 text-slate-600 text-sm">
                Arrange pickup or delivery locally and enjoy your party.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
