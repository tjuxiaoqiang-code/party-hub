import Link from 'next/link'
import type { Metadata } from 'next'
import { PARTY_SHARE_ARTICLES } from '@/data/party-share-articles'
import { ArticleCard } from '@/components/partyshare/ArticleCard'

export const metadata: Metadata = {
  title: 'Party Share',
  description: 'Browse party tips, inspiration, and community stories.',
}

export default function PartySharePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <nav className="text-sm text-slate-500 mb-2">
        <Link href="/" className="hover:text-primary-600 transition">Home</Link>
        <span className="mx-1">/</span>
        <span className="text-slate-700">Page</span>
      </nav>
      <h1 className="text-3xl font-bold text-slate-900 mb-8">Party Share</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {PARTY_SHARE_ARTICLES.map((article) => (
          <ArticleCard key={article.id} article={article} />
        ))}
      </div>
    </div>
  )
}
