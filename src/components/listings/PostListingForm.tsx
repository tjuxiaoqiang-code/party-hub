'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createListing } from '@/lib/actions/listings'
import { CATEGORIES, CONDITION_LABELS } from '@/types/database'

const defaultCategories = CATEGORIES.map((c) => ({ id: c.id, name: c.name, icon: c.icon }))

interface PostListingFormProps {
  categories?: { id: string; name: string; icon: string | null }[]
}

export function PostListingForm({ categories = defaultCategories }: PostListingFormProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const categoryFromUrl = searchParams.get('category')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [categoryId, setCategoryId] = useState(categoryFromUrl || categories[0]?.id || 'birthday')

  useEffect(() => {
    if (categoryFromUrl && categories.some((c) => c.id === categoryFromUrl)) {
      setCategoryId(categoryFromUrl)
    }
  }, [categoryFromUrl, categories])
  const [location, setLocation] = useState('')
  const [condition, setCondition] = useState<'new' | 'used'>('used')
  const [files, setFiles] = useState<File[]>([])

  const uploadPhotos = async (): Promise<string[]> => {
    const urls: string[] = []
    for (const file of files) {
      const form = new FormData()
      form.append('file', file)
      const res = await fetch('/api/upload', { method: 'POST', body: form })
      if (!res.ok) throw new Error('Upload failed')
      const data = await res.json()
      urls.push(data.url)
    }
    return urls
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const photoUrls = files.length ? await uploadPhotos() : undefined
      const id = await createListing({
        title,
        description,
        price: parseFloat(price),
        category_id: categoryId,
        location,
        condition,
        photoUrls,
      })
      router.push(`/marketplace/${id}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create listing')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="title" className="block text-sm font-medium text-slate-700 mb-1">
          Title *
        </label>
        <input
          id="title"
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Wedding balloon arch kit"
          className="w-full rounded-lg border border-slate-300 px-4 py-3 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
        />
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-slate-700 mb-1">
          Description
        </label>
        <textarea
          id="description"
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Condition, what's included, pick-up details..."
          className="w-full rounded-lg border border-slate-300 px-4 py-3 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none resize-none"
        />
      </div>

      <div>
        <label htmlFor="price" className="block text-sm font-medium text-slate-700 mb-1">
          Price (USD) *
        </label>
        <input
          id="price"
          type="number"
          required
          min="0"
          step="0.01"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-4 py-3 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Category *</label>
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-4 py-3 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.icon} {c.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">Condition *</label>
        <div className="flex gap-4">
          {(['new', 'used'] as const).map((c) => (
            <label key={c} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="condition"
                checked={condition === c}
                onChange={() => setCondition(c)}
                className="text-primary-600 focus:ring-primary-500"
              />
              <span>{CONDITION_LABELS[c]}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="location" className="block text-sm font-medium text-slate-700 mb-1">
          Location *
        </label>
        <input
          id="location"
          type="text"
          required
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="e.g. New York, NY"
          className="w-full rounded-lg border border-slate-300 px-4 py-3 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Photos</label>
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
          className="w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-primary-50 file:text-primary-700"
        />
        {files.length > 0 && (
          <p className="mt-1 text-sm text-slate-500">{files.length} file(s) selected</p>
        )}
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-primary-600 py-3 font-medium text-white hover:bg-primary-700 disabled:opacity-50 transition"
      >
        {loading ? 'Posting...' : 'Post listing'}
      </button>
    </form>
  )
}
