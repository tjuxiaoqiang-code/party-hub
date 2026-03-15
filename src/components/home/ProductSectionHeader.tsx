import Link from 'next/link'

interface ProductSectionHeaderProps {
  title: string
  categoryTag?: string
  seeAllHref?: string
  seeAllLabel?: string
}

export function ProductSectionHeader({
  title,
  categoryTag = 'Uncategorized',
  seeAllHref = '/marketplace',
  seeAllLabel = 'See all products',
}: ProductSectionHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
      <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">{title}</h2>
      <div className="flex items-center gap-3">
        <span className="rounded bg-slate-900 text-white px-3 py-1 text-sm font-medium">
          {categoryTag}
        </span>
        <Link href={seeAllHref} className="text-sm font-medium text-slate-600 hover:text-primary-600 transition">
          {seeAllLabel} &gt;
        </Link>
      </div>
    </div>
  )
}
