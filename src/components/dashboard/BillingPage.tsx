'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'

const STORAGE_KEY = 'party-hub-billing'

const DEFAULT_SECTIONS = {
  intro: {
    title: 'Introduction to Billing',
    description:
      'Manage your payment methods, view invoices, and handle billing-related issues. Understanding billing helps you keep your account in good standing and avoid service interruptions.',
    recommended: 'Recommended: Ensure your payment method is up to date before your next billing cycle.',
  },
  paymentDeclined: {
    title: 'Payment declined',
    intro: 'If your payment was declined, follow these steps to resolve the issue.',
    steps: [
      'Check that your card has sufficient funds and is not expired.',
      'Verify the billing address matches your card issuer records.',
      'Try a different payment method or contact your bank for authorization.',
    ],
  },
  refund: {
    title: 'Get a refund',
    intro: 'Request a refund for eligible purchases within the refund policy period.',
    steps: [
      'Go to Billing > Order History and find the order to refund.',
      'Click Request Refund and provide a reason for the request.',
      'Refunds are typically processed within 5–10 business days to your original payment method.',
    ],
  },
  subscriptions: {
    title: 'Subscriptions',
    intro: 'Manage your subscription plan, billing cycle, and renewal settings.',
    steps: [
      'View your current plan and next billing date in the Billing dashboard.',
      'Upgrade or downgrade your plan at any time; changes take effect at the next cycle.',
      'Cancel or pause your subscription from the Subscription settings if needed.',
    ],
  },
  additional: {
    title: 'Additional Information',
    tabs: ['Invoices', 'Payment Methods', 'Billing FAQ'],
    content:
      'Download past invoices from the Billing section. Add or remove payment methods in Payment Methods. For common billing questions, see our Billing FAQ or contact support.',
  },
  feedback: {
    helpfulCount: 28,
  },
}

const SIDEBAR_ITEMS = [
  { id: 'intro', label: 'Introduction to Billing' },
  { id: 'paymentDeclined', label: 'Payment declined' },
  { id: 'refund', label: 'Get a refund' },
  { id: 'subscriptions', label: 'Subscriptions' },
  { id: 'invoices', label: 'Invoices & History' },
  { id: 'paymentMethods', label: 'Payment Methods' },
]

type SectionData = typeof DEFAULT_SECTIONS

function loadData(): SectionData {
  if (typeof window === 'undefined') return DEFAULT_SECTIONS
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) return { ...DEFAULT_SECTIONS, ...JSON.parse(stored) }
  } catch {
    // ignore
  }
  return DEFAULT_SECTIONS
}

function saveData(data: SectionData) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // ignore
  }
}

