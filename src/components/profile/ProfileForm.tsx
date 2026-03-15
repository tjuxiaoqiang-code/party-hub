'use client'

import { useState } from 'react'
import { updateProfile } from '@/lib/actions/profile'

interface ProfileFormProps {
  initialValues: { full_name: string; location: string }
  userId: string
}

export function ProfileForm({ initialValues, userId }: ProfileFormProps) {
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSaved(false)
    const form = e.currentTarget
    const formData = new FormData(form)
    const full_name = formData.get('full_name') as string
    const location = formData.get('location') as string
    try {
      await updateProfile(userId, { full_name, location })
      setSaved(true)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Update failed')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
          {error}
        </div>
      )}
      {saved && (
        <div className="rounded-lg bg-green-50 border border-green-200 text-green-700 px-4 py-3 text-sm">
          Profile updated.
        </div>
      )}
      <div>
        <label htmlFor="full_name" className="block text-sm font-medium text-slate-700 mb-1">
          Full name
        </label>
        <input
          id="full_name"
          name="full_name"
          type="text"
          defaultValue={initialValues.full_name}
          className="w-full rounded-lg border border-slate-300 px-4 py-3 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
        />
      </div>
      <div>
        <label htmlFor="location" className="block text-sm font-medium text-slate-700 mb-1">
          Location
        </label>
        <input
          id="location"
          name="location"
          type="text"
          defaultValue={initialValues.location}
          placeholder="e.g. New York, NY"
          className="w-full rounded-lg border border-slate-300 px-4 py-3 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
        />
      </div>
      <button
        type="submit"
        className="rounded-lg bg-primary-600 px-5 py-2.5 font-medium text-white hover:bg-primary-700 transition"
      >
        Save
      </button>
    </form>
  )
}
