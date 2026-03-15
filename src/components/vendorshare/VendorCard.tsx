'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import type { VendorShareVendor } from '@/lib/actions/vendors'

interface VendorCardProps {
  vendor: VendorShareVendor
  variant?: 'grid' | 'list'
}

export function VendorCard({ vendor, variant = 'grid' }: VendorCardProps) {
  const [following, setFollowing] = useState(false)
  const vendorHref = `/vendorshare/${vendor.id}`

  if (variant === 'list') {
    return (
      <Link href={vendorHref} className="block group">
        <article className="bg-white rounded-xl border border-slate-200 overflow-hidden card-hover flex">
          <div className="w-48 sm:w-64 shrink-0 aspect-[4/3] relative bg-slate-100">
          <Image
            src={vendor.imageUrl}
            alt={vendor.name}
            fill
            className="object-cover"
            sizes="256px"
          />
        </div>
        <div className="flex-1 p-4 flex flex-col justify-between">
          <div>
            <h3 className="font-semibold text-slate-900">{vendor.name}</h3>
            <p className="text-sm text-slate-600 mt-1">{vendor.address}</p>
            <p className="text-sm text-slate-600">{vendor.phone}</p>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              setFollowing(!following)
            }}
            className={`self-start flex items-center gap-2 py-2 px-4 rounded-lg font-medium text-sm transition mt-2 ${
              following ? 'bg-slate-200 text-slate-700' : 'bg-primary-500 text-white hover:bg-primary-600'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
            {following ? 'FOLLOWING' : 'FOLLOW'}
          </button>
        </div>
        <div className="hidden sm:block p-4 shrink-0">
          <div className="w-14 h-14 rounded-full overflow-hidden bg-slate-200">
            <Image src={vendor.avatarUrl} alt={vendor.name} width={56} height={56} className="object-cover w-full h-full" />
          </div>
        </div>
      </article>
      </Link>
    )
  }

  return (
    <Link href={vendorHref} className="block group">
      <article className="bg-white rounded-xl border border-slate-200 overflow-hidden card-hover">
        <div className="aspect-[4/3] relative bg-slate-100">
        <Image
          src={vendor.imageUrl}
          alt={vendor.name}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        <span className="absolute top-3 left-3 text-white font-semibold text-lg drop-shadow-md">
          {vendor.name}
        </span>
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/70 to-transparent">
          <p className="text-white/95 text-sm">{vendor.address}</p>
          <p className="text-white/90 text-sm mt-0.5">{vendor.phone}</p>
        </div>
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-14 h-14 rounded-full border-2 border-white overflow-hidden bg-slate-200 shadow-lg">
          <Image
            src={vendor.avatarUrl}
            alt={vendor.name}
            width={56}
            height={56}
            className="object-cover w-full h-full"
          />
        </div>
      </div>
      <div className="pt-10 pb-4 px-4">
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            setFollowing(!following)
          }}
          className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-lg font-medium text-sm transition ${
            following
              ? 'bg-slate-200 text-slate-700'
              : 'bg-primary-500 text-white hover:bg-primary-600'
          }`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
          {following ? 'FOLLOWING' : 'FOLLOW'}
        </button>
      </div>
    </article>
    </Link>
  )
}
