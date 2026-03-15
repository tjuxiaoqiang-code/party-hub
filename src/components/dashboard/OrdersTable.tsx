'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { deleteOrders } from '@/lib/actions/orders'

export interface OrderRow {
  id: string
  order_number: string
  amount: number
  payment_status: 'paid' | 'pending'
  order_status: 'ready' | 'shipped' | 'received'
  created_at: string
  customer: string
}

interface OrdersTableProps {
  orders: OrderRow[]
  page: number
  totalPages: number
  totalCount: number
  pageSize: number
}

const paymentStyles: Record<string, string> = {
  paid: 'bg-green-100 text-green-800',
  pending: 'bg-slate-100 text-slate-600',
}

const orderStatusStyles: Record<string, string> = {
  ready: 'bg-amber-100 text-amber-800',
  shipped: 'bg-indigo-100 text-indigo-800',
  received: 'bg-purple-100 text-purple-800',
}

export function OrdersTable({ orders, page, totalPages, totalCount }: OrdersTableProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [showDeleteSuccess, setShowDeleteSuccess] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleSelectAll = () => {
    if (selected.size === orders.length) setSelected(new Set())
    else setSelected(new Set(orders.map((o) => o.id)))
  }

  const goToPage = (p: number) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('page', String(p))
    router.push(`/dashboard/orders?${params.toString()}`)
  }

  const formatDate = (d: string) => {
    const date = new Date(d)
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    })
  }

  const handleDeleteClick = () => {
    if (selected.size === 0) return
    setShowDeleteConfirm(true)
  }

  const handleConfirmDelete = async () => {
    if (selected.size === 0) return
    setIsDeleting(true)
    const result = await deleteOrders([...selected])
    setIsDeleting(false)
    setShowDeleteConfirm(false)
    setSelected(new Set())
    if (result?.error) {
      console.error(result.error)
      return
    }
    setShowDeleteSuccess(true)
    router.refresh()
  }

  const handleCancelDelete = () => {
    setShowDeleteConfirm(false)
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
      {/* Filter & Search bar */}
      <div className="flex flex-wrap items-center gap-3 p-4 border-b border-slate-200">
        <select
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
          defaultValue={searchParams.get('filter') ?? 'all'}
          onChange={(e) => {
            const params = new URLSearchParams(searchParams.toString())
            params.set('filter', e.target.value)
            params.delete('page')
            router.push(`/dashboard/orders?${params.toString()}`)
          }}
        >
          <option value="all">All</option>
          <option value="paid">Payment: Paid</option>
          <option value="pending">Payment: Pending</option>
          <option value="ready">Status: Ready</option>
          <option value="shipped">Status: Shipped</option>
          <option value="received">Status: Received</option>
        </select>
        <form onSubmit={(e) => { e.preventDefault(); const q = (e.currentTarget.elements.namedItem('q') as HTMLInputElement)?.value; const params = new URLSearchParams(searchParams.toString()); if (q) params.set('q', q); else params.delete('q'); params.delete('page'); router.push(`/dashboard/orders?${params.toString()}`); }} className="flex-1 min-w-[200px] flex">
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </span>
            <input
              name="q"
              type="search"
              placeholder="Search..."
              defaultValue={searchParams.get('q') ?? ''}
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
            />
          </div>
        </form>
        <button
          type="button"
          onClick={() => {
            if (selected.size > 0) {
              const firstId = [...selected][0]
              router.push(`/dashboard/orders/${firstId}`)
            }
          }}
          disabled={selected.size === 0}
          className="p-2 text-slate-500 hover:text-slate-700 rounded-lg hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
          title="Edit"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
          </svg>
        </button>
        <button
          type="button"
          onClick={handleDeleteClick}
          disabled={selected.size === 0}
          className="p-2 text-slate-500 hover:text-red-600 rounded-lg hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
          title="Delete"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="text-left p-4">
                <input
                  type="checkbox"
                  checked={selected.size === orders.length && orders.length > 0}
                  onChange={toggleSelectAll}
                  className="rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                />
              </th>
              <th className="text-left p-4 font-medium text-slate-700">Order</th>
              <th className="text-left p-4 font-medium text-slate-700">Date</th>
              <th className="text-left p-4 font-medium text-slate-700">Customer</th>
              <th className="text-left p-4 font-medium text-slate-700">Payment status</th>
              <th className="text-left p-4 font-medium text-slate-700">Order Status</th>
              <th className="text-left p-4 font-medium text-slate-700">Total</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-slate-500">
                  No orders found.
                </td>
              </tr>
            ) : (
              orders.map((o) => (
                <tr
                  key={o.id}
                  onClick={() => router.push(`/dashboard/orders/${o.id}`)}
                  className="border-t border-slate-100 hover:bg-slate-50/50 cursor-pointer"
                >
                  <td className="p-4" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={selected.has(o.id)}
                      onChange={() => toggleSelect(o.id)}
                      className="rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                    />
                  </td>
                  <td className="p-4 font-mono font-medium text-slate-900">{o.order_number}</td>
                  <td className="p-4 text-slate-600">{formatDate(o.created_at)}</td>
                  <td className="p-4 text-slate-900">{o.customer}</td>
                  <td className="p-4">
                    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${paymentStyles[o.payment_status] ?? 'bg-slate-100 text-slate-600'}`}>
                      {o.payment_status === 'paid' ? 'Paid' : 'Pending'}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${orderStatusStyles[o.order_status] ?? 'bg-slate-100 text-slate-600'}`}>
                      {o.order_status}
                    </span>
                  </td>
                  <td className="p-4 font-medium text-slate-900">${o.amount.toFixed(2)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 border-t border-slate-200">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => goToPage(page - 1)}
            disabled={page <= 1}
            className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          {Array.from({ length: Math.min(7, totalPages) }, (_, i) => {
            let p: number
            if (totalPages <= 7) p = i + 1
            else if (page <= 4) p = i + 1
            else if (page >= totalPages - 3) p = totalPages - 6 + i
            else p = page - 3 + i
            return (
              <button
                key={p}
                type="button"
                onClick={() => goToPage(p)}
                className={`min-w-[36px] h-9 rounded-lg text-sm font-medium transition ${
                  p === page ? 'bg-primary-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {p}
              </button>
            )
          })}
          {totalPages > 7 && (
            <span className="px-2 text-slate-500">...</span>
          )}
          {totalPages > 7 && (
            <button
              type="button"
              onClick={() => goToPage(totalPages)}
              className={`min-w-[36px] h-9 rounded-lg text-sm font-medium ${
                page === totalPages ? 'bg-primary-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {totalPages}
            </button>
          )}
          <button
            type="button"
            onClick={() => goToPage(page + 1)}
            disabled={page >= totalPages}
            className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
        <div className="text-sm text-slate-600">
          {totalCount} Results
        </div>
      </div>

      {/* Delete confirmation modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-md mx-4 p-6 relative">
            <button
              type="button"
              onClick={handleCancelDelete}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Delete Items</h3>
            <p className="text-slate-700 mb-6">
              Are you sure you want to delete {selected.size} selected items?
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={handleCancelDelete}
                className="px-4 py-2 text-sm font-medium text-red-600 hover:text-red-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete success modal */}
      {showDeleteSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-sm mx-4 p-8 relative text-center">
            <button
              type="button"
              onClick={() => setShowDeleteSuccess(false)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary-100 flex items-center justify-center">
              <svg className="w-8 h-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="text-lg font-bold text-slate-900">Delete Successful</p>
          </div>
        </div>
      )}
    </div>
  )
}
