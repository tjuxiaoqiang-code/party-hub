import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { PARTY_SHARE_ARTICLES } from '@/data/party-share-articles'

type PageProps = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params
  const article = PARTY_SHARE_ARTICLES.find((a) => a.id === id)
  if (!article) return { title: 'Article Not Found' }
  return { title: article.title, description: article.title }
}

export default async function PartyShareArticlePage({ params }: PageProps) {
  const { id } = await params
  const article = PARTY_SHARE_ARTICLES.find((a) => a.id === id)
  if (!article) notFound()

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <nav className="text-sm text-slate-500 mb-4">
        <Link href="/" className="hover:text-primary-600 transition">Home</Link>
        <span className="mx-1">/</span>
        <Link href="/partyshare" className="hover:text-primary-600 transition">Party Share</Link>
        <span className="mx-1">/</span>
        <span className="text-slate-700 line-clamp-1">{article.title}</span>
      </nav>
      <article>
        <div className="aspect-video relative rounded-xl overflow-hidden bg-slate-100 mb-6">
          <Image
            src={article.imageUrl}
            alt={article.title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 672px"
            priority
          />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">{article.title}</h1>
        <p className="text-sm text-slate-500 mb-6">
          {article.publishedAt} · {article.categories.join(', ')}
          {article.commentCount != null && ` · ${article.commentCount} comments`}
        </p>
        <div className="prose prose-slate max-w-none">
          <p className="text-slate-600 leading-relaxed">
            This is a sample article. Full content would be loaded from a CMS or database.
          </p>
        </div>
      </article>
    </div>
  )
}
