'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { updateCustomerNotes } from '@/lib/actions/customers'

interface CustomerDetailFormProps {
  customer: {
    id: string
    full_name: string
    avatar_url: string | null
    location: string | null
    email: string | null
    phone: string | null
    address: string | null
    addressDisplay?: string
    orderCount: number
    totalSpent: number
    firstOrderAt: string
    notes: string | null
    tags: string[]
  }
  orders: {
    id: string
    order_number: string
    amount: number
    status: string
    created_at: string
  }[]
}

const statusStyles: Record<string, string> = {
  pending: 'bg-blue-100 text-blue-800',
  paid: 'bg-green-100 text-green-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-slate-100 text-slate-600',
  refunded: 'bg-slate-100 text-slate-600',
}

export function CustomerDetailForm({ customer, orders }: CustomerDetailFormProps) {
  const router = useRouter()
  const [notes, setNotes] = useState(customer.notes ?? '')
  const [tags, setTags] = useState<string[]>(customer.tags)
  const [tagInput, setTagInput] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const addTag = () => {
    const t = tagInput.trim()
    if (t && !tags.includes(t)) {
      setTags((prev) => [...prev, t])
      setTagInput('')
    }
  }

  const removeTag = (t: string) => setTags((prev) => prev.filter((x) => x !== t))

  const handleSave = async () => {
    setError(null)
    setSaving(true)
    try {
      await updateCustomerNotes(customer.id, { notes, tags })
      router.refresh()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  const initial = (name: string) => (name?.trim().charAt(0) || '?').toUpperCase()
  const customerYears = customer.firstOrderAt
    ? Math.max(1, Math.floor((Date.now() - new Date(customer.firstOrderAt).getTime()) / (365.25 * 24 * 60 * 60 * 1000)))
    : 0

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link href="/dashboard/customers" className="text-sm text-slate-600 hover:text-slate-900">
          ← Back
        </Link>
        <div className="flex gap-3">
          <Link
            href="/dashboard/customers"
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-primary-600 hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
          {error}
        </div>
      )}

      <h1 className="text-2xl font-bold text-slate-900">Customer Information</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Profile card */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <div className="w-20 h-20 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 text-2xl font-bold shrink-0 overflow-hidden">
                {customer.avatar_url ? (
                  <Image src={customer.avatar_url} alt="" width={80} height={80} className="w-full h-full object-cover" />
                ) : (
                  initial(customer.full_name ?? '')
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl font-bold text-slate-900">{customer.full_name ?? 'Unknown'}</h2>
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <span key={i} className="text-amber-400" title="Rating">
                        ★
                      </span>
                    ))}
                  </div>
                </div>
                <p className="text-slate-600 mt-1">{customer.location ?? '-'}</p>
                <p className="text-slate-600 mt-1">{customer.orderCount} Orders</p>
                <p className="text-slate-600 mt-1">Customer for {customerYears} year{customerYears !== 1 ? 's' : ''}</p>
              </div>
            </div>
          </div>

          {/* Customer Notes */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Customer Notes</h3>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add notes about customer"
              rows={4}
              className="w-full rounded-lg border border-slate-200 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 resize-none"
            />
          </div>

          {/* Customer Orders */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Customer Orders</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-slate-500 font-medium">
                    <th className="pb-3 pr-4">Order</th>
                    <th className="pb-3 pr-4">Date</th>
                    <th className="pb-3 pr-4">Status</th>
                    <th className="pb-3">Price</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-6 text-center text-slate-500">
                        No orders
                      </td>
                    </tr>
                  ) : (
                    orders.map((o) => (
                      <tr key={o.id} className="border-b border-slate-100 last:border-0">
                        <td className="py-3 pr-4">
                          <Link href={`/dashboard/orders/${o.id}`} className="font-medium text-primary-600 hover:underline">
                            #{o.order_number || o.id.slice(0, 8).toUpperCase()}
                          </Link>
                        </td>
                        <td className="py-3 pr-4 text-slate-600">
                          {new Date(o.created_at).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            hour: 'numeric',
                            minute: '2-digit',
                          })}
                        </td>
                        <td className="py-3 pr-4">
                          <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyles[o.status] ?? 'bg-slate-100 text-slate-700'}`}>
                            {o.status === 'paid' || o.status === 'completed' ? 'Completed' : o.status}
                          </span>
                        </td>
                        <td className="py-3 font-medium text-slate-900">${o.amount.toFixed(2)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-900">Overview</h3>
              <Link
                href={`/dashboard/customers/${customer.id}/edit`}
                className="text-sm font-medium text-primary-600 hover:text-primary-700 hover:underline"
              >
                Edit
              </Link>
            </div>
            <div className="space-y-3 text-sm">
              <div>
                <span className="text-slate-500 block mb-0.5">Address</span>
                <span className="text-slate-900 whitespace-pre-line block">{customer.addressDisplay ?? customer.address ?? '-'}</span>
              </div>
              <div>
                <span className="text-slate-500 block mb-0.5">Email Address</span>
                <span className="text-slate-900 block">{customer.email || '-'}</span>
              </div>
              <div>
                <span className="text-slate-500 block mb-0.5">Phone</span>
                <span className="text-slate-900 block">{customer.phone || '-'}</span>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-200">
              <button type="button" className="text-red-600 text-sm hover:underline">
                Delete Customer
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Tags</h3>
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
              placeholder="Enter tag name"
              className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 mb-2"
            />
            <div className="flex flex-wrap gap-2">
              {tags.map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700"
                >
                  {t}
                  <button type="button" onClick={() => removeTag(t)} className="text-slate-500 hover:text-slate-700">
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
        <Link
          href="/dashboard/customers"
          className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-primary-600 hover:bg-slate-50"
        >
          Cancel
        </Link>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save'}
        </button>
      </div>
    </div>
  )
}
