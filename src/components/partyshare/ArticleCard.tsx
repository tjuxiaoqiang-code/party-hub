import Link from 'next/link'
import Image from 'next/image'
import type { PartyShareArticle } from '@/data/party-share-articles'

interface ArticleCardProps {
  article: PartyShareArticle
}

export function ArticleCard({ article }: ArticleCardProps) {
  return (
    <Link href={`/partyshare/${article.id}`} className="block group">
      <article className="bg-white rounded-xl border border-slate-200 overflow-hidden card-hover">
        <div className="aspect-[4/3] relative bg-slate-100">
          <Image
            src={article.imageUrl}
            alt={article.title}
            fill
            className="object-cover group-hover:scale-105 transition duration-300"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          <span className="absolute top-2 left-2 rounded-md bg-white/90 px-2 py-0.5 text-xs font-medium text-slate-700 flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14" />
            </svg>
            Article
          </span>
          {article.commentCount != null && (
            <span className="absolute top-2 right-2 rounded-md bg-white/90 px-2 py-0.5 text-xs font-medium text-slate-700 flex items-center gap-1">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              {article.commentCount}
            </span>
          )}
        </div>
        <div className="p-4">
          <h3 className="font-semibold text-slate-900 line-clamp-2 group-hover:text-primary-600 transition">
            {article.title}
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            {article.publishedAt} · {article.categories.join(', ')}
          </p>
        </div>
      </article>
    </Link>
  )
}
