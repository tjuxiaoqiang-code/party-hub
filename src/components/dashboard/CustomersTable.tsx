'use client'

import Image from 'next/image'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'

export interface CustomerRow {
  id: string
  full_name: string
  avatar_url: string | null
  location: string | null
  orders: number
  spent: number
}

interface CustomersTableProps {
  customers: CustomerRow[]
  page: number
  totalPages: number
  totalCount: number
  pageSize: number
}

export function CustomersTable({ customers, page, totalPages, totalCount }: CustomersTableProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [selected, setSelected] = useState<Set<string>>(new Set())

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleSelectAll = () => {
    if (selected.size === customers.length) setSelected(new Set())
    else setSelected(new Set(customers.map((c) => c.id)))
  }

  const goToPage = (p: number) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('page', String(p))
    router.push(`/dashboard/customers?${params.toString()}`)
  }

  const tab = searchParams.get('tab') ?? 'all'
  const setTab = (t: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('tab', t)
    params.delete('page')
    router.push(`/dashboard/customers?${params.toString()}`)
  }

  const initial = (name: string) => (name?.trim().charAt(0) || '?').toUpperCase()

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
      <div className="p-4 border-b border-slate-200">
        <div className="flex flex-wrap gap-2 mb-4">
          {[
            { id: 'all', label: 'All Customers' },
            { id: 'new', label: 'New Customers' },
            { id: 'europe', label: 'From Europe' },
            { id: 'returning', label: 'Returning Customers' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                tab === t.id ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
            defaultValue={searchParams.get('filter') ?? 'all'}
            onChange={(e) => {
              const params = new URLSearchParams(searchParams.toString())
              params.set('filter', e.target.value)
              params.delete('page')
              router.push(`/dashboard/customers?${params.toString()}`)
            }}
          >
            <option value="all">Filter</option>
            <option value="top_spenders">Top Spenders</option>
            <option value="most_orders">Most Orders</option>
          </select>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const q = (e.currentTarget.elements.namedItem('q') as HTMLInputElement)?.value
              const params = new URLSearchParams(searchParams.toString())
              if (q) params.set('q', q)
              else params.delete('q')
              params.delete('page')
              router.push(`/dashboard/customers?${params.toString()}`)
            }}
            className="flex-1 min-w-[200px] flex"
          >
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </span>
              <input
                name="q"
                type="search"
                placeholder="Q Search..."
                defaultValue={searchParams.get('q') ?? ''}
                className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
              />
            </div>
          </form>
          <span
            className="p-2 rounded-lg text-slate-300 cursor-not-allowed inline-block"
            title="Select to edit"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
          </span>
          <span
            className="p-2 rounded-lg text-slate-300 cursor-not-allowed inline-block"
            title="Select to delete"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="text-left p-4">
                <input
                  type="checkbox"
                  checked={selected.size === customers.length && customers.length > 0}
                  onChange={toggleSelectAll}
                  className="rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                />
              </th>
              <th className="text-left p-4 font-medium text-slate-700">Name</th>
              <th className="text-left p-4 font-medium text-slate-700">Location</th>
              <th className="text-left p-4 font-medium text-slate-700">Orders</th>
              <th className="text-left p-4 font-medium text-slate-700">Spent</th>
            </tr>
          </thead>
          <tbody>
            {customers.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-slate-500">
                  No customers found.
                </td>
              </tr>
            ) : (
              customers.map((c) => (
                <tr
                  key={c.id}
                  onClick={() => router.push(c.id.startsWith('vc-') ? `/dashboard/customers/contact/${c.id.slice(3)}` : `/dashboard/customers/${c.id}`)}
                  className="border-t border-slate-100 hover:bg-slate-50/50 cursor-pointer"
                >
                  <td className="p-4" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={selected.has(c.id)}
                      onChange={() => toggleSelect(c.id)}
                      className="rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                    />
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-semibold shrink-0 overflow-hidden">
                        {c.avatar_url ? (
                          <Image src={c.avatar_url} alt="" width={40} height={40} className="w-full h-full object-cover" />
                        ) : (
                          initial(c.full_name ?? '')
                        )}
                      </div>
                      <span className="font-medium text-slate-900">{c.full_name ?? 'Unknown'}</span>
                    </div>
                  </td>
                  <td className="p-4 text-slate-600">{c.location ?? '-'}</td>
                  <td className="p-4 text-slate-900">{c.orders}</td>
                  <td className="p-4 font-medium text-slate-900">${c.spent.toFixed(2)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 p-4 border-t border-slate-200">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => goToPage(page - 1)}
            disabled={page <= 1}
            className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7 7-7-7" />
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
          {totalPages > 7 && <span className="px-2 text-slate-500">...</span>}
          {totalPages > 7 && (
            <button
              type="button"
              onClick={() => goToPage(totalPages)}
              className={`min-w-[36px] h-9 rounded-lg text-sm font-medium ${page === totalPages ? 'bg-primary-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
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
        <div className="text-sm text-slate-600">{totalCount} Results</div>
      </div>
    </div>
  )
}
