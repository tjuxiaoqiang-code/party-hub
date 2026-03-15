'use client'

import { useState } from 'react'
import { signup } from '@/lib/actions/auth'

type EntryType = 'user' | 'vendor'

export function RegisterForm({ entryType = 'user' }: { entryType?: EntryType }) {
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(formData: FormData) {
    setError(null)
    const result = await signup(formData)
    if (result?.error) {
      setError(result.error)
      return
    }
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      <input type="hidden" name="entry_type" value={entryType} />
      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
          {error}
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
          required
          autoComplete="name"
          className="w-full rounded-lg border border-slate-300 px-4 py-3 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
        />
      </div>
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="w-full rounded-lg border border-slate-300 px-4 py-3 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
        />
      </div>
      <div>
        <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="new-password"
          minLength={6}
          className="w-full rounded-lg border border-slate-300 px-4 py-3 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
        />
      </div>
      <button
        type="submit"
        className="w-full rounded-lg bg-primary-600 py-3 font-medium text-white hover:bg-primary-700 transition"
      >
        Sign up
      </button>
    </form>
  )
}
