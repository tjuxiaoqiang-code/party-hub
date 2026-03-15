'use client'

import { useState } from 'react'
import { addListingQuestion } from '@/lib/actions/listing-questions'

interface Question {
  id: string
  question: string
  answer: string | null
  answered_at: string | null
  created_at: string
  user?: { full_name: string | null } | null
}

interface ProductDetailQuestionsProps {
  listingId: string
  questions: Question[]
}

export function ProductDetailQuestions({ listingId, questions }: ProductDetailQuestionsProps) {
  const [question, setQuestion] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!question.trim()) return
    setSubmitting(true)
    try {
      await addListingQuestion(listingId, question.trim())
      setQuestion('')
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to submit')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Questions about this product ({questions.length})
      </h2>

      {questions.length > 0 && (
        <div className="space-y-4 mb-6">
          {questions.map((q) => (
            <div key={q.id} className="p-4 rounded-lg border border-slate-200">
              <p className="font-medium text-slate-900">{q.question}</p>
              <p className="text-sm text-slate-500 mt-1">
                {q.user?.full_name ?? 'Anonymous'} · {new Date(q.created_at).toLocaleDateString()}
              </p>
              {q.answer && (
                <p className="mt-2 text-slate-600 pl-4 border-l-2 border-slate-200">{q.answer}</p>
              )}
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="max-w-xl">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Write your question here"
          className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500/20 mb-3"
        />
        <button
          type="submit"
          disabled={submitting || !question.trim()}
          className="rounded-lg bg-primary-500 px-6 py-2 font-medium text-white hover:bg-primary-600 disabled:opacity-50 transition"
        >
          {submitting ? 'Submitting...' : 'Submit Your Question'}
        </button>
      </form>
    </>
  )
}
