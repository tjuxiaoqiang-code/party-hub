'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'

const STORAGE_KEY = 'party-hub-knowledge-cards'

export interface KnowledgeCard {
  id: string
  icon: string
  title: string
  items: string[]
  linkText: string
  linkHref: string
}

const DEFAULT_CARDS: KnowledgeCard[] = [
  {
    id: 'getting-started',
    icon: '📄',
    title: 'Getting Started',
    items: ['Guide to get started faster', 'Video tutorials for beginners', 'Moving to Bolt system'],
    linkText: 'More Tutorials',
    linkHref: '/dashboard/knowledge/getting-started',
  },
  {
    id: 'personal-settings',
    icon: '👤',
    title: 'Personal Settings',
    items: ['Setting up your profile', 'Changing business name', 'Changing email address'],
    linkText: 'More Tutorials',
    linkHref: '/dashboard/knowledge/personal-settings',
  },
  {
    id: 'billing',
    icon: '💳',
    title: 'Billing',
    items: ['Payment declined', 'Get a refund', 'Subscriptions'],
    linkText: 'More Tutorials',
    linkHref: '/dashboard/knowledge/billing',
  },
  {
    id: 'commerce',
    icon: '📊',
    title: 'Commerce',
    items: ['Add products', 'Selling guide', 'Create categories'],
    linkText: 'More Tutorials',
    linkHref: '/dashboard/knowledge/commerce',
  },
  {
    id: 'community',
    icon: '💬',
    title: 'Community Forum',
    items: ['Get help from community members, ask any questions and get answers faster.'],
    linkText: 'Join Community',
    linkHref: '#',
  },
  {
    id: 'webinars',
    icon: '🎥',
    title: 'Webinars',
    items: ['Join our series of webinars where you can ask questions live and see a presentation.'],
    linkText: 'Register',
    linkHref: '#',
  },
]

function loadCards(): KnowledgeCard[] {
  if (typeof window === 'undefined') return DEFAULT_CARDS
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const parsed = JSON.parse(stored) as KnowledgeCard[]
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
  } catch {
    // ignore
  }
  return DEFAULT_CARDS
}

function saveCards(cards: KnowledgeCard[]) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cards))
  } catch {
    // ignore
  }
}

