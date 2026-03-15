'use client'

import Link from 'next/link'

interface ChatButtonProps {
  listingId: string
  sellerId: string
}

export function ChatButton({ listingId, sellerId }: ChatButtonProps) {
  return (
    <Link
      href={`/chat?listing=${listingId}&seller=${sellerId}`}
      className="rounded-lg border-2 border-slate-300 px-6 py-3 font-medium text-slate-700 hover:bg-slate-50 transition inline-block"
    >
      Message seller
    </Link>
  )
}
