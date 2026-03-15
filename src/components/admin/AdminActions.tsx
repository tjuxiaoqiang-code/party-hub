'use client'

import { useState } from 'react'

interface AdminActionsProps {
  listingId: string
  isFeatured: boolean
  status: string
}

export function AdminActions({ listingId, isFeatured, status }: AdminActionsProps) {
  const [loading, setLoading] = useState(false)

  const run = async (action: 'feature' | 'unfeature' | 'remove') => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/listings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ listingId, action }),
      })
      if (!res.ok) throw new Error(await res.text())
      window.location.reload()
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex gap-2">
      {isFeatured ? (
        <button
          type="button"
          onClick={() => run('unfeature')}
          disabled={loading}
          className="text-sm text-slate-600 hover:underline disabled:opacity-50"
        >
          Unfeature
        </button>
      ) : (
        <button
          type="button"
          onClick={() => run('feature')}
          disabled={loading}
          className="text-sm text-primary-600 hover:underline disabled:opacity-50"
        >
          Feature
        </button>
      )}
      {status === 'active' && (
        <button
          type="button"
          onClick={() => run('remove')}
          disabled={loading}
          className="text-sm text-red-600 hover:underline disabled:opacity-50"
        >
          Remove
        </button>
      )}
    </div>
  )
}
