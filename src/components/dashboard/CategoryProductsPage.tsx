'use client'

import { useState, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { updateCategory } from '@/lib/actions/categories'
import { deleteListings } from '@/lib/actions/listings'

interface ProductRow {
  id: string
  title: string
  image_url: string | null
}

interface CategoryProductsPageProps {
  category: {
    id: string
    name: string
    slug: string
    icon: string | null
    image_url: string | null
    visible: boolean
  }
  products: ProductRow[]
}

export function CategoryProductsPage({ category, products }: CategoryProductsPageProps) {
  const router = useRouter()
  const [name, setName] = useState(category.name)
  const [imageUrl, setImageUrl] = useState(category.image_url ?? '')
  const [visible, setVisible] = useState(category.visible ?? true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)

  const handleSave = async (e?: React.FormEvent) => {
    e?.preventDefault()
    setError(null)
    setSaving(true)
    try {
      await updateCategory(category.id, { name, image_url: imageUrl || undefined, visible })
      router.refresh()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this product?')) return
    setDeleting(id)
    try {
      await deleteListings([id])
      router.refresh()
    } finally {
      setDeleting(null)
    }
  }

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    const f = e.dataTransfer.files[0]
    if (f?.type.startsWith('image/')) {
      const formData = new FormData()
      formData.append('file', f)
      fetch('/api/upload', { method: 'POST', body: formData })
        .then((r) => r.json())
        .then((d) => d.url && setImageUrl(d.url))
    }
  }, [])

  const onDragOver = useCallback((e: React.DragEvent) => e.preventDefault(), [])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link href="/dashboard/categories" className="text-sm text-slate-600 hover:text-slate-900">
          ← Back
        </Link>
        <div className="flex gap-3">
          <Link
            href="/dashboard/categories"
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Product list */}
        <div className="lg:col-span-2 space-y-4">
          <h1 className="text-2xl font-bold text-slate-900">{category.name}</h1>
          <p className="text-slate-600">Products {products.length}</p>

          <div className="space-y-2">
            {products.length === 0 ? (
              <p className="text-slate-500 py-8 text-center">No products in this category yet.</p>
            ) : (
              products.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-4 bg-white rounded-lg border border-slate-200 p-3 hover:bg-slate-50/50"
                >
                  <div className="w-14 h-14 rounded-lg bg-slate-100 overflow-hidden shrink-0">
                    {p.image_url ? (
                      <Image src={p.image_url} alt="" width={56} height={56} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400 text-lg">📦</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-900 truncate">{p.title}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      href={`/dashboard/products/${p.id}`}
                      className="p-2 text-slate-500 hover:text-slate-700 rounded-lg hover:bg-slate-100"
                      title="Edit"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id)}
                      disabled={deleting === p.id}
                      className="p-2 text-slate-500 hover:text-red-600 rounded-lg hover:bg-red-50 disabled:opacity-50"
                      title="Delete"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <Link
            href={`/post?category=${category.id}`}
            className="flex items-center justify-center gap-2 w-full py-4 rounded-lg border-2 border-dashed border-slate-200 text-slate-600 hover:border-primary-300 hover:text-primary-600 hover:bg-primary-50/30 transition"
          >
            <span className="text-xl">+</span>
            <span className="font-medium">Add Product</span>
          </Link>
        </div>

        {/* Right: Category editor */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm sticky top-4">
            {error && (
              <div className="mb-4 rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
                {error}
              </div>
            )}

            <h2 className="text-lg font-semibold text-slate-900 mb-4">Category Visibility</h2>
            <label className="flex items-center justify-between cursor-pointer mb-6">
              <span className="text-sm text-slate-700">Visible on site</span>
              <button
                type="button"
                role="switch"
                aria-checked={visible}
                onClick={() => setVisible(!visible)}
                className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors ${
                  visible ? 'bg-primary-600' : 'bg-slate-200'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 rounded-full bg-white shadow transform transition-transform ${
                    visible ? 'translate-x-5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </label>

            <h2 className="text-lg font-semibold text-slate-900 mb-4">Category Info</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Category Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Image</label>
                <div
                  onDrop={onDrop}
                  onDragOver={onDragOver}
                  className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center"
                >
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const f = e.target.files?.[0]
                      if (f) {
                        const formData = new FormData()
                        formData.append('file', f)
                        fetch('/api/upload', { method: 'POST', body: formData })
                          .then((r) => r.json())
                          .then((d) => d.url && setImageUrl(d.url))
                      }
                    }}
                    id="cat-image"
                    className="hidden"
                  />
                  <label htmlFor="cat-image" className="cursor-pointer">
                    <button
                      type="button"
                      onClick={() => document.getElementById('cat-image')?.click()}
                      className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
                    >
                      Add File
                    </button>
                  </label>
                  <p className="mt-2 text-sm text-slate-500">Or drag and drop files</p>
                  {imageUrl && (
                    <div className="mt-3 relative w-full h-24 rounded-lg overflow-hidden bg-slate-100">
                      <Image src={imageUrl} alt="" fill className="object-cover" sizes="200px" />
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6 pt-4 border-t border-slate-100">
              <Link
                href="/dashboard/categories"
                className="flex-1 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 text-center"
              >
                Cancel
              </Link>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="flex-1 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
