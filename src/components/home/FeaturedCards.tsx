import Link from 'next/link'
import Image from 'next/image'
import type { ListingCardListing } from '@/components/listings/ListingCard'

const PLACEHOLDER_IMAGES = [
  'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&h=400&fit=crop',
]

interface FeaturedCardsProps {
  listings: ListingCardListing[]
}

export function FeaturedCards({ listings }: FeaturedCardsProps) {
  const cards = [
    {
      badge: 'Popular Now',
      title: 'Trending Party Supplies',
      subtitle: 'TOP PICKS THIS SEASON',
      cta: 'Shop now',
      href: '/marketplace',
      tag: 'ONLY ON PARTYHUB',
      listing: listings[0],
      placeholderImage: PLACEHOLDER_IMAGES[0],
    },
    {
      badge: '40% OFF',
      badgeRed: true,
      title: listings[1]?.title ?? 'Balloons & Decor Bundle',
      subtitle: 'BALLOONS & DECOR',
      cta: 'Feature Today',
      href: listings[1] ? `/marketplace/${listings[1].id}` : '/marketplace',
      listing: listings[1],
      placeholderImage: PLACEHOLDER_IMAGES[1],
    },
    {
      badge: 'Deals',
      title: listings[2]?.title ?? 'Lighting & Photo Booth',
      subtitle: listings[2] ? `$${Number(listings[2].price).toFixed(2)}` : 'SAVE BIG',
      cta: 'Shop now',
      href: listings[2] ? `/marketplace/${listings[2].id}` : '/marketplace',
      listing: listings[2],
      placeholderImage: PLACEHOLDER_IMAGES[2],
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
      {cards.map((card, i) => {
        const imgUrl = card.listing?.listing_photos?.[0]?.url ?? card.placeholderImage
        return (
          <Link
            key={i}
            href={card.href}
            className="group relative block rounded-xl overflow-hidden bg-slate-100 min-h-[220px] sm:min-h-[260px] border border-slate-200 hover:shadow-lg transition"
          >
            <span className="absolute inset-0 block">
              <Image
                src={imgUrl}
                alt={card.title}
                fill
                className="object-cover group-hover:scale-105 transition duration-300"
                sizes="(max-width: 768px) 100vw, 33vw"
              />
            </span>
            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition" />
            <span
              className={`absolute top-3 left-3 rounded px-2 py-0.5 text-xs font-semibold ${
                card.badgeRed ? 'bg-red-500 text-white' : 'bg-white/90 text-slate-800'
              }`}
            >
              {card.badge}
            </span>
            {card.tag && (
              <span className="absolute bottom-3 right-3 text-xs font-medium text-white/90 bg-black/30 px-2 py-1 rounded">
                {card.tag}
              </span>
            )}
            <div className="absolute bottom-0 left-0 right-0 p-4 text-white bg-gradient-to-t from-black/70 to-transparent">
              <p className="text-xs uppercase tracking-wider opacity-90">{card.subtitle}</p>
              <h3 className="font-semibold text-lg mt-0.5 line-clamp-2">{card.title}</h3>
              <span className="inline-block mt-3 rounded bg-white/20 px-3 py-1.5 text-sm font-medium hover:bg-white/30 transition">
                {card.cta} ›
              </span>
            </div>
          </Link>
        )
      })}
    </div>
  )
}
