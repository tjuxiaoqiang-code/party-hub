'use client'

import { useState } from 'react'
import Image from 'next/image'
import { addListingReview } from '@/lib/actions/order-reviews'

interface Review {
  id: string
  rating: number
  comment: string | null
  created_at: string
  user?: { full_name: string | null; avatar_url: string | null } | null
}

interface ProductDetailReviewsProps {
  listingId: string
  productTitle: string
  reviews: Review[]
  canAddReview: boolean
}

export function ProductDetailReviews({ listingId, productTitle, reviews, canAddReview }: ProductDetailReviewsProps) {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (rating < 1 || rating > 5) return
    setSubmitting(true)
    try {
      await addListingReview(listingId, rating, comment)
      setRating(0)
      setComment('')
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to submit')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        {reviews.length} Review{reviews.length !== 1 ? 's' : ''} for {productTitle}
      </h2>

      <div className="space-y-4 mb-8">
        {reviews.map((r) => (
          <div key={r.id} className="flex gap-4 p-4 rounded-lg border border-slate-200">
            <div className="w-10 h-10 rounded-full bg-slate-200 shrink-0 overflow-hidden">
              {r.user?.avatar_url ? (
                <Image src={r.user.avatar_url} alt="" width={40} height={40} className="object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-500 text-sm">
                  {(r.user?.full_name ?? '?')[0]}
                </div>
              )}
            </div>
            <div>
              <p className="font-medium text-slate-900">{r.user?.full_name ?? 'Anonymous'}</p>
              <p className="text-sm text-slate-500">{new Date(r.created_at).toLocaleDateString()}</p>
              <div className="flex text-amber-400 mt-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <svg key={s} className="w-4 h-4" fill={s <= r.rating ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              {r.comment && <p className="mt-2 text-slate-600">{r.comment}</p>}
            </div>
          </div>
        ))}
      </div>

      {canAddReview && (
        <form onSubmit={handleSubmit} className="space-y-4 max-w-xl">
          <h3 className="font-semibold text-slate-900">Add a Review</h3>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Your Rating</label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setRating(s)}
                  className={`p-1 ${rating >= s ? 'text-amber-400' : 'text-slate-300'}`}
                >
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Your Review</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
              className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500/20"
              placeholder="Write your review..."
            />
          </div>
          <button
            type="submit"
            disabled={submitting || rating < 1}
            className="rounded-lg bg-primary-500 px-6 py-2 font-medium text-white hover:bg-primary-600 disabled:opacity-50 transition"
          >
            {submitting ? 'Submitting...' : 'Submit'}
          </button>
        </form>
      )}
    </>
  )
}