export function KnowledgeBaseCards() {
  const [cards, setCards] = useState<KnowledgeCard[]>(DEFAULT_CARDS)
  const [search, setSearch] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState<Partial<KnowledgeCard>>({})

  useEffect(() => {
    setCards(loadCards())
  }, [])

  const filteredCards = search.trim()
    ? cards.filter(
        (c) =>
          c.title.toLowerCase().includes(search.toLowerCase()) ||
          c.items.some((i) => i.toLowerCase().includes(search.toLowerCase()))
      )
    : cards

  const startEdit = (card: KnowledgeCard) => {
    setEditingId(card.id)
    setEditForm({ ...card })
  }

  const saveEdit = () => {
    if (!editingId || !editForm.title) return
    const updated = cards.map((c) =>
      c.id === editingId
        ? {
            ...c,
            title: editForm.title ?? c.title,
            items: editForm.items ?? c.items,
            linkText: editForm.linkText ?? c.linkText,
            linkHref: editForm.linkHref ?? c.linkHref,
            icon: editForm.icon ?? c.icon,
          }
        : c
    )
    setCards(updated)
    saveCards(updated)
    setEditingId(null)
    setEditForm({})
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditForm({})
  }

  const updateEditItems = (items: string[]) => {
    setEditForm((f) => ({ ...f, items }))
  }

  return (
    <div className="space-y-6">
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </span>
        <input
          type="search"
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredCards.slice(0, 4).map((card) => (
          <div
            key={card.id}
            className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition group relative"
          >
            {['getting-started', 'personal-settings', 'billing', 'commerce'].includes(card.id) ? (
              <>
                <div className="text-3xl mb-4 text-slate-700">{card.icon}</div>
                <h3 className="font-semibold text-slate-900 mb-2">{card.title}</h3>
                <ul className="space-y-1 text-sm text-slate-600 mb-4">
                  {card.items.map((item, i) => (
                    <li key={i}>• {item}</li>
                  ))}
                </ul>
                <Link
                  href={card.linkHref}
                  className="text-sm font-medium text-primary-600 hover:text-primary-700"
                >
                  {card.linkText}
                </Link>
                <Link
                  href={card.linkHref}
                  className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 opacity-0 group-hover:opacity-100 transition"
                  title="Edit"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                </Link>
              </>
            ) : editingId === card.id ? (
              <div className="space-y-3">
                <input
                  value={editForm.icon ?? ''}
                  onChange={(e) => setEditForm((f) => ({ ...f, icon: e.target.value }))}
                  className="w-full text-sm border border-slate-300 rounded px-2 py-1"
                  placeholder="Icon (emoji)"
                />
                <input
                  value={editForm.title ?? ''}
                  onChange={(e) => setEditForm((f) => ({ ...f, title: e.target.value }))}
                  className="w-full font-semibold text-slate-900 border border-slate-300 rounded px-2 py-1"
                  placeholder="Title"
                />
                <textarea
                  value={(editForm.items ?? []).join('\n')}
                  onChange={(e) =>
                    updateEditItems(e.target.value.split('\n').filter(Boolean))
                  }
                  rows={4}
                  className="w-full text-sm text-slate-600 border border-slate-300 rounded px-2 py-1"
                  placeholder="One item per line"
                />
                <input
                  value={editForm.linkText ?? ''}
                  onChange={(e) => setEditForm((f) => ({ ...f, linkText: e.target.value }))}
                  className="w-full text-sm border border-slate-300 rounded px-2 py-1"
                  placeholder="Link text"
                />
                <input
                  value={editForm.linkHref ?? ''}
                  onChange={(e) => setEditForm((f) => ({ ...f, linkHref: e.target.value }))}
                  className="w-full text-sm border border-slate-300 rounded px-2 py-1"
                  placeholder="Link URL"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={saveEdit}
                    className="text-sm font-medium text-primary-600 hover:text-primary-700"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="text-sm text-slate-500 hover:text-slate-700"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="text-3xl mb-4 text-slate-700">{card.icon}</div>
                <h3 className="font-semibold text-slate-900 mb-2">{card.title}</h3>
                <ul className="space-y-1 text-sm text-slate-600 mb-4">
                  {card.items.map((item, i) => (
                    <li key={i}>• {item}</li>
                  ))}
                </ul>
                <a
                  href={card.linkHref}
                  className="text-sm font-medium text-primary-600 hover:text-primary-700"
                >
                  {card.linkText}
                </a>
                <button
                  type="button"
                  onClick={() => startEdit(card)}
                  className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 opacity-0 group-hover:opacity-100 transition"
                  title="Edit"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                </button>
              </>
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {filteredCards.slice(4, 6).map((card) => (
          <div
            key={card.id}
            className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition group relative"
          >
            {editingId === card.id ? (
              <div className="space-y-3">
                <input
                  value={editForm.icon ?? ''}
                  onChange={(e) => setEditForm((f) => ({ ...f, icon: e.target.value }))}
                  className="w-full text-sm border border-slate-300 rounded px-2 py-1"
                  placeholder="Icon (emoji)"
                />
                <input
                  value={editForm.title ?? ''}
                  onChange={(e) => setEditForm((f) => ({ ...f, title: e.target.value }))}
                  className="w-full font-semibold text-slate-900 border border-slate-300 rounded px-2 py-1"
                  placeholder="Title"
                />
                <textarea
                  value={(editForm.items ?? []).join('\n')}
                  onChange={(e) =>
                    updateEditItems(e.target.value.split('\n').filter(Boolean))
                  }
                  rows={3}
                  className="w-full text-sm text-slate-600 border border-slate-300 rounded px-2 py-1"
                  placeholder="One item per line"
                />
                <input
                  value={editForm.linkText ?? ''}
                  onChange={(e) => setEditForm((f) => ({ ...f, linkText: e.target.value }))}
                  className="w-full text-sm border border-slate-300 rounded px-2 py-1"
                  placeholder="Link text"
                />
                <input
                  value={editForm.linkHref ?? ''}
                  onChange={(e) => setEditForm((f) => ({ ...f, linkHref: e.target.value }))}
                  className="w-full text-sm border border-slate-300 rounded px-2 py-1"
                  placeholder="Link URL"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={saveEdit}
                    className="text-sm font-medium text-primary-600 hover:text-primary-700"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="text-sm text-slate-500 hover:text-slate-700"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                {card.icon && <div className="text-2xl mb-3 text-slate-700">{card.icon}</div>}
                <h3 className="font-semibold text-slate-900 mb-2">{card.title}</h3>
                <p className="text-sm text-slate-600 mb-4">
                  {card.items.join(' ')}
                </p>
                <a
                  href={card.linkHref}
                  className="text-sm font-medium text-primary-600 hover:text-primary-700"
                >
                  {card.linkText}
                </a>
                <button
                  type="button"
                  onClick={() => startEdit(card)}
                  className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 opacity-0 group-hover:opacity-100 transition"
                  title="Edit"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                </button>
              </>
            )}
          </div>
        ))}
      </div>

      <div className="text-center py-12">
        <h3 className="text-lg font-semibold text-slate-900 mb-2">Still Need Help?</h3>
        <p className="text-slate-600 mb-4">Get in touch with us and we will be happy to help you out!</p>
        <a
          href="/contact"
          className="inline-flex rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-700 transition"
        >
          Contact Support
        </a>
      </div>
    </div>
  )
}
