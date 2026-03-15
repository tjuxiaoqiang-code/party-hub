'use client'

import Link from 'next/link'

export function OrdersToolbar() {
  return (
    <div className="flex items-center gap-2">
      <Link
        href="/post"
        className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Add Order
      </Link>
    </div>
  )
}
