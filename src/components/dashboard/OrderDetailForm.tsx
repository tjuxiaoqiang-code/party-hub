'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { updateOrder } from '@/lib/actions/orders'

interface OrderDetailFormProps {
  order: {
    id: string
    order_number: string
    amount: number
    status: string
    fulfillment_status: string
    notes: string
    created_at: string
    customer: string
  }
}

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'paid', label: 'Paid' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'refunded', label: 'Refunded' },
]

const FULFILLMENT_OPTIONS = [
  { value: 'ready', label: 'Ready' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'received', label: 'Received' },
]

export function OrderDetailForm({ order }: OrderDetailFormProps) {
  const router = useRouter()
  const [amount, setAmount] = useState(String(order.amount))
  const [status, setStatus] = useState(order.status)
  const [fulfillmentStatus, setFulfillmentStatus] = useState(order.fulfillment_status)
  const [notes, setNotes] = useState(order.notes)
  const [showSaveConfirm, setShowSaveConfirm] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const handleSave = async () => {
    setIsSaving(true)
    const result = await updateOrder(order.id, {
      amount: parseFloat(amount) || undefined,
      status,
      fulfillment_status: fulfillmentStatus,
      notes: notes ?? '',
    })
    setIsSaving(false)
    setShowSaveConfirm(false)
    if (result?.error) {
      console.error(result.error)
      return
    }
    router.push('/dashboard/orders')
    router.refresh()
  }

  const handleCancel = () => {
    router.push('/dashboard/orders')
  }

  const formatDate = (d: string) => {
    return new Date(d).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    })
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
      <div className="space-y-4 max-w-xl">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Order Number</label>
          <input
            type="text"
            value={order.order_number}
            disabled
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-500 bg-slate-50"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Amount ($)</label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Payment Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Order Status</label>
          <select
            value={fulfillmentStatus}
            onChange={(e) => setFulfillmentStatus(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
          >
            {FULFILLMENT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Customer</label>
          <input
            type="text"
            value={order.customer}
            disabled
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-500 bg-slate-50"
          />
          <p className="text-xs text-slate-500 mt-1">Customer cannot be changed</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
          <input
            type="text"
            value={formatDate(order.created_at)}
            disabled
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-500 bg-slate-50"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Notes</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={4}
            placeholder="Add notes..."
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 resize-none"
          />
        </div>
      </div>

      <div className="flex gap-3 mt-8 pt-6 border-t border-slate-200">
        <button
          type="button"
          onClick={handleCancel}
          className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => setShowSaveConfirm(true)}
          className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700"
        >
          Save
        </button>
      </div>

      {/* Save confirmation modal */}
      {showSaveConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-md mx-4 p-6 relative">
            <button
              type="button"
              onClick={() => setShowSaveConfirm(false)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Save Changes</h3>
            <p className="text-slate-700 mb-6">Are you sure you want to save the changes?</p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowSaveConfirm(false)}
                className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-900"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving}
                className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:opacity-50"
              >
                {isSaving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
