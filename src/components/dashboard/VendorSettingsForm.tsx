'use client'

import { useState, useRef } from 'react'
import Image from 'next/image'
import { updateProfile } from '@/lib/actions/profile'

const TABS = [
  { id: 'profile', label: 'Profile' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'accounts', label: 'Accounts' },
  { id: 'security', label: 'Security' },
] as const

const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Spanish' },
  { value: 'fr', label: 'French' },
  { value: 'de', label: 'German' },
  { value: 'zh', label: 'Chinese' },
]

const TIMEZONES = [
  { value: 'UTC', label: 'UTC' },
  { value: 'America/New_York', label: 'Eastern Time (GMT-05:00)' },
  { value: 'America/Los_Angeles', label: 'Pacific Time (GMT-08:00)' },
  { value: 'Europe/London', label: 'London (GMT+00:00)' },
  { value: 'Europe/Paris', label: 'Paris (GMT+01:00)' },
  { value: 'Asia/Tokyo', label: 'Tokyo (GMT+09:00)' },
  { value: 'Asia/Shanghai', label: 'Shanghai (GMT+08:00)' },
]

interface VendorSettingsFormProps {
  userId: string
  initialProfile: {
    full_name?: string | null
    avatar_url?: string | null
    email?: string | null
    phone?: string | null
    language?: string | null
    timezone?: string | null
  }
  authEmail?: string | null
}

function parseFullName(name: string | null | undefined): { first: string; last: string } {
  if (!name?.trim()) return { first: '', last: '' }
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) return { first: parts[0], last: '' }
  return { first: parts[0], last: parts.slice(1).join(' ') }
}

export function VendorSettingsForm({
  userId,
  initialProfile,
  authEmail,
}: VendorSettingsFormProps) {
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]['id']>('profile')
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(initialProfile.avatar_url ?? null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const { first: firstInit, last: lastInit } = parseFullName(initialProfile.full_name)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSaved(false)
    const form = e.currentTarget
    const formData = new FormData(form)

    const first = (formData.get('first_name') as string)?.trim() ?? ''
    const last = (formData.get('last_name') as string)?.trim() ?? ''
    const full_name = [first, last].filter(Boolean).join(' ')
    const email = (formData.get('email') as string)?.trim() || undefined
    const phone = (formData.get('phone') as string)?.trim() || undefined
    const language = (formData.get('language') as string) || undefined
    const timezone = (formData.get('timezone') as string) || undefined

    try {
      await updateProfile(userId, {
        full_name: full_name || undefined,
        email,
        phone,
        language,
        timezone,
      })
      setSaved(true)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Update failed')
    }
  }

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setError(null)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('type', 'avatar')
      const res = await fetch('/api/upload', { method: 'POST', body: formData })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Upload failed')
      const url = data.url as string
      await updateProfile(userId, { avatar_url: url })
      setAvatarPreview(url)
      setSaved(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex gap-2 border-b border-slate-200">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition ${
              activeTab === tab.id
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
            {error}
          </div>
        )}
        {saved && (
          <div className="rounded-lg bg-green-50 border border-green-200 text-green-700 px-4 py-3 text-sm">
            Settings saved.
          </div>
        )}

        {activeTab === 'profile' && (
          <>
            {/* Profile Details */}
            <section>
              <h2 className="text-lg font-semibold text-slate-900 mb-1">Profile Details</h2>
              <p className="text-sm text-slate-500 mb-6">Enter your profile information.</p>

              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-700 mb-2">Profile Image</label>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-col items-center justify-center w-full max-w-xs h-32 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 cursor-pointer transition"
                >
                  {avatarPreview ? (
                    <Image
                      src={avatarPreview}
                      alt=""
                      width={64}
                      height={64}
                      className="rounded-full object-cover mb-2"
                    />
                  ) : (
                    <span className="text-4xl text-slate-400 mb-2">👤</span>
                  )}
                  <button
                    type="button"
                    className="text-sm font-medium text-primary-600 hover:text-primary-700"
                  >
                    Add File
                  </button>
                  <span className="text-xs text-slate-500 mt-1">Or drag and drop files</span>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarChange}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="first_name" className="block text-sm font-medium text-slate-700 mb-1">
                    First Name
                  </label>
                  <input
                    id="first_name"
                    name="first_name"
                    type="text"
                    defaultValue={firstInit}
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="last_name" className="block text-sm font-medium text-slate-700 mb-1">
                    Last Name
                  </label>
                  <input
                    id="last_name"
                    name="last_name"
                    type="text"
                    defaultValue={lastInit}
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
                  />
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">
                    Email Address
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    defaultValue={initialProfile.email ?? authEmail ?? ''}
                    placeholder="your@email.com"
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-slate-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    defaultValue={initialProfile.phone ?? ''}
                    placeholder="+1 234 567 8900"
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
                  />
                </div>
              </div>
            </section>

            {/* Regional Settings */}
            <section>
              <h2 className="text-lg font-semibold text-slate-900 mb-1">Regional Settings</h2>
              <p className="text-sm text-slate-500 mb-6">Set your language and timezone.</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="language" className="block text-sm font-medium text-slate-700 mb-1">
                    Language
                  </label>
                  <select
                    id="language"
                    name="language"
                    defaultValue={initialProfile.language ?? 'en'}
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none bg-white"
                  >
                    {LANGUAGES.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="timezone" className="block text-sm font-medium text-slate-700 mb-1">
                    Timezone
                  </label>
                  <select
                    id="timezone"
                    name="timezone"
                    defaultValue={initialProfile.timezone ?? 'UTC'}
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none bg-white"
                  >
                    {TIMEZONES.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>
          </>
        )}

        {activeTab === 'notifications' && (
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-1">Notifications</h2>
            <p className="text-sm text-slate-500 mb-6">Manage your notification preferences.</p>
            <p className="text-slate-600">Notification settings coming soon.</p>
          </section>
        )}

        {activeTab === 'accounts' && (
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-1">Accounts</h2>
            <p className="text-sm text-slate-500 mb-6">Manage connected accounts.</p>
            <p className="text-slate-600">Account linking coming soon.</p>
          </section>
        )}

        {activeTab === 'security' && (
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-1">Security</h2>
            <p className="text-sm text-slate-500 mb-6">Update your password and security settings.</p>
            <p className="text-slate-600">Security settings coming soon.</p>
          </section>
        )}

        <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
          <button
            type="button"
            onClick={() => window.history.back()}
            className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-primary-600 hover:bg-slate-50 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-700 transition"
          >
            Save
          </button>
        </div>
      </form>
    </div>
  )
}