export function BillingPage() {
  const [activeSection, setActiveSection] = useState('intro')
  const [data, setData] = useState<SectionData>(DEFAULT_SECTIONS)
  const [editing, setEditing] = useState<string | null>(null)
  const [editForm, setEditForm] = useState<Partial<SectionData>>({})
  const [search, setSearch] = useState('')
  const [activeTab, setActiveTab] = useState(0)
  const [feedbackSent, setFeedbackSent] = useState<'yes' | 'no' | null>(null)

  useEffect(() => {
    setData(loadData())
  }, [])

  const startEdit = (key: keyof SectionData) => {
    setEditing(key)
    setEditForm({ [key]: data[key] })
  }

  const saveEdit = () => {
    if (!editing) return
    const key = editing as keyof SectionData
    const updated = { ...data, [key]: editForm[key] ?? data[key] }
    setData(updated)
    saveData(updated)
    setEditing(null)
    setEditForm({})
  }

  const renderStepSection = (
    key: 'paymentDeclined' | 'refund' | 'subscriptions',
    section: (typeof DEFAULT_SECTIONS)['paymentDeclined']
  ) => (
    <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm relative group">
      {editing === key ? (
        <div className="space-y-3">
          <input
            value={(editForm[key] as typeof section)?.title ?? ''}
            onChange={(e) =>
              setEditForm({ [key]: { ...data[key], title: e.target.value } })
            }
            className="w-full font-semibold text-slate-900 border border-slate-300 rounded px-3 py-2"
          />
          <input
            value={(editForm[key] as typeof section)?.intro ?? ''}
            onChange={(e) =>
              setEditForm({ [key]: { ...data[key], intro: e.target.value } })
            }
            className="w-full text-slate-600 border border-slate-300 rounded px-3 py-2"
          />
          <textarea
            value={(editForm[key] as typeof section)?.steps?.join('\n') ?? ''}
            onChange={(e) =>
              setEditForm({
                [key]: {
                  ...data[key],
                  steps: e.target.value.split('\n').filter(Boolean),
                },
              })
            }
            rows={4}
            className="w-full text-sm border border-slate-300 rounded px-3 py-2"
            placeholder="One step per line"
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
              onClick={() => setEditing(null)}
              className="text-sm text-slate-500 hover:text-slate-700"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <>
          <h2 className="text-lg font-semibold text-slate-900 mb-2">{section.title}</h2>
          <p className="text-slate-600 mb-4">{section.intro}</p>
          <ol className="space-y-3">
            {section.steps.map((step, i) => (
              <li key={i} className="flex gap-3">
                <span className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-sm font-medium text-slate-600 shrink-0">
                  {i + 1}
                </span>
                <span className="text-slate-600">{step}</span>
              </li>
            ))}
          </ol>
          <button
            type="button"
            onClick={() => startEdit(key)}
            className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 opacity-0 group-hover:opacity-100 transition"
            title="Edit"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
          </button>
        </>
      )}
    </section>
  )

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      {/* Left: Sub-navigation */}
      <aside className="lg:w-56 shrink-0">
        <Link
          href="/dashboard/knowledge"
          className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-primary-600 mb-6"
        >
          <span>←</span> Back
        </Link>
        <h1 className="text-2xl font-bold text-slate-900 mb-4">Billing</h1>
        <nav className="space-y-0.5">
          {SIDEBAR_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveSection(item.id)}
              className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition ${
                activeSection === item.id
                  ? 'bg-primary-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </aside>

      {/* Right: Content */}
      <div className="flex-1 min-w-0">
        <div className="mb-6 flex justify-end">
          <div className="relative w-64">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </span>
            <input
              type="search"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-300 bg-white text-sm"
            />
          </div>
        </div>

        <div className="space-y-8">
          {/* Introduction */}
          <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm relative group">
            {editing === 'intro' ? (
              <div className="space-y-3">
                <input
                  value={(editForm.intro as typeof data.intro)?.title ?? ''}
                  onChange={(e) =>
                    setEditForm({ intro: { ...data.intro, title: e.target.value } })
                  }
                  className="w-full font-semibold text-slate-900 border border-slate-300 rounded px-3 py-2"
                />
                <textarea
                  value={(editForm.intro as typeof data.intro)?.description ?? ''}
                  onChange={(e) =>
                    setEditForm({ intro: { ...data.intro, description: e.target.value } })
                  }
                  rows={3}
                  className="w-full text-slate-600 border border-slate-300 rounded px-3 py-2"
                />
                <input
                  value={(editForm.intro as typeof data.intro)?.recommended ?? ''}
                  onChange={(e) =>
                    setEditForm({ intro: { ...data.intro, recommended: e.target.value } })
                  }
                  className="w-full text-sm border border-slate-300 rounded px-3 py-2"
                  placeholder="Recommended box text"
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
                    onClick={() => setEditing(null)}
                    className="text-sm text-slate-500 hover:text-slate-700"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h2 className="text-lg font-semibold text-slate-900 mb-2">{data.intro.title}</h2>
                <p className="text-slate-600 mb-4">{data.intro.description}</p>
                <div className="rounded-lg bg-slate-100 px-4 py-3 text-sm text-slate-700">
                  {data.intro.recommended}
                </div>
                <button
                  type="button"
                  onClick={() => startEdit('intro')}
                  className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 opacity-0 group-hover:opacity-100 transition"
                  title="Edit"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                </button>
              </>
            )}
          </section>

          {/* Payment declined */}
          {renderStepSection('paymentDeclined', data.paymentDeclined)}

          {/* Get a refund */}
          {renderStepSection('refund', data.refund)}

          {/* Subscriptions */}
          {renderStepSection('subscriptions', data.subscriptions)}

          {/* Additional Information */}
          <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm relative group">
            {editing === 'additional' ? (
              <div className="space-y-3">
                <input
                  value={(editForm.additional as typeof data.additional)?.title ?? ''}
                  onChange={(e) =>
                    setEditForm({ additional: { ...data.additional, title: e.target.value } })
                  }
                  className="w-full font-semibold text-slate-900 border border-slate-300 rounded px-3 py-2"
                />
                <textarea
                  value={(editForm.additional as typeof data.additional)?.content ?? ''}
                  onChange={(e) =>
                    setEditForm({ additional: { ...data.additional, content: e.target.value } })
                  }
                  rows={3}
                  className="w-full text-slate-600 border border-slate-300 rounded px-3 py-2"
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
                    onClick={() => setEditing(null)}
                    className="text-sm text-slate-500 hover:text-slate-700"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h2 className="text-lg font-semibold text-slate-900 mb-4">
                  {data.additional.title}
                </h2>
                <div className="flex gap-2 mb-4">
                  {data.additional.tabs.map((tab, i) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActiveTab(i)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                        activeTab === i
                          ? 'bg-primary-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
                <p className="text-slate-600">{data.additional.content}</p>
                <button
                  type="button"
                  onClick={() => startEdit('additional')}
                  className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 opacity-0 group-hover:opacity-100 transition"
                  title="Edit"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                </button>
              </>
            )}
          </section>

          {/* Was this article helpful? */}
          <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <p className="font-medium text-slate-900 mb-3">Was this article helpful?</p>
            <div className="flex gap-3 mb-2">
              <button
                type="button"
                onClick={() => setFeedbackSent('yes')}
                className={`px-4 py-2 rounded-lg text-sm font-medium border transition ${
                  feedbackSent === 'yes'
                    ? 'border-primary-600 bg-primary-50 text-primary-600'
                    : 'border-slate-300 text-slate-600 hover:bg-slate-50'
                }`}
              >
                Yes
              </button>
              <button
                type="button"
                onClick={() => setFeedbackSent('no')}
                className={`px-4 py-2 rounded-lg text-sm font-medium border transition ${
                  feedbackSent === 'no'
                    ? 'border-primary-600 bg-primary-50 text-primary-600'
                    : 'border-slate-300 text-slate-600 hover:bg-slate-50'
                }`}
              >
                No
              </button>
            </div>
            <p className="text-sm text-slate-500">
              {data.feedback.helpfulCount} people find this article helpful
            </p>
          </section>

          {/* Bottom cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
              <h3 className="font-semibold text-slate-900 mb-2">Community Forum</h3>
              <p className="text-sm text-slate-600 mb-4">
                Get help from community members, ask any questions and get answers faster.
              </p>
              <Link href="#" className="text-sm font-medium text-primary-600 hover:text-primary-700">
                Join Community
              </Link>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
              <h3 className="font-semibold text-slate-900 mb-2">Webinars</h3>
              <p className="text-sm text-slate-600 mb-4">
                Join our series of webinars where you can ask questions live and see a presentation.
              </p>
              <Link href="#" className="text-sm font-medium text-primary-600 hover:text-primary-700">
                Register
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
