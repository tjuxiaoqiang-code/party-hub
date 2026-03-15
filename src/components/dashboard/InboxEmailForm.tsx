'use client'

import { useState } from 'react'

interface EmailItem {
  subject: string
  from: string
  date: string
  uid: number
}

export function InboxEmailForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [emails, setEmails] = useState<EmailItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/emails/fetch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Failed to fetch')
        return
      }
      setEmails(data.emails ?? [])
    } catch {
      setError('Network error. Please try again later.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-slate-200">
        <h2 className="text-lg font-semibold text-slate-900 mb-1">Email Login</h2>
        <p className="text-sm text-slate-500">
          Enter your email and password to fetch recent emails from your inbox. The password is used only for this request and is not stored.
        </p>
      </div>

      <div className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
          <div>
            <label htmlFor="inbox-email" className="block text-sm font-medium text-slate-700 mb-1">
              Email
            </label>
            <input
              id="inbox-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
          <div>
            <label htmlFor="inbox-password" className="block text-sm font-medium text-slate-700 mb-1">
              Password
            </label>
            <input
              id="inbox-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Email password or app-specific password"
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
            <p className="mt-1 text-xs text-slate-500">
              Gmail users: enable 2-step verification in your Google account and use an app-specific password.
            </p>
          </div>
          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-2 text-sm text-red-700">
              {error}
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {loading ? 'Fetching...' : 'Fetch emails'}
          </button>
        </form>

        {emails.length > 0 && (
          <div className="mt-8 border-t border-slate-200 pt-6">
            <h3 className="font-semibold text-slate-900 mb-4">Recent {emails.length} emails</h3>
            <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200 overflow-hidden">
              {emails.map((emailItem) => (
                <li
                  key={emailItem.uid}
                  className="px-4 py-3 bg-white hover:bg-slate-50 transition"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                    <span className="font-medium text-slate-900 truncate">
                      {emailItem.subject}
                    </span>
                    <span className="text-xs text-slate-500 shrink-0">
                      {emailItem.date}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 mt-0.5 truncate">
                    From: {emailItem.from}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}

        {emails.length === 0 && !loading && !error && (
          <p className="mt-6 text-slate-500 text-sm">
            After submitting your email and password, the most recent 20 emails from your inbox will be displayed here.
          </p>
        )}
      </div>
    </div>
  )
}
