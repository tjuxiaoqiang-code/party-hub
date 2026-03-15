import Link from 'next/link'
import Image from 'next/image'
import { CONDITION_LABELS, CATEGORIES } from '@/types/database'

export type ListingCardListing = {
  id: string
  title: string
  price: number
  location?: string
  condition?: string
  category_id?: string
  listing_photos?: { url: string; sort_order: number }[]
  category?: { name: string; icon: string | null } | null
  seller?: { full_name?: string | null } | null | unknown
}

interface ListingCardProps {
  listing: ListingCardListing
}

export function ListingCard({ listing }: ListingCardProps) {
  const photo = listing.listing_photos?.sort((a, b) => a.sort_order - b.sort_order)[0]?.url
  const category = CATEGORIES.find((c) => c.id === listing.category_id)
  const isSample = String(listing.id).startsWith('sample-')
  const href = isSample ? '/marketplace' : `/marketplace/${listing.id}`

  return (
    <Link href={href} className="block group h-full">
      <article className="h-full flex flex-col bg-white rounded-xl border border-slate-200 overflow-hidden card-hover">
        <div className="aspect-[4/3] relative bg-slate-100 shrink-0">
          {photo ? (
            <Image
              src={photo}
              alt={listing.title}
              fill
              className="object-cover group-hover:scale-105 transition duration-300"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-4xl text-slate-300">
              {category?.icon ?? '🎉'}
            </div>
          )}
          <span className="absolute top-2 left-2 rounded-md bg-white/90 px-2 py-0.5 text-xs font-medium text-slate-700">
            {listing.condition ? CONDITION_LABELS[listing.condition as keyof typeof CONDITION_LABELS] : ''}
          </span>
        </div>
        <div className="p-4 flex-1 flex flex-col min-h-[88px]">
          <p className="text-xs text-slate-500 mb-1 line-clamp-1">{listing.location}</p>
          <h3 className="font-semibold text-slate-900 line-clamp-2 group-hover:text-primary-600 transition min-h-[2.5rem]">
            {listing.title}
          </h3>
          <p className="mt-1 text-lg font-semibold text-slate-900 shrink-0">${Number(listing.price).toFixed(2)}</p>
        </div>
      </article>
    </Link>
  )
}
