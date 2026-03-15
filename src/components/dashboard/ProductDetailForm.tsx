'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { updateListing } from '@/lib/actions/listings'
import { CATEGORIES, CONDITION_LABELS } from '@/types/database'

interface ProductDetailFormProps {
  product: {
    id: string
    title: string
    description: string | null
    price: number
    category_id: string
    location: string
    condition: 'new' | 'used'
    inventory: number
    color: string | null
    product_type: string | null
    sizes?: string | null
    listing_photos: { url: string; sort_order: number }[]
  }
}

export function ProductDetailForm({ product }: ProductDetailFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [title, setTitle] = useState(product.title)
  const [description, setDescription] = useState(product.description ?? '')
  const [price, setPrice] = useState(String(product.price))
  const [discountPrice, setDiscountPrice] = useState('')
  const [categoryId, setCategoryId] = useState(product.category_id)
  const [location, setLocation] = useState(product.location)
  const [condition, setCondition] = useState<'new' | 'used'>(product.condition)
  const [inventory, setInventory] = useState(String(product.inventory))
  const [color, setColor] = useState(product.color ?? '')
  const [productType, setProductType] = useState(product.product_type ?? '')
  const [hasMultipleOptions, setHasMultipleOptions] = useState(true)
  const [sizeChips, setSizeChips] = useState<string[]>(
    product.sizes ? product.sizes.split(',').filter(Boolean) : ['S', 'M', 'L', 'XL', 'XXL']
  )
  const [addSizeValue, setAddSizeValue] = useState('')
  const [weight, setWeight] = useState('')
  const [country, setCountry] = useState('')
  const [isDigital, setIsDigital] = useState(false)
  const [addTax, setAddTax] = useState(false)
  const [selectedCategories, setSelectedCategories] = useState<Set<string>>(new Set([product.category_id]))
  const [tags, setTags] = useState<string[]>(['T-Shirt', 'Men Clothes', 'Summer Collection'])
  const [tagInput, setTagInput] = useState('')
  const [seoTitle, setSeoTitle] = useState('')
  const [seoDescription, setSeoDescription] = useState('')
  const [photoUrls, setPhotoUrls] = useState<string[]>(
    (product.listing_photos ?? []).sort((a, b) => a.sort_order - b.sort_order).map((p) => p.url)
  )
  const [files, setFiles] = useState<File[]>([])

  const toggleCategory = (id: string) => {
    setSelectedCategories((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const addTag = () => {
    const t = tagInput.trim()
    if (t && !tags.includes(t)) {
      setTags((prev) => [...prev, t])
      setTagInput('')
    }
  }

  const removeTag = (t: string) => setTags((prev) => prev.filter((x) => x !== t))

  const addSize = () => {
    const s = addSizeValue.trim().toUpperCase()
    if (s && !sizeChips.includes(s)) {
      setSizeChips((prev) => [...prev, s])
      setAddSizeValue('')
    }
  }

  const removeSize = (s: string) => setSizeChips((prev) => prev.filter((x) => x !== s))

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
      let urls = [...photoUrls]
      if (files.length) {
        const newUrls = await uploadPhotos()
        urls = [...urls, ...newUrls]
      }
      const primaryCategory = selectedCategories.size > 0 ? [...selectedCategories][0] : product.category_id
      await updateListing(product.id, {
        title,
        description: description || undefined,
        price: parseFloat(price) || 0,
        category_id: primaryCategory,
        location,
        condition,
        inventory: parseInt(inventory, 10) || 0,
        color: color || undefined,
        product_type: productType || undefined,
        sizes: hasMultipleOptions && sizeChips.length > 0 ? sizeChips.join(',') : undefined,
        photoUrls: urls.length ? urls : undefined,
      })
      router.push('/dashboard/products')
      router.refresh()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save')
    } finally {
      setLoading(false)
    }
  }

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    const f = Array.from(e.dataTransfer.files).filter((x) => x.type.startsWith('image/'))
    setFiles((prev) => [...prev, ...f])
  }, [])

  const onDragOver = useCallback((e: React.DragEvent) => e.preventDefault(), [])

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = Array.from(e.target.files ?? [])
    setFiles((prev) => [...prev, ...f])
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="flex items-center justify-between">
        <Link href="/dashboard/products" className="text-sm text-slate-600 hover:text-slate-900">
          ← Back
        </Link>
        <div className="flex gap-3">
          <Link
            href="/dashboard/products"
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
          {error}
        </div>
      )}

      <h1 className="text-2xl font-bold text-slate-900">Edit Product</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column - main form */}
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Information</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Product Name</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Summer T-Shirt"
                  className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Product Type</label>
                <input
                  type="text"
                  value={productType}
                  onChange={(e) => setProductType(e.target.value)}
                  placeholder="e.g. T-Shirt, Hoodie"
                  className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Color</label>
                <input
                  type="text"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  placeholder="e.g. Black, White"
                  className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Inventory</label>
                <input
                  type="number"
                  min="0"
                  value={inventory}
                  onChange={(e) => setInventory(e.target.value)}
                  placeholder="Stock quantity"
                  className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. New York, NY"
                  className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Condition</label>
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
                      <span className="text-sm">{CONDITION_LABELS[c]}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Product Description</label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Product description"
                  className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 resize-none"
                />
              </div>
            </div>
          </section>

          <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Images</h2>
            <div
              onDrop={onDrop}
              onDragOver={onDragOver}
              className="border-2 border-dashed border-slate-200 rounded-xl p-8 text-center hover:border-primary-300 transition"
            >
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={onFileChange}
                id="product-images"
                className="hidden"
              />
              <label htmlFor="product-images" className="cursor-pointer">
                <button
                  type="button"
                  onClick={() => document.getElementById('product-images')?.click()}
                  className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
                >
                  Add File
                </button>
              </label>
              <p className="mt-2 text-sm text-slate-500">Or drag and drop files</p>
              {(photoUrls.length > 0 || files.length > 0) && (
                <div className="mt-4 flex flex-wrap gap-2 justify-center">
                  {photoUrls.map((url) => (
                    <div key={url} className="relative w-16 h-16 rounded-lg overflow-hidden bg-slate-100">
                      <Image src={url} alt="" fill className="object-cover" sizes="64px" />
                    </div>
                  ))}
                  {files.map((f, i) => (
                    <div key={i} className="w-16 h-16 rounded-lg bg-slate-100 flex items-center justify-center text-xs text-slate-500 truncate px-1">
                      {f.name}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Price</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Product Price</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="Enter price"
                  className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Discount Price</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={discountPrice}
                  onChange={(e) => setDiscountPrice(e.target.value)}
                  placeholder="Price at Discount"
                  className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                />
              </div>
            </div>
            <label className="mt-4 flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={addTax}
                onChange={(e) => setAddTax(e.target.checked)}
                className="rounded border-slate-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm text-slate-700">Add tax for this product</span>
            </label>
          </section>

          <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Different Options</h2>
            <label className="flex items-center gap-2 cursor-pointer mb-4">
              <input
                type="checkbox"
                checked={hasMultipleOptions}
                onChange={(e) => setHasMultipleOptions(e.target.checked)}
                className="rounded border-slate-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm text-slate-700">This product has multiple options</span>
            </label>
            {hasMultipleOptions && (
              <div>
                <p className="text-sm font-medium text-slate-700 mb-2">Option 1: Size</p>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={addSizeValue}
                    onChange={(e) => setAddSizeValue(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSize())}
                    placeholder="Add size"
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm w-24 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                  />
                  <button type="button" onClick={addSize} className="text-sm text-primary-600 hover:text-primary-700">
                    Add
                  </button>
                  {sizeChips.map((s) => (
                    <span
                      key={s}
                      className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700"
                    >
                      {s}
                      <button type="button" onClick={() => removeSize(s)} className="text-slate-500 hover:text-slate-700">
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <Link href="#" className="mt-2 inline-block text-sm text-primary-600 hover:text-primary-700">
                  Add More
                </Link>
              </div>
            )}
          </section>

          <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Shipping</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Weight</label>
                <input
                  type="text"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder="Enter Weight"
                  className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Country</label>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                >
                  <option value="">Select Country</option>
                  <option value="US">United States</option>
                  <option value="CN">China</option>
                  <option value="UK">United Kingdom</option>
                </select>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isDigital}
                  onChange={(e) => setIsDigital(e.target.checked)}
                  className="rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-slate-700">This is digital item</span>
              </label>
            </div>
          </section>
        </div>

        {/* Right column - meta */}
        <div className="space-y-6">
          <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Categories</h2>
            <div className="space-y-2">
              {CATEGORIES.map((c) => (
                <label key={c.id} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedCategories.has(c.id)}
                    onChange={() => toggleCategory(c.id)}
                    className="rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="text-sm text-slate-700">{c.name}</span>
                </label>
              ))}
            </div>
            <Link href="#" className="mt-2 inline-block text-sm text-primary-600 hover:text-primary-700">
              Create New
            </Link>
          </section>

          <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Tags</h2>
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
          </section>

          <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">SEO Settings</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                <input
                  type="text"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={seoDescription}
                  onChange={(e) => setSeoDescription(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 resize-none"
                />
              </div>
            </div>
          </section>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
        <Link
          href="/dashboard/products"
          className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50"
        >
          {loading ? 'Saving...' : 'Save'}
        </button>
      </div>
    </form>
  )
}
