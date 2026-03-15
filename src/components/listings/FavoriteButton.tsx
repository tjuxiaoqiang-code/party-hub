'use client'

import { useState } from 'react'
import { toggleFavorite } from '@/lib/actions/listings'

interface FavoriteButtonProps {
  listingId: string
  initialFavorited: boolean
}

export function FavoriteButton({ listingId, initialFavorited }: FavoriteButtonProps) {
  const [favorited, setFavorited] = useState(initialFavorited)
  const [loading, setLoading] = useState(false)

  const handleClick = async () => {
    setLoading(true)
    try {
      const result = await toggleFavorite(listingId)
      if (result.error) {
        if (result.error === 'Not authenticated') {
          window.location.href = '/login?redirect=' + encodeURIComponent(window.location.pathname)
          return
        }
        throw new Error(result.error)
      }
      setFavorited(result.favorited ?? false)
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      className={`rounded-lg border-2 px-6 py-3 font-medium transition ${
        favorited
          ? 'border-red-400 bg-red-50 text-red-600'
          : 'border-slate-300 text-slate-700 hover:bg-slate-50'
      }`}
    >
      {favorited ? '♥ Saved' : '♡ Save'}
    </button>
  )
}
