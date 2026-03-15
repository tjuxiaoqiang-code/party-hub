'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

export function HeaderSearchBar() {
  const router = useRouter()
  const [query, setQuery] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const q = query.trim()
    if (q) router.push(`/marketplace?q=${encodeURIComponent(q)}`)
    else router.push('/marketplace')
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-0 rounded-lg overflow-hidden border border-slate-200 focus-within:border-primary-400 focus-within:ring-2 focus-within:ring-primary-500/20">
      <select className="bg-slate-50 border-r border-slate-200 px-3 py-2.5 text-sm text-slate-700 focus:outline-none cursor-pointer">
        <option>All</option>
      </select>
      <input
        type="search"
        placeholder="Search for products..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="flex-1 min-w-0 px-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none"
      />
      <button
        type="submit"
        className="bg-primary-500 text-white px-4 py-2.5 font-medium hover:bg-primary-600 transition shrink-0 flex items-center gap-1.5"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        Search
      </button>
    </form>
  )
}
