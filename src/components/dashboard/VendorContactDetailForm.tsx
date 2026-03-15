'use client'

import Link from 'next/link'

interface VendorContactDetailFormProps {
  contact: {
    id: string
    first_name: string
    last_name: string
    email: string | null
    phone: string | null
    address: string | null
    apartment: string | null
    city: string | null
    country: string | null
    postal_code: string | null
    notes: string | null
  }
}

export function VendorContactDetailForm({ contact }: VendorContactDetailFormProps) {
  const initial = (contact.first_name?.charAt(0) || '?').toUpperCase()
  const addressParts = [contact.address, contact.apartment, contact.city, contact.postal_code, contact.country].filter(Boolean)
  const addressDisplay = addressParts.length > 0 ? addressParts.join('\n') : '-'

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link href="/dashboard/customers" className="text-sm text-slate-600 hover:text-slate-900">
          ← Back
        </Link>
      </div>

      <h1 className="text-2xl font-bold text-slate-900">Contact Information</h1>

      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 text-2xl font-bold">
            {initial}
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              {contact.first_name} {contact.last_name}
            </h2>
            <p className="text-slate-600">{contact.email || '-'}</p>
            <p className="text-slate-600">{contact.phone || '-'}</p>
            <p className="text-slate-600">
              {[contact.city, contact.country].filter(Boolean).join(', ') || '-'}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-900">Overview</h3>
          <Link
            href={`/dashboard/customers/contact/${contact.id}/edit`}
            className="text-sm font-medium text-primary-600 hover:text-primary-700 hover:underline"
          >
            Edit
          </Link>
        </div>
        <div className="space-y-3 text-sm">
          <div>
            <span className="text-slate-500 block mb-0.5">Address</span>
            <span className="text-slate-900 whitespace-pre-line block">{addressDisplay}</span>
          </div>
          <div>
            <span className="text-slate-500 block mb-0.5">Email Address</span>
            <span className="text-slate-900 block">{contact.email || '-'}</span>
          </div>
          <div>
            <span className="text-slate-500 block mb-0.5">Phone</span>
            <span className="text-slate-900 block">{contact.phone || '-'}</span>
          </div>
        </div>
        <div className="mt-4 pt-3 border-t border-slate-200">
          <button type="button" className="text-red-600 text-sm hover:underline">
            Delete Customer
          </button>
        </div>
      </div>

      {contact.notes && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Notes</h3>
          <p className="text-slate-600 whitespace-pre-wrap">{contact.notes}</p>
        </div>
      )}

      <Link
        href="/dashboard/customers"
        className="inline-block rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        ← Back to Customers
      </Link>
    </div>
  )
}
