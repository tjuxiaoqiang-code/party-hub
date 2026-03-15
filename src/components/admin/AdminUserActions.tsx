'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toggleBanUser } from '@/lib/actions/admin'

interface AdminUserActionsProps {
  userId: string
  isBanned: boolean
}

export function AdminUserActions({ userId, isBanned }: AdminUserActionsProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleToggle = async () => {
    setLoading(true)
    try {
      await toggleBanUser(userId, !isBanned)
      router.refresh()
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={loading}
      className="text-amber-600 hover:underline text-sm disabled:opacity-50"
    >
      {isBanned ? 'Unban' : 'Ban'}
    </button>
  )
}
